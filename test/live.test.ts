import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { Browser, Page } from "playwright-core";
import { BLOCK_EXAMPLES, DEMO_NOW, DEMO_RUN_STEPS, DEMO_VIDEO_SRC, SHARED_ROWS } from "../src/examples.ts";
import { buildCustomSrcdoc } from "../src/lib/custom.ts";
import { startAssetServer } from "../src/shot.ts";
import type { ArchDoc, PageDoc } from "../src/types.ts";
import { getBrowser } from "./browser.ts";
import shop from "./fixtures/arch-shop.json";

describe("live updates, events, and sandboxed custom block", () => {
  let browser: Browser;
  let server: { url: string; stop: () => void };

  beforeAll(async () => {
    const bundlePath = resolve(import.meta.dir, "..", "dist", "cc-page.js");
    server = startAssetServer(bundlePath);
    browser = await getBrowser();
  }, 45_000);

  afterAll(() => {
    server.stop();
  });
  test(
    "live update of tasks block updates bars, dollars, records, and preserves open folds",
    async () => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const page = await context.newPage();
      await page.goto(server.url, { waitUntil: "load" });
      await page.waitForFunction(() => Boolean(customElements.get("cc-page")));

      const tasksDoc: PageDoc = {
        title: "Live Tasks Test",
        blocks: [{ kind: "tasks", title: "Active tasks", scope: "ask:ask-1072" }],
      };

      await page.evaluate(
        ({ doc, rows, now }) => {
          const el = document.querySelector("cc-page") as HTMLElement & { doc: unknown; rows: unknown; now: number };
          el.now = now;
          el.rows = rows;
          el.doc = doc;
        },
        { doc: tasksDoc, rows: SHARED_ROWS, now: DEMO_NOW },
      );

      const initial = await page.evaluate(() => {
        const root = document.querySelector("cc-page")!.shadowRoot!;
        const details = root.querySelector<HTMLDetailsElement>('details[data-key="attempts-task-101"]')!;
        details.open = true;
        return {
          rows: root.querySelectorAll(".cc-task-row").length,
          ringText: root.querySelector(".cc-ring figcaption")!.textContent,
          axisVisible: getComputedStyle(root.querySelector(".cc-tasks-axis-head")!).display !== "none",
          swimlanes: root.querySelectorAll(".cc-swimlane").length,
        };
      });

      expect(initial.rows).toBe(5);
      expect(initial.ringText).toBe("2/5");
      expect(initial.axisVisible).toBe(true);
      expect(initial.swimlanes).toBe(3);

      const updatedTasks = [
        ...SHARED_ROWS["ask:ask-1072"]!.tasks!.map((t) =>
          t.id === "task-103"
            ? {
                ...t,
                state: "done",
                finished: DEMO_NOW + 60_000,
                dollars: 2.15,
                record: { kind: "PR", title: "shop#9820", url: "https://github.com/acme/shop/pull/9820" },
              }
            : t,
        ),
        {
          id: "task-106",
          title: "Verify live streaming row update",
          role: "Builder",
          state: "working",
          started: DEMO_NOW,
          dollars: 0.3,
        },
      ];

      await page.evaluate(
        ({ tasks, now }) => {
          const el = document.querySelector("cc-page") as HTMLElement & {
            now: number;
            updateRows: (scope: string, patch: unknown) => void;
          };
          el.now = now;
          el.updateRows("ask:ask-1072", { tasks });
        },
        { tasks: updatedTasks, now: DEMO_NOW + 120_000 },
      );

      const after = await page.evaluate(() => {
        const root = document.querySelector("cc-page")!.shadowRoot!;
        const details = root.querySelector<HTMLDetailsElement>('details[data-key="attempts-task-101"]')!;
        const row103 = root.querySelector('[data-key="task-task-103"]')!;
        return {
          rows: root.querySelectorAll(".cc-task-row").length,
          ringText: root.querySelector(".cc-ring figcaption")!.textContent,
          foldStillOpen: details.open,
          row103State: row103.getAttribute("data-state"),
          row103Record: row103.querySelector(".cc-task-record")!.textContent,
          row106Exists: Boolean(root.querySelector('[data-key="task-task-106"]')),
        };
      });

      expect(after.rows).toBe(6);
      expect(after.ringText).toBe("3/6");
      expect(after.foldStillOpen).toBe(true);
      expect(after.row103State).toBe("done");
      expect(after.row103Record).toContain("shop#9820");
      expect(after.row106Exists).toBe(true);

      await page.setViewportSize({ width: 390, height: 844 });
      const mobile = await page.evaluate(() => {
        const root = document.querySelector("cc-page")!.shadowRoot!;
        const axisDisplay = getComputedStyle(root.querySelector(".cc-tasks-axis-head")!).display;
        const rowCols = getComputedStyle(root.querySelector(".cc-task-row")!).gridTemplateColumns.split(" ").length;
        return {
          axisHidden: axisDisplay === "none",
          singleColumn: rowCols === 1,
          overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        };
      });

      expect(mobile.axisHidden).toBe(true);
      expect(mobile.singleColumn).toBe(true);
      expect(mobile.overflow).toBe(false);
      await context.close();
    },
    20_000,
  );

  test(
    "tasks block with more than 8 rows folds older finished tasks and keeps the fold open across live redraws",
    async () => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const page = await context.newPage();
      await page.goto(server.url, { waitUntil: "load" });
      await page.waitForFunction(() => Boolean(customElements.get("cc-page")));

      const tasksDoc: PageDoc = {
        title: "Folded Tasks Test",
        blocks: [{ kind: "tasks", title: "Lane tasks", scope: "lane:folded" }],
      };

      const baseTasks = [
        { id: "d1", title: "Done 1", role: "Operator", state: "done", started: DEMO_NOW - 60 * 60_000, finished: DEMO_NOW - 50 * 60_000, dollars: 0 },
        { id: "d2", title: "Done 2", role: "Operator", state: "done", started: DEMO_NOW - 50 * 60_000, finished: DEMO_NOW - 40 * 60_000, dollars: 1.2 },
        { id: "s1", title: "Stopped 1", role: "Operator", state: "stopped", finished: DEMO_NOW - 35 * 60_000 },
        { id: "d3", title: "Done 3", role: "Builder", state: "done", started: DEMO_NOW - 30 * 60_000, finished: DEMO_NOW - 20 * 60_000 },
        { id: "d4", title: "Done 4", role: "Builder", state: "done", started: DEMO_NOW - 20 * 60_000, finished: DEMO_NOW - 10 * 60_000 },
        { id: "d5", title: "Done 5", role: "Reviewer", state: "done", started: DEMO_NOW - 10 * 60_000, finished: DEMO_NOW - 5 * 60_000 },
        { id: "w1", title: "Working 1", role: "Builder", state: "working", started: DEMO_NOW - 4 * 60_000, dollars: 0.5 },
        { id: "w2", title: "Working 2", role: "Operator", state: "working", started: DEMO_NOW - 3 * 60_000 },
        { id: "q1", title: "Queued 1", role: "Operator", state: "queued", queued: DEMO_NOW - 2 * 60_000 },
      ];

      await page.evaluate(
        ({ doc, tasks, now }) => {
          const el = document.querySelector("cc-page") as HTMLElement & { doc: unknown; rows: unknown; now: number };
          el.now = now;
          el.rows = { "lane:folded": { tasks } };
          el.doc = doc;
        },
        { doc: tasksDoc, tasks: baseTasks, now: DEMO_NOW },
      );

      const before = await page.evaluate(() => {
        const root = document.querySelector("cc-page")!.shadowRoot!;
        const fold = root.querySelector<HTMLDetailsElement>('details[data-key="tasks-finished"]')!;
        const wasOpen = fold.open;
        const summary = fold.querySelector("summary")!.textContent;
        fold.open = true;
        return {
          ringText: root.querySelector(".cc-ring figcaption")!.textContent,
          wasOpen,
          summary,
          foldedCount: fold.querySelectorAll(".cc-task-row").length,
          swimlanes: root.querySelectorAll(".cc-swimlane").length,
        };
      });

      expect(before.ringText).toBe("5/8");
      expect(before.wasOpen).toBe(false);
      expect(before.summary).toBe("3 more finished");
      expect(before.foldedCount).toBe(3);
      expect(before.swimlanes).toBe(2);

      const nextTasks = baseTasks.map((t) =>
        t.id === "w1" ? { ...t, state: "done", finished: DEMO_NOW + 60_000 } : t,
      );

      await page.evaluate(
        ({ tasks, now }) => {
          const el = document.querySelector("cc-page") as HTMLElement & {
            now: number;
            updateRows: (scope: string, patch: unknown) => void;
          };
          el.now = now;
          el.updateRows("lane:folded", { tasks });
        },
        { tasks: nextTasks, now: DEMO_NOW + 60_000 },
      );

      const after = await page.evaluate(() => {
        const root = document.querySelector("cc-page")!.shadowRoot!;
        const fold = root.querySelector<HTMLDetailsElement>('details[data-key="tasks-finished"]')!;
        return {
          ringText: root.querySelector(".cc-ring figcaption")!.textContent,
          stillOpen: fold.open,
          summary: fold.querySelector("summary")!.textContent,
          foldedCount: fold.querySelectorAll(".cc-task-row").length,
          swimlanes: root.querySelectorAll(".cc-swimlane").length,
          overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        };
      });

      expect(after.ringText).toBe("6/8");
      expect(after.stillOpen).toBe(true);
      expect(after.summary).toBe("4 more finished");
      expect(after.foldedCount).toBe(4);
      expect(after.swimlanes).toBe(1);
      expect(after.overflow).toBe(false);

      await page.setViewportSize({ width: 390, height: 844 });
      const mobileOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      expect(mobileOverflow).toBe(false);
      await context.close();
    },
    20_000,
  );

  test(
    "emits DOM events for taps, ask input, open routes, and lazy run steps",
    async () => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const page = await context.newPage();
      await page.goto(server.url, { waitUntil: "load" });
      await page.waitForFunction(() => Boolean(customElements.get("cc-page")));

      const doc: PageDoc = {
        title: "Interactive Events Test",
        blocks: [
          { kind: "cards", title: "Decision", items: ["dec-401"], scope: "lane:shopdb-v2" },
          { kind: "run", run: "run-lazy", scope: "lane:lazy" },
        ],
      };

      const rows = {
        ...SHARED_ROWS,
        "lane:lazy": {
          runs: [
            {
              id: "run-lazy",
              role: "Operator",
              status: "done",
              result: "Ready for review.",
              has_steps: true,
            },
          ],
        },
      };

      const events = await page.evaluate(
        ({ doc, rows }) => {
          const captured: Array<{ type: string; detail: unknown }> = [];
          const el = document.querySelector("cc-page") as HTMLElement & {
            doc: unknown;
            rows: unknown;
            updateRows: (scope: string, patch: unknown) => void;
          };
          for (const name of ["cc-answer", "cc-open", "cc-ask", "cc-input", "cc-load-steps"]) {
            el.addEventListener(name, (e) => captured.push({ type: name, detail: (e as CustomEvent).detail }));
          }
          el.rows = rows;
          el.doc = doc;
          const root = el.shadowRoot!;

          root.querySelector<HTMLButtonElement>('[data-cc-answer="dec-401"][data-cc-label="Adopt Verus"]')!.click();
          root.querySelector<HTMLButtonElement>('[data-cc-open="#/item/dec-401"]')!.click();

          const askDetails = root.querySelector<HTMLDetailsElement>('details[data-key="ask-dec-401"]')!;
          askDetails.open = true;
          const textarea = askDetails.querySelector<HTMLTextAreaElement>("textarea")!;
          textarea.value = "What is the p99 impact?";
          textarea.dispatchEvent(new Event("input", { bubbles: true }));
          el.updateRows("lane:shopdb-v2", {});
          const preservedDraft = root.querySelector<HTMLTextAreaElement>('details[data-key="ask-dec-401"] textarea')!.value;
          askDetails.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();

          const stepsDetails = root.querySelector<HTMLDetailsElement>('details[data-cc-steps-run="run-lazy"]')!;
          stepsDetails.open = true;
          stepsDetails.dispatchEvent(new Event("toggle"));

          return { captured, preservedDraft };
        },
        { doc, rows },
      );

      expect(events.preservedDraft).toBe("What is the p99 impact?");
      expect(events.captured.find((e) => e.type === "cc-answer")?.detail).toEqual({ card: "dec-401", label: "Adopt Verus" });
      expect(events.captured.find((e) => e.type === "cc-open")?.detail).toEqual({ route: "#/item/dec-401" });
      expect(events.captured.find((e) => e.type === "cc-ask")?.detail).toEqual({
        text: "What is the p99 impact?",
        about: "dec-401",
      });
      expect(events.captured.find((e) => e.type === "cc-load-steps")?.detail).toEqual({ runId: "run-lazy" });
      await context.close();
    },
    20_000,
  );

  test(
    "run block renders answer open, produced records and PRs, lazy steps via loadSteps callback, and facts below",
    async () => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const page = await context.newPage();
      await page.goto(server.url, { waitUntil: "load" });
      await page.waitForFunction(() => Boolean(customElements.get("cc-page")));

      const doc: PageDoc = {
        title: "Run Output · run-1092",
        blocks: [{ kind: "run", run: "run-1092", scope: "lane:shopdb-v2" }],
      };

      const longOutput = "x".repeat(1500);
      const pageOne = [
        ...DEMO_RUN_STEPS.slice(0, 2),
        { ...DEMO_RUN_STEPS[2]!, output: longOutput },
      ];
      const pageTwo = [
        {
          id: "s4",
          tool: "write",
          arg: "context/shopdb-v2/research/RS-tooling-fv.md",
          ok: true,
          at: DEMO_NOW - 24 * 60_000,
          duration_ms: 18,
        },
      ];

      await page.evaluate(
        ({ doc, rows, now, pageOne, pageTwo }) => {
          const w = window as unknown as {
            stepCalls: Array<{ runId: string; after?: number }>;
            openedRoutes: string[];
          };
          w.stepCalls = [];
          w.openedRoutes = [];
          const el = document.querySelector("cc-page") as HTMLElement & {
            doc: unknown;
            rows: unknown;
            now: number;
            loadSteps: (runId: string, after?: number) => Promise<unknown>;
          };
          el.addEventListener("cc-open", (e) => w.openedRoutes.push((e as CustomEvent).detail.route));
          el.now = now;
          el.loadSteps = async (runId: string, after?: number) => {
            w.stepCalls.push({ runId, after });
            if (after == null) return { steps: pageOne, next: 3 };
            return { steps: pageTwo };
          };
          el.rows = rows;
          el.doc = doc;
        },
        { doc, rows: SHARED_ROWS, now: DEMO_NOW, pageOne, pageTwo },
      );

      const beforeOpen = await page.evaluate(() => {
        const w = window as unknown as { stepCalls: Array<{ runId: string; after?: number }> };
        const root = document.querySelector("cc-page")!.shadowRoot!;
        const sections = Array.from(root.querySelectorAll<HTMLElement>("[data-run-section]")).map(
          (el) => el.dataset.runSection,
        );
        const answerFold = root.querySelector<HTMLDetailsElement>('details[data-key="answer-run-1092"]')!;
        const recFold = root.querySelector<HTMLDetailsElement>('details[data-key="prod-run-1092-0"]')!;
        const stepsFold = root.querySelector<HTMLDetailsElement>('details[data-cc-steps-run="run-1092"]')!;
        const detailsFold = root.querySelector<HTMLDetailsElement>('details[data-key="details-run-1092"]')!;
        const producedText = root.querySelector('[data-run-section="produced"]')!.textContent!;
        const primaryFactsText = root.querySelector('[data-run-section="facts"] > dl.cc-facts-grid')!.textContent!;
        const detailsText = detailsFold.textContent!;
        return {
          sections,
          answerOpen: answerFold.open,
          answerHasStrong: Boolean(answerFold.querySelector(".cc-prose strong")),
          answerHasList: Boolean(answerFold.querySelector(".cc-prose ul")),
          recFoldOpen: recFold.open,
          producedText,
          stepsFoldOpen: stepsFold.open,
          callCountBeforeOpen: w.stepCalls.length,
          primaryFactsText,
          detailsFoldOpen: detailsFold.open,
          detailsText,
        };
      });

      expect(beforeOpen.sections).toEqual(["answer", "produced", "steps", "facts"]);
      expect(beforeOpen.answerOpen).toBe(true);
      expect(beforeOpen.answerHasStrong).toBe(true);
      expect(beforeOpen.answerHasList).toBe(true);
      expect(beforeOpen.recFoldOpen).toBe(false);
      expect(beforeOpen.producedText).toContain("RS-tooling-fv.md");
      expect(beforeOpen.producedText).toContain("shop-docs#522");
      expect(beforeOpen.producedText).toContain("context/shopdb-v2/research/RS-tooling-fv.md");
      expect(beforeOpen.producedText).toContain("shop#9801");
      expect(beforeOpen.producedText).toContain("crates/shopdb/src/wal_core.rs");
      expect(beforeOpen.stepsFoldOpen).toBe(false);
      expect(beforeOpen.callCountBeforeOpen).toBe(0);
      expect(beforeOpen.primaryFactsText).toContain("$1.84");
      expect(beforeOpen.primaryFactsText).toContain("claude-opus-5-5");
      expect(beforeOpen.primaryFactsText).toContain("17m");
      expect(beforeOpen.primaryFactsText).not.toContain("142,800");
      expect(beforeOpen.primaryFactsText).not.toContain("tmux attach");
      expect(beforeOpen.detailsFoldOpen).toBe(false);
      expect(beforeOpen.detailsText).toContain("tmux attach -t run-1092");
      expect(beforeOpen.detailsText).toContain("142,800");
      expect(beforeOpen.detailsText).toContain("11,420");
      expect(beforeOpen.detailsText).toContain("98,400");

      await page.evaluate(() => {
        const root = document.querySelector("cc-page")!.shadowRoot!;
        root.querySelector<HTMLButtonElement>('[data-cc-open="https://github.com/acme/shop-docs/pull/522"]')!.click();
        root.querySelector<HTMLButtonElement>('[data-cc-open="https://github.com/acme/shop/pull/9801"]')!.click();
        root.querySelector<HTMLDetailsElement>('details[data-key="prod-run-1092-0"]')!.open = true;
        const stepsFold = root.querySelector<HTMLDetailsElement>('details[data-cc-steps-run="run-1092"]')!;
        stepsFold.open = true;
        stepsFold.dispatchEvent(new Event("toggle"));
      });

      await page.waitForFunction(() => {
        const root = document.querySelector("cc-page")?.shadowRoot;
        return (root?.querySelectorAll(".cc-run-steps > li").length ?? 0) === 3;
      });

      const afterFirstLoad = await page.evaluate(() => {
        const w = window as unknown as {
          stepCalls: Array<{ runId: string; after?: number }>;
          openedRoutes: string[];
        };
        const root = document.querySelector("cc-page")!.shadowRoot!;
        const stepsFold = root.querySelector<HTMLDetailsElement>('details[data-cc-steps-run="run-1092"]')!;
        stepsFold.open = false;
        stepsFold.dispatchEvent(new Event("toggle"));
        stepsFold.open = true;
        stepsFold.dispatchEvent(new Event("toggle"));

        const rows = Array.from(root.querySelectorAll(".cc-run-steps > li")).map((li) => ({
          text: li.querySelector(".cc-step-text")!.textContent,
          status: li.querySelector(".cc-step-status")?.textContent ?? null,
          meta: li.querySelector(".cc-step-meta")!.textContent,
        }));
        const s3 = root.querySelector<HTMLDetailsElement>('li[data-key="rstep-run-1092-s3"] details')!;
        s3.open = true;
        const s3Output = s3.querySelectorAll("pre")[1]!.textContent!;
        const recBodyHeading = root.querySelector('details[data-key="prod-run-1092-0"] .cc-prose h5')!.textContent;
        const stepsPill = stepsFold.querySelector("summary .cc-pill")?.textContent ?? null;
        return {
          openedRoutes: w.openedRoutes,
          stepCalls: w.stepCalls,
          rows,
          s3Output,
          recBodyHeading,
          stepsPill,
        };
      });

      expect(afterFirstLoad.openedRoutes).toEqual([
        "https://github.com/acme/shop-docs/pull/522",
        "https://github.com/acme/shop/pull/9801",
      ]);
      expect(afterFirstLoad.stepCalls).toEqual([{ runId: "run-1092", after: undefined }]);
      expect(afterFirstLoad.rows[0]!.text).toBe("Read crates/shopdb/src/wal.rs");
      expect(afterFirstLoad.rows[0]!.status).toBeNull();
      expect(afterFirstLoad.rows[0]!.meta).toContain("42ms");
      expect(afterFirstLoad.rows[1]!.text).toBe("Ran cargo kani --harness wal_ring_buffer");
      expect(afterFirstLoad.rows[1]!.status).toBe("failed");
      expect(afterFirstLoad.rows[1]!.meta).toContain("14.2s");
      expect(afterFirstLoad.rows[2]!.text).toBe("Verify WAL core invariants with Verus");
      expect(afterFirstLoad.rows[2]!.status).toBeNull();
      expect(afterFirstLoad.s3Output).toContain("300 more chars truncated");
      expect(afterFirstLoad.recBodyHeading).toBe("Recommendation");
      expect(afterFirstLoad.stepsPill).toBe("First 3 calls");

      await page.evaluate(() => {
        const root = document.querySelector("cc-page")!.shadowRoot!;
        root.querySelector<HTMLButtonElement>('[data-cc-more-steps="run-1092"]')!.click();
      });

      await page.waitForFunction(() => {
        const root = document.querySelector("cc-page")?.shadowRoot;
        return (root?.querySelectorAll(".cc-run-steps > li").length ?? 0) === 4;
      });

      const afterMore = await page.evaluate(() => {
        const w = window as unknown as { stepCalls: Array<{ runId: string; after?: number }> };
        const el = document.querySelector("cc-page") as HTMLElement & {
          updateRows: (scope: string, patch: unknown) => void;
        };
        el.updateRows("lane:shopdb-v2", {});
        const root = el.shadowRoot!;
        return {
          stepCalls: w.stepCalls,
          count: root.querySelectorAll(".cc-run-steps > li").length,
          moreBtnExists: Boolean(root.querySelector('[data-cc-more-steps="run-1092"]')),
          stepsPill: root.querySelector('details[data-cc-steps-run="run-1092"] > summary .cc-pill')?.textContent ?? null,
          recStillOpen: root.querySelector<HTMLDetailsElement>('details[data-key="prod-run-1092-0"]')!.open,
          stepsStillOpen: root.querySelector<HTMLDetailsElement>('details[data-cc-steps-run="run-1092"]')!.open,
          s3StillOpen: root.querySelector<HTMLDetailsElement>('li[data-key="rstep-run-1092-s3"] details')!.open,
        };
      });

      expect(afterMore.stepCalls).toEqual([
        { runId: "run-1092", after: undefined },
        { runId: "run-1092", after: 3 },
      ]);
      expect(afterMore.count).toBe(4);
      expect(afterMore.moreBtnExists).toBe(false);
      expect(afterMore.stepsPill).toBe("4 calls");
      expect(afterMore.recStillOpen).toBe(true);
      expect(afterMore.stepsStillOpen).toBe(true);
      expect(afterMore.s3StillOpen).toBe(true);

      await page.evaluate(() => {
        const el = document.querySelector("cc-page") as HTMLElement & {
          loadSteps: (runId: string) => Promise<unknown>;
        };
        el.loadSteps = async () => {
          throw new Error("stream unavailable");
        };
        const root = el.shadowRoot!;
        const stepsFold = root.querySelector<HTMLDetailsElement>('details[data-cc-steps-run="run-1092"]')!;
        stepsFold.open = true;
        stepsFold.dispatchEvent(new Event("toggle"));
      });

      await page.waitForFunction(() => {
        const root = document.querySelector("cc-page")?.shadowRoot;
        return Boolean(root?.querySelector('[data-run-section="steps"] .cc-error'));
      });

      const stepErr = await page.evaluate(() => {
        const root = document.querySelector("cc-page")!.shadowRoot!;
        return root.querySelector('[data-run-section="steps"] .cc-error')!.textContent;
      });
      expect(stepErr).toContain("stream unavailable");

      await context.close();
    },
    20_000,
  );

  const MODEL_TEST_BUDGET_MS = 20_000;
  test(
    "sandboxed custom block isolates origin, receives live updates, and streams model responses",
    async () => {
      const testStartedAt = performance.now();
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const page = await context.newPage();
      await page.goto(server.url, { waitUntil: "load" });
      await page.waitForFunction(() => Boolean(customElements.get("cc-page")));

      const customDoc: PageDoc = {
        title: "Custom Sandbox Test",
        blocks: [
          {
            kind: "custom",
            id: "sandbox-1",
            title: "Live sandboxed widget",
            scope: "ask:ask-1072",
            height: 160,
            html: '<div id="out" data-kit-component="custom"></div><button id="ask-model" class="kit-btn">Ask model</button><div id="reply"></div>',
            code: `
              let parentBlocked = false;
              try { void window.parent.document.title; } catch { parentBlocked = true; }
              const out = document.getElementById("out");
              kit.live((rows) => {
                const count = (rows.tasks || []).length;
                kit.patch(out, '<span id="count" data-key="c">' + count + '</span><span id="iso" data-key="i">' + parentBlocked + '</span>');
              });
              window.__askPointerMoves = 0;
              window.__askTrustedClicks = 0;
              const askBtn = document.getElementById("ask-model");
              askBtn.addEventListener(
                "pointermove",
                (e) => {
                  if (e.isTrusted) window.__askPointerMoves += 1;
                },
                { passive: true },
              );
              askBtn.addEventListener(
                "click",
                (e) => {
                  if (e.isTrusted) window.__askTrustedClicks += 1;
                },
                { passive: true },
              );
              askBtn.addEventListener("click", async () => {
                const reply = await kit.model([{ role: "user", content: "Summarize" }]);
                document.getElementById("reply").textContent = reply;
              });
            `,
          },
        ],
      };

      await page.evaluate(
        ({ doc, rows }) => {
          const el = document.querySelector("cc-page") as HTMLElement & {
            doc: unknown;
            rows: unknown;
            completeResponse: (id: string, chunk: unknown) => void;
          };
          const w = window as unknown as { __hostModelRequests?: number };
          w.__hostModelRequests = 0;
          el.addEventListener("cc-model", (e) => {
            w.__hostModelRequests = (w.__hostModelRequests ?? 0) + 1;
            const { id } = (e as CustomEvent).detail;
            el.completeResponse(id, { delta: "All 5 tasks " });
            el.completeResponse(id, { delta: "tracked." });
            el.completeResponse(id, { done: true });
          });
          el.rows = rows;
          el.doc = doc;
        },
        { doc: customDoc, rows: SHARED_ROWS },
      );

      await page.waitForFunction(() => {
        const frame = document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLIFrameElement>("iframe[data-cc-frame]");
        return frame?.dataset.kitState === "ready";
      });

      const frame = page.frames().find((f) => f !== page.mainFrame())!;
      expect(await frame.locator("#iso").textContent()).toBe("true");
      expect(await frame.locator("#count").textContent()).toBe("5");

      const readyDeadline = testStartedAt + MODEL_TEST_BUDGET_MS;
      const remainingReady = () => Math.ceil(readyDeadline - performance.now());
      const askLocator = frame.locator("#ask-model");
      let pointerReady = false;
      const scrollTimeout = remainingReady();
      if (scrollTimeout > 0 && !frame.isDetached()) {
        await askLocator.scrollIntoViewIfNeeded({ timeout: scrollTimeout }).catch(() => {});
        const initialMoves = frame.isDetached()
          ? null
          : await frame
              .evaluate(() => (window as unknown as { __askPointerMoves?: number }).__askPointerMoves ?? 0)
              .catch(() => null);
        for (let attempt = 0; initialMoves !== null && !frame.isDetached(); attempt += 1) {
          const boxTimeout = remainingReady();
          if (boxTimeout <= 0) break;
          const box = await askLocator.boundingBox({ timeout: boxTimeout }).catch(() => null);
          if (box && box.width > 0 && box.height > 0) {
            const dx = box.width >= 4 ? (attempt % 2 === 0 ? -1 : 1) : 0;
            const dy = dx === 0 && box.height >= 4 ? (attempt % 2 === 0 ? -1 : 1) : 0;
            await page.mouse.move(box.x + box.width / 2 + dx, box.y + box.height / 2 + dy);
          }
          const probeTimeout = remainingReady();
          if (probeTimeout <= 0) break;
          const probe = await frame
            .waitForFunction(
              ({ before, probeId }: { before: number; probeId: number }) => {
                const w = window as unknown as { __askPointerMoves?: number; __probeId?: number };
                if ((w.__askPointerMoves ?? 0) > before) return "ready";
                if (w.__probeId === probeId) return "retry";
                w.__probeId = probeId;
                return false;
              },
              { before: initialMoves, probeId: attempt },
              { polling: "raf", timeout: probeTimeout },
            )
            .then(async (handle) => {
              try {
                return await handle.jsonValue();
              } finally {
                await handle.dispose().catch(() => {});
              }
            })
            .catch(() => null);
          if (probe === "ready") {
            pointerReady = true;
            break;
          }
          if (probe === null) break;
        }
      }
      if (!pointerReady) {
        await context.close().catch(() => {});
        throw new Error(
          `Custom frame #ask-model did not observe a fresh trusted pointermove before click (${Math.round(performance.now() - testStartedAt)}ms elapsed)`,
        );
      }

      await askLocator.click();
      try {
        await frame.waitForFunction(() => Boolean(document.getElementById("reply")?.textContent), undefined, { timeout: 5_000 });
      } catch (err) {
        const childTrustedClicks = frame.isDetached()
          ? "unavailable"
          : await frame
              .evaluate(() => {
                const n = (window as unknown as { __askTrustedClicks?: unknown }).__askTrustedClicks;
                return typeof n === "number" && Number.isFinite(n) ? n : "unavailable";
              })
              .catch(() => "unavailable");
        const hostModelRequests = page.isClosed()
          ? "unavailable"
          : await page
              .evaluate(() => {
                const n = (window as unknown as { __hostModelRequests?: unknown }).__hostModelRequests;
                return typeof n === "number" && Number.isFinite(n) ? n : "unavailable";
              })
              .catch(() => "unavailable");
        console.error(
          `[live-model-reply-failure] custom frame #reply wait failed; childTrustedClicks=${childTrustedClicks} hostModelRequests=${hostModelRequests}`,
        );
        await context.close().catch(() => {});
        throw err;
      }
      expect(await frame.locator("#reply").textContent()).toBe("All 5 tasks tracked.");

      await page.evaluate(() => {
        const el = document.querySelector("cc-page") as HTMLElement & {
          updateRows: (scope: string, patch: unknown) => void;
        };
        el.updateRows("ask:ask-1072", {
          tasks: [{ id: "t1", title: "Only one", role: "Builder", state: "done" }],
        });
      });

      await frame.waitForFunction(() => document.getElementById("count")?.textContent === "1");
      expect(await frame.locator("#reply").textContent()).toBe("All 5 tasks tracked.");
      await context.close();
    },
    MODEL_TEST_BUDGET_MS,
  );

  test(
    "escapes untrusted doc and row fields injected into innerHTML and attributes",
    async () => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const page = await context.newPage();
      await page.goto(server.url, { waitUntil: "load" });
      await page.waitForFunction(() => Boolean(customElements.get("cc-page")));

      const payload = 'x"><img src=x onerror=alert(1)>';
      const maliciousDoc = {
        title: `Title ${payload}`,
        glance: { tone: payload, status: "Status", next: "Next" },
        blocks: [
          { kind: payload, title: "Unknown kind" },
          { kind: "callout", title: "Callout", text: "Body", tone: payload },
          { kind: "change", change: "pr-1", scope: "lane:xss" },
          { kind: "diagram", format: payload, source: "<img src=x onerror=alert(1)>" },
          { kind: "code", language: "html", source: "<img src=x onerror=alert(1)>" },
          { kind: "diff", scope: "lane:xss" },
          { kind: "custom", id: "h-xss", height: `100px${payload}`, html: "<div>ok</div>" },
        ],
      };

      const maliciousRows = {
        "lane:xss": {
          prs: [
            {
              id: "pr-1",
              title: "PR 1",
              tone: payload,
              options: [payload],
            },
          ],
          diffs: [
            {
              id: "d-1",
              files: [
                {
                  path: "a.ts",
                  added: payload,
                  removed: payload,
                  hunks: [
                    {
                      new: payload,
                      lines: [{ kind: payload, old: payload, new: payload, text: "<img src=x onerror=alert(1)>" }],
                    },
                  ],
                },
              ],
            },
          ],
        },
      };

      const result = await page.evaluate(
        ({ doc, rows }) => {
          const el = document.querySelector("cc-page") as HTMLElement & { doc: unknown; rows: unknown };
          el.rows = rows;
          el.doc = doc;
          const root = el.shadowRoot!;
          const iframe = root.querySelector<HTMLIFrameElement>('iframe[data-cc-frame="h-xss"]');
          return {
            imgCount: root.querySelectorAll("img").length,
            onerrorCount: root.querySelectorAll("[onerror]").length,
            iframeHeight: iframe?.style.height ?? "",
          };
        },
        { doc: maliciousDoc, rows: maliciousRows },
      );

      expect(result.imgCount).toBe(0);
      expect(result.onerrorCount).toBe(0);
      expect(result.iframeHeight).toBe("260px");
      await context.close();
    },
    20_000,
  );

  test(
    "blocks unsafe media URLs and escapes untrusted video, image, before_after, and full change PR card fields",
    async () => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const page = await context.newPage();
      await page.goto(server.url, { waitUntil: "load" });
      await page.waitForFunction(() => Boolean(customElements.get("cc-page")));

      const payload = 'x"><img src=x onerror=alert(1)>';
      const maliciousDoc = {
        title: "Media XSS Test",
        blocks: [
          { kind: "video", src: "javascript:alert(1)", poster: "data:text/html,<script>alert(1)</script>", alt: payload, caption: payload },
          { kind: "image", src: "javascript:alert(1)", alt: payload, caption: payload },
          {
            kind: "before_after",
            before: { src: "file:///etc/passwd", alt: payload, label: payload },
            after: { src: "//evil.example/a.png", alt: payload, label: payload },
          },
          {
            kind: "change",
            repo: "acme/shop",
            number: 42,
            title: payload,
            tone: payload,
            risk: payload,
            blocker: payload,
            media: [
              { kind: "video", src: "javascript:alert(1)", alt: payload },
              { kind: "image", src: "data:text/html,<svg onload=alert(1)>", alt: payload },
            ],
            sections: {
              summary: payload,
              staging: payload,
              body: payload,
            },
            checks: { [payload]: payload },
            review: { decision: "approved", summary: payload, reviewers: [{ author: payload, state: payload }] },
            stack: { label: payload, decides: true, items: [{ key: payload, title: payload, status: payload }] },
          },
        ],
      };

      const result = await page.evaluate((doc) => {
        const el = document.querySelector("cc-page") as HTMLElement & { doc: unknown };
        el.doc = doc;
        const root = el.shadowRoot!;
        return {
          imgCount: root.querySelectorAll("img").length,
          videoCount: root.querySelectorAll("video").length,
          onerrorCount: root.querySelectorAll("[onerror], [onload]").length,
        };
      }, maliciousDoc);

      expect(result).toEqual({ imgCount: 0, videoCount: 0, onerrorCount: 0 });
      await context.close();
    },
    20_000,
  );

  test(
    "preserves video DOM node and currentTime across live updateRows patches",
    async () => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const page = await context.newPage();
      await page.goto(server.url, { waitUntil: "load" });
      await page.waitForFunction(() => Boolean(customElements.get("cc-page")));

      const doc: PageDoc = {
        title: "Live Video Preserve Test",
        blocks: [
          {
            kind: "video",
            id: "v-live",
            src: DEMO_VIDEO_SRC,
            chapters: [
              { at: 0, label: "Start" },
              { at: 1.5, label: "Middle" },
            ],
          },
          { kind: "live", scope: "lane:shopdb-v2" },
        ],
      };

      await page.evaluate(
        ({ doc, rows }) => {
          const el = document.querySelector("cc-page") as HTMLElement & { doc: unknown; rows: unknown };
          el.rows = rows;
          el.doc = doc;
        },
        { doc, rows: SHARED_ROWS },
      );

      await page.waitForFunction(() => {
        const v = document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLVideoElement>("video.cc-video");
        return Boolean(v && v.readyState >= 2);
      });

      const preserved = await page.evaluate(() => {
        const el = document.querySelector("cc-page") as HTMLElement & {
          updateRows: (scope: string, patch: unknown) => void;
        };
        const root = el.shadowRoot!;
        const video = root.querySelector<HTMLVideoElement>("video.cc-video")!;
        root.querySelector<HTMLButtonElement>('[data-cc-at="1.5"]')!.click();
        el.updateRows("lane:shopdb-v2", {
          items: [{ id: "ord-live", title: "Live row added", status: "working" }],
        });
        const afterVideo = root.querySelector<HTMLVideoElement>("video.cc-video")!;
        const midChapter = root.querySelector<HTMLButtonElement>('[data-cc-at="1.5"]')!;
        return {
          sameNode: afterVideo === video,
          currentTime: afterVideo.currentTime,
          midActive: midChapter.classList.contains("on") && midChapter.getAttribute("aria-pressed") === "true",
          liveUpdated: root.textContent?.includes("Live row added") ?? false,
        };
      });

      expect(preserved.sameNode).toBe(true);
      expect(Math.abs(preserved.currentTime - 1.5)).toBeLessThan(0.5);
      expect(preserved.midActive).toBe(true);
      expect(preserved.liveUpdated).toBe(true);
      await context.close();
    },
    20_000,
  );

  test(
    "a custom frame shrinks to its content instead of keeping its starting height",
    async () => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const page = await context.newPage();
      await page.goto(server.url, { waitUntil: "load" });
      await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
      const doc: PageDoc = { title: "Short exhibit", blocks: [{ kind: "custom", id: "short", html: '<div style="height:40px">x</div>' }] };
      await page.evaluate(
        ({ doc }) => {
          (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = doc;
        },
        { doc },
      );
      await page.waitForFunction(() => {
        const frame = document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLIFrameElement>("iframe[data-cc-frame]");
        return frame?.dataset.kitState === "ready" && frame.style.height === "80px";
      });
      await context.close();
    },
    20_000,
  );

  test(
    "filters custom frame kit.open through safeHref, marks kit.answer fromCustom, and sets CSP first in head",
    async () => {
      const expectedCsp =
        '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:">';
      const srcdoc = buildCustomSrcdoc("f-csp", { kind: "custom", html: "<div>ok</div>" });
      expect(srcdoc).toContain(`<head>${expectedCsp}`);

      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const page = await context.newPage();
      await page.goto(server.url, { waitUntil: "load" });
      await page.waitForFunction(() => Boolean(customElements.get("cc-page")));

      const customDoc: PageDoc = {
        title: "Custom Security Test",
        blocks: [
          {
            kind: "custom",
            id: "sec-1",
            html: '<button id="bad-open">Bad</button><button id="good-open">Good</button><button id="ans">Ans</button>',
            code: `
              document.getElementById("bad-open").addEventListener("click", () => {
                kit.open("javascript:alert(1)");
                kit.open("https://acme.slack.com/archives/C123");
              });
              document.getElementById("good-open").addEventListener("click", () => {
                kit.open("#/item/ok-1");
              });
              document.getElementById("ans").addEventListener("click", () => {
                kit.answer("dec-401", "Adopt Verus");
              });
            `,
          },
        ],
      };

      await page.evaluate(
        ({ doc }) => {
          const w = window as unknown as {
            opens: unknown[];
            answers: unknown[];
          };
          w.opens = [];
          w.answers = [];
          const el = document.querySelector("cc-page") as HTMLElement & { doc: unknown };
          el.addEventListener("cc-open", (e) => w.opens.push((e as CustomEvent).detail));
          el.addEventListener("cc-answer", (e) => w.answers.push((e as CustomEvent).detail));
          el.doc = doc;
        },
        { doc: customDoc },
      );

      await page.waitForFunction(() => {
        const frame = document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLIFrameElement>("iframe[data-cc-frame]");
        return frame?.dataset.kitState === "ready";
      });

      const frameSrcdoc = await page.evaluate(() => {
        const frame = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLIFrameElement>("iframe[data-cc-frame]")!;
        return frame.srcdoc;
      });
      expect(frameSrcdoc).toContain(`<head>${expectedCsp}`);

      const frame = page.frames().find((f) => f !== page.mainFrame())!;
      await frame.locator("#bad-open").click();
      await frame.locator("#good-open").click();
      await frame.locator("#ans").click();

      await page.waitForFunction(() => {
        const w = window as unknown as { opens: unknown[]; answers: unknown[] };
        return w.opens.length >= 1 && w.answers.length >= 1;
      });

      const captured = await page.evaluate(() => {
        const w = window as unknown as { opens: unknown[]; answers: unknown[] };
        return { opens: w.opens, answers: w.answers };
      });

      expect(captured.opens).toEqual([{ route: "#/item/ok-1", fromCustom: true }]);
      expect(captured.answers).toEqual([{ card: "dec-401", label: "Adopt Verus", fromCustom: true }]);
      await context.close();
    },
    20_000,
  );

  const CARD_RENDERER_BUDGET_MS = 20_000;
  test(
    "cardRenderer hands decision and card blocks to host with zero built-in card markup, restores default when unset, and keeps fromCustom on custom frame answers",
    async () => {
      const testStartedAt = performance.now();
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const waitHandle: { task: Promise<void> | null } = { task: null };
      try {
        const page = await context.newPage();
        await page.goto(server.url, { waitUntil: "load" });
        await page.waitForFunction(() => Boolean(customElements.get("cc-page")));

        const doc: PageDoc = {
          title: "Card Renderer Hook Test",
          blocks: [
            { kind: "cards", title: "Open cards", scope: "lane:shopdb-v2" },
            { kind: "change", change: "shop#9801" },
            {
              kind: "options",
              title: "How should Verus run on pull requests?",
              card: "dec-401",
              recommended: "Gate core modules",
              options: [
                { label: "Gate core modules", detail: "Block merge on proof failure." },
                { label: "Advisory only", detail: "Warn without blocking." },
              ],
            },
            {
              kind: "custom",
              id: "custom-ans",
              height: 100,
              html: '<button id="c-ans">Answer</button><button id="c-batch">Batch</button>',
              code: `
                window.__clicks = { ans: 0, batch: 0 };
                window.__ansPointerMoves = 0;
                window.__pointer = [];
                const recordPointer = (e) => {
                  if (window.__pointer.length >= 24) return;
                  const t = e.composedPath()[0];
                  const el = t instanceof Element ? t : null;
                  window.__pointer.push({
                    type: e.type,
                    tag: el ? el.tagName.toLowerCase() : null,
                    id: el?.id || null,
                    x: e.clientX,
                    y: e.clientY,
                    t: Date.now(),
                    trusted: e.isTrusted,
                  });
                };
                for (const type of ["pointerdown", "pointerup", "click"]) {
                  window.addEventListener(type, recordPointer, { capture: true, passive: true });
                }
                document.getElementById("c-ans").addEventListener(
                  "pointermove",
                  (e) => {
                    if (e.isTrusted) window.__ansPointerMoves += 1;
                  },
                  { passive: true },
                );
                document.getElementById("c-ans").addEventListener("click", () => {
                  window.__clicks.ans += 1;
                  kit.answer("dec-401", "Adopt Verus");
                });
                document.getElementById("c-batch").addEventListener("click", () => {
                  window.__clicks.batch += 1;
                  kit.answers([{ card: "dec-401", label: "Adopt Verus" }]);
                });
              `,
            },
          ],
        };

        const defaultState = await page.evaluate(
          ({ doc, rows }) => {
            const style = document.createElement("style");
            style.textContent = ".host-card{border-left:4px solid rgb(18, 90, 64);padding:12px}";
            document.head.appendChild(style);

            const el = document.querySelector("cc-page") as HTMLElement & {
              doc: unknown;
              rows: unknown;
            };
            const answerMsgs = { answer: 0, answers: 0, answerSourceMatch: 0, answersSourceMatch: 0 };
            (window as unknown as { answerMsgs: typeof answerMsgs }).answerMsgs = answerMsgs;
            const pointer: unknown[] = [];
            (window as unknown as { pointer: unknown[] }).pointer = pointer;
            const recordPointer = (e: Event) => {
              if (pointer.length >= 24) return;
              const t = e.composedPath()[0];
              const target = t instanceof Element ? t : null;
              const r = el.shadowRoot?.querySelector("iframe[data-cc-frame]")?.getBoundingClientRect();
              const me = e as MouseEvent;
              pointer.push({
                type: e.type,
                tag: target ? target.tagName.toLowerCase() : null,
                id: target?.id || null,
                x: me.clientX,
                y: me.clientY,
                t: Date.now(),
                trusted: e.isTrusted,
                iframe: r ? { x: r.left, y: r.top, w: r.width, h: r.height } : null,
              });
            };
            for (const type of ["pointerdown", "pointerup", "click"] as const) {
              window.addEventListener(type, recordPointer, { capture: true, passive: true });
            }
            window.addEventListener("message", (e) => {
              if (!e.data || typeof e.data !== "object") return;
              const t = (e.data as { type?: unknown }).type;
              if (t !== "cc-ui:answer" && t !== "cc-ui:answers") return;
              const iframe = el.shadowRoot?.querySelector<HTMLIFrameElement>("iframe[data-cc-frame]");
              const fromFrame = Boolean(iframe && e.source === iframe.contentWindow);
              if (t === "cc-ui:answer") {
                answerMsgs.answer += 1;
                if (fromFrame) answerMsgs.answerSourceMatch += 1;
              } else {
                answerMsgs.answers += 1;
                if (fromFrame) answerMsgs.answersSourceMatch += 1;
              }
            });
            el.rows = rows;
            el.doc = doc;
            const root = el.shadowRoot!;
            return {
              focusCards: root.querySelectorAll(".cc-focus-card").length,
              choiceButtons: root.querySelectorAll("[data-cc-answer]").length,
              slots: root.querySelectorAll("slot.cc-card-slot").length,
              hostEls: el.querySelectorAll(".cc-card-host").length,
            };
          },
          { doc, rows: SHARED_ROWS },
        );

        expect(defaultState.focusCards).toBe(4);
        expect(defaultState.choiceButtons).toBeGreaterThan(0);
        expect(defaultState.slots).toBe(0);
        expect(defaultState.hostEls).toBe(0);

        const hostedState = await page.evaluate(() => {
          const w = window as unknown as {
            calls: Array<{ kind: string; id: string; card?: string; blockKind: string; answered?: string }>;
            answers: unknown[];
            batchAnswers: unknown[];
            firstNode?: Element | null;
          };
          w.calls = [];
          w.answers = [];
          w.batchAnswers = [];

          const el = document.querySelector("cc-page") as HTMLElement & {
            cardRenderer: ((card: { kind: string; id: string; card?: string; title: string; blockKind: string; answered?: { label: string } }, host: HTMLElement) => void) | null;
            updateRows: (scope: string, patch: unknown) => void;
          };
          el.addEventListener("cc-answer", (e) => w.answers.push((e as CustomEvent).detail));
          el.addEventListener("cc-answers", (e) => w.batchAnswers.push((e as CustomEvent).detail));

          el.cardRenderer = (card, host) => {
            w.calls.push({
              kind: card.kind,
              id: card.id,
              card: card.card,
              blockKind: card.blockKind,
              answered: card.answered?.label,
            });
            const article = document.createElement("article");
            article.className = "host-card";
            article.dataset.hostCard = card.card ?? card.id;
            article.dataset.hostBlock = card.blockKind;
            article.textContent = card.answered ? `${card.title} (${card.answered.label})` : card.title;
            host.appendChild(article);
          };

          const root = el.shadowRoot!;
          const hostCards = Array.from(el.querySelectorAll<HTMLElement>(".host-card"));
          w.firstNode = hostCards[0] ?? null;

          el.updateRows("ask:ask-1072", {
            tasks: [{ id: "t-noop", title: "Unrelated task", role: "Builder", state: "working" }],
          });
          const callsAfterUnrelated = w.calls.length;
          const preservedNode = el.querySelector(".host-card") === w.firstNode;

          const firstRect = hostCards[0]!.getBoundingClientRect();
          const borderColor = getComputedStyle(hostCards[0]!).borderLeftColor;
          const cardsSection = root.querySelector<HTMLElement>('[data-cc-block="cards"]')!;
          const cardsStyle = getComputedStyle(cardsSection);

          return {
            focusCards: root.querySelectorAll(".cc-focus-card").length,
            choices: root.querySelectorAll(".cc-choices, .cc-pr-picks, .cc-ask-form, [data-cc-answer]").length,
            slots: root.querySelectorAll("slot.cc-card-slot").length,
            hostCount: hostCards.length,
            calls: [...w.calls],
            callsAfterUnrelated,
            preservedNode,
            visible: firstRect.width > 0 && firstRect.height > 0,
            borderColor,
            cardsBare:
              cardsSection.classList.contains("cc-hosted-card") &&
              cardsStyle.paddingTop === "0px" &&
              cardsStyle.borderTopStyle === "none" &&
              cardsStyle.boxShadow === "none",
          };
        });

        expect(hostedState.focusCards).toBe(0);
        expect(hostedState.choices).toBe(0);
        expect(hostedState.slots).toBe(6);
        expect(hostedState.hostCount).toBe(6);
        expect(hostedState.callsAfterUnrelated).toBe(6);
        expect(hostedState.preservedNode).toBe(true);
        expect(hostedState.visible).toBe(true);
        expect(hostedState.borderColor).toBe("rgb(18, 90, 64)");
        expect(hostedState.cardsBare).toBe(true);
        expect(hostedState.calls.map((c) => `${c.blockKind}:${c.kind}:${c.id}`)).toEqual([
          "cards:decision:dec-401",
          "cards:pr:pr-9801",
          "cards:pr:pr-9804",
          "cards:pr:pr-9809",
          "change:pr:pr-9801",
          "options:decision:dec-401",
        ]);

        const afterStepAndUpdate = await page.evaluate((dec401) => {
          const w = window as unknown as {
            calls: Array<{ kind: string; id: string; card?: string; blockKind: string; answered?: string }>;
          };
          const el = document.querySelector("cc-page") as HTMLElement & {
            updateRows: (scope: string, patch: unknown) => void;
          };
          el.updateRows("lane:shopdb-v2", {
            decisions: [{ ...dec401, answered: { label: "Adopt Verus" } }],
          });
          const optHost = el.querySelector<HTMLElement>('.host-card[data-host-block="options"]')!;
          const optHostChildren = optHost.parentElement!.children.length;
          return {
            optText: optHost.textContent,
            optHostChildren,
            lastCalls: w.calls.slice(-3),
          };
        }, SHARED_ROWS["lane:shopdb-v2"]!.decisions![0]!);

        expect(afterStepAndUpdate.optText).toContain("Adopt Verus");
        expect(afterStepAndUpdate.optHostChildren).toBe(1);

        await page.waitForFunction(() => {
          const frame = document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLIFrameElement>("iframe[data-cc-frame]");
          return frame?.dataset.kitState === "ready";
        });
        const iframeBeforeClicks = await page.evaluate(
          () =>
            new Promise<{ x: number; y: number; w: number; h: number } | null>((done) =>
              requestAnimationFrame(() =>
                requestAnimationFrame(() => {
                  const r = document
                    .querySelector("cc-page")
                    ?.shadowRoot?.querySelector("iframe[data-cc-frame]")
                    ?.getBoundingClientRect();
                  done(r ? { x: r.left, y: r.top, w: r.width, h: r.height } : null);
                }),
              ),
            ),
        );
        const frame = page.frames().find((f) => f !== page.mainFrame())!;

        const collectCustomAnswerSnapshot = async (isCancelled: () => boolean) => {
          if (isCancelled()) return null;
          const frameDetached = frame.isDetached();
          const parent = await page
            .evaluate(() => {
              const w = window as unknown as {
                answers?: unknown[];
                batchAnswers?: unknown[];
                answerMsgs?: unknown;
                pointer?: unknown[];
              };
              const iframe = document
                .querySelector("cc-page")
                ?.shadowRoot?.querySelector<HTMLIFrameElement>("iframe[data-cc-frame]");
              return {
                answers: Array.isArray(w.answers) ? w.answers.length : -1,
                batchAnswers: Array.isArray(w.batchAnswers) ? w.batchAnswers.length : -1,
                hostKitState: iframe?.dataset.kitState ?? "missing",
                answerMsgs: w.answerMsgs ?? null,
                pointer: w.pointer ?? null,
              };
            })
            .catch(() => null);
          if (isCancelled()) return null;
          const frameDiag = frameDetached
            ? null
            : await frame
                .evaluate(() => {
                  const fw = window as unknown as { __clicks?: unknown; __pointer?: unknown[] };
                  const readBtn = (id: string) => {
                    const btn = document.getElementById(id) as HTMLButtonElement | null;
                    if (!btn) return { present: false, visible: false, disabled: false };
                    const r = btn.getBoundingClientRect();
                    return { present: true, visible: r.width > 0 && r.height > 0, disabled: btn.disabled };
                  };
                  return {
                    buttons: { cAns: readBtn("c-ans"), cBatch: readBtn("c-batch") },
                    clicks: fw.__clicks ?? null,
                    pointer: fw.__pointer ?? null,
                  };
                })
                .catch(() => null);
          if (isCancelled()) return null;
          return { frameDetached, parent, frame: frameDiag };
        };

        const POINTER_READY_RESERVE_MS = 7_000;
        const readyDeadline = testStartedAt + CARD_RENDERER_BUDGET_MS - POINTER_READY_RESERVE_MS;
        const remainingReady = () => Math.ceil(readyDeadline - performance.now());
        const ansLocator = frame.locator("#c-ans");
        let pointerReady = false;
        const scrollTimeout = remainingReady();
        if (scrollTimeout > 0 && !frame.isDetached()) {
          await ansLocator.scrollIntoViewIfNeeded({ timeout: scrollTimeout }).catch(() => {});
          const initialMoves = frame.isDetached()
            ? null
            : await frame
                .evaluate(() => (window as unknown as { __ansPointerMoves?: number }).__ansPointerMoves ?? 0)
                .catch(() => null);
          for (let attempt = 0; initialMoves !== null && !frame.isDetached(); attempt += 1) {
            const boxTimeout = remainingReady();
            if (boxTimeout <= 0) break;
            const box = await ansLocator.boundingBox({ timeout: boxTimeout }).catch(() => null);
            if (box && box.width > 0 && box.height > 0) {
              const dx = box.width >= 4 ? (attempt % 2 === 0 ? -1 : 1) : 0;
              const dy = dx === 0 && box.height >= 4 ? (attempt % 2 === 0 ? -1 : 1) : 0;
              await page.mouse.move(box.x + box.width / 2 + dx, box.y + box.height / 2 + dy);
            }
            const probeTimeout = remainingReady();
            if (probeTimeout <= 0) break;
            const probe = await frame
              .waitForFunction(
                ({ before, probeId }: { before: number; probeId: number }) => {
                  const w = window as unknown as { __ansPointerMoves?: number; __probeId?: number };
                  if ((w.__ansPointerMoves ?? 0) > before) return "ready";
                  if (w.__probeId === probeId) return "retry";
                  w.__probeId = probeId;
                  return false;
                },
                { before: initialMoves, probeId: attempt },
                { polling: "raf", timeout: probeTimeout },
              )
              .then(async (handle) => {
                try {
                  return await handle.jsonValue();
                } finally {
                  await handle.dispose().catch(() => {});
                }
              })
              .catch(() => null);
            if (probe === "ready") {
              pointerReady = true;
              break;
            }
            if (probe === null) break;
          }
        }
        if (!pointerReady) {
          throw new Error(
            `Custom frame #c-ans did not observe a fresh trusted pointermove before click (${Math.round(performance.now() - testStartedAt)}ms elapsed)`,
          );
        }

        const ansStart = Date.now();
        await frame.locator("#c-ans").click();
        const ansEnd = Date.now();
        await frame.locator("#c-batch").click();
        const batchEnd = Date.now();
        const phases = { ans: [ansStart, ansEnd], batch: [ansEnd, batchEnd] };
        const elapsedMs = performance.now() - testStartedAt;
        const remainingWaitMs = CARD_RENDERER_BUDGET_MS - elapsedMs;
        if (remainingWaitMs <= 0) {
          throw new Error(
            `Custom frame answer wait budget exhausted (${Math.round(elapsedMs)}ms >= ${CARD_RENDERER_BUDGET_MS}ms)`,
          );
        }
        const snapshotState = { done: false };
        const snapshotTimer = setTimeout(() => {
          if (snapshotState.done) return;
          waitHandle.task = collectCustomAnswerSnapshot(() => snapshotState.done)
            .then((snapshot) => {
              if (snapshotState.done || !snapshot) return;
              const missing = !snapshot.parent
                ? ["unknown"]
                : [
                    ...(snapshot.parent.answers < 1 ? ["answers"] : []),
                    ...(snapshot.parent.batchAnswers < 1 ? ["batchAnswers"] : []),
                  ];
              console.error(
                `[live-5s-snapshot] custom frame answer wait still pending at 5s; missing=${missing.join(",") || "none"} ` +
                  `frameDetached=${snapshot.frameDetached} browser=${JSON.stringify(browser.version())} ` +
                  `phases=${JSON.stringify(phases)} iframeBeforeClicks=${JSON.stringify(iframeBeforeClicks)} ` +
                  `parent=${JSON.stringify(snapshot.parent)} frame=${JSON.stringify(snapshot.frame)}`,
              );
            })
            .catch(() => {});
        }, 5_000);
        try {
          await page.waitForFunction(
            () => {
              const w = window as unknown as { answers: unknown[]; batchAnswers: unknown[] };
              return w.answers.length >= 1 && w.batchAnswers.length >= 1;
            },
            undefined,
            { timeout: Math.ceil(remainingWaitMs) },
          );
        } finally {
          snapshotState.done = true;
          clearTimeout(snapshotTimer);
        }

        const customAndCleared = await page.evaluate(() => {
          const w = window as unknown as { answers: unknown[]; batchAnswers: unknown[] };
          const el = document.querySelector("cc-page") as HTMLElement & { cardRenderer: unknown };
          el.cardRenderer = null;
          const root = el.shadowRoot!;
          return {
            answers: w.answers,
            batchAnswers: w.batchAnswers,
            focusCardsAfterClear: root.querySelectorAll(".cc-focus-card").length,
            hostElsAfterClear: el.querySelectorAll(".cc-card-host").length,
          };
        });

        expect(customAndCleared.answers).toEqual([{ card: "dec-401", label: "Adopt Verus", fromCustom: true }]);
        expect(customAndCleared.batchAnswers).toEqual([
          { picks: [{ card: "dec-401", label: "Adopt Verus" }], fromCustom: true },
        ]);
        expect(customAndCleared.focusCardsAfterClear).toBe(4);
        expect(customAndCleared.hostElsAfterClear).toBe(0);
      } finally {
        try {
          await context.close();
        } finally {
          if (waitHandle.task) await waitHandle.task;
        }
      }
    },
    CARD_RENDERER_BUDGET_MS + 5_000,
  );

  test(
    "renders two options blocks sharing an id and card into distinct host slots without blanking either",
    async () => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const page = await context.newPage();
      await page.goto(server.url, { waitUntil: "load" });
      await page.waitForFunction(() => Boolean(customElements.get("cc-page")));

      const doc: PageDoc = {
        title: "Duplicate Options Slot Test",
        blocks: [
          {
            kind: "options",
            id: "shared-opt",
            card: "shared-card",
            title: "First policy",
            options: [{ label: "Alpha" }, { label: "Beta" }],
          },
          {
            kind: "options",
            id: "shared-opt",
            card: "shared-card",
            title: "Second policy",
            options: [{ label: "Gamma" }, { label: "Delta" }],
          },
        ],
      };

      const res = await page.evaluate((doc) => {
        const el = document.querySelector("cc-page") as HTMLElement & {
          doc: unknown;
          updateRows: (scope: string, patch: unknown) => void;
          cardRenderer: ((card: { title: string }, host: HTMLElement) => void) | null;
        };
        el.cardRenderer = (card, host) => {
          const box = document.createElement("article");
          box.className = "dup-opt-card";
          box.textContent = card.title;
          host.appendChild(box);
        };
        el.doc = doc;

        const readSlots = () => {
          const slots = Array.from(el.shadowRoot!.querySelectorAll<HTMLSlotElement>("slot.cc-card-slot"));
          return slots.map((slot) => {
            const assigned = slot.assignedElements();
            const rect = assigned[0]?.getBoundingClientRect();
            return {
              name: slot.name,
              assignedCount: assigned.length,
              text: assigned[0]?.textContent ?? "",
              visible: Boolean(rect && rect.width > 0 && rect.height > 0),
            };
          });
        };

        const before = readSlots();
        el.updateRows("all", {});
        const after = readSlots();
        return { before, after, hostCount: el.querySelectorAll(".cc-card-host").length };
      }, doc);

      expect(res.hostCount).toBe(2);
      expect(res.before).toHaveLength(2);
      expect(res.before[0]!.name).not.toBe(res.before[1]!.name);
      expect(res.before.map((s) => s.assignedCount)).toEqual([1, 1]);
      expect(res.before.map((s) => s.text)).toEqual(["First policy", "Second policy"]);
      expect(res.before.map((s) => s.visible)).toEqual([true, true]);
      expect(res.after.map((s) => s.text)).toEqual(["First policy", "Second policy"]);
      expect(res.after.map((s) => s.assignedCount)).toEqual([1, 1]);
      await context.close();
    },
    20_000,
  );

  test(
    "cards block items filter matches .card only when cardRenderer is set",
    async () => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const page = await context.newPage();
      await page.goto(server.url, { waitUntil: "load" });
      await page.waitForFunction(() => Boolean(customElements.get("cc-page")));

      const doc: PageDoc = {
        title: "Card Filter Hook Test",
        blocks: [
          {
            kind: "cards",
            id: "cards-by-card-id",
            title: "Cards filtered by card id",
            scope: "lane:filter-test",
            items: ["card-dec-1", "tap:pr-1"],
          },
        ],
      };

      const rows = {
        "lane:filter-test": {
          decisions: [
            {
              id: "dec-1",
              card: "card-dec-1",
              title: "Pick storage engine",
              options: ["SQLite", "Postgres"],
            },
          ],
          prs: [
            {
              id: "pr-1",
              key: "repo#1",
              card: "tap:pr-1",
              title: "Add card hook",
            },
          ],
        },
      };

      const res = await page.evaluate(
        ({ doc, rows }) => {
          const el = document.querySelector("cc-page") as HTMLElement & {
            doc: unknown;
            rows: unknown;
            cardRenderer: ((card: { kind: string; id: string; blockKind: string; title: string }, host: HTMLElement) => void) | null;
          };
          el.rows = rows;
          el.doc = doc;

          const root = el.shadowRoot!;
          const cardsSection = () => root.querySelector('[data-key="cards-by-card-id"]')!;

          const withoutHook = {
            cardsFocusCount: cardsSection().querySelectorAll(".cc-focus-card").length,
            cardsEmpty: Boolean(cardsSection().querySelector(".cc-empty")),
          };

          const rendered: string[] = [];
          el.cardRenderer = (card, host) => {
            rendered.push(`${card.blockKind}:${card.kind}:${card.id}`);
            const box = document.createElement("div");
            box.textContent = card.title;
            host.appendChild(box);
          };

          const withHook = {
            cardsSlotCount: cardsSection().querySelectorAll("slot.cc-card-slot").length,
            cardsEmpty: Boolean(cardsSection().querySelector(".cc-empty")),
            rendered: [...rendered],
          };

          el.cardRenderer = null;
          const afterClear = {
            cardsFocusCount: cardsSection().querySelectorAll(".cc-focus-card").length,
            cardsEmpty: Boolean(cardsSection().querySelector(".cc-empty")),
          };

          return { withoutHook, withHook, afterClear };
        },
        { doc, rows },
      );

      expect(res.withoutHook).toEqual({
        cardsFocusCount: 0,
        cardsEmpty: true,
      });
      expect(res.withHook.cardsSlotCount).toBe(2);
      expect(res.withHook.cardsEmpty).toBe(false);
      expect(res.withHook.rendered).toEqual([
        "cards:decision:dec-1",
        "cards:pr:pr-1",
      ]);
      expect(res.afterClear).toEqual({
        cardsFocusCount: 0,
        cardsEmpty: true,
      });
      await context.close();
    },
    20_000,
  );

  test(
    "mounts arch-map inside shadow root for diagram arch blocks, applies shadow CSS, and preserves state across updateRows",
    async () => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const page = await context.newPage();
      await page.goto(server.url, { waitUntil: "load" });
      await page.waitForFunction(() => Boolean(customElements.get("cc-page")));

      const archDoc = shop as ArchDoc;
      const doc: PageDoc = {
        title: "Arch Shadow Mount Test",
        blocks: [
          { kind: "diagram", id: "arch-obj", title: "Object arch", arch: archDoc },
          { kind: "diagram", id: "arch-two", title: "Second arch", arch: archDoc },
        ],
      };

      await page.evaluate((d) => {
        const el = document.querySelector("cc-page") as HTMLElement & { doc: unknown };
        el.doc = d;
      }, doc);

      await page.waitForFunction(() => {
        const root = document.querySelector("cc-page")?.shadowRoot;
        if (!root) return false;
        const hosts = Array.from(root.querySelectorAll<HTMLElement>("[data-cc-arch-key]"));
        return hosts.length === 2 && hosts.every((h) => h.dataset.archState === "ready");
      });

      const mounted = await page.evaluate(() => {
        const el = document.querySelector("cc-page") as HTMLElement & {
          doc: unknown;
          updateRows: (scope: string, patch: unknown) => void;
        };
        const root = el.shadowRoot!;
        const hosts = Array.from(root.querySelectorAll<HTMLElement>("[data-cc-arch-key]"));
        const firstHost = hosts[0]!;
        const firstArch = firstHost.querySelector<HTMLElement>(".arch")!;
        const firstSmap = firstHost.querySelector<HTMLElement>(".smap")!;
        const storyChip = firstHost.querySelector<HTMLButtonElement>('.smap-chips .smap-chip[data-s="search-catches-up"]')!;
        storyChip.click();

        el.updateRows("all", {
          tasks: [{ id: "t1", title: "Unrelated update", role: "Builder", state: "working" }],
        });

        return {
          hostCount: hosts.length,
          archCount: root.querySelectorAll(".arch").length,
          smapCount: root.querySelectorAll(".smap").length,
          keyCount: root.querySelectorAll(".arch-key").length,
          legacyCount: root.querySelectorAll(".cc-arch-wrap, [data-arch-node]").length,
          archCssInShadow: Boolean(root.getElementById("arch-css")),
          smapCssInShadow: Boolean(root.getElementById("smap-css")),
          archCssInHead: Boolean(document.getElementById("arch-css")),
          smapCssInHead: Boolean(document.getElementById("smap-css")),
          archDisplay: getComputedStyle(firstArch).display,
          archBorderStyle: getComputedStyle(firstArch).borderTopStyle,
          smapDisplay: getComputedStyle(firstSmap).display,
          preservedNode: firstHost.querySelector(".arch") === firstArch,
          storyStillPressed: firstHost.querySelector<HTMLButtonElement>('.smap-chips .smap-chip[data-s="search-catches-up"]')?.getAttribute("aria-pressed"),
          archStateAfterPatch: firstHost.dataset.archState,
        };
      });

      expect(mounted.hostCount).toBe(2);
      expect(mounted.archCount).toBe(2);
      expect(mounted.smapCount).toBe(2);
      expect(mounted.keyCount).toBe(2);
      expect(mounted.legacyCount).toBe(0);
      expect(mounted.archCssInShadow).toBe(true);
      expect(mounted.smapCssInShadow).toBe(true);
      expect(mounted.archCssInHead).toBe(false);
      expect(mounted.smapCssInHead).toBe(false);
      expect(mounted.archDisplay).toBe("grid");
      expect(mounted.archBorderStyle).toBe("solid");
      expect(mounted.smapDisplay).toBe("grid");
      expect(mounted.preservedNode).toBe(true);
      expect(mounted.storyStillPressed).toBe("true");
      expect(mounted.archStateAfterPatch).toBe("ready");

      const afterClear = await page.evaluate(() => {
        const el = document.querySelector("cc-page") as HTMLElement & { doc: unknown };
        el.doc = null;
        return el.shadowRoot!.querySelectorAll("[data-cc-arch-key], .arch").length;
      });
      expect(afterClear).toBe(0);

      await context.close();
    },
    20_000,
  );

  test(
    "built-in flowchart/DOT rendering draws without visualRenderer, pans wide flows, preserves fallbacks and explicit hooks, and leaves arch to arch-map",
    async () => {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
      const page = await context.newPage();
      await page.goto(server.url, { waitUntil: "load" });
      await page.waitForFunction(() => Boolean(customElements.get("cc-page")));

      const doc: PageDoc = {
        title: "Host Diagram Test",
        blocks: [
          {
            kind: "diagram",
            id: "flow",
            title: "Flow",
            caption: "Five stages",
            source: "flowchart LR\n  a[Ingest] --> b[Validate] --> c[Batch] --> d[Flush] --> e[Archive]",
          },
          { kind: "diagram", id: "dot", format: "dot", source: "digraph { a -> b }", caption: "Two steps" },
          { kind: "diagram", id: "seq", format: "mermaid", source: "sequenceDiagram\n  Alice->>Bob: Ping" },
          { kind: "diagram", id: "arch", arch: shop as ArchDoc },
        ],
      };

      const res = await page.evaluate(async (d) => {
        const el = document.querySelector("cc-page") as HTMLElement & {
          doc: unknown;
          visualRenderer: ((host: HTMLElement, kind: string, source: string) => boolean) | null;
        };
        el.doc = d;
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        const root = el.shadowRoot!;
        const flowFig = root.querySelector<HTMLElement>('[data-cc-visual-key="flow"]')!;
        const dotFig = root.querySelector<HTMLElement>('[data-cc-visual-key="dot"]')!;
        const seqFig = root.querySelector<HTMLElement>('[data-cc-visual-key="seq"]')!;
        const flowTrack = flowFig.querySelector<HTMLElement>("[data-cc-scroll-track]");
        const flowBox = flowFig.querySelector<HTMLElement>("[data-cc-scroll-box]");
        const builtIn = {
          flowSvg: Boolean(flowFig.querySelector("svg.cc-flow-svg")),
          flowLabel: flowFig.querySelector("svg.cc-flow-svg")?.getAttribute("aria-label") ?? "",
          dotSvg: Boolean(dotFig.querySelector("svg.cc-flow-svg")),
          dotLabel: dotFig.querySelector("svg.cc-flow-svg")?.getAttribute("aria-label") ?? "",
          dotCaption: dotFig.querySelector("figcaption")?.textContent ?? "",
          seqFallback: seqFig.querySelector(".cc-code-lang")?.textContent ?? "",
          seqHasSvg: Boolean(seqFig.querySelector("svg")),
          archHosts: root.querySelectorAll("[data-cc-arch-key]").length,
          panScrollable: Boolean(flowTrack && flowTrack.scrollWidth > flowTrack.clientWidth),
          panHint: flowBox?.dataset.scrollRight ?? "",
          pageOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        };

        el.visualRenderer = (host, kind) => {
          if (kind !== "mermaid") return false;
          host.replaceChildren(Object.assign(document.createElement("div"), { className: "host-partial", textContent: kind }));
          return true;
        };
        const partial = {
          flowHost: Boolean(root.querySelector('[data-cc-visual-key="flow"] .host-partial')),
          dotBuiltIn: Boolean(root.querySelector('[data-cc-visual-key="dot"] svg.cc-flow-svg')),
        };

        const calls: Array<{ key: string; kind: string; source: string }> = [];
        el.visualRenderer = (host, kind, source) => {
          calls.push({ key: host.dataset.ccVisualKey ?? "", kind, source });
          host.replaceChildren(Object.assign(document.createElement("div"), { className: "host-drawn", textContent: kind }));
          return true;
        };
        return { builtIn, partial, calls, drawn: root.querySelectorAll(".host-drawn").length };
      }, doc);

      expect(res.builtIn).toEqual({
        flowSvg: true,
        flowLabel: "Flow",
        dotSvg: true,
        dotLabel: "Two steps",
        dotCaption: "Two steps",
        seqFallback: "mermaid",
        seqHasSvg: false,
        archHosts: 1,
        panScrollable: true,
        panHint: "1",
        pageOverflow: false,
      });
      expect(res.partial).toEqual({ flowHost: true, dotBuiltIn: true });
      expect(res.calls).toEqual([
        {
          key: "flow",
          kind: "mermaid",
          source: "flowchart LR\n  a[Ingest] --> b[Validate] --> c[Batch] --> d[Flush] --> e[Archive]",
        },
        { key: "dot", kind: "dot", source: "digraph { a -> b }" },
        { key: "seq", kind: "mermaid", source: "sequenceDiagram\n  Alice->>Bob: Ping" },
      ]);
      expect(res.drawn).toBe(3);
      await context.close();
    },
    20_000,
  );

  test(
    "Mermaid, DOT, and chart visuals reuse the photo lightbox control, enlarge readably at 390px and 1280px, close on Escape, and keep shortcuts suppressed while open",
    async () => {
      const doc: PageDoc = {
        title: "Enlargeable Visuals Test",
        blocks: [
          {
            kind: "options",
            id: "pick",
            card: "dec-visual-zoom",
            options: [{ label: "Ship" }, { label: "Hold" }],
          },
          {
            kind: "diagram",
            id: "flow-zoom",
            title: "Harbour relay",
            caption: "Hourly retry loop.",
            source:
              "flowchart LR\n  buoy[Harbour buoy] -->|hourly| queue[Report queue] --> almanac[(Tide almanac)]\n  queue -.->|retry a missed hour| buoy",
          },
          {
            kind: "diagram",
            id: "dot-zoom",
            format: "dot",
            source: 'digraph G { a [label="Ingest"]; b [label="Archive"]; a -> b [label="flush"]; }',
            caption: "Two-step archive path.",
          },
          {
            kind: "chart",
            id: "chart-zoom",
            title: "Stage timing",
            chartType: "bar",
            data: [
              { x: "Read", y: 12 },
              { x: "Verify", y: 28 },
              { x: "Write", y: 19 },
            ],
            caption: "Median milliseconds per stage.",
          },
          {
            kind: "diagram",
            id: "seq-fallback",
            format: "mermaid",
            source: "sequenceDiagram\n  Client->>Server: Ping",
          },
        ],
      };

      for (const [width, height] of [
        [390, 844],
        [1280, 900],
      ] as const) {
        const context = await browser.newContext({ viewport: { width, height } });
        const page = await context.newPage();
        await page.goto(server.url, { waitUntil: "load" });
        await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
        await page.evaluate((d) => {
          const w = window as unknown as { zoomAnswers: unknown[] };
          w.zoomAnswers = [];
          const el = document.querySelector("cc-page") as HTMLElement & { doc: unknown };
          el.addEventListener("cc-answer", (e) => w.zoomAnswers.push((e as CustomEvent).detail));
          el.doc = d;
        }, doc);
        await page.evaluate(
          () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))),
        );

        const nonZoom = await page.evaluate(() => {
          const root = document.querySelector("cc-page")!.shadowRoot!;
          return {
            seqTrigger: Boolean(root.querySelector('[data-cc-visual-key="seq-fallback"] .cc-image-trigger')),
          };
        });
        expect(nonZoom.seqTrigger).toBe(false);

        for (const spec of [
          { key: "flow-zoom", expectedLabel: "Inspect diagram: Harbour relay", expectedCaption: "Hourly retry loop.", minNatW: 600 },
          { key: "dot-zoom", expectedLabel: "Inspect diagram: Two-step archive path.", expectedCaption: "Two-step archive path.", minNatW: 350 },
          { key: "chart-zoom", expectedLabel: "Inspect chart: Median milliseconds per stage.", expectedCaption: "Median milliseconds per stage.", minNatW: 560 },
        ]) {
          const before = await page.evaluate((key) => {
            const root = document.querySelector("cc-page")!.shadowRoot!;
            const fig = root.querySelector<HTMLElement>(`[data-cc-visual-key="${key}"]`)!;
            const trigger = fig.querySelector<HTMLButtonElement>("button.cc-image-trigger[data-cc-zoom-visual]")!;
            const svg = trigger.querySelector<SVGSVGElement>("svg")!;
            const inlineW = svg.getBoundingClientRect().width;
            const ariaLabel = trigger.getAttribute("aria-label") ?? "";
            trigger.click();
            const dialog = root.querySelector<HTMLDialogElement>("dialog.cc-lightbox")!;
            const lbSvg = dialog.querySelector<SVGSVGElement>(".cc-lightbox-stage svg")!;
            const stage = dialog.querySelector<HTMLElement>(".cc-lightbox-stage")!;
            const ids = Array.from(root.querySelectorAll("[id]")).map((n) => n.id);
            return {
              ariaLabel,
              inlineW,
              opened: dialog.open,
              enlargedW: lbSvg.getBoundingClientRect().width,
              caption: dialog.querySelector(".cc-lightbox-caption")?.textContent ?? "",
              duplicateIds: ids.length - new Set(ids).size,
              dialogFits: dialog.getBoundingClientRect().right <= window.innerWidth + 1,
              stageScrollable: stage.scrollWidth > stage.clientWidth,
              pageOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          }, spec.key);

          expect(before.ariaLabel).toBe(spec.expectedLabel);
          expect(before.opened).toBe(true);
          expect(before.caption).toBe(spec.expectedCaption);
          expect(before.duplicateIds).toBe(0);
          expect(before.dialogFits).toBe(true);
          expect(before.pageOverflow).toBe(false);
          expect(before.enlargedW).toBeGreaterThanOrEqual(spec.minNatW - 1);
          if (width === 390) {
            expect(before.enlargedW).toBeGreaterThan(before.inlineW);
            expect(before.stageScrollable).toBe(true);
          } else if (spec.key !== "chart-zoom") {
            expect(before.enlargedW).toBeGreaterThan(before.inlineW);
          }

          await page.keyboard.press("1");
          const duringOpen = await page.evaluate(() => (window as unknown as { zoomAnswers: unknown[] }).zoomAnswers.length);
          expect(duringOpen).toBe(0);

          if (spec.key === "dot-zoom") {
            await page.evaluate(() => {
              document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>(".cc-lightbox-close")!.click();
            });
          } else {
            await page.keyboard.press("Escape");
          }

          await page.waitForFunction((key) => {
            const root = document.querySelector("cc-page")?.shadowRoot;
            const dialog = root?.querySelector<HTMLDialogElement>("dialog.cc-lightbox");
            const trigger = root?.querySelector<HTMLButtonElement>(`[data-cc-visual-key="${key}"] button[data-cc-zoom-visual]`);
            return Boolean(dialog && !dialog.open && trigger && root?.activeElement === trigger);
          }, spec.key);
          const closed = await page.evaluate(() => !document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLDialogElement>("dialog.cc-lightbox")!.open);
          expect(closed).toBe(true);
        }

        await page.keyboard.press("1");
        const afterClose = await page.evaluate(() => (window as unknown as { zoomAnswers: unknown[] }).zoomAnswers.length);
        expect(afterClose).toBe(1);
        await context.close();
      }
    },
    30_000,
  );

  test(
    "visualRenderer draws source diagrams nested inside change PR cards and leaves arch diagrams to arch-map",
    async () => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const page = await context.newPage();
      await page.goto(server.url, { waitUntil: "load" });
      await page.waitForFunction(() => Boolean(customElements.get("cc-page")));

      const doc: PageDoc = {
        title: "PR Card Diagram Renderer Test",
        blocks: [
          {
            kind: "change",
            id: "pr-diag",
            repo: "acme/shop",
            number: 9801,
            title: "Extract WAL",
            diagrams: [
              { title: "Arch", arch: shop as ArchDoc },
              { title: "Flow", format: "mermaid", source: "flowchart LR\n  X --> Y" },
            ],
          },
        ],
      };

      const res = await page.evaluate((d) => {
        const el = document.querySelector("cc-page") as HTMLElement & {
          doc: unknown;
          visualRenderer: ((host: HTMLElement, kind: string, source: string) => boolean) | null;
        };
        const calls: Array<{ kind: string; source: string }> = [];
        el.visualRenderer = (host, kind, source) => {
          calls.push({ kind, source });
          host.replaceChildren(Object.assign(document.createElement("div"), { className: "pr-host-drawn", textContent: kind }));
          return true;
        };
        el.doc = d;
        const root = el.shadowRoot!;
        return {
          calls,
          drawn: root.querySelectorAll(".pr-host-drawn").length,
          archHosts: root.querySelectorAll("[data-cc-arch-key]").length,
        };
      }, doc);

      expect(res.calls).toEqual([{ kind: "mermaid", source: "flowchart LR\n  X --> Y" }]);
      expect(res.drawn).toBe(1);
      expect(res.archHosts).toBe(1);
      await context.close();
    },
    20_000,
  );

  test(
    "passes arbitrary host row keys through to custom frames from all, scope, and block id",
    async () => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const page = await context.newPage();
      await page.goto(server.url, { waitUntil: "load" });
      await page.waitForFunction(() => Boolean(customElements.get("cc-page")));

      const doc: PageDoc = {
        title: "Host Row Keys Test",
        blocks: [
          {
            kind: "custom",
            id: "b0",
            height: 80,
            html: '<div id="out"></div>',
            code: `
              const out = document.getElementById("out");
              kit.live((rows) => {
                const total = rows.ledger ? rows.ledger.total : "none";
                const tag = rows.tag || "";
                kit.patch(out, '<span id="total">' + total + '</span>:<span id="tag">' + tag + '</span>');
              });
            `,
          },
        ],
      };

      await page.evaluate((doc) => {
        const el = document.querySelector("cc-page") as HTMLElement & {
          doc: unknown;
          rows: unknown;
        };
        el.rows = {
          all: { tag: "global", ledger: { total: 10 } },
          b0: { ledger: { total: 961.5 } },
        };
        el.doc = doc;
      }, doc);

      await page.waitForFunction(() => {
        const frame = document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLIFrameElement>("iframe[data-cc-frame]");
        return frame?.dataset.kitState === "ready";
      });

      const frame = page.frames().find((f) => f !== page.mainFrame())!;
      expect(await frame.locator("#total").textContent()).toBe("961.5");
      expect(await frame.locator("#tag").textContent()).toBe("global");

      await page.evaluate(() => {
        const el = document.querySelector("cc-page") as HTMLElement & {
          updateRows: (scope: string, patch: unknown) => void;
        };
        el.updateRows("b0", { ledger: { total: 1024.25 } });
      });

      await frame.waitForFunction(() => document.getElementById("total")?.textContent === "1024.25");
      await context.close();
    },
    20_000,
  );

  test(
    "text blocks draw as unframed page prose while exhibit blocks keep their frames",
    async () => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const page = await context.newPage();
      await page.goto(server.url, { waitUntil: "load" });
      await page.waitForFunction(() => Boolean(customElements.get("cc-page")));

      const doc: PageDoc = {
        title: "Narrative Around Exhibits",
        blocks: [
          { kind: "text", id: "t1", title: "Opening", text: "First paragraph of the story." },
          {
            kind: "compare",
            id: "cmp",
            title: "Options",
            options: [{ title: "A" }, { title: "B" }],
          },
          { kind: "diagram", id: "diag", source: "flowchart LR\n  A --> B" },
          { kind: "table", id: "tbl", columns: ["Name"], rows: [["One"]] },
          { kind: "custom", id: "cust", height: 80, html: "<div>widget</div>" },
          { kind: "risk", id: "rsk", title: "Caveat", text: "Check rollout order." },
          { kind: "cards", id: "cds", scope: "lane:shopdb-v2" },
        ],
      };

      const styles = await page.evaluate(
        ({ doc, rows }) => {
          const el = document.querySelector("cc-page") as HTMLElement & { doc: unknown; rows: unknown };
          el.rows = rows;
          el.doc = doc;
          const root = el.shadowRoot!;
          const read = (sel: string) => {
            const s = getComputedStyle(root.querySelector<HTMLElement>(sel)!);
            return {
              border: s.borderTopStyle,
              padding: s.paddingTop,
              background: s.backgroundColor,
              shadow: s.boxShadow,
            };
          };
          return {
            text: read('[data-key="t1"]'),
            compare: read('[data-key="cmp"]'),
            diagram: read('[data-key="diag"]'),
            table: read('[data-key="tbl"]'),
            custom: read('[data-key="cust"]'),
            riskInner: read('[data-key="rsk"] .cc-risk'),
            cards: read('[data-key="cds"]'),
          };
        },
        { doc, rows: SHARED_ROWS },
      );

      expect(styles.text).toEqual({
        border: "none",
        padding: "0px",
        background: "rgba(0, 0, 0, 0)",
        shadow: "none",
      });
      for (const exhibit of [styles.compare, styles.diagram, styles.table, styles.custom, styles.riskInner, styles.cards]) {
        expect(exhibit.border).toBe("solid");
        expect(exhibit.padding).not.toBe("0px");
        expect(exhibit.background).not.toBe("rgba(0, 0, 0, 0)");
      }
      await context.close();
    },
    20_000,
  );

  test(
    "live run block refetches steps from loaded count on host frame updates while fold is open, and stops once finished",
    async () => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const page = await context.newPage();
      await page.goto(server.url, { waitUntil: "load" });
      await page.waitForFunction(() => Boolean(customElements.get("cc-page")));

      const doc: PageDoc = {
        title: "Live Run Steps Test",
        blocks: [{ kind: "run", id: "live-run-block", run: "live-1" }],
      };

      await page.evaluate(
        ({ doc, now }) => {
          const w = window as unknown as {
            calls: Array<{ runId: string; after?: number }>;
            allSteps: Array<{ id: string; tool: string; arg?: string; description?: string; ok?: boolean }>;
          };
          w.calls = [];
          w.allSteps = [{ id: "st-1", tool: "read", arg: "src/index.ts", ok: true }];

          const el = document.querySelector("cc-page") as HTMLElement & {
            doc: unknown;
            rows: unknown;
            now: number;
            loadSteps: ((runId: string, after?: number) => Promise<{ steps: typeof w.allSteps }>) | null;
            updateRows: (scope: string, patch: unknown) => void;
          };
          el.now = now;
          el.loadSteps = async (runId, after) => {
            w.calls.push({ runId, after });
            return { steps: w.allSteps.slice(after ?? 0) };
          };
          el.rows = {
            all: {
              runs: [{ id: "live-1", role: "Worker", status: "working", started: now - 5_000 }],
            },
          };
          el.doc = doc;
          el.updateRows("all", {
            runs: [{ id: "live-1", role: "Worker", status: "working", started: now - 5_000 }],
          });
        },
        { doc, now: DEMO_NOW },
      );

      const closedCalls = await page.evaluate(() => (window as unknown as { calls: unknown[] }).calls.length);
      expect(closedCalls).toBe(0);

      await page.evaluate(() => {
        const root = document.querySelector("cc-page")!.shadowRoot!;
        root.querySelector<HTMLElement>('details[data-cc-steps-run="live-1"] > summary')!.click();
      });

      await page.waitForFunction(() => {
        const root = document.querySelector("cc-page")?.shadowRoot;
        return root?.querySelectorAll(".cc-run-steps > li").length === 1;
      });

      await page.evaluate((now) => {
        const w = window as unknown as {
          allSteps: Array<{ id: string; tool: string; arg?: string; description?: string; ok?: boolean }>;
        };
        w.allSteps.push({ id: "st-2", tool: "shell", description: "Run typecheck", arg: "bun run typecheck", ok: true });
        const el = document.querySelector("cc-page") as HTMLElement & {
          updateRows: (scope: string, patch: unknown) => void;
        };
        el.updateRows("all", {
          runs: [{ id: "live-1", role: "Worker", status: "working", started: now - 5_000 }],
        });
      }, DEMO_NOW);

      await page.waitForFunction(() => {
        const root = document.querySelector("cc-page")?.shadowRoot;
        return root?.querySelectorAll(".cc-run-steps > li").length === 2;
      });

      await page.evaluate((now) => {
        const w = window as unknown as {
          allSteps: Array<{ id: string; tool: string; arg?: string; description?: string; ok?: boolean }>;
        };
        w.allSteps.push({ id: "st-3", tool: "write", arg: "src/report.md", ok: true });
        const el = document.querySelector("cc-page") as HTMLElement & {
          updateRows: (scope: string, patch: unknown) => void;
        };
        el.updateRows("all", {
          runs: [{ id: "live-1", role: "Worker", status: "done", started: now - 5_000, finished: now, result: "All checks passed." }],
        });
      }, DEMO_NOW);

      await page.waitForFunction(() => {
        const root = document.querySelector("cc-page")?.shadowRoot;
        return root?.querySelectorAll(".cc-run-steps > li").length === 3;
      });

      const finalState = await page.evaluate(async (now) => {
        const el = document.querySelector("cc-page") as HTMLElement & {
          updateRows: (scope: string, patch: unknown) => void;
        };
        el.updateRows("all", {
          runs: [{ id: "live-1", role: "Worker", status: "done", started: now - 5_000, finished: now, result: "All checks passed." }],
        });
        await Promise.resolve();
        const root = el.shadowRoot!;
        const texts = Array.from(root.querySelectorAll(".cc-run-steps > li .cc-step-text")).map((n) => n.textContent);
        const w = window as unknown as { calls: Array<{ runId: string; after?: number }> };
        return { calls: w.calls, texts };
      }, DEMO_NOW);

      expect(finalState.calls).toEqual([
        { runId: "live-1", after: undefined },
        { runId: "live-1", after: 1 },
        { runId: "live-1", after: 2 },
      ]);
      expect(finalState.texts).toEqual([
        "Read src/index.ts",
        "Run typecheck",
        "Wrote src/report.md",
      ]);
      await context.close();
    },
    20_000,
  );

  test(
    "multi-day tasks timeline shows day-labeled axis ticks and tooltips without horizontal overflow",
    async () => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, timezoneId: "UTC" });
      const page = await context.newPage();
      await page.goto(server.url, { waitUntil: "load" });
      await page.waitForFunction(() => Boolean(customElements.get("cc-page")));

      const start = new Date(2026, 11, 2, 23, 33).getTime();
      const firstEnd = new Date(2026, 11, 3, 0, 33).getTime();
      const workStart = new Date(2026, 11, 9, 18, 0).getTime();
      const now = new Date(2026, 11, 9, 19, 4).getTime();
      const tasksDoc: PageDoc = {
        title: "Multi-day Tasks Test",
        blocks: [{ kind: "tasks", title: "Lane tasks", scope: "lane:multiday" }],
      };
      const tasks = [
        { id: "early", title: "Early task", role: "Operator", state: "done", started: start, finished: firstEnd, dollars: 1.5 },
        { id: "live", title: "Live task", role: "Builder", state: "working", started: workStart, dollars: 0.75 },
      ];

      await page.evaluate(
        ({ doc, tasks, now }) => {
          const el = document.querySelector("cc-page") as HTMLElement & { doc: unknown; rows: unknown; now: number };
          el.now = now;
          el.rows = { "lane:multiday": { tasks } };
          el.doc = doc;
        },
        { doc: tasksDoc, tasks, now },
      );

      const desktop = await page.evaluate(() => {
        const root = document.querySelector("cc-page")!.shadowRoot!;
        const ticks = Array.from(root.querySelectorAll(".cc-axis-ticks > span")).map((n) => n.textContent ?? "");
        const liveTitle = root.querySelector('[data-key="task-live"] .cc-task-bar-col')?.getAttribute("title") ?? "";
        const axis = root.querySelector<HTMLElement>(".cc-axis-ticks")!;
        return {
          ticks,
          liveTitle,
          axisOverflow: axis.scrollWidth > axis.clientWidth + 1,
          overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        };
      });

      expect(desktop.ticks).toHaveLength(4);
      expect(desktop.ticks[0]).toMatch(/^Dec 2, /);
      expect(desktop.ticks[1]).toMatch(/^Dec 5, /);
      expect(desktop.ticks[2]).toMatch(/^Dec 7, /);
      expect(desktop.ticks[3]).toBe("now");
      expect(desktop.liveTitle).toMatch(/^Dec 9, /);
      expect(desktop.liveTitle).toContain("–now");
      expect(desktop.axisOverflow).toBe(false);
      expect(desktop.overflow).toBe(false);

      await page.setViewportSize({ width: 390, height: 844 });
      const mobileOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      expect(mobileOverflow).toBe(false);
      await context.close();
    },
    20_000,
  );

  test(
    "inline arch maps with 5+ nodes preserve supplied badges, roles, notes, and labels with normal sizing and mobile readability",
    async () => {
      const designMap: ArchDoc = {
        arch: 1,
        name: "Checkout Redesign",
        title: "Orders commit before notification; payment retry policy is still open",
        groups: [
          { id: "edge", label: "Ingress", kind: "zone" },
          { id: "core", label: "Core Services", kind: "zone" },
        ],
        nodes: [
          { id: "client", kind: "actor", name: "Web Client", role: "Submits checkout requests" },
          { id: "gateway", kind: "service", name: "API Gateway", role: "Validates tokens and routes traffic", group: "edge", badges: [{ tone: "ok", text: "Settled" }] },
          { id: "orders", kind: "service", name: "Order Service", role: "Writes orders and schedules charge", group: "core", badges: [{ tone: "ok", text: "Settled" }] },
          { id: "ledger", kind: "store", name: "Order Ledger", role: "Durable order records", medium: "disk", tag: "PG", group: "core", critical: true, badges: [{ tone: "info", text: "v2 schema" }] },
          { id: "retry", kind: "worker", name: "Retry Worker", role: "Handles failed card charges", group: "core", lane: "background", status: "planned", badges: [{ tone: "ask", text: "Open" }] },
          { id: "billing", kind: "external", name: "Card Processor", role: "Authorizes and captures payments", badges: [{ tone: "warn", text: "Rate limit" }] },
        ],
        edges: [
          { from: "client", to: "gateway", kind: "sync", label: "POST /checkout" },
          { from: "gateway", to: "orders", kind: "sync", label: "place order" },
          { from: "orders", to: "ledger", kind: "sync", label: "commit row" },
          { from: "orders", to: "billing", kind: "sync", label: "charge card" },
          { from: "orders", to: "retry", kind: "async", label: "enqueue retry" },
          { from: "retry", to: "billing", kind: "async", label: "retry charge" },
        ],
        notes: [
          { on: "orders", text: "Idempotency key required on every write" },
          { on: "retry", text: "Backoff cap still undecided" },
          { edge: { from: "orders", to: "ledger" }, text: "Single ACID transaction" },
        ],
      };

      const smallMap: ArchDoc = {
        arch: 1,
        name: "Small Map",
        title: "Simple three-node map",
        nodes: [
          { id: "user", kind: "actor", name: "User", role: "Sends requests" },
          { id: "api", kind: "service", name: "API", role: "Processes requests", badges: [{ tone: "ok", text: "Settled" }] },
          { id: "db", kind: "store", name: "DB", role: "Stores state", medium: "disk", badges: [{ tone: "ask", text: "Open" }] },
        ],
        edges: [
          { from: "user", to: "api", kind: "sync", label: "HTTP" },
          { from: "api", to: "db", kind: "sync", label: "SQL" },
        ],
        notes: [{ on: "db", text: "SQLite vs Postgres open" }],
      };

      const doc: PageDoc = {
        title: "Inline Architecture Maps",
        blocks: [
          { kind: "diagram", id: "design", title: "Design map", arch: designMap },
          { kind: "diagram", id: "small", title: "Small map", arch: smallMap },
          { kind: "diagram", id: "bookshop", title: "Bookshop", arch: shop as ArchDoc },
        ],
      };

      for (const viewport of [
        { width: 1280, height: 900 },
        { width: 900, height: 900 },
        { width: 390, height: 844 },
      ]) {
        const context = await browser.newContext({ viewport, deviceScaleFactor: 2 });
        const page = await context.newPage();
        await page.goto(server.url, { waitUntil: "load" });
        await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
        await page.evaluate((d) => {
          (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = d;
        }, doc);
        await page.waitForFunction(() => {
          const root = document.querySelector("cc-page")?.shadowRoot;
          if (!root) return false;
          const hosts = Array.from(root.querySelectorAll<HTMLElement>("[data-cc-arch-key]"));
          return hosts.length === 3 && hosts.every((h) => h.dataset.archState === "ready");
        });

        const inspected = await page.evaluate(async () => {
          const root = document.querySelector("cc-page")!.shadowRoot!;
          const readHost = async (keyPrefix: string) => {
            const host = root.querySelector<HTMLElement>(`[data-cc-arch-key^="${keyPrefix}:"]`)!;
            const smap = host.querySelector<HTMLElement>(".smap")!;
            const bar = host.querySelector<HTMLElement>(".smap-bar")!;
            const glimpse = host.querySelector<HTMLElement>(".smap-glimpse")!;
            const canvas = host.querySelector<HTMLElement>(".smap-canvas")!;
            const svg = host.querySelector<SVGSVGElement>("svg.smap-svg")!;
            const shown = (el: Element) => {
              for (let n: Element | null = el; n && n !== svg; n = n.parentElement) {
                const cs = getComputedStyle(n);
                if (cs.display === "none" || cs.visibility === "hidden" || Number(cs.opacity) < 0.35) return false;
              }
              return true;
            };
            const joinText = (el: Element) =>
              Array.from(el.querySelectorAll("tspan"))
                .map((t) => t.textContent?.trim() ?? "")
                .filter(Boolean)
                .join(" ") || (el.textContent?.trim() ?? "");

            const roles = Array.from(svg.querySelectorAll(".overview .block > text.t-ink2"))
              .filter(shown)
              .map(joinText);
            const badgesByBlock = Object.fromEntries(
              Array.from(svg.querySelectorAll<SVGGElement>(".overview .block")).map((b) => [
                b.dataset.block ?? "",
                Array.from(b.querySelectorAll(".bd, .bub"))
                  .filter(shown)
                  .map((m) => m.querySelector("text")?.textContent?.trim() ?? ""),
              ]),
            );
            const notes = Array.from(svg.querySelectorAll(".overview .note"))
              .filter(shown)
              .map(joinText);
            const labels = Array.from(svg.querySelectorAll(".overview .lab"))
              .filter(shown)
              .map(joinText);
            const steps = Array.from(svg.querySelectorAll(".overview .spine > .step"))
              .filter(shown)
              .map(joinText);
            const cr = canvas.getBoundingClientRect();
            const inBounds = (b: DOMRect) =>
              b.left >= cr.left - 1 && b.right <= cr.right + 1 && b.top >= cr.top - 1 && b.bottom <= cr.bottom + 1;
            const clipped = Array.from(svg.querySelectorAll(".overview text, .overview .note"))
              .filter((el) => el.textContent?.trim() && shown(el) && !inBounds(el.getBoundingClientRect()))
              .map(joinText);
            const noteLinkNearest = Object.fromEntries(
              Array.from(svg.querySelectorAll<SVGGElement>(".overview .note"))
                .filter(shown)
                .map((n) => {
                  const nr = n.getBBox();
                  const ranked = Array.from(svg.querySelectorAll<SVGGElement>(".overview .link"))
                    .map((g) => {
                      const p = g.querySelector("path")!;
                      const L = p.getTotalLength();
                      let d = Infinity;
                      for (let s = 0; s <= L; s += 4) {
                        const q = p.getPointAtLength(s);
                        d = Math.min(d, Math.hypot(Math.max(0, nr.x - q.x, q.x - nr.x - nr.width), Math.max(0, nr.y - q.y, q.y - nr.y - nr.height)));
                      }
                      const lab = svg.querySelector(`.overview .lab[data-link="${g.dataset.link}"]`);
                      return { label: lab ? joinText(lab) : "", d };
                    })
                    .sort((a, b) => a.d - b.d);
                  return [joinText(n), { nearest: ranked[0]?.label ?? "", gap: (ranked[1]?.d ?? 0) - (ranked[0]?.d ?? 0) }];
                }),
            );
            const smapHandle = (host.querySelector(".arch-map") as unknown as { smap?: { audit: () => Promise<Array<{ rule: string; text: string }>> } })?.smap;
            const audit = smapHandle ? await smapHandle.audit() : [];
            return {
              compact: smap.classList.contains("compact"),
              cut: smap.classList.contains("cut"),
              barShown: getComputedStyle(bar).display !== "none",
              glimpseHidden: getComputedStyle(glimpse).display === "none",
              canvasHeight: Math.round(cr.height),
              roles,
              badgesByBlock,
              notes,
              labels,
              steps,
              clipped,
              noteLinkNearest,
              audit,
            };
          };
          return {
            overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            design: await readHost("design"),
            small: await readHost("small"),
            bookshop: await readHost("bookshop"),
          };
        });

        expect(inspected.overflow).toBe(false);

        expect(inspected.design.compact).toBe(false);
        expect(inspected.design.barShown).toBe(true);
        expect(inspected.design.glimpseHidden).toBe(true);
        expect(inspected.design.roles).toEqual([
          "Submits checkout requests",
          "Validates tokens and routes traffic",
          "Writes orders and schedules charge",
          "Durable order records",
          "Handles failed card charges",
          "Authorizes and captures payments",
        ]);
        expect(inspected.design.badgesByBlock).toEqual({
          client: [],
          gateway: ["✓ Settled"],
          orders: ["✓ Settled"],
          ledger: ["v2 schema"],
          retry: ["? Open"],
          billing: ["! Rate limit"],
        });
        expect(inspected.design.notes).toEqual([
          "Idempotency key required on every write",
          "Backoff cap still undecided",
          "Single ACID transaction",
        ]);
        expect(inspected.design.labels).toHaveLength(6);
        expect(inspected.design.labels).toEqual(
          expect.arrayContaining(["POST /checkout", "place order", "commit row", "charge card", "enqueue retry", "retry charge"]),
        );
        expect(inspected.design.audit).toEqual([]);

        expect(inspected.bookshop.compact).toBe(false);
        expect(inspected.bookshop.roles).toHaveLength(7);
        expect(inspected.bookshop.notes).toEqual(["events kept for 7 days", "about 2 s behind"]);
        expect(inspected.bookshop.labels.length + inspected.bookshop.steps.length).toBeGreaterThanOrEqual(6);

        if (viewport.width === 1280) {
          expect(inspected.small.canvasHeight).toBeLessThan(480);
          expect(inspected.design.canvasHeight).toBeLessThan(520);
          expect(inspected.bookshop.canvasHeight).toBeLessThan(820);
          expect(inspected.bookshop.audit).toEqual([]);
        } else {
          expect(inspected.bookshop.audit).toEqual([]);
          if (viewport.width === 390) {
            expect(inspected.design.clipped).toEqual([]);
            expect(inspected.design.cut).toBe(false);
            expect(inspected.design.noteLinkNearest["Single ACID transaction"]?.nearest).toBe("commit row");
            expect(inspected.design.noteLinkNearest["Single ACID transaction"]?.gap).toBeGreaterThan(20);
            expect(inspected.bookshop.clipped).toEqual([]);
            expect(inspected.bookshop.cut).toBe(false);
          }
        }

        await context.close();
      }
    },
    30_000,
  );

  test(
    "inline noncompact arch map fits narrow phone and desktop nested frames without clipping or horizontal scroll",
    async () => {
      const libraryMap: ArchDoc = {
        arch: 1,
        name: "Lending library holds",
        title: "Four ways for the downtown lending library to find unlabelled books before opening the new reading room",
        nodes: [
          { id: "clerk", kind: "actor", name: "Head clerk", role: "decides when the old card reader can go" },
          { id: "count", kind: "service", name: "Shelf label count", role: "counts shelves below label step 7", status: "planned" },
          { id: "shelf", kind: "store", name: "A relabelled shelf", role: "cards and label step on one shelf", medium: "disk", status: "planned" },
          { id: "tally", kind: "service", name: "Ported card tally", role: "reads open shelves' cards", status: "planned" },
          { id: "survey", kind: "service", name: "Branch survey", role: "asks each branch once" },
          { id: "sweep", kind: "service", name: "One-off sweep", role: "reads today's two old card drawers once" },
          { id: "desk", kind: "service", name: "Returns desk", role: "stamps a new label step before each relabel", status: "planned" },
        ],
        edges: [
          { from: "clerk", to: "count", label: "any shelf below step 7?" },
          { from: "count", to: "shelf", label: "reads each label step" },
          { from: "clerk", to: "tally", label: "how many old cards?" },
          { from: "tally", to: "shelf", label: "reads open shelves' cards" },
          { from: "clerk", to: "survey", label: "one read-only question per branch" },
          { from: "survey", to: "shelf" },
          { from: "clerk", to: "sweep", label: "run once at rollout" },
          { from: "sweep", to: "shelf" },
          { from: "desk", to: "shelf", label: "writes new label first" },
          { from: "clerk", to: "desk", label: "orders relabel" },
        ],
        notes: [
          { on: "tally", text: "Branch 9: 0 old cards after the Oct 3 noon hour" },
          { on: "survey", text: "Closed branches are skipped or opened" },
          { on: "desk", text: "Step 7 is the last step that changes the card format" },
          { on: "count", text: "Must cover closed branches too" },
        ],
        stories: [
          {
            id: "s-label",
            label: "Count by label step",
            tone: "ok",
            steps: [
              { from: "clerk", to: "count", say: "Asks which shelves sit below step 7" },
              { from: "count", to: "shelf", say: "Reads only the label step" },
            ],
          },
          {
            id: "s-tally",
            label: "Port today's tally",
            steps: [
              { from: "clerk", to: "tally", say: "Asks how many old cards remain" },
              { from: "tally", to: "shelf", say: "Reads every open shelf's cards" },
            ],
          },
          {
            id: "s-survey",
            label: "Ask each branch",
            steps: [
              { from: "clerk", to: "survey", say: "Sends one read-only question" },
              { from: "survey", to: "shelf", say: "Each branch answers" },
            ],
          },
          {
            id: "s-sweep",
            label: "Sweep today's drawers once",
            steps: [
              { from: "clerk", to: "sweep", say: "Runs once at rollout" },
              { from: "sweep", to: "shelf", say: "Reads two old drawers" },
            ],
          },
        ],
      };

      const doc: PageDoc = {
        title: "Lending Library Options",
        blocks: [{ kind: "diagram", id: "library", title: "Hold lookup options", arch: libraryMap }],
      };

      for (const { width, height, outerPad } of [
        { width: 390, height: 844, outerPad: 41 },
        { width: 1024, height: 768, outerPad: 33 },
        { width: 1280, height: 900, outerPad: 33 },
      ]) {
        const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2 });
        const page = await context.newPage();
        await page.goto(server.url, { waitUntil: "load" });
        await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
        await page.evaluate(
          ({ d, pad }) => {
            const main = document.querySelector("main")!;
            main.style.padding = `12px ${pad}px`;
            main.style.maxWidth = "none";
            (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = d;
          },
          { d: doc, pad: outerPad },
        );
        await page.waitForFunction(() => {
          const host = document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]");
          return host?.dataset.archState === "ready";
        });

        const res = await page.evaluate(async () => {
          const root = document.querySelector("cc-page")!.shadowRoot!;
          const host = root.querySelector<HTMLElement>("[data-cc-arch-key]")!;
          const smap = host.querySelector<HTMLElement>(".smap")!;
          const canvas = host.querySelector<HTMLElement>(".smap-canvas")!;
          const svg = host.querySelector<SVGSVGElement>("svg.smap-svg")!;
          const cr = canvas.getBoundingClientRect();
          const vb = svg.viewBox.baseVal;
          const shown = (el: Element) => {
            for (let n: Element | null = el; n && n !== svg; n = n.parentElement) {
              const cs = getComputedStyle(n);
              if (cs.display === "none" || cs.visibility === "hidden" || Number(cs.opacity) < 0.35) return false;
            }
            return true;
          };
          const inBounds = (b: DOMRect) =>
            b.left >= cr.left - 1 && b.right <= cr.right + 1 && b.top >= cr.top - 1 && b.bottom <= cr.bottom + 1;
          const texts = Array.from(svg.querySelectorAll(".overview text")).filter(
            (t) => t.textContent?.trim() && shown(t),
          );
          const clipped = texts
            .filter((t) => !inBounds(t.getBoundingClientRect()))
            .map((t) => t.textContent?.trim() ?? "");
          const thesis = svg.querySelector(".overview .thesis");
          const joinText = (el: Element) =>
            Array.from(el.querySelectorAll("tspan"))
              .map((t) => t.textContent?.trim() ?? "")
              .filter(Boolean)
              .join(" ") || (el.textContent?.trim() ?? "");
          const blocks = Array.from(svg.querySelectorAll<SVGGElement>(".overview .block")).map((g) => ({
            id: g.dataset.block ?? "",
            r: g.getBoundingClientRect(),
          }));
          const dist = (a: DOMRect, b: DOMRect) =>
            Math.hypot(Math.max(0, a.left - b.right, b.left - a.right), Math.max(0, a.top - b.bottom, b.top - a.bottom));
          const noteNearest = Object.fromEntries(
            Array.from(svg.querySelectorAll<SVGGElement>(".overview .note"))
              .filter(shown)
              .map((g) => {
                const nr = g.getBoundingClientRect();
                const sorted = blocks.map((b) => ({ id: b.id, d: dist(nr, b.r) })).sort((a, b) => a.d - b.d);
                return [joinText(g), { nearest: sorted[0]?.id ?? "", gap: (sorted[1]?.d ?? 0) - (sorted[0]?.d ?? 0) }];
              }),
          );
          const smapHandle = (host.querySelector(".arch-map") as unknown as {
            smap?: { audit: () => Promise<Array<{ rule: string; text: string }>> };
          })?.smap;
          return {
            overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            canvasWidth: Math.round(cr.width),
            scale: cr.width / vb.width,
            compact: smap.classList.contains("compact"),
            cut: smap.classList.contains("cut"),
            readout: host.querySelector<HTMLElement>(".smap-readout")!.innerText.trim(),
            thesisVisible: Boolean(thesis && inBounds(thesis.getBoundingClientRect())),
            textCount: texts.length,
            clipped,
            rolesCount: Array.from(svg.querySelectorAll(".overview .block > text.t-ink2")).filter(shown).length,
            notesCount: Array.from(svg.querySelectorAll(".overview .note")).filter(shown).length,
            noteNearest,
            labelsCount: Array.from(svg.querySelectorAll(".overview .lab")).filter(shown).length,
            audit: smapHandle ? await smapHandle.audit() : [],
          };
        });

        expect(res.overflow).toBe(false);
        expect(res.canvasWidth).toBe(width - 114);
        expect(res.compact).toBe(false);
        expect(res.cut).toBe(false);
        expect(res.readout).not.toContain("Drag to see the rest");
        expect(res.scale).toBeGreaterThanOrEqual(0.84 - 0.005);
        expect(res.thesisVisible).toBe(true);
        expect(res.textCount).toBeGreaterThanOrEqual(30);
        expect(res.clipped).toEqual([]);
        expect(res.rolesCount).toBe(7);
        expect(res.notesCount).toBe(4);
        for (const note of libraryMap.notes!) {
          if (!("on" in note)) continue;
          expect(res.noteNearest[note.text]?.nearest).toBe(note.on);
          expect(res.noteNearest[note.text]?.gap).toBeGreaterThan(20);
        }
        expect(res.labelsCount).toBe(8);
        expect(res.audit).toEqual([]);

        await context.close();
      }
    },
    30_000,
  );

  test(
    "system-map renders all non-active stories in print without duplicating active story/path or altering interactive layout",
    async () => {
      const archBundle = readFileSync(resolve(import.meta.dir, "..", "dist", "arch-map.js"), "utf8");
      const printServer = Bun.serve({
        hostname: "127.0.0.1",
        port: 0,
        fetch(req) {
          const url = new URL(req.url);
          if (url.pathname === "/arch-map.js") {
            return new Response(archBundle, { headers: { "content-type": "text/javascript; charset=utf-8" } });
          }
          const isPrint = url.searchParams.get("print") === "1";
          const width = url.searchParams.get("w") ?? "960";
          return new Response(
            `<!doctype html><html${isPrint ? " data-print" : ""}><head><meta charset="utf-8"><style>body{margin:0}#host{width:${width}px}</style></head><body><div id="host"></div></body></html>`,
            { headers: { "content-type": "text/html; charset=utf-8" } },
          );
        },
      });

      const writerPlacement: ArchDoc = {
        arch: 1,
        name: "SandSQL v2 writer placement",
        title: "Each physical database names its writer",
        nodes: [
          { id: "caller", kind: "app", name: "Caller", role: "a client app" },
          { id: "w1", kind: "service", name: "Writer", role: "named for each physical database" },
          { id: "phys-base", kind: "store", medium: "pages", name: "Base DB", role: "customers" },
          { id: "phys-split", kind: "store", medium: "pages", name: "Split DB", role: "orders" },
          { id: "w2", kind: "service", name: "Other writer", role: "only if moved", status: "planned" },
        ],
        edges: [
          { from: "caller", to: "w1", label: "write" },
          { from: "w1", to: "phys-base", label: "writer of" },
          { from: "w1", to: "phys-split", label: "writer of" },
          { from: "w2", to: "phys-split", label: "if moved" },
        ],
        stories: [
          {
            id: "placed",
            label: "As placed",
            tone: "ok",
            steps: [
              { from: "caller", to: "w1", say: "Write reaches logical db writer" },
              { from: "w1", to: "phys-split", say: "Split starts on the same writer" },
            ],
          },
          {
            id: "moved",
            label: "If orders moves later",
            tone: "pending",
            steps: [
              { from: "w2", to: "phys-split", say: "Orders moves to another writer" },
              { from: "w2", to: "phys-split", mark: "risk", say: "Two-writer commit is open" },
            ],
          },
          {
            id: "read-only",
            label: "Read fallback",
            title: "Reads follow without a writer",
            steps: [{ from: "caller", to: "phys-base", mark: "stop", say: "Write refused on read path" }],
          },
        ],
      };

      const plainDoc: ArchDoc = {
        arch: 1,
        name: "Plain map",
        title: "No path or stories",
        nodes: [
          { id: "a", kind: "actor", name: "User", role: "calls api" },
          { id: "b", kind: "service", name: "API", role: "answers" },
        ],
        edges: [{ from: "a", to: "b", label: "GET" }],
      };

      const inspect = async (
        doc: ArchDoc,
        opts: { print?: boolean; mediaPrint?: boolean; width?: number; vh?: number; compact?: boolean } = {},
      ) => {
        const w = opts.width ?? 960;
        const vh = opts.vh ?? 720;
        const context = await browser.newContext({ viewport: { width: Math.max(w, 1200), height: vh } });
        const page = await context.newPage();
        try {
          if (opts.mediaPrint) await page.emulateMedia({ media: "print" });
          await page.goto(`http://127.0.0.1:${printServer.port}/?print=${opts.print ? 1 : 0}&w=${w}`, { waitUntil: "load" });
          return await page.evaluate(
            async ({ d, compact }) => {
              const modUrl = "/arch-map.js";
              const { mount } = (await import(modUrl)) as {
                mount: (host: HTMLElement, doc: unknown, opts?: Record<string, unknown>) => { ready: Promise<void> };
              };
              const host = document.getElementById("host")!;
              const mountOpts: Record<string, unknown> = { key: false };
              if (compact !== undefined) mountOpts.compact = compact;
              const handle = mount(host, d, mountOpts);
              await handle.ready;
              await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));

              const read = () => {
                const smap = host.querySelector<HTMLElement>(".smap")!;
                const bar = host.querySelector<HTMLElement>(".smap-bar")!;
                const glimpse = host.querySelector<HTMLElement>(".smap-glimpse")!;
                const canvas = host.querySelector<HTMLElement>(".smap-canvas")!;
                const svg = host.querySelector<SVGSVGElement>(".smap-svg")!;
                const ro = host.querySelector<HTMLElement>(".smap-readout")!;
                const hint = ro.querySelector<HTMLElement>(".smap-hint");
                const pathline = ro.querySelector<HTMLElement>(".smap-pathline");
                const cr = canvas.getBoundingClientRect();
                const inside = smap.classList.contains("inside");
                const layer = svg.querySelector<SVGGElement>(inside ? ".inside-layer" : ".overview")!;
                const bb = layer.getBBox();
                const vb = (svg.getAttribute("viewBox") ?? "").split(" ").map(Number);
                return {
                  printing: smap.classList.contains("printing"),
                  compact: smap.classList.contains("compact"),
                  inside,
                  barDisplay: getComputedStyle(bar).display,
                  glimpseDisplay: getComputedStyle(glimpse).display,
                  hintDisplay: hint ? getComputedStyle(hint).display : null,
                  readoutDisplay: getComputedStyle(ro).display,
                  readoutHTML: ro.innerHTML,
                  readoutText: ro.innerText.trim(),
                  pathlineDisplay: pathline ? getComputedStyle(pathline).display : null,
                  storylines: Array.from(ro.querySelectorAll<HTMLElement>(".smap-storyline")).map((el) => ({
                    id: el.dataset.story ?? "",
                    display: getComputedStyle(el).display,
                    borderTop: getComputedStyle(el).borderTopStyle,
                    dotClass: el.querySelector(".smap-story-dot")?.className ?? null,
                    heading: el.querySelector("b")?.textContent ?? "",
                  })),
                  canvasW: Math.round(cr.width),
                  canvasH: Math.round(cr.height),
                  canvasMaxH: getComputedStyle(canvas).maxHeight,
                  layerW: Math.round(bb.width),
                  vbW: Math.round(vb[2] ?? 0),
                };
              };

              const initial = read();
              if (document.documentElement.hasAttribute("data-print")) {
                document.documentElement.removeAttribute("data-print");
                await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
              }
              const afterUnprint = read();
              return { initial, afterUnprint };
            },
            { d: doc, compact: opts.compact },
          );
        } finally {
          await context.close();
        }
      };

      try {
        const noStart = (await inspect(writerPlacement, { print: true })).initial;
        expect(noStart.printing).toBe(true);
        expect(noStart.compact).toBe(false);
        expect(noStart.barDisplay).toBe("none");
        expect(noStart.glimpseDisplay).toBe("none");
        expect(noStart.hintDisplay).toBe("none");
        expect(noStart.readoutDisplay).toBe("block");
        expect(noStart.storylines).toEqual([
          { id: "placed", display: "block", borderTop: "none", dotClass: "smap-story-dot ok", heading: "As placed" },
          { id: "moved", display: "block", borderTop: "solid", dotClass: "smap-story-dot pending", heading: "If orders moves later" },
          {
            id: "read-only",
            display: "block",
            borderTop: "solid",
            dotClass: null,
            heading: "Read fallback: Reads follow without a writer",
          },
        ]);
        expect(noStart.readoutHTML).toContain('<li class="risk">');
        expect(noStart.readoutHTML).toContain('<li class="stop">');
        expect(noStart.readoutText).toContain("Write reaches logical db writer");
        expect(noStart.readoutText).toContain("Two-writer commit is open");
        expect(noStart.readoutText).toContain("Write refused on read path");

        const startStory = (await inspect({ ...writerPlacement, start: { story: "placed" } }, { print: true })).initial;
        expect(startStory.readoutHTML.split("Write reaches logical db writer").length - 1).toBe(1);
        expect(startStory.storylines.map((s) => s.id)).toEqual(["moved", "read-only"]);
        expect(startStory.storylines.every((s) => s.display === "block" && s.borderTop === "solid")).toBe(true);

        const startStoryAndNode = (await inspect({ ...writerPlacement, start: { story: "placed", node: "w1" } }, { print: true })).initial;
        expect(startStoryAndNode.readoutText).toContain("Writer");
        expect(startStoryAndNode.storylines.map((s) => s.id)).toEqual(["placed", "moved", "read-only"]);
        expect(startStoryAndNode.readoutHTML.split("Write reaches logical db writer").length - 1).toBe(1);

        const shopDoc = shop as ArchDoc;
        for (const mode of [{ print: true }, { mediaPrint: true }]) {
          const withPath = (await inspect(shopDoc, mode)).initial;
          expect(withPath.pathlineDisplay).toBe("block");
          expect(withPath.readoutText).toContain("Placing an order");
          expect(withPath.storylines.map((s) => s.id)).toEqual(["search-catches-up", "declined"]);
          expect(withPath.storylines.every((s) => s.display === "block" && s.borderTop === "solid")).toBe(true);
        }

        const shopActiveStory = (await inspect({ ...shopDoc, start: { story: "declined" } }, { print: true })).initial;
        expect(shopActiveStory.pathlineDisplay).toBe("block");
        expect(shopActiveStory.readoutHTML.split("402, try another card").length - 1).toBe(1);
        expect(shopActiveStory.storylines.map((s) => s.id)).toEqual(["search-catches-up"]);

        const shopInside = (await inspect({ ...shopDoc, start: { node: "http" } }, { print: true })).initial;
        expect(shopInside.inside).toBe(true);
        expect(shopInside.vbW).toBeLessThan(shopInside.layerW * 1.5);
        expect(shopInside.pathlineDisplay).toBe("block");
        expect(shopInside.storylines.map((s) => s.id)).toEqual(["search-catches-up", "declined"]);

        const plain = (await inspect(plainDoc, { print: true })).initial;
        expect(plain.readoutDisplay).toBe("none");

        const interactive = await inspect(writerPlacement, { print: false, width: 1200 });
        expect(interactive.initial.printing).toBe(false);
        expect(interactive.initial.compact).toBe(false);
        expect(interactive.initial.barDisplay).toBe("flex");
        expect(interactive.initial.glimpseDisplay).toBe("none");
        expect(interactive.initial.readoutDisplay).toBe("block");
        expect(interactive.initial.hintDisplay).toBe("inline");
        expect(interactive.initial.storylines.every((s) => s.display === "none")).toBe(true);
        expect(interactive.initial.canvasMaxH).not.toBe("none");
        expect(interactive.initial.readoutText).toContain("Click a box to read about it");

        const toggled = await inspect(writerPlacement, { print: true, width: 1200 });
        expect(toggled.initial.printing).toBe(true);
        expect(toggled.initial.compact).toBe(false);
        expect(toggled.initial.barDisplay).toBe("none");
        expect(toggled.initial.glimpseDisplay).toBe("none");
        expect(toggled.afterUnprint.printing).toBe(false);
        expect(toggled.afterUnprint.compact).toBe(false);
        expect(toggled.afterUnprint.barDisplay).toBe("flex");
        expect(toggled.afterUnprint.glimpseDisplay).toBe("none");
        expect(toggled.afterUnprint.readoutDisplay).toBe("block");
        expect(toggled.afterUnprint.hintDisplay).toBe("inline");
        expect(toggled.afterUnprint.storylines.every((s) => s.display === "none")).toBe(true);
        expect(toggled.afterUnprint.canvasMaxH).not.toBe("none");

        const inlineNoCompact = await inspect(writerPlacement, { print: false, width: 960, compact: false });
        expect(inlineNoCompact.initial.compact).toBe(false);
        expect(inlineNoCompact.initial.barDisplay).toBe("flex");
        expect(inlineNoCompact.initial.glimpseDisplay).toBe("none");
        expect(inlineNoCompact.initial.readoutDisplay).toBe("block");
        expect(inlineNoCompact.initial.hintDisplay).toBe("inline");
        expect(inlineNoCompact.initial.storylines.every((s) => s.display === "none")).toBe(true);

        const compactInteractive = await inspect(writerPlacement, { print: false, width: 390 });
        expect(compactInteractive.initial.printing).toBe(false);
        expect(compactInteractive.initial.compact).toBe(true);
        expect(compactInteractive.initial.barDisplay).toBe("none");
        expect(compactInteractive.initial.glimpseDisplay).toBe("flex");
        expect(compactInteractive.initial.readoutDisplay).toBe("none");
        expect(compactInteractive.initial.storylines.every((s) => s.display === "none")).toBe(true);
        expect(compactInteractive.initial.canvasMaxH).not.toBe("none");

        const compactToggled = await inspect(writerPlacement, { print: true, width: 390 });
        expect(compactToggled.initial.printing).toBe(true);
        expect(compactToggled.initial.compact).toBe(false);
        expect(compactToggled.initial.barDisplay).toBe("none");
        expect(compactToggled.initial.glimpseDisplay).toBe("none");
        expect(compactToggled.initial.readoutDisplay).toBe("block");
        expect(compactToggled.initial.storylines.every((s) => s.display === "block")).toBe(true);
        expect(compactToggled.initial.canvasMaxH).toBe("none");
        expect(compactToggled.afterUnprint.printing).toBe(false);
        expect(compactToggled.afterUnprint.compact).toBe(true);
        expect(compactToggled.afterUnprint.barDisplay).toBe("none");
        expect(compactToggled.afterUnprint.glimpseDisplay).toBe("flex");
        expect(compactToggled.afterUnprint.readoutDisplay).toBe("none");
        expect(compactToggled.afterUnprint.storylines.every((s) => s.display === "none")).toBe(true);
        expect(compactToggled.afterUnprint.canvasMaxH).not.toBe("none");
      } finally {
        printServer.stop(true);
      }
    },
    30_000,
  );

  test(
    "print mode uncaps tall map canvas height without collapsing width, and long multi-story cc-page renders unclipped in Shadow DOM",
    async () => {
      const archBundle = readFileSync(resolve(import.meta.dir, "..", "dist", "arch-map.js"), "utf8");
      const tallDoc: ArchDoc = {
        arch: 1,
        name: "Tall Pipeline",
        title: "Ten-stage vertical pipeline",
        nodes: Array.from({ length: 10 }, (_, i) => ({
          id: `n${i}`,
          kind: i === 0 ? "actor" : i === 9 ? "store" : "service",
          ...(i === 9 ? { medium: "disk" as const } : {}),
          name: `Stage ${i}`,
          role: `Performs stage ${i} validation and handoff`,
          ...(i % 2 === 1 ? { lane: "background" as const } : {}),
        })),
        edges: Array.from({ length: 9 }, (_, i) => ({ from: `n${i}`, to: `n${i + 1}`, label: `step ${i + 1}` })),
        stories: [
          {
            id: "happy",
            label: "Happy path",
            tone: "ok",
            steps: [
              { from: "n0", to: "n1", say: "Accept request" },
              { from: "n8", to: "n9", say: "Commit result" },
            ],
          },
          {
            id: "retry",
            label: "Retry path",
            tone: "fail",
            steps: [
              { from: "n3", to: "n4", mark: "risk", say: "Stage timeout" },
              { from: "n4", to: "n5", mark: "stop", say: "Abort batch" },
            ],
          },
        ],
      };

      const printServer = Bun.serve({
        hostname: "127.0.0.1",
        port: 0,
        fetch(req) {
          const url = new URL(req.url);
          if (url.pathname === "/arch-map.js") {
            return new Response(archBundle, { headers: { "content-type": "text/javascript; charset=utf-8" } });
          }
          const width = url.searchParams.get("w") ?? "480";
          return new Response(
            `<!doctype html><html data-print><head><meta charset="utf-8"><style>body{margin:0}#host{width:${width}px}</style></head><body><div id="host"></div></body></html>`,
            { headers: { "content-type": "text/html; charset=utf-8" } },
          );
        },
      });

      try {
        for (const [doc, w] of [
          [shop as ArchDoc, 390],
          [tallDoc, 480],
        ] as const) {
          const context = await browser.newContext({ viewport: { width: Math.max(w, 720), height: 720 } });
          const page = await context.newPage();
          await page.goto(`http://127.0.0.1:${printServer.port}/?w=${w}`, { waitUntil: "load" });
          const box = await page.evaluate(async (d) => {
            const modUrl = "/arch-map.js";
            const { mount } = (await import(modUrl)) as {
              mount: (host: HTMLElement, doc: unknown, opts?: Record<string, unknown>) => { ready: Promise<void> };
            };
            const host = document.getElementById("host")!;
            const handle = mount(host, d, { key: false });
            await handle.ready;
            await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
            const canvas = host.querySelector<HTMLElement>(".smap-canvas")!;
            const rect = canvas.getBoundingClientRect();
            return {
              width: Math.round(rect.width),
              height: Math.round(rect.height),
              maxHeight: getComputedStyle(canvas).maxHeight,
            };
          }, doc);
          expect(box.maxHeight).toBe("none");
          expect(box.width).toBeGreaterThanOrEqual(w - 4);
          expect(box.height).toBeGreaterThan(900);
          await context.close();
        }
      } finally {
        printServer.stop(true);
      }

      const longPage: PageDoc = {
        title: "Long multi-story architecture page",
        blocks: [
          { kind: "text", id: "intro", text: Array.from({ length: 12 }, (_, i) => `Section ${i + 1}: Architecture rationale.`).join("\n\n") },
          { kind: "diagram", id: "tall", title: "Pipeline", arch: tallDoc },
          { kind: "diagram", id: "bookshop", title: "Bookshop", arch: shop as ArchDoc },
        ],
      };

      for (const viewport of [
        { width: 1280, height: 720 },
        { width: 390, height: 720 },
      ]) {
        const context = await browser.newContext({ viewport, deviceScaleFactor: 2 });
        const page = await context.newPage();
        await page.goto(server.url, { waitUntil: "load" });
        await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
        await page.evaluate((doc) => {
          (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = doc;
        }, longPage);
        await page.waitForFunction(() => {
          const hosts = Array.from(document.querySelector("cc-page")?.shadowRoot?.querySelectorAll<HTMLElement>("[data-cc-arch-key]") ?? []);
          return hosts.length === 2 && hosts.every((h) => h.dataset.archState === "ready");
        });

        const interactive = await page.evaluate(() => {
          const root = document.querySelector("cc-page")!.shadowRoot!;
          const bars = Array.from(root.querySelectorAll<HTMLElement>(".smap-bar"));
          const glimpses = Array.from(root.querySelectorAll<HTMLElement>(".smap-glimpse"));
          const canvases = Array.from(root.querySelectorAll<HTMLElement>(".smap-canvas"));
          const storylines = Array.from(root.querySelectorAll<HTMLElement>(".smap-storyline"));
          return {
            docHeight: document.documentElement.scrollHeight,
            overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            barsVisible: bars.length === 2 && bars.every((b) => getComputedStyle(b).display === "flex"),
            glimpsesHidden: glimpses.length === 2 && glimpses.every((g) => getComputedStyle(g).display === "none"),
            maxHeights: canvases.map((c) => getComputedStyle(c).maxHeight),
            visibleStories: storylines.filter((s) => getComputedStyle(s).display !== "none").length,
          };
        });
        expect(interactive.overflow).toBe(false);
        expect(interactive.docHeight).toBeGreaterThan(1200);
        expect(interactive.barsVisible).toBe(true);
        expect(interactive.glimpsesHidden).toBe(true);
        expect(interactive.maxHeights).toEqual(["none", "none"]);
        expect(interactive.visibleStories).toBe(0);

        await page.evaluate(async () => {
          document.documentElement.setAttribute("data-print", "");
          await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
        });

        const printed = await page.evaluate(() => {
          const root = document.querySelector("cc-page")!.shadowRoot!;
          const bars = Array.from(root.querySelectorAll<HTMLElement>(".smap-bar"));
          const glimpses = Array.from(root.querySelectorAll<HTMLElement>(".smap-glimpse"));
          const canvases = Array.from(root.querySelectorAll<HTMLElement>(".smap-canvas"));
          const storylines = Array.from(root.querySelectorAll<HTMLElement>(".smap-storyline"));
          const pathlines = Array.from(root.querySelectorAll<HTMLElement>(".smap-pathline"));
          return {
            docHeight: document.documentElement.scrollHeight,
            overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            barsHidden: bars.every((b) => getComputedStyle(b).display === "none"),
            glimpsesHidden: glimpses.every((g) => getComputedStyle(g).display === "none"),
            maxHeights: canvases.map((c) => getComputedStyle(c).maxHeight),
            visibleStories: storylines.filter((s) => getComputedStyle(s).display !== "none").map((s) => s.dataset.story),
            visiblePathlines: pathlines.filter((p) => getComputedStyle(p).display !== "none").length,
          };
        });
        expect(printed.overflow).toBe(false);
        expect(printed.docHeight).toBeGreaterThan(1500);
        expect(printed.barsHidden).toBe(true);
        expect(printed.glimpsesHidden).toBe(true);
        expect(printed.maxHeights).toEqual(["none", "none"]);
        expect(printed.visibleStories).toEqual(["happy", "retry", "search-catches-up", "declined"]);
        expect(printed.visiblePathlines).toBe(1);
        await context.close();
      }
    },
    30_000,
  );

  test(
    "todo renders visibly not started and distinct from waiting and done at 1280 and 390",
    async () => {
      const doc: PageDoc = {
        title: "Not-Started State Distinction",
        glance: { tone: "info", status: "Active rollout", next: "Finish remaining items" },
        blocks: [
          {
            kind: "tasks",
            title: "Checklist",
            tasks: [
              { title: "Completed item", state: "done", role: "Builder" },
              { title: "Waiting item", state: "waiting", role: "Reviewer" },
              { title: "Not started item", state: "todo", role: "Operator" },
            ],
          },
          {
            kind: "progress",
            title: "Stages",
            steps: [
              { label: "Done", state: "done", done: 2, total: 2 },
              { label: "Waiting", state: "waiting" },
              { label: "Todo", state: "todo", done: 0, total: 2 },
            ],
          },
          {
            kind: "path",
            title: "Steps",
            steps: [
              { label: "Done step", state: "done" },
              { label: "Waiting step", state: "waiting" },
              { label: "Todo step", state: "todo" },
            ],
          },
          {
            kind: "status",
            title: "Checks",
            items: [
              { label: "A", state: "done", text: "Complete" },
              { label: "B", state: "waiting", text: "Waiting on approval" },
              { label: "C", state: "todo", text: "Not started" },
            ],
          },
        ],
      };

      for (const width of [1280, 390]) {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        const page = await context.newPage();
        await page.goto(server.url, { waitUntil: "load" });
        await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
        await page.evaluate((d) => {
          const el = document.querySelector("cc-page") as HTMLElement & { doc: unknown };
          el.doc = d;
        }, doc);

        const styles = await page.evaluate(() => {
          const root = document.querySelector("cc-page")!.shadowRoot!;
          const sig = (el: Element | null) => {
            if (!el) return null;
            const cs = getComputedStyle(el);
            return `${cs.backgroundColor}|${cs.borderTopStyle}|${cs.borderTopColor}|${cs.boxShadow}|${cs.color}`;
          };
          return {
            overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            taskDotDone: sig(root.querySelector('.cc-checklist-row[data-state="done"] .cc-dot')),
            taskDotWaiting: sig(root.querySelector('.cc-checklist-row[data-state="waiting"] .cc-dot')),
            taskDotTodo: sig(root.querySelector('.cc-checklist-row[data-state="todo"] .cc-dot')),
            taskPillDone: sig(root.querySelector('.cc-checklist-row[data-state="done"] .cc-state-pill')),
            taskPillWaiting: sig(root.querySelector('.cc-checklist-row[data-state="waiting"] .cc-state-pill')),
            taskPillTodo: sig(root.querySelector('.cc-checklist-row[data-state="todo"] .cc-state-pill')),
            progressDone: sig(root.querySelector('.cc-progress-steps li[data-state="done"] i')),
            progressWaiting: sig(root.querySelector('.cc-progress-steps li[data-state="waiting"] i')),
            progressTodo: sig(root.querySelector('.cc-progress-steps li[data-state="todo"] i')),
            pathDone: sig(root.querySelector('.cc-howto-step[data-state="done"] .cc-howto-num')),
            pathWaiting: sig(root.querySelector('.cc-howto-step[data-state="waiting"] .cc-howto-num')),
            pathTodo: sig(root.querySelector('.cc-howto-step[data-state="todo"] .cc-howto-num')),
            statusTodoPill: sig(root.querySelector('.cc-status-item[data-state="todo"] .cc-state-pill')),
            statusWaitingPill: sig(root.querySelector('.cc-status-item[data-state="waiting"] .cc-state-pill')),
          };
        });

        expect(styles.overflow).toBe(false);
        expect(styles.taskDotTodo).not.toBe(styles.taskDotWaiting);
        expect(styles.taskDotTodo).not.toBe(styles.taskDotDone);
        expect(styles.taskPillTodo).not.toBe(styles.taskPillWaiting);
        expect(styles.taskPillTodo).not.toBe(styles.taskPillDone);
        expect(styles.taskPillTodo).toContain("dashed");
        expect(styles.progressTodo).not.toBe(styles.progressWaiting);
        expect(styles.progressTodo).not.toBe(styles.progressDone);
        expect(styles.progressTodo).toContain("dashed");
        expect(styles.pathTodo).not.toBe(styles.pathWaiting);
        expect(styles.pathTodo).not.toBe(styles.pathDone);
        expect(styles.pathTodo).toContain("dashed");
        expect(styles.statusTodoPill).not.toBe(styles.statusWaitingPill);
        expect(styles.statusTodoPill).toContain("dashed");
        await context.close();
      }
    },
    20_000,
  );

  test(
    "story dimming keeps map title at full opacity for default and selected stories while dimming non-story context",
    async () => {
      const doc: PageDoc = {
        title: "Story Title Opacity",
        blocks: [
          {
            kind: "diagram",
            id: "story-map",
            title: "Bookshop map",
            arch: { ...(shop as ArchDoc), start: { story: "search-catches-up" } },
          },
        ],
      };

      for (const viewport of [
        { width: 1280, height: 900 },
        { width: 390, height: 844 },
      ]) {
        const context = await browser.newContext({ viewport, deviceScaleFactor: 2 });
        const page = await context.newPage();
        await page.goto(server.url, { waitUntil: "load" });
        await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
        await page.evaluate((d) => {
          (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = d;
        }, doc);
        await page.waitForFunction(() => {
          const host = document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]");
          return host?.dataset.archState === "ready";
        });

        const settle = (inId: string, offId: string) =>
          page.waitForFunction(
            ({ inBlock, offBlock }) => {
              const svg = document.querySelector("cc-page")?.shadowRoot?.querySelector<SVGSVGElement>("svg.smap-svg");
              const on = svg?.querySelector(`.overview .block[data-block="${inBlock}"]`);
              const off = svg?.querySelector(`.overview .block[data-block="${offBlock}"]`);
              if (!svg || !on || !off || on.classList.contains("dim") || !off.classList.contains("dim")) return false;
              return svg.getAnimations({ subtree: true }).every((a) => a.playState !== "running");
            },
            { inBlock: inId, offBlock: offId },
          );

        const snap = async (inId: string, offId: string) =>
          page.evaluate(
            ({ inBlock, offBlock }) => {
              const svg = document.querySelector("cc-page")!.shadowRoot!.querySelector<SVGSVGElement>("svg.smap-svg")!;
              const op = (sel: string) => {
                const el = svg.querySelector(sel);
                return el ? Number(getComputedStyle(el).opacity) : -1;
              };
              const steps = Array.from(svg.querySelectorAll(".overview .pathlayer > .step"));
              const cls = (sel: string) => Array.from(svg.querySelector(sel)?.classList ?? []);
              const thesisEl = svg.querySelector(".overview .thesis");
              return {
                title: Array.from(thesisEl?.querySelectorAll("tspan") ?? [])
                  .map((t) => t.textContent?.trim() ?? "")
                  .filter(Boolean)
                  .join(" ") || (thesisEl?.textContent?.trim() ?? ""),
                inClass: cls(`.overview .block[data-block="${inBlock}"]`),
                offClass: cls(`.overview .block[data-block="${offBlock}"]`),
                thesis: op(".overview .thesis"),
                inBlock: op(`.overview .block[data-block="${inBlock}"]`),
                offBlock: op(`.overview .block[data-block="${offBlock}"]`),
                frame: op(".overview .frame"),
                lanes: op(".overview .lanes"),
                litLink: op(".overview .link.lit"),
                dimLink: op(".overview .link.dim"),
                steps: steps.length,
                stepOpacity: steps.length ? Number(getComputedStyle(steps[0]!).opacity) : -1,
              };
            },
            { inBlock: inId, offBlock: offId },
          );

        const check = (s: Awaited<ReturnType<typeof snap>>) => {
          expect(s.title).toBe((shop as ArchDoc).title);
          expect(s.inClass).not.toContain("dim");
          expect(s.offClass).toContain("dim");
          expect(s.thesis).toBe(1);
          expect(s.inBlock).toBe(1);
          expect(s.offBlock).toBeCloseTo(0.25, 2);
          expect(s.frame).toBeCloseTo(0.25, 2);
          expect(s.lanes).toBeCloseTo(0.25, 2);
          expect(s.litLink).toBe(1);
          expect(s.dimLink).toBeCloseTo(0.25, 2);
          expect(s.steps).toBeGreaterThan(0);
          expect(s.stepOpacity).toBe(1);
        };

        await settle("relay", "payments");
        check(await snap("relay", "payments"));

        await page.evaluate(() => {
          document
            .querySelector("cc-page")!
            .shadowRoot!.querySelector<HTMLButtonElement>('.smap-chips .smap-chip[data-s="declined"]')!
            .click();
        });

        await settle("payments", "relay");
        check(await snap("payments", "relay"));
        await context.close();
      }
    },
    20_000,
  );

  test(
    "digit shortcuts do not answer a decision while a map control has focus or a map dialog is open, and still work outside the map",
    async () => {
      const doc: PageDoc = {
        title: "Bookshop Rollout Decision",
        blocks: [
          { kind: "diagram", id: "shop-map", title: "Bookshop map", arch: shop as ArchDoc },
          {
            kind: "options",
            id: "shop-choice",
            title: "Choose checkout policy",
            card: "dec-shop-keys",
            options: [
              { label: "Keep sync charge" },
              { label: "Queue charge async" },
              { label: "Hold stock longer" },
            ],
          },
        ],
      };

      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      try {
        const page = await context.newPage();
        await page.goto(server.url, { waitUntil: "load" });
        await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
        await page.evaluate((d) => {
          const w = window as unknown as { answers: unknown[]; bubbledKeys: string[] };
          w.answers = [];
          w.bubbledKeys = [];
          window.addEventListener("keydown", (e) => w.bubbledKeys.push(e.key));
          const el = document.querySelector("cc-page") as HTMLElement & { doc: unknown };
          el.addEventListener("cc-answer", (e) => w.answers.push((e as CustomEvent).detail));
          el.doc = d;
        }, doc);
        await page.waitForFunction(() => {
          const host = document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]");
          return host?.dataset.archState === "ready";
        });

        await page.evaluate(() => {
          document
            .querySelector("cc-page")!
            .shadowRoot!.querySelector<HTMLButtonElement>('.smap-chips .smap-chip[data-s="declined"]')!
            .focus();
        });
        await page.keyboard.press("3");
        await page.keyboard.press("2");

        await page.evaluate(() => {
          document
            .querySelector("cc-page")!
            .shadowRoot!.querySelector<HTMLButtonElement>('.smap-tools button[data-z="open"]')!
            .click();
        });
        await page.waitForFunction(() =>
          Boolean(document.querySelector("cc-page")?.shadowRoot?.querySelector("dialog.smap-dialog[open] .smap-chip")),
        );
        await page.keyboard.press("3");
        await page.keyboard.press("2");
        await page.evaluate(() => {
          const chip = document
            .querySelector("cc-page")!
            .shadowRoot!.querySelector<HTMLButtonElement>('dialog.smap-dialog[open] .smap-chip[data-s="search-catches-up"]')!;
          chip.focus();
        });
        await page.keyboard.press("3");
        await page.keyboard.press("2");

        const mid = await page.evaluate(() => {
          const w = window as unknown as { answers: unknown[]; bubbledKeys: string[] };
          const root = document.querySelector("cc-page")!.shadowRoot!;
          const dialogOpen = Boolean(root.querySelector("dialog.smap-dialog[open]"));
          root.querySelector<HTMLButtonElement>('dialog.smap-dialog[open] button[data-z="close"]')!.click();
          const dialogClosed = !root.querySelector("dialog.smap-dialog[open]");
          root.querySelector<HTMLButtonElement>('button[data-key-idx="1"]')!.focus();
          return { answers: [...w.answers], bubbledKeys: [...w.bubbledKeys], dialogOpen, dialogClosed };
        });

        expect(mid.dialogOpen).toBe(true);
        expect(mid.dialogClosed).toBe(true);
        expect(mid.answers).toEqual([]);
        expect(mid.bubbledKeys).toEqual(["3", "2", "3", "2", "3", "2"]);

        await page.keyboard.press("2");
        const after = await page.evaluate(() => (window as unknown as { answers: unknown[] }).answers);
        expect(after).toEqual([{ card: "dec-shop-keys", label: "Queue charge async" }]);
      } finally {
        await context.close();
      }
    },
    20_000,
  );

  test(
    "wide inline story framing keeps title outside fade and selected story in bounds at readable scale",
    async () => {
      const arch: ArchDoc = {
        arch: 1,
        name: "Parcel router",
        title: "Compare how parcel routes and receipts move across storage and workers",
        nodes: [
          { id: "n1", kind: "app", name: "Dispatch console", role: "Submits parcel batches" },
          { id: "n2", kind: "service", name: "Intake router", role: "Validates and fans out" },
          {
            id: "n3", kind: "store", name: "Parcel store", role: "Holds active routes", medium: "disk",
            nodes: [
              { id: "n4", kind: "store", name: "Route ledger", role: "Active parcel entries", medium: "disk" },
              { id: "n5", kind: "store", name: "Staging log", role: "Pending route changes", medium: "disk" },
            ],
          },
          { id: "n6", kind: "worker", name: "Manifest worker", role: "Builds carrier sheets" },
          { id: "n7", kind: "store", name: "Receipt cache", role: "Recent dispatch replies", medium: "memory" },
          { id: "n8", kind: "store", name: "Archive bucket", role: "Long-term parcel records", medium: "bucket" },
          { id: "n9", kind: "service", name: "Audit tracker", role: "Records dispatch events" },
        ],
        edges: [
          { from: "n1", to: "n2", label: "submit batch" },
          { from: "n2", to: "n3", label: "write route" },
          { from: "n3", to: "n8", label: "archive copy" },
          { from: "n2", to: "n6", label: "queue manifest" },
          { from: "n6", to: "n7", label: "store receipt" },
          { from: "n7", to: "n1", label: "confirm receipt" },
          { from: "n2", to: "n9", label: "log dispatch" },
        ],
        stories: [
          { id: "s1", label: "Direct route", steps: [{ from: "n1", to: "n2", say: "send parcel batch" }, { from: "n2", to: "n4", say: "save route row" }] },
          { id: "s2", label: "Archive sync", steps: [{ from: "n2", to: "n4", say: "save route row" }, { from: "n3", to: "n8", say: "copy to archive" }] },
          { id: "s3", label: "Audit log", steps: [{ from: "n1", to: "n2", say: "send parcel batch" }, { from: "n2", to: "n9", say: "emit audit record" }] },
          {
            id: "s4", label: "Retry with cached receipt",
            steps: [
              { from: "n1", to: "n2", say: "Submit batch with retry id" },
              { from: "n2", to: "n4", say: "Check route ledger rows" },
              { from: "n2", to: "n1", say: "Return provisional batch ack" },
              { from: "n6", to: "n7", say: "Store carrier receipts" },
              { from: "n2", to: "n4", say: "Commit final route ledger state" },
            ],
          },
        ],
      };

      const doc: PageDoc = {
        title: "Parcel Router Decision",
        blocks: [{ kind: "diagram", id: "parcel-map", title: "Topology", arch }],
      };

      const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
      try {
        const page = await context.newPage();
        await page.goto(server.url, { waitUntil: "load" });
        await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
        await page.evaluate((d) => {
          document.querySelector("main")!.style.padding = "0";
          const el = document.querySelector("cc-page") as HTMLElement & { doc: unknown };
          el.style.width = "966px";
          el.doc = d;
        }, doc);
        await page.waitForFunction(() => {
          const host = document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]");
          return host?.dataset.archState === "ready";
        });

        await page.evaluate(() => {
          document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>('.smap-chip[data-s="s4"]')!.click();
        });
        await page.waitForTimeout(650);

        const res = await page.evaluate(async () => {
          await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
          const host = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>("[data-cc-arch-key]")!;
          const smap = host.querySelector<HTMLElement>(".smap")!;
          const canvas = host.querySelector<HTMLElement>(".smap-canvas")!;
          const svg = host.querySelector<SVGSVGElement>("svg.smap-svg")!;
          const cr = canvas.getBoundingClientRect();
          const vb = svg.viewBox.baseVal;
          const tr = svg.querySelector(".overview .thesis")!.getBoundingClientRect();
          const pr = svg.querySelector(".overview .pathlayer")!.getBoundingClientRect();
          const fade = (name: string) => parseFloat(svg.style.getPropertyValue(name)) || 0;
          const [ft, fb, fl, fr] = [fade("--ft"), fade("--fb"), fade("--fl"), fade("--fr")];
          const steps = Array.from(svg.querySelectorAll(".overview .pathlayer > .step")).filter((g) => g.querySelector("text"));
          const clippedSteps = steps
            .filter((g) => {
              const r = g.getBoundingClientRect();
              return r.left < cr.left - 1 || r.right > cr.right + 1 || r.top < cr.top - 1 || r.bottom > cr.bottom + 1;
            })
            .map((g) => g.textContent?.trim() ?? "");
          return {
            hostWidth: Math.round(host.getBoundingClientRect().width),
            scale: cr.width / vb.width,
            cut: smap.classList.contains("cut"),
            ft,
            titleOutsideFade: tr.top >= cr.top + ft && tr.bottom <= cr.bottom - fb && tr.left >= cr.left + fl && tr.right <= cr.right - fr,
            storyInBounds: pr.left >= cr.left - 1 && pr.right <= cr.right + 1 && pr.top >= cr.top - 1 && pr.bottom <= cr.bottom + 1,
            stepLabelCount: steps.length,
            clippedSteps,
          };
        });

        expect(res.hostWidth).toBe(920);
        expect(res.scale).toBeGreaterThanOrEqual(0.84 - 0.005);
        expect(res.cut).toBe(false);
        expect(res.ft).toBe(0);
        expect(res.titleOutsideFade).toBe(true);
        expect(res.storyInBounds).toBe(true);
        expect(res.stepLabelCount).toBe(4);
        expect(res.clippedSteps).toEqual([]);
      } finally {
        await context.close();
      }
    },
    20_000,
  );

  test(
    "narrow phone maps keep edge labels and story stop captions within the column beside arrows at 276px and 326px",
    async () => {
      const wholeDoc: PageDoc = {
        title: "Invented decision",
        blocks: [
          {
            kind: "diagram",
            arch: {
              arch: 1,
              name: "Fife caddis daitya x fable chili",
              title: "Foxing rab gust-glial-zany lotus, naa mealy unca sabicu bitters",
              nodes: [
                { id: "n2", kind: "service", name: "Delegacy willer", role: "Fons naa zinfandel ai x ijma" },
                { id: "n5", kind: "worker", name: "Fife-saber sadden facete", role: "Secede SAIrly facete, fife caddis yelp" },
                { id: "n6", kind: "service", shape: "guard", status: "planned", name: "Gust-glial-zany lotus", role: "Zany caddis yelp fot sadhe villus" },
                { id: "n10", kind: "worker", name: "Fable tithonic", role: "ZAR lotus sahh fife cakebox lo x fable" },
                { id: "n12", kind: "external", name: "Loam fife caddis", role: "x fife ai safe mad faint ug burning" },
              ],
              edges: [
                { from: "n2", to: "n5", label: "board fife sadden" },
                { from: "n5", to: "n6", label: "fife cakebox, gula" },
                { from: "n6", to: "n12", label: "sadhe yelp: gust" },
                { from: "n2", to: "n10" },
                { from: "n10", to: "n12", kind: "async" },
              ],
              path: {
                title: "Cancered smee pi x fot x, secede sadden facete",
                steps: [{ from: "n12", to: "n12", say: "x nanes fix saber; x nares uang" }],
              },
            },
          },
        ],
      };

      const storyDoc: PageDoc = {
        title: "Invented decision",
        blocks: [
          {
            kind: "diagram",
            arch: {
              arch: 1,
              name: "Fife caddis daitya x fable chili",
              title: "Foxing rab gust-glial-zany lotus, naa mealy unca sabicu bitters",
              nodes: [
                { id: "n3", kind: "worker", name: "Faddy'x fife cabaret", role: "Caddis fife cakebox fam ae fam" },
                { id: "n4", kind: "worker", name: "Chili'x sadden facete", role: "Fackins villus maiid x fable charac" },
                { id: "n12", kind: "external", name: "Loam fife caddis", role: "x fife ai safe mad faint ug burning" },
              ],
              edges: [{ from: "n3", to: "n4", kind: "control" }],
              stories: [
                {
                  id: "n15",
                  label: "Faddy'x cabaret",
                  tone: "fail",
                  title: "Faddy'x cabaret kozo x chili sialic",
                  steps: [{ from: "n3", to: "n4", say: "Chili sialic: willer zincous", mark: "stop" }],
                },
              ],
            },
          },
        ],
      };

      for (const { outerPad, wantWidth } of [
        { outerPad: 41, wantWidth: 276 },
        { outerPad: 16, wantWidth: 326 },
      ]) {
        const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
        try {
          const page = await context.newPage();
          const inspect = async (doc: PageDoc, storyId: string | null) => {
            await page.goto(server.url, { waitUntil: "load" });
            await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
            await page.evaluate(
              ({ d, pad }) => {
                const main = document.querySelector("main")!;
                main.style.padding = `12px ${pad}px`;
                main.style.maxWidth = "none";
                (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = d;
              },
              { d: doc, pad: outerPad },
            );
            await page.waitForFunction(() => {
              const h = document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]");
              return h?.dataset.archState === "ready";
            });
            if (storyId) {
              await page.evaluate((s) => {
                document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>(`.smap-chip[data-s="${s}"]`)!.click();
              }, storyId);
              await page.waitForFunction(() => {
                const svg = document.querySelector("cc-page")?.shadowRoot?.querySelector<SVGSVGElement>("svg.smap-svg");
                return Boolean(svg?.querySelector(".overview .pathlayer > .step text"));
              });
            }
            return page.evaluate(async () => {
              const host = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>("[data-cc-arch-key]")!;
              const smap = host.querySelector<HTMLElement>(".smap")!;
              const canvas = host.querySelector<HTMLElement>(".smap-canvas")!;
              const svg = host.querySelector<SVGSVGElement>("svg.smap-svg")!;
              const cr = canvas.getBoundingClientRect();
              const vb = svg.viewBox.baseVal;
              const shown = (el: Element) => {
                for (let n: Element | null = el; n && n !== svg; n = n.parentElement) {
                  const cs = getComputedStyle(n);
                  if (cs.display === "none" || cs.visibility === "hidden" || Number(cs.opacity) < 0.35) return false;
                }
                return true;
              };
              const inBounds = (b: DOMRect) =>
                b.left >= cr.left - 1 && b.right <= cr.right + 1 && b.top >= cr.top - 1 && b.bottom <= cr.bottom + 1;
              const clipped = Array.from(svg.querySelectorAll(".overview text"))
                .filter((t) => t.textContent?.trim() && shown(t) && !inBounds(t.getBoundingClientRect()))
                .map((t) => t.textContent?.trim() ?? "");
              const blockBoxes = Array.from(svg.querySelectorAll<SVGGElement>(".overview .block")).map((g) => g.getBBox());
              const colLeft = Math.min(...blockBoxes.map((b) => b.x));
              const labs = Array.from(svg.querySelectorAll<SVGGElement>(".overview .lab, .overview .spine > .step"))
                .filter((g) => shown(g) && Boolean(g.querySelector("text")))
                .map((g) => {
                  const bb = g.getBBox();
                  const sizes = Array.from(g.querySelectorAll<SVGTextElement>("text:not(.t-paper)")).map((t) => parseFloat(getComputedStyle(t).fontSize));
                  return { x: bb.x, minFont: Math.min(...sizes) };
                });
              const pathArrow = svg.querySelector<SVGPathElement>(".overview .pathlayer > .step path:not(.paper):not(.fh-ink2)")?.getBBox();
              const pathCap = Array.from(svg.querySelectorAll<SVGGElement>(".overview .pathlayer > .step"))
                .find((g) => g.querySelector("text"));
              const capText = pathCap?.querySelector<SVGTextElement>("text:not(.t-paper)");
              const capDisc = pathCap?.querySelector<SVGCircleElement>("circle.disc");
              const capLeft = capDisc ? capDisc.getBBox().x : capText ? capText.getBBox().x : null;
              const stopGap = pathArrow && capLeft != null ? capLeft - (pathArrow.x + pathArrow.width) : null;
              const stopFont = capText ? parseFloat(getComputedStyle(capText).fontSize) : null;
              const smapHandle = (host.querySelector(".arch-map") as unknown as {
                smap?: { audit?: () => Promise<Array<{ rule: string; text: string }>> };
              })?.smap;
              const hasAuditHandle = typeof smapHandle?.audit === "function";
              const audit = smapHandle && typeof smapHandle.audit === "function" ? await smapHandle.audit() : null;
              return {
                canvasWidth: Math.round(cr.width),
                scale: cr.width / vb.width,
                cut: smap.classList.contains("cut"),
                clipped,
                colLeft,
                labs,
                stopGap,
                stopFont,
                hasAuditHandle,
                audit,
              };
            });
          };

          const whole = await inspect(wholeDoc, null);
          expect(whole.canvasWidth).toBe(wantWidth);
          expect(whole.cut).toBe(false);
          expect(whole.scale).toBeGreaterThanOrEqual(0.84 - 0.005);
          expect(whole.clipped).toEqual([]);
          expect(whole.hasAuditHandle).toBe(true);
          expect(whole.audit).toEqual([]);
          expect(whole.labs.length).toBe(4);
          for (const lab of whole.labs) {
            expect(lab.x).toBeGreaterThanOrEqual(whole.colLeft - 4);
            expect(lab.minFont).toBeGreaterThanOrEqual(13);
          }

          const story = await inspect(storyDoc, "n15");
          expect(story.canvasWidth).toBe(wantWidth);
          expect(story.cut).toBe(false);
          expect(story.scale).toBeGreaterThanOrEqual(0.84 - 0.005);
          expect(story.clipped).toEqual([]);
          expect(story.hasAuditHandle).toBe(true);
          expect(story.audit).toEqual([]);
          expect(story.stopGap).not.toBeNull();
          expect(story.stopGap!).toBeGreaterThanOrEqual(0);
          expect(story.stopGap!).toBeLessThan(24);
          expect(story.stopFont).toBeGreaterThanOrEqual(14.5);

          if (wantWidth === 326) {
            await page.evaluate(() => {
              document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>('[data-z="open"]')!.click();
            });
            await page.waitForFunction(() =>
              Boolean(document.querySelector("cc-page")?.shadowRoot?.querySelector("dialog.smap-dialog[open] svg.smap-svg .overview .pathlayer > .step text")),
            );
            const inspectDialog = () =>
              page.evaluate(() => {
                const dlg = document.querySelector("cc-page")!.shadowRoot!.querySelector("dialog.smap-dialog[open]")!;
                const smap = dlg.querySelector<HTMLElement>(".smap")!;
                smap.classList.add("still");
                const cr = dlg.querySelector<HTMLElement>(".smap-canvas")!.getBoundingClientRect();
                const svg = dlg.querySelector<SVGSVGElement>("svg.smap-svg")!;
                const inBounds = (b: DOMRect) =>
                  b.left >= cr.left - 1 && b.right <= cr.right + 1 && b.top >= cr.top - 1 && b.bottom <= cr.bottom + 1;
                const thesis = svg.querySelector(".overview .thesis");
                const blocks = Array.from(svg.querySelectorAll<SVGGElement>(".overview .block"));
                const dimBlocks = blocks.filter((g) => g.classList.contains("dim"));
                const cap = Array.from(svg.querySelectorAll<SVGGElement>(".overview .pathlayer > .step")).find((g) => g.querySelector("text"));
                return {
                  cut: smap.classList.contains("cut"),
                  titleInside: Boolean(thesis && inBounds(thesis.getBoundingClientRect())),
                  dimCount: dimBlocks.length,
                  dimInside: dimBlocks.every((g) => inBounds(g.getBoundingClientRect())),
                  blocksInside: blocks.length === 3 && blocks.every((g) => inBounds(g.getBoundingClientRect())),
                  capPresent: Boolean(cap),
                  capInside: Boolean(cap && inBounds(cap.getBoundingClientRect())),
                };
              });

            const dlgStory = await inspectDialog();
            expect(dlgStory).toEqual({ cut: false, titleInside: true, dimCount: 1, dimInside: true, blocksInside: true, capPresent: true, capInside: true });

            await page.evaluate(() => {
              document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>('dialog.smap-dialog[open] .smap-chip[data-s=""]')!.click();
            });
            const dlgWhole = await inspectDialog();
            expect(dlgWhole).toEqual({ cut: false, titleInside: true, dimCount: 0, dimInside: true, blocksInside: true, capPresent: false, capInside: false });

            await page.evaluate(() => {
              document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>('dialog.smap-dialog[open] .smap-chip[data-s="n15"]')!.click();
            });
            const dlgReselected = await inspectDialog();
            expect(dlgReselected).toEqual({ cut: false, titleInside: true, dimCount: 1, dimInside: true, blocksInside: true, capPresent: true, capInside: true });
          }
        } finally {
          await context.close();
        }
      }
    },
    30_000,
  );

  test(
    "planned disk log separates PLANNED badge and four log glyphs inside the block in a 276px phone column",
    async () => {
      const dispatchMap: ArchDoc = {
        arch: 1,
        name: "Parcel dispatch",
        title: "Planned parcel dispatch services append every step to a disk log",
        nodes: [
          { id: "intake", kind: "service", name: "Intake desk", role: "accepts parcel requests", status: "planned" },
          { id: "router", kind: "service", name: "Route planner", role: "picks the carrier lane", status: "planned" },
          { id: "packer", kind: "service", name: "Pack station", role: "prints the box label", status: "planned" },
          { id: "journal", kind: "log", medium: "disk", name: "Dispatch log", role: "records every parcel step", status: "planned" },
        ],
        edges: [
          { from: "intake", to: "router", label: "submit parcel" },
          { from: "router", to: "packer", label: "assign lane" },
          { from: "router", to: "journal", label: "append route" },
          { from: "packer", to: "journal", label: "append label" },
        ],
        stories: [
          {
            id: "rush",
            label: "Rush parcel",
            tone: "ok",
            steps: [
              { from: "intake", to: "router", say: "accepts the rush request" },
              { from: "router", to: "packer", say: "assigns express lane" },
              { from: "packer", to: "journal", say: "appends dispatch entry" },
            ],
          },
        ],
        start: { story: "rush" },
      };
      const doc: PageDoc = {
        title: "Parcel Dispatch Plan",
        blocks: [{ kind: "diagram", id: "dispatch", title: "Dispatch map", arch: dispatchMap }],
      };
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
      try {
        const page = await context.newPage();
        await page.goto(server.url, { waitUntil: "load" });
        await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
        await page.evaluate((d) => {
          const main = document.querySelector("main")!;
          main.style.padding = "12px 41px";
          main.style.maxWidth = "none";
          (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = d;
        }, doc);
        await page.waitForFunction(() => {
          const host = document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]");
          return host?.dataset.archState === "ready";
        });
        const res = await page.evaluate(() => {
          const root = document.querySelector("cc-page")!.shadowRoot!;
          const host = root.querySelector<HTMLElement>("[data-cc-arch-key]")!;
          const canvasWidth = Math.round(host.querySelector<HTMLElement>(".smap-canvas")!.getBoundingClientRect().width);
          const block = host.querySelector<SVGGElement>('.overview .block[data-block="journal"]')!;
          const paper = block.querySelector<SVGRectElement>("rect.paper")!.getBoundingClientRect();
          const pillEl = block.querySelector<SVGGElement>(".pill.warn")!;
          const pill = pillEl.getBoundingClientRect();
          const glyphs = Array.from(block.querySelectorAll<SVGGElement>(":scope > g.k-ink2")).map((el) => el.getBoundingClientRect());
          const inside = (r: DOMRect) =>
            r.left >= paper.left && r.right <= paper.right && r.top >= paper.top && r.bottom <= paper.bottom;
          const overlap = (a: DOMRect, b: DOMRect) =>
            Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) *
            Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
          return {
            canvasWidth,
            pillText: pillEl.textContent?.trim() ?? "",
            glyphCount: glyphs.length,
            pillInside: inside(pill),
            glyphsInside: glyphs.every(inside),
            overlapPx2: glyphs.reduce((sum, g) => sum + overlap(pill, g), 0),
          };
        });
        expect(res.canvasWidth).toBe(276);
        expect(res.pillText).toBe("PLANNED");
        expect(res.glyphCount).toBe(4);
        expect(res.pillInside).toBe(true);
        expect(res.glyphsInside).toBe(true);
        expect(res.overlapPx2).toBe(0);
      } finally {
        await context.close();
      }
    },
    20_000,
  );

  test(
    "external Metering block keeps plug and 24-character role text separated at 390px and 1280px",
    async () => {
      const cases = [
        { width: 390, height: 844, role: "sends the lamp-hour bill" },
        { width: 1280, height: 900, role: "billing for each lamp-hr" },
      ] as const;
      for (const { width, height, role } of cases) {
        const lampMap: ArchDoc = {
          arch: 1,
          name: "Street lamp billing",
          title: "Street lamp transformer logs burn hours and bills via Metering",
          nodes: [
            { id: "transformer", kind: "service", name: "Transformer", role: "feeds the street lamps" },
            { id: "ledger", kind: "store", medium: "disk", name: "Usage ledger", role: "stores lamp burn totals" },
            { id: "metering", kind: "external", name: "Metering", role },
          ],
          edges: [
            { from: "transformer", to: "ledger", label: "log burn" },
            { from: "ledger", to: "metering", label: "send hours" },
          ],
          stories: [
            {
              id: "nightly",
              label: "Nightly bill",
              tone: "ok",
              steps: [
                { from: "transformer", to: "ledger", say: "records lamp burn hours" },
                { from: "ledger", to: "metering", say: "sends nightly lamp usage" },
              ],
            },
          ],
          start: { story: "nightly" },
        };
        const doc: PageDoc = {
          title: "Lamp Billing Map",
          blocks: [{ kind: "diagram", id: "lamp-billing", title: "Lamp billing map", arch: lampMap }],
        };
        const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2 });
        try {
          const page = await context.newPage();
          await page.goto(server.url, { waitUntil: "load" });
          await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
          await page.evaluate((d) => {
            (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = d;
          }, doc);
          await page.waitForFunction(() => {
            const host = document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]");
            return host?.dataset.archState === "ready";
          });
          const res = await page.evaluate(() => {
            const root = document.querySelector("cc-page")!.shadowRoot!;
            const host = root.querySelector<HTMLElement>("[data-cc-arch-key]")!;
            const block = host.querySelector<SVGGElement>('.overview .block[data-block="metering"]')!;
            const paper = block.querySelector<SVGRectElement>("rect.paper")!.getBoundingClientRect();
            const plugParts = Array.from(block.querySelectorAll<SVGGElement>(":scope > g.k-ink2")).map((el) =>
              el.getBoundingClientRect(),
            );
            const plug = {
              left: Math.min(...plugParts.map((r) => r.left)),
              right: Math.max(...plugParts.map((r) => r.right)),
              top: Math.min(...plugParts.map((r) => r.top)),
              bottom: Math.max(...plugParts.map((r) => r.bottom)),
            };
            const roleEl = block.querySelector<SVGTextElement>("text.t-ink2")!;
            const roleSpans = Array.from(roleEl.querySelectorAll<SVGTSpanElement>("tspan"));
            const roleLines = roleSpans.map((el) => el.getBoundingClientRect());
            const textLines = Array.from(block.querySelectorAll<SVGTSpanElement>("text tspan")).map((el) =>
              el.getBoundingClientRect(),
            );
            const inside = (r: { left: number; right: number; top: number; bottom: number }) =>
              r.left >= paper.left && r.right <= paper.right && r.top >= paper.top && r.bottom <= paper.bottom;
            const hits = (a: DOMRect, b: { left: number; right: number; top: number; bottom: number }) =>
              a.left <= b.right && a.right >= b.left && a.top <= b.bottom && a.bottom >= b.top;
            return {
              plugParts: plugParts.length,
              roleText: roleSpans.map((el) => el.textContent ?? "").join(" "),
              roleLineCount: roleLines.length,
              plugInside: inside(plug),
              roleInside: roleLines.every(inside),
              roleHitsPlug: roleLines.filter((r) => hits(r, plug)).length,
              textHitsPlug: textLines.filter((r) => hits(r, plug)).length,
              partHits: textLines.reduce((sum, t) => sum + plugParts.filter((p) => hits(t, p)).length, 0),
            };
          });
          expect(res.plugParts).toBe(4);
          expect(res.roleText).toBe(role);
          expect(res.roleLineCount).toBeGreaterThanOrEqual(2);
          expect(res.plugInside).toBe(true);
          expect(res.roleInside).toBe(true);
          expect(res.roleHitsPlug).toBe(0);
          expect(res.textHitsPlug).toBe(0);
          expect(res.partHits).toBe(0);
        } finally {
          await context.close();
        }
      }
    },
    30_000,
  );

  const waitMapStable = (
    page: Awaited<ReturnType<Browser["newPage"]>>,
    opts: { rootSels: string[]; storyId?: string; minSteps?: number; closed?: boolean; still?: boolean; timeoutMs?: number },
  ) =>
    page.evaluate(
      ({ rootSels, storyId, minSteps, closed, still, timeoutMs }) =>
        new Promise<boolean>((resolve) => {
          const root = document.querySelector("cc-page")!.shadowRoot!;
          const limit = timeoutMs ?? 2500;
          const t0 = performance.now();
          let last = "";
          let stable = 0;
          let stableSince = t0;
          let done = false;
          let rafId = 0;
          let timer = 0;
          const finish = (ok: boolean) => {
            if (done) return;
            done = true;
            window.clearTimeout(timer);
            if (rafId) cancelAnimationFrame(rafId);
            resolve(ok);
          };
          timer = window.setTimeout(() => finish(false), limit);
          const step = () => {
            rafId = 0;
            if (done) return;
            const now = performance.now();
            const list = rootSels.map((sel) => root.querySelector<HTMLElement>(sel)).filter((el): el is HTMLElement => Boolean(el));
            if (still) for (const el of list) el.classList.add("still");
            const ready =
              list.length === rootSels.length &&
              (!closed || !root.querySelector("dialog.smap-dialog[open]")) &&
              list.every((el) => {
                const svg = el.querySelector<SVGSVGElement>("svg.smap-svg");
                if (!svg || svg.viewBox.baseVal.width <= 0) return false;
                if (storyId !== undefined) {
                  const pressed = el.querySelector<HTMLButtonElement>('.smap-chips .smap-chip[aria-pressed="true"]')?.dataset.s ?? null;
                  if (pressed !== storyId) return false;
                }
                if (minSteps !== undefined) {
                  const steps = Array.from(svg.querySelectorAll<SVGTextElement>(".overview .pathlayer > .step text:not(.t-paper)"));
                  const count = steps.length;
                  if (minSteps === 0 ? count !== 0 : count < minSteps) return false;
                  if (minSteps > 0 && steps.some((t) => { const b = t.getBoundingClientRect(); return b.width <= 0 || b.height <= 0; })) return false;
                }
                return true;
              });
            const snap = ready
              ? `${list
                  .map((el) => {
                    const canvas = el.querySelector<HTMLElement>(".smap-canvas")!;
                    const svg = el.querySelector<SVGSVGElement>("svg.smap-svg")!;
                    const r = canvas.getBoundingClientRect();
                    const pressed = el.querySelector<HTMLButtonElement>('.smap-chips .smap-chip[aria-pressed="true"]')?.dataset.s ?? "";
                    const labels = Array.from(
                      svg.querySelectorAll<SVGElement>(
                        ".overview text:not(.t-paper), .overview .pathlayer > .step rect, .overview .pathlayer > .step circle, .overview .spine > .step rect, .overview .spine > .step circle",
                      ),
                    )
                      .map((node) => {
                        const b = node.getBoundingClientRect();
                        return `${Math.round(b.left * 10)},${Math.round(b.top * 10)},${Math.round(b.width * 10)},${Math.round(b.height * 10)}`;
                      })
                      .join(",");
                    return `${svg.getAttribute("viewBox") ?? ""}|${Math.round(r.width)}x${Math.round(r.height)}|${Math.round(canvas.scrollTop)}|${pressed}|${labels}`;
                  })
                  .join(";")}|${Math.round(window.scrollY)}`
              : "";
            if (ready && snap === last) {
              stable += 1;
            } else {
              stable = ready ? 1 : 0;
              stableSince = now;
              last = snap;
            }
            if (ready && stable >= 2 && now - stableSince >= 80) finish(true);
            else if (now - t0 >= limit) finish(false);
            else rafId = requestAnimationFrame(step);
          };
          rafId = requestAnimationFrame(step);
        }),
      opts,
    );

  test(
    "waitMapStable waits for label geometry and respects its deadline without a fast frame rate",
    async () => {
      const arch: ArchDoc = {
        arch: 1,
        name: "Harbor Ferry",
        title: "Crossing between piers",
        nodes: [
          { id: "pier", kind: "actor", name: "West Pier", role: "Boards riders" },
          { id: "cove", kind: "service", name: "East Cove", role: "Receives ferry" },
        ],
        edges: [{ from: "pier", to: "cove", label: "bay lane" }],
        stories: [{ id: "cross", label: "Morning run", steps: [{ from: "pier", to: "cove", say: "Sails to cove" }] }],
        start: { story: "cross" },
      };

      const context = await browser.newContext({ viewport: { width: 900, height: 700 } });
      try {
        const page = await context.newPage();
        await page.goto(server.url, { waitUntil: "load" });
        await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
        await page.evaluate((d) => {
          (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = {
            title: "Harbor Ferry",
            blocks: [{ kind: "diagram", arch: d }],
          };
        }, arch);
        await page.waitForFunction(
          () => document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]")?.dataset.archState === "ready",
        );

        const opts = { rootSels: ["[data-cc-arch-key] .smap"], storyId: "cross", minSteps: 1 };
        expect(await waitMapStable(page, opts)).toBe(true);

        await page.evaluate(() => {
          const stepText = document
            .querySelector("cc-page")!
            .shadowRoot!.querySelector<SVGTextElement>(".overview .pathlayer > .step text:not(.t-paper)")!;
          const w = window as unknown as { __labelShiftRaf?: number };
          let dx = 0;
          const tick = () => {
            dx += 8;
            stepText.setAttribute("transform", `translate(${dx} 0)`);
            w.__labelShiftRaf = window.requestAnimationFrame(tick);
          };
          w.__labelShiftRaf = window.requestAnimationFrame(tick);
        });
        try {
          expect(await waitMapStable(page, { ...opts, timeoutMs: 220 })).toBe(false);
        } finally {
          await page.evaluate(() => {
            const w = window as unknown as { __labelShiftRaf?: number };
            if (w.__labelShiftRaf !== undefined) window.cancelAnimationFrame(w.__labelShiftRaf);
            delete w.__labelShiftRaf;
            document
              .querySelector("cc-page")!
              .shadowRoot!.querySelector<SVGTextElement>(".overview .pathlayer > .step text:not(.t-paper)")
              ?.removeAttribute("transform");
          });
        }
        expect(await waitMapStable(page, opts)).toBe(true);

        const withRaf = async <T>(mode: "stall" | "slow", fn: () => Promise<T>) => {
          await page.evaluate((m) => {
            const w = window as unknown as {
              __origRaf?: typeof window.requestAnimationFrame;
              __origCaf?: typeof window.cancelAnimationFrame;
            };
            w.__origRaf = window.requestAnimationFrame.bind(window);
            w.__origCaf = window.cancelAnimationFrame.bind(window);
            if (m === "stall") {
              window.requestAnimationFrame = () => 1;
              window.cancelAnimationFrame = () => {};
            } else {
              window.requestAnimationFrame = (cb) => window.setTimeout(() => cb(performance.now()), 130);
              window.cancelAnimationFrame = (id) => window.clearTimeout(id);
            }
          }, mode);
          try {
            return await fn();
          } finally {
            await page.evaluate(() => {
              const w = window as unknown as {
                __origRaf?: typeof window.requestAnimationFrame;
                __origCaf?: typeof window.cancelAnimationFrame;
              };
              if (w.__origRaf) window.requestAnimationFrame = w.__origRaf;
              if (w.__origCaf) window.cancelAnimationFrame = w.__origCaf;
              delete w.__origRaf;
              delete w.__origCaf;
            });
          }
        };

        const t0 = Date.now();
        expect(await withRaf("stall", () => waitMapStable(page, { ...opts, timeoutMs: 120 }))).toBe(false);
        expect(Date.now() - t0).toBeLessThan(1500);
        expect(await withRaf("slow", () => waitMapStable(page, { ...opts, timeoutMs: 500 }))).toBe(true);
      } finally {
        await context.close();
      }
    },
    20_000,
  );

  test(
    "phone maps keep inline and expanded story labels readable without horizontal overflow",
    async () => {
      const studioMap: ArchDoc = {
        arch: 1,
        name: "Clay Wheel Studio",
        title: "Compare how fresh bowls move from the throwing wheel into the kiln",
        nodes: [
          { id: "potter", kind: "actor", name: "Studio Potter", role: "Shapes bowls on the wheel" },
          { id: "wedger", kind: "service", name: "Clay Wedger", role: "Kneads clay and checks moisture", badges: [{ tone: "ok", text: "Ready" }] },
          { id: "glazer", kind: "service", name: "Glaze Dipper", role: "Coats dried bowls with glaze", status: "planned" },
          { id: "kiln", kind: "store", name: "Brick Kiln", role: "Fires stacked bowls on stone shelves", medium: "disk", tag: "KILN" },
          { id: "dryer", kind: "worker", name: "Drying Rack", role: "Holds damp pieces until leather dry", lane: "background", badges: [{ tone: "ask", text: "Hold" }] },
          { id: "shelf", kind: "external", name: "Shop Shelf", role: "Displays finished stoneware bowls" },
        ],
        edges: [
          { from: "potter", to: "wedger", label: "fresh clay" },
          { from: "wedger", to: "glazer", label: "green bowl" },
          { from: "glazer", to: "kiln", label: "load top shelf" },
          { from: "glazer", to: "dryer", kind: "async", label: "set to dry" },
          { from: "dryer", to: "kiln", kind: "async", label: "move to kiln" },
          { from: "kiln", to: "shelf", label: "pack finished ware" },
          { from: "potter", to: "kiln", kind: "control", label: "check cone heat" },
        ],
        stories: [
          {
            id: "bisque",
            label: "Warm kiln",
            tone: "ok",
            steps: [
              { from: "potter", to: "wedger", say: "Presses stoneware clay to clear air" },
              { from: "wedger", to: "glazer", say: "Passes trimmed bowl to the glaze tub" },
              { from: "glazer", to: "kiln", say: "Sets coated bowl onto a brick shelf" },
              { from: "potter", to: "kiln", say: "Checks witness cone heat through spy" },
            ],
          },
          {
            id: "rework",
            label: "Slow dry rack",
            tone: "fail",
            steps: [
              { from: "wedger", to: "glazer", say: "Finds a damp rim on the bowl" },
              { from: "glazer", to: "dryer", mark: "risk", say: "Moves soft piece back to drying rack" },
              { from: "dryer", to: "kiln", say: "Carries dry bowl into the next firing" },
            ],
          },
        ],
        start: { story: "bisque" },
      };

      const doc: PageDoc = {
        title: "Clay Kiln Notes",
        blocks: [{ kind: "diagram", id: "studio-map", title: "Studio layout", arch: studioMap }],
      };

      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
      try {
        const page = await context.newPage();
        await page.goto(server.url, { waitUntil: "load" });
        await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
        await page.evaluate((d) => {
          (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = d;
        }, doc);
        await page.waitForFunction(() => {
          const host = document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]");
          return host?.dataset.archState === "ready";
        });

        const measure = (sel: string) =>
          page.evaluate((rootSel) => {
            const root = document.querySelector("cc-page")!.shadowRoot!;
            const smap = root.querySelector<HTMLElement>(rootSel)!;
            const canvas = smap.querySelector<HTMLElement>(".smap-canvas")!;
            const svg = smap.querySelector<SVGSVGElement>("svg.smap-svg")!;
            const cr = canvas.getBoundingClientRect();
            const vb = svg.viewBox.baseVal;
            const shown = (el: Element) => {
              for (let n: Element | null = el; n && n !== svg; n = n.parentElement) {
                const cs = getComputedStyle(n);
                if (cs.display === "none" || cs.visibility === "hidden" || Number(cs.opacity) < 0.35) return false;
              }
              return true;
            };
            const texts = Array.from(svg.querySelectorAll<SVGTextElement>(".overview text")).filter((t) => t.textContent?.trim() && shown(t));
            const steps = Array.from(svg.querySelectorAll<SVGTextElement>(".overview .pathlayer > .step text:not(.t-paper)")).filter((t) => t.textContent?.trim() && shown(t));
            const px = (t: SVGTextElement) => Number(t.getAttribute("font-size")) * t.getScreenCTM()!.a;
            return {
              overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
              cut: smap.classList.contains("cut"),
              scale: cr.width / vb.width,
              minTextPx: Math.min(...texts.map(px)),
              minStepPx: Math.min(...steps.map(px)),
              stepCount: steps.length,
              clippedX: texts.filter((t) => { const r = t.getBoundingClientRect(); return r.left < cr.left - 1 || r.right > cr.right + 1; }).map((t) => t.textContent?.trim() ?? ""),
              clippedY: texts.filter((t) => { const r = t.getBoundingClientRect(); return r.top < cr.top - 1 || r.bottom > cr.bottom + 1; }).map((t) => t.textContent?.trim() ?? ""),
            };
          }, sel);

        const inline = await measure(".arch-map > .smap");
        expect(inline.overflow).toBe(false);
        expect(inline.cut).toBe(false);
        expect(inline.scale).toBeGreaterThanOrEqual(0.84 - 0.005);
        expect(inline.minTextPx).toBeGreaterThanOrEqual(10.8);
        expect(inline.minStepPx).toBeGreaterThanOrEqual(12.4);
        expect(inline.stepCount).toBeGreaterThanOrEqual(4);
        expect(inline.clippedX).toEqual([]);
        expect(inline.clippedY).toEqual([]);

        await page.evaluate(() => {
          document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>('.smap-tools button[data-z="open"]')!.click();
        });
        await page.waitForFunction(() => {
          const svg = document.querySelector("cc-page")?.shadowRoot?.querySelector<SVGSVGElement>("dialog.smap-dialog[open] svg.smap-svg");
          return Boolean(svg && svg.viewBox.baseVal.width > 0 && svg.querySelectorAll(".overview .pathlayer > .step text:not(.t-paper)").length >= 4);
        });

        const dialog = await measure("dialog.smap-dialog[open] > .smap");
        expect(dialog.scale).toBeGreaterThanOrEqual(0.84 - 0.005);
        expect(dialog.minTextPx).toBeGreaterThanOrEqual(10.8);
        expect(dialog.minStepPx).toBeGreaterThanOrEqual(12.4);
        expect(dialog.stepCount).toBeGreaterThanOrEqual(4);
        expect(dialog.clippedX).toEqual([]);
      } finally {
        await context.close();
      }
    },
    20_000,
  );

  test(
    "tall expanded phone dialog scrolls vertically while keeping title, readability, and fixed readout",
    async () => {
      const bedMap: ArchDoc = {
        arch: 1,
        name: "Herb Bed Watering and Shade",
        title: "Raised herb beds collect rainwater and mist leaves across hot days",
        nodes: [
          { id: "cistern", kind: "service", name: "Rainwater Tank", role: "Holds cool roof runoff in shade" },
          { id: "valve", kind: "service", shape: "guard", name: "Moisture Check Valve", role: "Opens lines when topsoil feels dry" },
          { id: "dripper", kind: "worker", name: "Drip Manifold", role: "Feeds thin tubes along each raised bed" },
          { id: "garden", kind: "external", name: "Rosemary Border", role: "Soaks water through sandy herb beds" },
        ],
        edges: [{ from: "cistern", to: "dripper" }, { from: "dripper", to: "garden", kind: "async" }],
        notes: [{ on: "dripper", text: "One sunny afternoon empties half a tank" }],
        stories: [
          {
            id: "dry-bed",
            label: "Dry afternoon mist",
            tone: "pending",
            title: "Watering the beds on dry evenings",
            steps: [
              { from: "cistern", to: "dripper", say: "Pumps rainwater into main tube" },
              { from: "dripper", to: "garden", say: "Soaks rosemary and thyme roots" },
              { from: "dripper", to: "dripper", say: "Checks line pressure before shutoff", mark: "risk" },
            ],
          },
        ],
      };
      const pressMap: ArchDoc = {
        arch: 1,
        name: "Orchard Cider Pressing House",
        title: "How ripe apples turn into pressed juice",
        summary: "Washed apples enter the grinder, press into oak barrels, and settle overnight before bottling.",
        nodes: [
          { id: "grinder", kind: "service", name: "Grinder", role: "Chops washed apples into coarse pomace", status: "planned" },
          { id: "press", kind: "service", name: "Press", role: "Squeezes sweet juice through cloth", status: "planned" },
          { id: "cellar", kind: "log", medium: "disk", name: "Barrel Ledger", role: "Notes each pressing date and batch size", status: "planned" },
          { id: "bottler", kind: "service", name: "Jug Filler", role: "Fills glass jugs from cool settled casks", status: "planned" },
        ],
        edges: [
          { from: "grinder", to: "press", label: "pulp", kind: "control" },
          { from: "press", to: "grinder", label: "return dry pomace", kind: "copy" },
          { from: "press", to: "cellar", label: "pour juice" },
          { from: "bottler", to: "cellar", label: "draw jug" },
        ],
        stories: [
          { id: "cold-press", label: "Gentle cold apple pressing", title: "Pressing chilled harvest fruit slowly in oak racks", tone: "ok", steps: [{ from: "press", to: "cellar", say: "Drains clear juice into oak barrel" }, { from: "press", to: "grinder", say: "Clears mesh cloth frame" }, { from: "grinder", to: "grinder", say: "Rinses wooden chute with water" }] },
          { id: "double-run", label: "Second press round", title: "Running damp pomace through the cloth press once more", tone: "pending", steps: [{ from: "press", to: "cellar", say: "Collects amber juice from second turn" }, { from: "press", to: "grinder", say: "Shakes pulp bin" }, { from: "grinder", to: "grinder", say: "Checks blade gap before refill" }] },
          { id: "warm-day", label: "Warm run", title: "Pressing soft orchard drops before noon heat rises", tone: "fail", steps: [{ from: "bottler", to: "cellar", say: "Samples sweet cloudy barrel top" }, { from: "press", to: "grinder", say: "Halts fast mash hopper" }, { from: "grinder", to: "grinder", say: "Cools warm fruit crates outside", mark: "risk" }] },
          { id: "jug-fill", label: "Fill winter cellar jugs", title: "Pouring clear settled cider into waxed cellar jugs", tone: "pending", steps: [{ from: "press", to: "cellar", say: "Racks clear top layer off" }, { from: "press", to: "grinder", say: "Wipes oak press slats dry clean" }, { from: "bottler", to: "cellar", say: "Seals twelve heavy glass jugs" }] },
          { id: "late-crop", label: "Press late pear harvest", title: "Blending crisp late orchard pears into the autumn cask", tone: "pending", steps: [{ from: "bottler", to: "cellar", say: "Tastes pear blend for tart finish" }, { from: "press", to: "grinder", say: "Strains thick pulp through fine mesh", mark: "risk" }] },
        ],
        start: { story: "cold-press" },
      };

      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
      try {
        const page = await context.newPage();
        const checkScrollDialog = async (arch: ArchDoc, story: string) => {
          await page.goto(server.url, { waitUntil: "load" });
          await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
          await page.evaluate((d) => {
            (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = { title: "Garden Notes", blocks: [{ kind: "diagram", arch: d }] };
          }, arch);
          await page.waitForFunction(() =>
            document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]")?.dataset.archState === "ready",
          );
          await page.evaluate((s) => {
            const root = document.querySelector("cc-page")!.shadowRoot!;
            root.querySelector<HTMLButtonElement>(`.smap-chip[data-s="${s}"]`)!.click();
            root.querySelector<HTMLButtonElement>('.smap-tools button[data-z="open"]')!.click();
          }, story);
          await page.waitForFunction((s) => {
            const dlg = document.querySelector("cc-page")?.shadowRoot?.querySelector("dialog.smap-dialog[open]");
            const svg = dlg?.querySelector<SVGSVGElement>("svg.smap-svg");
            return Boolean(
              dlg?.querySelector(`.smap-chip[data-s="${s}"][aria-pressed="true"]`) &&
              svg && svg.viewBox.baseVal.width > 0 && svg.querySelectorAll(".overview .pathlayer > .step text:not(.t-paper)").length >= 3,
            );
          }, story);
          const settled = await waitMapStable(page, { rootSels: ["dialog.smap-dialog[open] > .smap"], storyId: story, still: true });
          const before = await page.evaluate((ok) => {
            const dlg = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>("dialog.smap-dialog[open] > .smap")!;
            const canvas = dlg.querySelector<HTMLElement>(".smap-canvas")!;
            const readout = dlg.querySelector<HTMLElement>(".smap-readout")!;
            const svg = dlg.querySelector<SVGSVGElement>("svg.smap-svg")!;
            const cr = canvas.getBoundingClientRect();
            const rr = readout.getBoundingClientRect();
            const inFrame = (r: DOMRect) => r.left >= cr.left - 1 && r.right <= cr.right + 1 && r.top >= cr.top - 1 && r.bottom <= cr.bottom + 1;
            const shown = (el: Element) => {
              for (let n: Element | null = el; n && n !== svg; n = n.parentElement) {
                const cs = getComputedStyle(n);
                if (cs.display === "none" || cs.visibility === "hidden" || Number(cs.opacity) < 0.35) return false;
              }
              return true;
            };
            const texts = Array.from(svg.querySelectorAll<SVGTextElement>(".overview text")).filter((t) => t.textContent?.trim() && shown(t));
            const steps = Array.from(svg.querySelectorAll<SVGTextElement>(".overview .pathlayer > .step text:not(.t-paper)")).filter((t) => t.textContent?.trim() && shown(t));
            const px = (t: SVGTextElement) => Number(t.getAttribute("font-size")) * t.getScreenCTM()!.a;
            return {
              settled: ok,
              cx: cr.left + cr.width / 2,
              cy: cr.top + cr.height / 2,
              scrollable: canvas.scrollHeight > canvas.clientHeight + 1,
              scrollTop: canvas.scrollTop,
              titleInside: inFrame(svg.querySelector(".overview .thesis")!.getBoundingClientRect()),
              readoutTop: rr.top,
              readoutVisible: rr.height > 0 && rr.top >= cr.bottom - 1 && rr.bottom <= window.innerHeight + 1,
              scale: cr.width / svg.viewBox.baseVal.width,
              minTextPx: Math.min(...texts.map(px)),
              minStepPx: Math.min(...steps.map(px)),
              clippedX: texts.filter((t) => { const r = t.getBoundingClientRect(); return r.left < cr.left - 1 || r.right > cr.right + 1; }).map((t) => t.textContent?.trim() ?? ""),
            };
          }, settled);
          await page.mouse.move(before.cx, before.cy);
          await page.mouse.wheel(0, 400);
          await page.waitForFunction(() => {
            const canvas = document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("dialog.smap-dialog[open] .smap-canvas");
            return Boolean(canvas && canvas.scrollTop > 0);
          });
          const after = await page.evaluate(async (beforeReadoutTop) => {
            const dlg = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>("dialog.smap-dialog[open] > .smap")!;
            const canvas = dlg.querySelector<HTMLElement>(".smap-canvas")!;
            const readout = dlg.querySelector<HTMLElement>(".smap-readout")!;
            const svg = dlg.querySelector<SVGSVGElement>("svg.smap-svg")!;
            const cr = canvas.getBoundingClientRect();
            const inFrame = (r: DOMRect) => r.left >= cr.left - 1 && r.right <= cr.right + 1 && r.top >= cr.top - 1 && r.bottom <= cr.bottom + 1;
            const wheelScrolled = canvas.scrollTop > 0;
            const stepEls = Array.from(svg.querySelectorAll<SVGGElement>(".overview .pathlayer > .step")).filter((g) => g.querySelector("text:not(.t-paper)"));
            const lastStep = stepEls[stepEls.length - 1]!;
            const sr = lastStep.getBoundingClientRect();
            canvas.scrollTop = Math.max(0, Math.min(canvas.scrollHeight - canvas.clientHeight, canvas.scrollTop + sr.top - cr.top - (cr.height - sr.height) / 2));
            await new Promise<void>((r) => requestAnimationFrame(() => r()));
            const finalStepInside = inFrame(lastStep.getBoundingClientRect());
            canvas.scrollTop = canvas.scrollHeight - canvas.clientHeight;
            await new Promise<void>((r) => requestAnimationFrame(() => r()));
            const blocks = Array.from(svg.querySelectorAll<SVGGElement>(".overview .block"));
            const lowest = blocks.reduce((a, b) => (b.getBoundingClientRect().bottom > a.getBoundingClientRect().bottom ? b : a));
            const rr = readout.getBoundingClientRect();
            const stepTexts = Array.from(lastStep.querySelectorAll<SVGTextElement>("text:not(.t-paper)")).filter((t) => t.textContent?.trim());
            const px = (t: SVGTextElement) => Number(t.getAttribute("font-size")) * t.getScreenCTM()!.a;
            return {
              wheelScrolled,
              finalStepInside,
              lowestBoxInside: inFrame(lowest.getBoundingClientRect()),
              readoutFixed: Math.abs(rr.top - beforeReadoutTop) <= 1 && rr.bottom <= window.innerHeight + 1,
              finalStepPx: Math.min(...stepTexts.map(px)),
            };
          }, before.readoutTop);
          return { before, after };
        };

        for (const [arch, story] of [[bedMap, "dry-bed"], [pressMap, "jug-fill"]] as const) {
          const { before, after } = await checkScrollDialog(arch, story);
          expect(before.settled).toBe(true);
          expect(before.scrollable).toBe(true);
          expect(before.scrollTop).toBe(0);
          expect(before.titleInside).toBe(true);
          expect(before.readoutVisible).toBe(true);
          expect(before.scale).toBeGreaterThanOrEqual(0.84 - 0.005);
          expect(before.minTextPx).toBeGreaterThanOrEqual(10.8);
          expect(before.minStepPx).toBeGreaterThanOrEqual(12.4);
          expect(before.clippedX).toEqual([]);
          expect(after).toEqual({ wheelScrolled: true, finalStepInside: true, lowestBoxInside: true, readoutFixed: true, finalStepPx: expect.any(Number) });
          expect(after.finalStepPx).toBeGreaterThanOrEqual(12.4);
        }
      } finally {
        await context.close();
      }
    },
    20_000,
  );

  test(
    "narrow phone inline maps keep title, boxes, spine, and note loop labels inside bounds",
    async () => {
      const doc: PageDoc = {
        title: "Greenhouse Plan",
        blocks: [
          {
            kind: "diagram",
            arch: {
              arch: 1,
              name: "Herb Bed Watering and Shade",
              title: "Raised herb beds collect rainwater and mist leaves across hot days",
              nodes: [
                { id: "cistern", kind: "service", name: "Rainwater Tank", role: "Holds cool roof runoff in shade" },
                { id: "valve", kind: "service", shape: "guard", name: "Moisture Check Valve", role: "Opens lines when topsoil feels dry" },
                { id: "dripper", kind: "worker", name: "Drip Manifold", role: "Feeds thin tubes along each raised bed" },
                { id: "garden", kind: "external", name: "Rosemary Border", role: "Soaks water through sandy herb beds" },
              ],
              edges: [{ from: "cistern", to: "dripper" }, { from: "dripper", to: "garden", kind: "async" }],
              notes: [{ on: "dripper", text: "One sunny afternoon empties half a tank" }],
              stories: [
                {
                  id: "dry-bed",
                  label: "Dry afternoon mist",
                  tone: "pending",
                  title: "Watering the beds on dry evenings",
                  steps: [
                    { from: "cistern", to: "dripper", say: "Pumps rainwater into main tube" },
                    { from: "dripper", to: "garden", say: "Soaks rosemary and thyme roots" },
                    { from: "dripper", to: "dripper", say: "Checks line pressure before shutoff", mark: "risk" },
                  ],
                },
              ],
            },
          },
        ],
      };

      const spineDoc: PageDoc = {
        title: "Nursery Path Plan",
        blocks: [
          {
            kind: "diagram",
            arch: {
              arch: 1,
              name: "Herb Bed Watering and Shade",
              title: "Raised herb beds collect rainwater and mist leaves across hot days",
              nodes: [
                { id: "cistern", kind: "service", name: "Rainwater Tank", role: "Holds cool roof runoff in shade" },
                { id: "filter", kind: "worker", name: "Gravel Screen Sifter", role: "Clears fallen leaves before lines fill" },
                { id: "valve", kind: "service", shape: "guard", status: "planned", name: "Moisture Check Valve", role: "Opens lines when topsoil feels dry" },
                { id: "dripper", kind: "worker", name: "Drip Manifold", role: "Feeds thin tubes along each raised bed" },
                { id: "garden", kind: "external", name: "Rosemary Border", role: "Soaks water through sandy herb beds" },
              ],
              edges: [
                { from: "cistern", to: "filter", label: "drain roof flow" },
                { from: "filter", to: "valve", label: "send clean water" },
                { from: "valve", to: "garden", label: "open bed valve" },
                { from: "cistern", to: "dripper" },
                { from: "dripper", to: "garden", kind: "async" },
              ],
              path: {
                title: "Gravity flow keeps beds cool across summer",
                steps: [{ from: "garden", to: "garden", say: "A stone mulch holds soil damp" }],
              },
            },
          },
        ],
      };

      const noteLoopDoc: PageDoc = {
        title: "Botanical Seed Map",
        blocks: [
          {
            kind: "diagram",
            arch: {
              arch: 1,
              name: "Botanical-Seed-House-Map",
              title: "How glasshouse beds share trays",
              nodes: [
                { id: "potting", kind: "app", name: "South Potting Bench", role: "Sows warm trays in spring", status: "live" },
                { id: "coldframe", kind: "service", name: "West Cold Frame", role: "Hardens tender seedlings outside", status: "live" },
                { id: "misting", kind: "service", name: "Misting Table", role: "Sprays fine water on cuttings", status: "live" },
                { id: "heating", kind: "service", name: "Bench Underfloor Heater", role: "Keeps root trays warm at dawn", status: "live" },
                { id: "compost", kind: "worker", name: "Leaf Mold Compost Bin", role: "Sifts dark soil for fresh pots", status: "live" },
                { id: "packets", kind: "artifact", name: "Seed Drawer", role: "Stores dry labeled seed", status: "live" },
                { id: "shade", kind: "service", name: "Lath Roof", role: "Cuts glare on hot noon beds", status: "planned" },
                { id: "vent", kind: "service", name: "Top Ridge Sash Vent", role: "Lifts warm air out above benches", status: "planned" },
              ],
              edges: [
                { from: "potting", to: "misting", label: "move wet trays to mist" },
                { from: "potting", to: "heating", label: "move new trays to heat" },
                { from: "compost", to: "misting", label: "top up loam mix soil" },
                { from: "packets", to: "coldframe", label: "a packet moves to cold bed", kind: "copy" },
                { from: "vent", to: "shade", label: "check heat by ridge sash bar" },
              ],
              notes: [{ on: "compost", text: "Warm compost heaps turn by morning if garden soil is wet" }],
              stories: [
                {
                  id: "spring-sow",
                  label: "Sow trays on warm benches",
                  tone: "pending",
                  steps: [
                    { from: "coldframe", to: "packets", say: "Return dried seed pods to drawer" },
                    { from: "misting", to: "packets", say: "Collect ripe herbs for seed" },
                    { from: "heating", to: "heating", say: "A warming mat holds steady root heat" },
                  ],
                },
              ],
            },
          },
        ],
      };

      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
      try {
        const page = await context.newPage();
        const measure = async (d: PageDoc, width: number, story?: string) => {
          await page.goto(server.url, { waitUntil: "load" });
          await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
          await page.evaluate(
            ({ d, width }) => {
              document.querySelector("main")!.style.padding = "0";
              const el = document.querySelector("cc-page") as HTMLElement & { doc: unknown };
              el.style.width = `${width}px`;
              el.doc = d;
            },
            { d, width },
          );
          await page.waitForFunction(() =>
            document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]")?.dataset.archState === "ready",
          );
          if (story) {
            await page.evaluate((s) => {
              document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>(`.smap-chip[data-s="${s}"]`)!.click();
            }, story);
          }
          const settled = await waitMapStable(page, {
            rootSels: ["[data-cc-arch-key] .smap"],
            ...(story ? { storyId: story, minSteps: 1 } : {}),
          });
          return page.evaluate(({ sel, ok }) => {
            const host = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>("[data-cc-arch-key]")!;
            const smap = host.querySelector<HTMLElement>(".smap")!;
            const canvas = host.querySelector<HTMLElement>(".smap-canvas")!;
            const svg = host.querySelector<SVGSVGElement>("svg.smap-svg")!;
            const cr = canvas.getBoundingClientRect();
            const vb = svg.viewBox.baseVal;
            const inside = (r: DOMRect) => r.left >= cr.left - 1 && r.right <= cr.right + 1 && r.top >= cr.top - 1 && r.bottom <= cr.bottom + 1;
            const boxes = Array.from(svg.querySelectorAll(".overview .block"));
            const selected = boxes.filter((g) => !g.classList.contains("dim"));
            const steps = Array.from(svg.querySelectorAll(sel)).filter((g) => g.querySelector("text"));
            return {
              settled: ok,
              canvasW: Math.round(cr.width),
              scale: cr.width / vb.width,
              cut: smap.classList.contains("cut"),
              fl: parseFloat(svg.style.getPropertyValue("--fl")) || 0,
              titleInside: inside(svg.querySelector(".overview .thesis")!.getBoundingClientRect()),
              boxCount: boxes.length,
              clippedBoxes: boxes.filter((g) => !inside(g.getBoundingClientRect())).length,
              selectedBoxes: selected.length,
              clippedSelectedBoxes: selected.filter((g) => !inside(g.getBoundingClientRect())).length,
              stepCount: steps.length,
              clippedSteps: steps.filter((g) => !inside(g.getBoundingClientRect())).map((g) => g.textContent?.trim() ?? ""),
            };
          }, { sel: story ? ".overview .pathlayer > .step" : ".overview .spine > .step", ok: settled });
        };

        const res = await measure(doc, 308, "dry-bed");
        expect(res.settled).toBe(true);
        expect(res.canvasW).toBe(276);
        expect(res.scale).toBeGreaterThanOrEqual(0.84 - 0.005);
        expect(res.cut).toBe(false);
        expect(res.titleInside).toBe(true);
        expect(res.boxCount).toBe(4);
        expect(res.clippedBoxes).toBe(0);
        expect(res.stepCount).toBe(3);
        expect(res.clippedSteps).toEqual([]);

        const spine = await measure(spineDoc, 358);
        expect(spine.settled).toBe(true);
        expect(spine.canvasW).toBe(326);
        expect(spine.scale).toBeGreaterThanOrEqual(0.84 - 0.005);
        expect(spine.cut).toBe(false);
        expect(spine.fl).toBe(0);
        expect(spine.titleInside).toBe(true);
        expect(spine.boxCount).toBe(5);
        expect(spine.clippedBoxes).toBe(0);
        expect(spine.stepCount).toBe(1);
        expect(spine.clippedSteps).toEqual([]);

        const noteLoop = await measure(noteLoopDoc, 308, "spring-sow");
        expect(noteLoop.settled).toBe(true);
        expect(noteLoop.canvasW).toBe(276);
        expect(noteLoop.scale).toBeGreaterThanOrEqual(0.84 - 0.005);
        expect(noteLoop.cut).toBe(false);
        expect(noteLoop.fl).toBe(0);
        expect(noteLoop.titleInside).toBe(true);
        expect(noteLoop.selectedBoxes).toBe(4);
        expect(noteLoop.clippedSelectedBoxes).toBe(0);
        expect(noteLoop.clippedBoxes).toBe(0);
        expect(noteLoop.stepCount).toBe(3);
        expect(noteLoop.clippedSteps).toEqual([]);
      } finally {
        await context.close();
      }
    },
    20_000,
  );

  test(
    "desktop 936px inline note beside blocks keeps faded boxes inside bounds and preserves desktop typography",
    async () => {
      const arch: ArchDoc = {
        arch: 1,
        name: "Botanical-Seed-House-Map",
        title: "How glasshouse beds share trays",
        summary: "Seed trays move from the south potting bench onto misted and warmed tables, while dried pods return to the seed drawer and planned vents balance summer heat.",
        nodes: [
          { id: "potting", kind: "app", name: "South Potting Bench", role: "Sows warm trays in spring", status: "live", about: "Gardeners fill cedar flats with sifted loam and press fresh seeds in rows." },
          { id: "coldframe", kind: "service", name: "West Cold Frame", role: "Hardens tender seedlings outside", status: "live", about: "Hinged glass lids let young stems meet cool breeze before garden planting." },
          { id: "misting", kind: "service", name: "Misting Table", role: "Sprays fine water on cuttings", status: "live", about: "Brass nozzles mist softwood cuttings every quarter hour during sunny days." },
          { id: "heating", kind: "service", name: "Bench Underfloor Heater", role: "Keeps root trays warm at dawn", status: "live", about: "Warm copper loops under gravel mats hold steady root warmth while cold night air settles." },
          { id: "compost", kind: "worker", name: "Leaf Mold Compost Bin", role: "Sifts dark soil for fresh pots", status: "live", about: "Turned oak leaves break down into loose dark leaf mold ready for fine seed flats." },
          { id: "packets", kind: "artifact", name: "Seed Drawer", role: "Stores dry labeled seed", status: "live" },
          { id: "shade", kind: "service", name: "Lath Roof", role: "Cuts glare on hot noon beds", status: "planned", about: "Cedar slats roll across the glass ridge whenever afternoon light turns harsh." },
          { id: "vent", kind: "service", name: "Top Ridge Sash Vent", role: "Lifts warm air out above benches", status: "planned", about: "Wax pistons nudge the upper window open as midday glasshouse air warms." },
        ],
        edges: [
          { from: "potting", to: "misting", label: "move wet trays to mist" },
          { from: "potting", to: "heating", label: "move new trays to heat" },
          { from: "compost", to: "misting", label: "top up loam mix soil" },
          { from: "packets", to: "coldframe", label: "a packet moves to cold bed", kind: "copy" },
          { from: "vent", to: "shade", label: "check heat by ridge sash bar" },
        ],
        notes: [{ on: "compost", text: "Warm compost heaps turn by morning if garden soil is wet" }],
        stories: [
          {
            id: "sift-batch",
            label: "Sift soil for fresh seed",
            tone: "pending",
            steps: [
              { from: "compost", to: "compost", say: "Turns leaf mold heap with garden fork" },
              { from: "coldframe", to: "packets", say: "Saves dry bean pods inside seed box" },
            ],
          },
        ],
        start: { story: "sift-batch" },
      };
      const doc: PageDoc = { title: "Botanical House Map", blocks: [{ kind: "diagram", arch }] };
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
      try {
        const page = await context.newPage();
        await page.goto(server.url, { waitUntil: "load" });
        await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
        await page.evaluate((d) => {
          document.querySelector("main")!.style.padding = "0";
          const el = document.querySelector("cc-page") as HTMLElement & { doc: unknown };
          el.style.width = "982px";
          el.doc = d;
        }, doc);
        await page.waitForFunction(() =>
          document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]")?.dataset.archState === "ready",
        );

        const res = await page.evaluate(async () => {
          await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
          const host = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>("[data-cc-arch-key]")!;
          const smap = host.querySelector<HTMLElement>(".smap")!;
          const canvas = host.querySelector<HTMLElement>(".smap-canvas")!;
          const svg = host.querySelector<SVGSVGElement>("svg.smap-svg")!;
          const cr = canvas.getBoundingClientRect();
          const vb = svg.viewBox.baseVal;
          const inside = (r: DOMRect) => r.left >= cr.left - 1 && r.right <= cr.right + 1 && r.top >= cr.top - 1 && r.bottom <= cr.bottom + 1;
          const boxes = Array.from(svg.querySelectorAll<SVGGElement>(".overview .block"));
          const steps = Array.from(svg.querySelectorAll(".overview .pathlayer > .step")).filter((g) => g.querySelector("text"));
          const pillRect = svg.querySelector<SVGRectElement>(".overview .pill rect");
          const pillText = svg.querySelector<SVGTextElement>(".overview .pill text");
          const discText = svg.querySelector<SVGTextElement>(".overview .pathlayer > .step text.t-paper");
          return {
            hostWidth: Math.round(host.getBoundingClientRect().width),
            scale: cr.width / vb.width,
            cut: smap.classList.contains("cut"),
            titleInside: inside(svg.querySelector(".overview .thesis")!.getBoundingClientRect()),
            boxCount: boxes.length,
            fadedBoxCount: boxes.filter((g) => g.classList.contains("dim")).length,
            clippedBoxes: boxes.filter((g) => !inside(g.getBoundingClientRect())).map((g) => g.dataset.block ?? ""),
            stepCount: steps.length,
            clippedSteps: steps.filter((g) => !inside(g.getBoundingClientRect())).map((g) => g.textContent?.trim() ?? ""),
            pillHeight: pillRect ? Number(pillRect.getAttribute("height")) : null,
            pillFont: pillText ? Number(pillText.getAttribute("font-size")) : null,
            discFont: discText ? Number(discText.getAttribute("font-size")) : null,
          };
        });

        expect(res.hostWidth).toBe(936);
        expect(res.scale).toBeGreaterThanOrEqual(0.84 - 0.005);
        expect(res.cut).toBe(false);
        expect(res.titleInside).toBe(true);
        expect(res.boxCount).toBe(8);
        expect(res.fadedBoxCount).toBe(5);
        expect(res.clippedBoxes).toEqual([]);
        expect(res.stepCount).toBe(2);
        expect(res.clippedSteps).toEqual([]);
        expect(res.pillHeight).toBe(17);
        expect(res.pillFont).toBe(11);
        expect(res.discFont).toBe(12);
      } finally {
        await context.close();
      }
    },
    20_000,
  );

  test(
    "narrow phone maps keep all eight boxes and six story labels inside 326px and 276px with or without notes",
    async () => {
      const baseArch: ArchDoc = {
        arch: 1,
        name: "Botanical-Seed-House-Map",
        title: "How glasshouse beds share trays",
        summary: "Seed trays move from the south potting bench onto misted and warmed tables, while dried pods return to the seed drawer and planned vents balance summer heat.",
        nodes: [
          { id: "potting", kind: "app", name: "South Potting Bench", role: "Sows warm trays in spring", status: "live", about: "Gardeners fill cedar flats with sifted loam and press fresh seeds in rows." },
          { id: "coldframe", kind: "service", name: "West Cold Frame", role: "Hardens tender seedlings outside", status: "live", about: "Hinged glass lids let young stems meet cool breeze before garden planting." },
          { id: "misting", kind: "service", name: "Misting Table", role: "Sprays fine water on cuttings", status: "live", about: "Brass nozzles mist softwood cuttings every quarter hour during sunny days." },
          { id: "heating", kind: "service", name: "Bench Underfloor Heater", role: "Keeps root trays warm at dawn", status: "live", about: "Warm copper loops under gravel mats hold steady root warmth while cold night air settles." },
          { id: "compost", kind: "worker", name: "Leaf Mold Compost Bin", role: "Sifts dark soil for fresh pots", status: "live", about: "Turned oak leaves break down into loose dark leaf mold ready for fine seed flats." },
          { id: "packets", kind: "artifact", name: "Seed Drawer", role: "Stores dry labeled seed", status: "live" },
          { id: "shade", kind: "service", name: "Lath Roof", role: "Cuts glare on hot noon beds", status: "planned", about: "Cedar slats roll across the glass ridge whenever afternoon light turns harsh." },
          { id: "vent", kind: "service", name: "Top Ridge Sash Vent", role: "Lifts warm air out above benches", status: "planned", about: "Wax pistons nudge the upper window open as midday glasshouse air warms." },
        ],
        edges: [
          { from: "potting", to: "misting", label: "move wet trays to mist" },
          { from: "potting", to: "heating", label: "move new trays to heat" },
          { from: "compost", to: "misting", label: "top up loam mix soil" },
          { from: "packets", to: "coldframe", label: "a packet moves to cold bed", kind: "copy" },
          { from: "vent", to: "shade", label: "check heat by ridge sash bar" },
        ],
        notes: [{ on: "compost", text: "Warm compost heaps turn by morning if garden soil is wet" }],
        stories: [
          {
            id: "full-round",
            label: "Full seasonal tray round",
            tone: "ok",
            steps: [
              { from: "compost", to: "compost", say: "Sifts damp compost through wire" },
              { from: "compost", to: "packets", say: "Tags mix used for seed flats" },
              { from: "coldframe", to: "packets", say: "Stores dry pods from cold beds" },
              { from: "misting", to: "packets", say: "Saves dried herbs to seed box" },
              { from: "heating", to: "packets", say: "Logs warm bench germination date" },
              { from: "shade", to: "shade", say: "Rolls cedar lath over beds" },
            ],
          },
          { id: "spring-sow", label: "Sow trays on warm benches", tone: "pending", steps: [{ from: "coldframe", to: "packets", say: "Return dried seed pods to drawer" }, { from: "misting", to: "packets", say: "Collect ripe herbs for seed" }, { from: "heating", to: "heating", say: "A warming mat holds steady root heat" }] },
          { id: "sift-batch", label: "Sift soil for fresh seed", tone: "pending", steps: [{ from: "compost", to: "compost", say: "Turns leaf mold heap with garden fork" }, { from: "coldframe", to: "packets", say: "Saves dry bean pods inside seed box" }] },
          { id: "warm-flats", label: "Warm flats in early March", tone: "pending", steps: [{ from: "potting", to: "misting", say: "Sets newly sown trays under mist" }, { from: "potting", to: "heating", say: "Places flats on warm mat" }, { from: "coldframe", to: "packets", say: "Return dried seed pods to drawer" }] },
          { id: "cool-air", label: "Cool glasshouse at dusk", tone: "pending", steps: [{ from: "coldframe", to: "coldframe", say: "Props glass lid ajar" }, { from: "misting", to: "misting", say: "Stops evening spray before sunset" }] },
          { id: "summer-vent", label: "Open upper sash in July", tone: "pending", steps: [{ from: "coldframe", to: "packets", say: "Saves dry bean pods inside seed box" }, { from: "vent", to: "shade", say: "Lifts ridge sash as heat rises" }] },
        ],
        start: { story: "full-round" },
      };

      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
      try {
        const page = await context.newPage();
        for (const { outerPad, wantWidth } of [
          { outerPad: 16, wantWidth: 326 },
          { outerPad: 41, wantWidth: 276 },
        ]) {
          for (const arch of [baseArch, { ...baseArch, notes: [] }]) {
            await page.goto(server.url, { waitUntil: "load" });
            await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
            await page.evaluate(
              ({ d, pad }) => {
                const main = document.querySelector("main")!;
                main.style.padding = `12px ${pad}px`;
                main.style.maxWidth = "none";
                (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = d;
              },
              { d: { title: "Botanical House Map", blocks: [{ kind: "diagram", arch }] } as PageDoc, pad: outerPad },
            );
            await page.waitForFunction(
              () => document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]")?.dataset.archState === "ready",
            );
            const res = await page.evaluate(async () => {
              await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
              const host = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>("[data-cc-arch-key]")!;
              const smap = host.querySelector<HTMLElement>(".smap")!;
              const canvas = host.querySelector<HTMLElement>(".smap-canvas")!;
              const svg = host.querySelector<SVGSVGElement>("svg.smap-svg")!;
              const cr = canvas.getBoundingClientRect();
              const vb = svg.viewBox.baseVal;
              const inside = (r: DOMRect) =>
                r.left >= cr.left - 1 && r.right <= cr.right + 1 && r.top >= cr.top - 1 && r.bottom <= cr.bottom + 1;
              const blocks = Array.from(svg.querySelectorAll<SVGGElement>(".overview .block"));
              const steps = Array.from(svg.querySelectorAll<SVGGElement>(".overview .pathlayer > .step")).filter((g) => g.querySelector("text"));
              return {
                canvasW: Math.round(cr.width),
                scale: cr.width / vb.width,
                cut: smap.classList.contains("cut"),
                titleInside: inside(svg.querySelector(".overview .thesis")!.getBoundingClientRect()),
                boxCount: blocks.length,
                clippedBoxes: blocks.filter((g) => !inside(g.getBoundingClientRect())).map((g) => g.dataset.block ?? ""),
                stepCount: steps.length,
                clippedSteps: steps.filter((g) => !inside(g.getBoundingClientRect())).map((g) => g.textContent?.trim() ?? ""),
              };
            });
            expect(res.canvasW).toBe(wantWidth);
            expect(res.scale).toBeGreaterThanOrEqual(0.84 - 0.005);
            expect(res.cut).toBe(false);
            expect(res.titleInside).toBe(true);
            expect(res.boxCount).toBe(8);
            expect(res.clippedBoxes).toEqual([]);
            expect(res.stepCount).toBe(6);
            expect(res.clippedSteps).toEqual([]);
          }
        }
      } finally {
        await context.close();
      }
    },
    30_000,
  );

  test(
    "two-node phone copy and self-loop map keeps step badges inside 276px on launch and reselect",
    async () => {
      const arch: ArchDoc = {
        arch: 1,
        name: "Sourdough Bakery",
        title: "How proofed dough bakes into warm loaves",
        summary: "Mixed dough rests in baskets before scoring and baking on hot stone hearth decks.",
        nodes: [
          { id: "hearth", kind: "service", name: "Hearth", role: "Bakes scored loaves on hot stone decks", status: "planned" },
          { id: "bench", kind: "service", name: "Bench", role: "Shapes risen dough in linen", status: "planned" },
        ],
        edges: [{ from: "bench", to: "hearth", label: "slide proofed dough", kind: "copy" }],
        stories: [
          {
            id: "bake-one",
            label: "Bake morning hearth loaf",
            title: "Steaming and baking the first morning boule",
            tone: "ok",
            steps: [
              { from: "bench", to: "hearth", say: "Slides boule onto stone" },
              { from: "hearth", to: "hearth", say: "Steams crust for crisp brown ear" },
            ],
          },
        ],
        start: { story: "bake-one" },
      };

      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
      try {
        const page = await context.newPage();
        await page.goto(server.url, { waitUntil: "load" });
        await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
        await page.evaluate(
          (d) => {
            const main = document.querySelector("main")!;
            main.style.padding = "12px 41px";
            main.style.maxWidth = "none";
            (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = d;
          },
          { title: "Sourdough Bakery", blocks: [{ kind: "diagram", arch }] } as PageDoc,
        );
        await page.waitForFunction(
          () => document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]")?.dataset.archState === "ready",
        );

        const waitStory = (storyId: string, minSteps: number) =>
          waitMapStable(page, { rootSels: ["[data-cc-arch-key] .smap"], storyId, minSteps });

        const measure = () =>
          page.evaluate(() => {
            const host = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>("[data-cc-arch-key]")!;
            const smap = host.querySelector<HTMLElement>(".smap")!;
            const canvas = host.querySelector<HTMLElement>(".smap-canvas")!;
            const svg = host.querySelector<SVGSVGElement>("svg.smap-svg")!;
            const cr = canvas.getBoundingClientRect();
            const vb = svg.viewBox.baseVal;
            const inside = (r: DOMRect) =>
              r.left >= cr.left - 1 && r.right <= cr.right + 1 && r.top >= cr.top - 1 && r.bottom <= cr.bottom + 1;
            const steps = Array.from(svg.querySelectorAll<SVGGElement>(".overview .pathlayer > .step")).filter((g) => g.querySelector("text"));
            const parts = steps.flatMap((g) => Array.from(g.querySelectorAll<SVGElement>("rect, circle, text")));
            const discs = steps.map((g) => g.querySelector("circle")!.getBoundingClientRect().left - cr.left);
            const backs = steps.map((g) => g.querySelector("rect")!.getBoundingClientRect().left - cr.left);
            return {
              canvasW: Math.round(cr.width),
              scale: cr.width / vb.width,
              cut: smap.classList.contains("cut"),
              titleInside: inside(svg.querySelector(".overview .thesis")!.getBoundingClientRect()),
              clippedBoxes: Array.from(svg.querySelectorAll<SVGGElement>(".overview .block")).filter((g) => !inside(g.getBoundingClientRect())).length,
              stepCount: steps.length,
              clippedParts: parts.filter((el) => !inside(el.getBoundingClientRect())).length,
              minDiscLeft: Math.min(...discs),
              minBackLeft: Math.min(...backs),
            };
          });

        for (const step of ["launch", "reselect"] as const) {
          if (step === "reselect") {
            await page.evaluate(() => document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>('.smap-chip[data-s=""]')!.click());
            expect(await waitStory("", 0)).toBe(true);
            await page.evaluate(() => document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>('.smap-chip[data-s="bake-one"]')!.click());
          }
          expect(await waitStory("bake-one", 2)).toBe(true);
          const res = await measure();
          expect(res.canvasW).toBe(276);
          expect(res.scale).toBeGreaterThanOrEqual(0.84 - 0.005);
          expect(res.cut).toBe(false);
          expect(res.titleInside).toBe(true);
          expect(res.clippedBoxes).toBe(0);
          expect(res.stepCount).toBe(2);
          expect(res.clippedParts).toBe(0);
          expect(res.minDiscLeft).toBeGreaterThanOrEqual(12);
          expect(res.minBackLeft).toBeGreaterThanOrEqual(12);
        }
      } finally {
        await context.close();
      }
    },
    30_000,
  );

  test(
    "tall phone story routing keeps arrows clear of unrelated boxes and step labels clear of active and faded links at 326px",
    async () => {
      const arch: ArchDoc = {
        arch: 1,
        name: "Orchard",
        title: "How autumn fruit crates sort by bin",
        nodes: [
          { id: "picker", kind: "actor", name: "Orchard Crew", role: "Picks ripe fruit into canvas bags", status: "live" },
          { id: "washer", kind: "worker", name: "Wash Trough", role: "Rinses leaf dust off fresh apples", status: "planned" },
          { id: "grader", kind: "worker", name: "Size Grader", role: "Sorts crisp fruit by weight class", status: "planned" },
          { id: "waxer", kind: "worker", name: "Polish Belt", role: "Buffs firm skin on packing rollers", status: "planned", shape: "uploader" },
          { id: "culler", kind: "worker", name: "Culler", role: "Pulls bruised fruit out for cider", status: "planned", shape: "uploader" },
          { id: "packer", kind: "worker", name: "Crate Packer", role: "Layers crisp apples in wood boxes", status: "planned" },
          { id: "labeler", kind: "worker", name: "Tag and Stencil", role: "Stamps harvest date on each crate", status: "planned" },
          { id: "bin-a", kind: "store", name: "North Shed", role: "Chills prime table fruit for market", status: "planned", medium: "bucket" },
          { id: "bin-b", kind: "store", name: "Middle Cooler Bay", role: "Holds crisp baking crates for shops", status: "planned", medium: "bucket" },
          { id: "bin-c", kind: "store", name: "South Shed", role: "Stores cider apples near the press", status: "planned", medium: "bucket" },
          { id: "bin-d", kind: "store", name: "West Cellar Vault", role: "Keeps winter storage pears in dark", status: "planned", medium: "bucket" },
          { id: "bin-e", kind: "store", name: "East Shed", role: "Holds windfall fruit for jam kettles", status: "planned", medium: "bucket" },
          { id: "bin-f", kind: "store", name: "Orchard Cart Rack", role: "Stages empty crates by the barn", status: "planned", medium: "bucket" },
          { id: "bin-g", kind: "store", name: "Dryer Loft", role: "Holds sliced rings on mesh screens", status: "planned", medium: "bucket" },
        ],
        edges: [
          { from: "picker", to: "washer", label: "pour" },
          { from: "washer", to: "grader", label: "rinse" },
          { from: "washer", to: "bin-c", label: "divert" },
          { from: "washer", to: "waxer", label: "buff clean", kind: "control" },
          { from: "washer", to: "bin-e", label: "drops" },
          { from: "grader", to: "waxer", label: "prime", kind: "async" },
          { from: "waxer", to: "bin-a", label: "market" },
          { from: "waxer", to: "bin-b", label: "bakers" },
          { from: "culler", to: "bin-a", label: "check", kind: "control" },
          { from: "culler", to: "bin-b", label: "seconds" },
          { from: "culler", to: "bin-c", label: "cider", kind: "control" },
          { from: "packer", to: "bin-c", label: "press" },
          { from: "packer", to: "bin-a", label: "boxes" },
          { from: "packer", to: "bin-b", label: "trays" },
          { from: "packer", to: "bin-d", label: "pears" },
          { from: "labeler", to: "bin-c", label: "batch", kind: "async" },
          { from: "labeler", to: "bin-d", label: "winter" },
          { from: "bin-f", to: "bin-c", label: "refill", kind: "copy" },
          { from: "bin-g", to: "bin-c", label: "cores", kind: "control" },
          { from: "bin-a", to: "bin-c", label: "surplus", kind: "copy" },
          { from: "bin-e", to: "culler", label: "sort", kind: "control" },
          { from: "packer", to: "bin-g", label: "slice" },
        ],
        notes: [
          { on: "packer", text: "Each wood crate holds forty apples flat" },
          { on: "bin-a", text: "Kept cool at four degrees" },
          { on: "bin-b", text: "Ships to town bakers" },
          { on: "bin-c", text: "Pressed Friday" },
        ],
        stories: [
          { id: "harvest-day", label: "Sort a full autumn load", tone: "ok", steps: [{ from: "picker", to: "washer", say: "Tips full harvest bags in" }, { from: "washer", to: "grader", say: "Floats clean apples to grader" }, { from: "washer", to: "waxer", say: "Sends firm fruit to wax" }, { from: "waxer", to: "bin-b", say: "Stacks trays in cooler bay" }, { from: "waxer", to: "bin-a", say: "Chills prime table crates" }, { from: "packer", to: "bin-a", say: "Loads wood boxes in shed" }, { from: "washer", to: "bin-c", say: "Sends soft fruit to cider" }, { from: "washer", to: "bin-e", say: "Diverts windfall to jam bin" }] },
          { id: "quick-pack", label: "Pack a calm morning", tone: "ok", steps: [{ from: "picker", to: "washer", say: "Brings crisp early fruit" }, { from: "packer", to: "bin-a", say: "Loads wood boxes in shed" }, { from: "washer", to: "bin-c", say: "Sends soft fruit to cider" }, { from: "washer", to: "bin-e", say: "Sets aside tart drops" }] },
          { id: "winter-pears", label: "Store late pears", tone: "ok", steps: [{ from: "picker", to: "washer", say: "Wipes pear dust" }, { from: "packer", to: "bin-c", say: "Routes trim to press" }, { from: "labeler", to: "bin-d", say: "Tags cellar vault" }, { from: "labeler", to: "bin-c", say: "Marks pressing date tag" }] },
          { id: "cull-pass", label: "Regrade bruised windfalls", tone: "ok", steps: [{ from: "bin-e", to: "culler", say: "Sorts jam bin" }, { from: "culler", to: "bin-a", say: "Saves firm apples" }, { from: "culler", to: "bin-c", say: "Sends soft ones to press" }, { from: "culler", to: "bin-b", say: "Packs bruised pies early", mark: "risk" }] },
          { id: "crate-refill", label: "Restock empty barn rack", tone: "ok", steps: [{ from: "bin-f", to: "bin-c", say: "Rolls empty bins to shed" }, { from: "packer", to: "bin-c", say: "Fills cider crate" }, { from: "bin-a", to: "bin-c", say: "Moves surplus apples" }] },
          { id: "dryer-run", label: "Slice fruit for loft", steps: [{ from: "bin-g", to: "bin-c", say: "Drops cores for press" }, { from: "packer", to: "bin-g", say: "Spreads apple rings" }, { from: "packer", to: "bin-d", say: "Holds extra pears", mark: "risk" }] },
        ],
        start: { story: "harvest-day" },
      };

      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
      try {
        const page = await context.newPage();
        await page.goto(server.url, { waitUntil: "load" });
        await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
        await page.evaluate((d) => {
          const main = document.querySelector("main")!;
          main.style.padding = "12px 16px";
          main.style.maxWidth = "none";
          (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = d;
        }, { title: "Orchard Plan", blocks: [{ kind: "diagram", arch }] } as PageDoc);
        await page.waitForFunction(
          () => document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]")?.dataset.archState === "ready",
        );

        const initialLabels = await page.evaluate(async () => {
          const smap = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>(".smap")!;
          smap.classList.add("still");
          await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
          const svg = smap.querySelector<SVGSVGElement>("svg.smap-svg")!;
          const cr = svg.closest<HTMLElement>(".smap-canvas")!.getBoundingClientRect();
          const labels = Array.from(svg.querySelectorAll<SVGGElement>(".overview .pathlayer > .step"))
            .filter((g) => g.querySelector("circle.disc"))
            .map((g) => {
              const t = g.querySelector<SVGTextElement>("text:not(.t-paper)")!;
              return { step: Number(g.dataset.step) + 1, text: t.textContent?.trim() ?? "", bb: t.getBBox() };
            });
          const hits = (sel: string, targets: typeof labels) => {
            const out: string[] = [];
            for (const p of svg.querySelectorAll<SVGPathElement>(sel)) {
              if (p.closest(".hl") || getComputedStyle(p).stroke === "none") continue;
              const len = p.getTotalLength();
              if (len < 15) continue;
              for (let i = 0, n = Math.max(40, Math.ceil(len / 3)); i <= n; i++) {
                const pt = p.getPointAtLength((len * i) / n);
                for (const l of targets) {
                  if (pt.x >= l.bb.x && pt.x <= l.bb.x + l.bb.width && pt.y >= l.bb.y && pt.y <= l.bb.y + l.bb.height && !out.includes(l.text)) out.push(l.text);
                }
              }
            }
            return out;
          };
          const step3 = labels.filter((l) => l.step === 3);
          const order = [...labels].sort((a, b) => a.bb.y - b.bb.y).map((l) => l.step);
          const clippedX = labels
            .filter((l) => {
              const el = svg.querySelector<SVGTextElement>(`.overview .pathlayer > .step[data-step="${l.step - 1}"] text:not(.t-paper)`)!;
              const r = el.getBoundingClientRect();
              return r.left < cr.left - 1 || r.right > cr.right + 1;
            })
            .map((l) => l.text);
          return {
            canvasW: Math.round(cr.width),
            scale: cr.width / svg.viewBox.baseVal.width,
            activeHits: hits(".overview .pathlayer > .step path", labels),
            step3DimHits: hits(".overview .link.dim path", step3),
            order,
            clippedX,
          };
        });

        expect(initialLabels.canvasW).toBe(326);
        expect(initialLabels.scale).toBeGreaterThanOrEqual(0.84 - 0.005);
        expect(initialLabels.activeHits).toEqual([]);
        expect(initialLabels.step3DimHits).toEqual([]);
        expect(initialLabels.clippedX).toEqual([]);
        expect(initialLabels.order.slice(-2)).toEqual([7, 8]);

        for (const st of arch.stories!) {
          await page.evaluate((sid) => {
            const smap = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>(".smap")!;
            smap.classList.add("still");
            smap.querySelector<HTMLButtonElement>(`.smap-chip[data-s="${sid}"]`)!.click();
          }, st.id);
          const res = await page.evaluate(async (steps) => {
            await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
            const svg = document.querySelector("cc-page")!.shadowRoot!.querySelector<SVGSVGElement>("svg.smap-svg")!;
            const cr = svg.closest<HTMLElement>(".smap-canvas")!.getBoundingClientRect();
            const shown = (el: Element) => {
              for (let n: Element | null = el; n && n !== svg; n = n.parentElement) {
                const cs = getComputedStyle(n);
                if (cs.display === "none" || cs.visibility === "hidden" || Number(cs.opacity) < 0.35) return false;
              }
              return true;
            };
            const targets = [
              ...Array.from(svg.querySelectorAll<SVGGElement>(".overview .block")).map((b) => {
                const bb = b.querySelector<SVGGraphicsElement>("rect.paper, .paper")!.getBBox();
                return { id: b.dataset.block || "", x: bb.x, y: bb.y, w: bb.width, h: bb.height };
              }),
              ...Array.from(svg.querySelectorAll<SVGGElement>(".overview .note")).map((n, i) => {
                const bb = n.getBBox();
                return { id: `note-${i}`, x: bb.x, y: bb.y, w: bb.width, h: bb.height };
              }),
            ];
            const hits = new Set<string>();
            for (const p of svg.querySelectorAll<SVGPathElement>(".overview .pathlayer > .step path, .overview .link.lit path")) {
              if (p.closest(".hl") || !shown(p) || getComputedStyle(p).stroke === "none") continue;
              const s = p.closest<SVGGElement>(".step") ? steps[Number(p.closest<SVGGElement>(".step")!.dataset.step)] : null;
              const len = p.getTotalLength();
              if (len < 15) continue;
              for (let i = 0, n = Math.max(40, Math.ceil(len / 3)); i <= n; i++) {
                const pt = p.getPointAtLength((len * i) / n);
                for (const t of targets) {
                  if (s && (t.id === s.from || t.id === s.to)) continue;
                  if (pt.x >= t.x + 5 && pt.x <= t.x + t.w - 5 && pt.y >= t.y + 5 && pt.y <= t.y + t.h - 5) hits.add(t.id);
                }
              }
            }
            const clippedX = Array.from(svg.querySelectorAll<SVGTextElement>(".overview text"))
              .filter((t) => t.textContent?.trim() && shown(t))
              .filter((t) => { const r = t.getBoundingClientRect(); return r.left < cr.left - 1 || r.right > cr.right + 1; })
              .map((t) => t.textContent?.trim() ?? "");
            return { canvasW: Math.round(cr.width), scale: cr.width / svg.viewBox.baseVal.width, hits: [...hits], clippedX };
          }, st.steps);
          expect(res.canvasW).toBe(326);
          expect(res.scale).toBeGreaterThanOrEqual(0.84 - 0.005);
          expect(res.hits).toEqual([]);
          expect(res.clippedX).toEqual([]);
        }
      } finally {
        await context.close();
      }
    },
    30_000,
  );

  test(
    "narrow 276px fan-out map keeps every story step label clear of active arrows and inside column",
    async () => {
      const arch: ArchDoc = {
        arch: 1,
        name: "SeedVault",
        title: "Sorting dry seed jars",
        nodes: [
          { id: "sorter", kind: "worker", name: "Seed Sorter", role: "Splits dried seeds into labeled jars", status: "planned" },
          { id: "jar-a", kind: "store", name: "Bean Jar", role: "Holds heirloom pole beans dry", status: "planned", medium: "bucket" },
          { id: "jar-b", kind: "store", name: "Herb Seed Tin One", role: "Keeps basil and dill seeds", status: "planned", medium: "bucket" },
          { id: "jar-c", kind: "store", name: "Pea Jar", role: "Stores sweet snap pea seeds", status: "planned", medium: "bucket" },
          { id: "jar-d", kind: "store", name: "Root Crop Seed Box Two", role: "Stores radish and carrot seed", status: "planned", medium: "bucket" },
          { id: "jar-e", kind: "store", name: "Melon Seed Tin Two", role: "Keeps squash seed cool", status: "planned", medium: "bucket" },
        ],
        edges: [
          { from: "sorter", to: "jar-a", label: "beans" },
          { from: "sorter", to: "jar-b", label: "herbs" },
          { from: "sorter", to: "jar-c", label: "peas" },
          { from: "sorter", to: "jar-d", label: "roots" },
          { from: "sorter", to: "jar-e", label: "melon" },
        ],
        stories: [
          { id: "pack-beans", label: "Fill dry pole bean jar", tone: "ok", steps: [{ from: "sorter", to: "jar-a", say: "Pours dry beans into jar" }] },
          { id: "split-herbs", label: "Sort beans and herbs", steps: [{ from: "sorter", to: "jar-a", say: "Packs dry pole bean seed" }, { from: "sorter", to: "jar-b", say: "Seals basil tin before dusk", mark: "risk" }] },
          { id: "split-peas", label: "Sort beans and peas", steps: [{ from: "sorter", to: "jar-a", say: "Packs dry pole bean seed" }, { from: "sorter", to: "jar-c", say: "Tucks snap peas in jar", mark: "risk" }] },
          { id: "pack-roots", label: "Store winter root seed box", steps: [{ from: "sorter", to: "jar-d", say: "Labels carrot box for spring" }] },
          { id: "pack-melon", label: "Store late melon seed tin", steps: [{ from: "sorter", to: "jar-e", say: "Dries squash seed flat", mark: "risk" }] },
        ],
        start: { story: "pack-beans" },
      };

      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
      try {
        const page = await context.newPage();
        await page.goto(server.url, { waitUntil: "load" });
        await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
        await page.evaluate((d) => {
          const main = document.querySelector("main")!;
          main.style.padding = "12px 41px";
          main.style.maxWidth = "none";
          (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = d;
        }, { title: "Sorting dry seed jars", blocks: [{ kind: "diagram", arch }] } as PageDoc);
        await page.waitForFunction(
          () => document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]")?.dataset.archState === "ready",
        );

        for (const st of arch.stories!) {
          await page.evaluate((sid) => {
            const smap = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>(".smap")!;
            smap.classList.add("still");
            smap.querySelector<HTMLButtonElement>(`.smap-chip[data-s="${sid}"]`)!.click();
          }, st.id);
          const res = await page.evaluate(async () => {
            await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
            const svg = document.querySelector("cc-page")!.shadowRoot!.querySelector<SVGSVGElement>("svg.smap-svg")!;
            const cr = svg.closest<HTMLElement>(".smap-canvas")!.getBoundingClientRect();
            const shown = (el: Element) => {
              for (let n: Element | null = el; n && n !== svg; n = n.parentElement) {
                const cs = getComputedStyle(n);
                if (cs.display === "none" || cs.visibility === "hidden" || Number(cs.opacity) < 0.35) return false;
              }
              return true;
            };
            const labels = Array.from(svg.querySelectorAll<SVGTextElement>(".overview .pathlayer > .step text:not(.t-paper)"))
              .filter((t) => t.textContent?.trim() && shown(t))
              .map((t) => ({ text: t.textContent?.trim() ?? "", bb: t.getBBox() }));
            const hits: string[] = [];
            for (const p of svg.querySelectorAll<SVGPathElement>(".overview .pathlayer > .step path")) {
              if (p.closest(".hl") || !shown(p) || getComputedStyle(p).stroke === "none") continue;
              const len = p.getTotalLength();
              if (len < 15) continue;
              for (let i = 0, n = Math.max(40, Math.ceil(len / 3)); i <= n; i++) {
                const pt = p.getPointAtLength((len * i) / n);
                for (const l of labels) {
                  if (pt.x >= l.bb.x && pt.x <= l.bb.x + l.bb.width && pt.y >= l.bb.y && pt.y <= l.bb.y + l.bb.height && !hits.includes(l.text)) {
                    hits.push(l.text);
                  }
                }
              }
            }
            const clippedX = Array.from(svg.querySelectorAll<SVGTextElement>(".overview text"))
              .filter((t) => t.textContent?.trim() && shown(t))
              .filter((t) => { const r = t.getBoundingClientRect(); return r.left < cr.left - 1 || r.right > cr.right + 1; })
              .map((t) => t.textContent?.trim() ?? "");
            return { canvasW: Math.round(cr.width), scale: cr.width / svg.viewBox.baseVal.width, labelCount: labels.length, hits, clippedX };
          });
          expect(res.canvasW).toBe(276);
          expect(res.scale).toBeGreaterThanOrEqual(0.84 - 0.005);
          expect(res.labelCount).toBe(st.steps.length);
          expect(res.hits).toEqual([]);
          expect(res.clippedX).toEqual([]);
        }
      } finally {
        await context.close();
      }
    },
    30_000,
  );

  test(
    "narrow 276px nested glaze mixer map keeps labels unclipped across five stories",
    async () => {
      const arch: ArchDoc = {
        arch: 1,
        name: "GlazeKitchen",
        title: "Mix a new celadon glaze batch on stone mills while logging test tiles for kiln firing",
        nodes: [
          {
            id: "mill", kind: "worker", shape: "router", name: "Ball Mill Drum", role: "Grinds raw mineral powder into fine slip", status: "planned",
            nodes: [
              { id: "jar-ash", kind: "store", medium: "memory", name: "Wood Ash Bowl on Top Shelf", role: "Dry ash scoop", status: "planned" },
              { id: "jar-spar", kind: "store", medium: "memory", name: "Feldspar Cup on Mid Shelf", role: "Dry spar cup", status: "planned" },
              { id: "jar-iron", kind: "store", medium: "memory", name: "Red Iron Dish on Low Shelf", role: "Dry iron tin", status: "planned" },
            ],
          },
          { id: "sieve", kind: "worker", shape: "uploader", name: "Mesh Sifter", role: "Screens wet glaze twice into clean gallon tubs", status: "planned" },
          { id: "ledger", kind: "log", medium: "disk", name: "Glaze Recipe Book", role: "Logs each test tile mix", status: "planned" },
          { id: "scales", kind: "service", name: "Old Brass Scale", role: "Weighed dry mineral batches before upgrade", status: "retired" },
          { id: "board", kind: "app", shape: "ui", name: "Tile Board", role: "Shows fired glaze swatches by cone", status: "planned" },
        ],
        edges: [
          { from: "mill", to: "sieve", label: "pour slip", kind: "async" },
          { from: "sieve", to: "ledger", label: "record" },
          { from: "ledger", to: "mill", label: "tweak mix", kind: "control" },
          { from: "mill", to: "scales", label: "weigh", kind: "control" },
          { from: "scales", to: "board", label: "notes", kind: "copy" },
          { from: "sieve", to: "board", label: "swatch", kind: "control" },
        ],
        stories: [
          {
            id: "clear-batch", label: "Grind clear celadon glaze", title: "Weighing and screening a pale green stoneware batch", tone: "ok",
            steps: [
              { from: "mill", to: "mill", say: "A mill drum tumbles dry minerals" },
              { from: "mill", to: "sieve", say: "Pours wet slip into fine mesh" },
              { from: "sieve", to: "sieve", say: "Brushes thick grit through screen" },
              { from: "sieve", to: "mill", say: "Returns coarse lumps back to mill" },
              { from: "sieve", to: "ledger", say: "Logs batch weight" },
              { from: "ledger", to: "mill", say: "Sets next water ratio" },
            ],
          },
          { id: "thick-slip", label: "Fix overly thick glaze tub", title: "Thinning a heavy slip batch after first screen test", tone: "fail", steps: [{ from: "mill", to: "sieve", say: "Clogs fine brass mesh fast" }, { from: "sieve", to: "ledger", say: "Notes high gravity reading" }, { from: "ledger", to: "mill", say: "Adds warm water slow", mark: "risk" }] },
          { id: "check-scale", label: "Compare old brass weights", title: "Checking old brass scale notes against board", tone: "pending", steps: [{ from: "mill", to: "sieve", say: "Runs small test cup" }, { from: "ledger", to: "mill", say: "Checks last note" }, { from: "mill", to: "scales", say: "Weighs dry ash scoop" }, { from: "scales", to: "board", say: "Pins swatch on board" }] },
          { id: "tile-dip", label: "Dip cone ten test tiles", title: "Dipping ribbed clay tiles for kiln shelf test", tone: "pending", steps: [{ from: "mill", to: "sieve", say: "Screens test cup" }, { from: "sieve", to: "board", say: "Hangs wet swatch" }, { from: "ledger", to: "mill", say: "Logs dip" }, { from: "mill", to: "mill", say: "Rinses mill jar" }] },
          { id: "retire-mix", label: "Archive old matte recipe", title: "Marking a retired glaze swatch on the board", tone: "pending", steps: [{ from: "sieve", to: "board", say: "Hangs wet swatch" }, { from: "scales", to: "board", say: "Notes old weight" }, { from: "ledger", to: "mill", say: "Stops old matte mix batch", mark: "stop" }] },
        ],
        start: { story: "clear-batch" },
      };

      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
      try {
        const page = await context.newPage();
        await page.goto(server.url, { waitUntil: "load" });
        await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
        await page.evaluate((d) => {
          const main = document.querySelector("main")!;
          main.style.padding = "12px 41px";
          main.style.maxWidth = "none";
          (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = d;
        }, { title: "Glaze Studio", blocks: [{ kind: "diagram", arch }] } as PageDoc);
        await page.waitForFunction(
          () => document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]")?.dataset.archState === "ready",
        );

        const checks: Array<[string | null, number]> = [[null, arch.stories![0]!.steps.length], ...arch.stories!.map((st): [string | null, number] => [st.id, st.steps.length])];
        for (const [sid, stepCount] of checks) {
          if (sid) {
            await page.evaluate((id) => {
              const smap = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>(".smap")!;
              smap.classList.add("still");
              smap.querySelector<HTMLButtonElement>(`.smap-chip[data-s="${id}"]`)!.click();
            }, sid);
          }
          const res = await page.evaluate(async () => {
            await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
            const svg = document.querySelector("cc-page")!.shadowRoot!.querySelector<SVGSVGElement>("svg.smap-svg")!;
            const cr = svg.closest<HTMLElement>(".smap-canvas")!.getBoundingClientRect();
            const shown = (el: Element) => {
              for (let n: Element | null = el; n && n !== svg; n = n.parentElement) {
                const cs = getComputedStyle(n);
                if (cs.display === "none" || cs.visibility === "hidden" || Number(cs.opacity) < 0.35) return false;
              }
              return true;
            };
            const labels = Array.from(svg.querySelectorAll<SVGTextElement>(".overview .pathlayer > .step text:not(.t-paper)"))
              .filter((t) => t.textContent?.trim() && shown(t))
              .map((t) => ({ text: t.textContent?.trim() ?? "", bb: t.getBBox() }));
            const hits: string[] = [];
            let pathCount = 0;
            for (const p of svg.querySelectorAll<SVGPathElement>(".overview .pathlayer > .step path")) {
              if (p.closest(".hl") || !shown(p) || getComputedStyle(p).stroke === "none") continue;
              const len = p.getTotalLength();
              if (len < 15) continue;
              pathCount += 1;
              for (let i = 0, n = Math.max(40, Math.ceil(len / 3)); i <= n; i++) {
                const pt = p.getPointAtLength((len * i) / n);
                for (const l of labels) {
                  if (pt.x >= l.bb.x && pt.x <= l.bb.x + l.bb.width && pt.y >= l.bb.y && pt.y <= l.bb.y + l.bb.height && !hits.includes(l.text)) hits.push(l.text);
                }
              }
            }
            const clippedX = Array.from(svg.querySelectorAll<SVGTextElement>(".overview text"))
              .filter((t) => t.textContent?.trim() && shown(t))
              .filter((t) => { const r = t.getBoundingClientRect(); return r.left < cr.left - 1 || r.right > cr.right + 1; })
              .map((t) => t.textContent?.trim() ?? "");
            return { canvasW: Math.round(cr.width), scale: cr.width / svg.viewBox.baseVal.width, labelCount: labels.length, pathCount, hits, clippedX };
          });
          expect(res.canvasW).toBe(276);
          expect(res.scale).toBeGreaterThanOrEqual(0.84 - 0.005);
          expect(res.labelCount).toBe(stepCount);
          expect(res.pathCount).toBeGreaterThan(0);
          expect(res.hits).toEqual([]);
          expect(res.clippedX).toEqual([]);
        }
      } finally {
        await context.close();
      }
    },
    30_000,
  );

  test(
    "expanded phone dialog scrolls to offscreen story boxes without scrolling host page and resets on start story",
    async () => {
      const makeArch = (branchSteps: Array<{ from: string; to: string; say: string; mark?: "risk" | "stop" }>): ArchDoc => ({
        arch: 1,
        name: "RoseConservatory",
        title: "Compare how glasshouse misting beds keep roses cool through hot summer noon",
        nodes: [
          { id: "planter", kind: "service", name: "Rose Bench", role: "Holds terracotta rose pots on cedar slats", status: "planned" },
          { id: "tray", kind: "store", name: "Drip Tray", role: "Catches cool runoff under each clay pot", status: "planned", medium: "pages" },
          { id: "trellis", kind: "service", name: "South Arch", role: "Trains climbing roses overhead", status: "live" },
          { id: "mister", kind: "store", name: "Mist Tank", role: "Stores rainwater for brass mist heads", status: "planned", medium: "memory" },
        ],
        edges: [
          { from: "planter", to: "tray", label: "drain excess" },
          { from: "tray", to: "planter", label: "wick up damp", kind: "control" },
          { from: "trellis", to: "tray", label: "drip from arch leaves", kind: "control" },
          { from: "trellis", to: "mister", label: "call misting", kind: "control" },
          { from: "planter", to: "mister", label: "share line" },
        ],
        stories: [
          { id: "s-tray", label: "Keep bench pots cool", tone: "ok", title: "Gentle morning watering cycle", steps: [{ from: "planter", to: "tray", say: "Wets cedar bench slats" }, { from: "tray", to: "tray", say: "A shallow gravel bed stays cool" }, { from: "tray", to: "planter", say: "Draws damp air under terracotta rims" }] },
          { id: "s-soak", label: "Deep root tray soak", title: "Soaking dry root balls in gravel", steps: [{ from: "planter", to: "tray", say: "Fills gravel liner to rim mark" }, { from: "tray", to: "tray", say: "Lets clay pots sip cool water" }] },
          { id: "s-arch", label: "Cool climbing arch roses", tone: "fail", title: "High misting on hot noon", steps: branchSteps },
          { id: "s-shade", label: "Evening bench misting", title: "Dusk cooldown across upper slats", steps: [{ from: "planter", to: "tray", say: "Wets cedar bench slats" }, { from: "trellis", to: "tray", say: "Sheds cool dew onto gravel" }, { from: "tray", to: "planter", say: "Keeps evening air lightly humid" }] },
        ],
        start: { story: "s-tray" },
      });

      const lowerBranch = makeArch([
        { from: "trellis", to: "mister", say: "Opens overhead mist valve" },
        { from: "mister", to: "trellis", say: "Sprays cool fog onto rose buds", mark: "risk" },
      ]);
      const fullSpan = makeArch([
        { from: "planter", to: "mister", say: "Checks rainwater tank head" },
        { from: "trellis", to: "mister", say: "Opens overhead mist valve" },
        { from: "mister", to: "planter", say: "Drains pressure across warm cedar", mark: "risk" },
      ]);

      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
      try {
        const page = await context.newPage();
        for (const [arch, checkSpan] of [[lowerBranch, false], [fullSpan, true]] as const) {
          await page.goto(server.url, { waitUntil: "load" });
          await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
          await page.evaluate((d) => {
            document.body.style.paddingTop = "160px";
            document.body.style.paddingBottom = "600px";
            (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = { title: "Conservatory Mist Plan", blocks: [{ kind: "diagram", arch: d }] };
          }, arch);
          await page.waitForFunction(
            () => document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]")?.dataset.archState === "ready",
          );
          await page.evaluate(() => {
            window.scrollTo(0, 120);
            document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>('.smap-tools button[data-z="open"]')!.click();
          });
          await page.waitForFunction(() => {
            const dlg = document.querySelector("cc-page")?.shadowRoot?.querySelector("dialog.smap-dialog[open]");
            const svg = dlg?.querySelector<SVGSVGElement>("svg.smap-svg");
            return Boolean(dlg?.querySelector('.smap-chip[data-s="s-tray"][aria-pressed="true"]') && svg && svg.viewBox.baseVal.width > 0);
          });

          const measure = async (wantStory: string) => {
            const settled = await waitMapStable(page, { rootSels: ["dialog.smap-dialog[open] > .smap"], storyId: wantStory, still: true });
            return page.evaluate((ok) => {
              const dlg = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>("dialog.smap-dialog[open] > .smap")!;
              const canvas = dlg.querySelector<HTMLElement>(".smap-canvas")!;
              const svg = dlg.querySelector<SVGSVGElement>("svg.smap-svg")!;
              const cr = canvas.getBoundingClientRect();
              const inFrame = (r: DOMRect) => r.left >= cr.left - 1 && r.right <= cr.right + 1 && r.top >= cr.top - 1 && r.bottom <= cr.bottom + 1;
              const box = (id: string) => svg.querySelector<SVGGElement>(`.overview .block[data-block="${id}"]`)!.getBoundingClientRect();
              const lit = Array.from(svg.querySelectorAll<SVGGElement>(".overview .block:not(.dim)")).sort(
                (a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top,
              );
              return {
                settled: ok,
                scrollable: canvas.scrollHeight > canvas.clientHeight + 1,
                scrollTop: canvas.scrollTop,
                windowY: window.scrollY,
                titleInside: inFrame(svg.querySelector(".overview .thesis")!.getBoundingClientRect()),
                firstLitId: lit[0]!.dataset.block,
                firstLitInside: inFrame(lit[0]!.getBoundingClientRect()),
                planterInside: inFrame(box("planter")),
                trellisInside: inFrame(box("trellis")),
                misterInside: inFrame(box("mister")),
              };
            }, settled);
          };

          const before = await measure("s-tray");
          expect(before.settled).toBe(true);
          expect(before.scrollable).toBe(true);
          expect(before.scrollTop).toBe(0);
          expect(before.windowY).toBe(120);
          expect(before.titleInside).toBe(true);
          expect(before.firstLitId).toBe("planter");
          expect(before.firstLitInside).toBe(true);
          if (checkSpan) {
            expect(before.trellisInside).toBe(false);
            expect(before.misterInside).toBe(false);
          }

          await page.evaluate(() => {
            document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>('dialog.smap-dialog[open] .smap-chip[data-s="s-arch"]')!.click();
          });
          const story3 = await measure("s-arch");
          expect(story3.settled).toBe(true);
          expect(story3.scrollable).toBe(true);
          expect(story3.scrollTop).toBeGreaterThan(0);
          expect(story3.windowY).toBe(120);
          if (checkSpan) {
            expect(story3.trellisInside).toBe(true);
            expect(story3.misterInside).toBe(true);
          } else {
            expect(story3.firstLitId).toBe("trellis");
            expect(story3.firstLitInside).toBe(true);
          }

          await page.evaluate(() => {
            document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>('dialog.smap-dialog[open] .smap-chip[data-s="s-tray"]')!.click();
          });
          const story1 = await measure("s-tray");
          expect(story1.settled).toBe(true);
          expect(story1.scrollTop).toBe(0);
          expect(story1.windowY).toBe(120);
          expect(story1.titleInside).toBe(true);
          expect(story1.firstLitId).toBe("planter");
          expect(story1.firstLitInside).toBe(true);
        }
      } finally {
        await context.close();
      }
    },
    30_000,
  );

  test(
    "expanded phone dialog keeps touch overscroll inside the canvas without moving host scroll",
    async () => {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
      try {
        const page = await context.newPage();
        const cdp = await context.newCDPSession(page);
        await page.goto(server.url, { waitUntil: "load" });
        await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
        await page.evaluate((d) => {
          document.body.style.paddingTop = "400px";
          document.body.style.paddingBottom = "2000px";
          (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = { title: "Scroll Containment Map", blocks: [{ kind: "diagram", arch: d }] };
        }, shop as ArchDoc);
        await page.waitForFunction(
          () => document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]")?.dataset.archState === "ready",
        );
        await page.evaluate(() => {
          window.scrollTo(0, 300);
          document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>('.smap-tools button[data-z="open"]')!.click();
        });
        await page.waitForFunction(() => {
          const dlg = document.querySelector("cc-page")?.shadowRoot?.querySelector("dialog.smap-dialog[open]");
          const svg = dlg?.querySelector<SVGSVGElement>("svg.smap-svg");
          return Boolean(dlg && svg && svg.viewBox.baseVal.width > 0);
        });

        const waitSettled = (startTop: number, expectMove: boolean) =>
          page.evaluate(
            ({ prevTop, wantMove }) =>
              new Promise<{ moved: boolean; settled: boolean; top: number; windowY: number }>((resolve) => {
                const dlg = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>("dialog.smap-dialog[open]")!;
                const canvas = dlg.querySelector<HTMLElement>(".smap-canvas")!;
                const limit = 2000;
                const t0 = performance.now();
                let lastTop = canvas.scrollTop;
                let lastWin = window.scrollY;
                let sawMove = Math.abs(lastTop - prevTop) > 0.5;
                let stable = 0;
                let stableSince = t0;
                let done = false;
                let rafId = 0;
                let timer = 0;
                const finish = (settled: boolean) => {
                  if (done) return;
                  done = true;
                  window.clearTimeout(timer);
                  if (rafId) cancelAnimationFrame(rafId);
                  const top = canvas.scrollTop;
                  if (Math.abs(top - prevTop) > 0.5) sawMove = true;
                  resolve({ moved: sawMove, settled, top, windowY: window.scrollY });
                };
                timer = window.setTimeout(() => finish(false), limit);
                const step = () => {
                  rafId = 0;
                  if (done) return;
                  const now = performance.now();
                  const top = canvas.scrollTop;
                  const win = window.scrollY;
                  if (Math.abs(top - prevTop) > 0.5) sawMove = true;
                  if (stable > 0 && Math.abs(top - lastTop) < 0.5 && Math.abs(win - lastWin) < 0.5) {
                    stable += 1;
                  } else {
                    stable = 1;
                    stableSince = now;
                    lastTop = top;
                    lastWin = win;
                  }
                  const moved = !wantMove || sawMove;
                  if (moved && stable >= 2 && now - stableSince >= 80) {
                    finish(true);
                  } else if (now - t0 >= limit) {
                    finish(false);
                  } else {
                    rafId = requestAnimationFrame(step);
                  }
                };
                rafId = requestAnimationFrame(step);
              }),
            { prevTop: startTop, wantMove: expectMove },
          );

        let lastTouchTimestamp = 0;
        const swipe = async (x: number, y0: number, y1: number, startTop: number, expectMove: boolean) => {
          const steps = 12;
          const stepSeconds = 0.01;
          const endTimestamp = Math.max(Date.now() / 1000, lastTouchTimestamp + (steps + 2) * stepSeconds);
          const startTimestamp = endTimestamp - (steps + 1) * stepSeconds;
          await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y: y0, id: 1 }], timestamp: startTimestamp });
          for (let i = 1; i <= steps; i++) {
            await cdp.send("Input.dispatchTouchEvent", {
              type: "touchMove",
              touchPoints: [{ x, y: y0 + ((y1 - y0) * i) / steps, id: 1 }],
              timestamp: startTimestamp + i * stepSeconds,
            });
          }
          lastTouchTimestamp = endTimestamp;
          await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [], timestamp: endTimestamp });
          return waitSettled(startTop, expectMove);
        };

        const measure = () =>
          page.evaluate(() => {
            const dlg = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>("dialog.smap-dialog[open]")!;
            const canvas = dlg.querySelector<HTMLElement>(".smap-canvas")!;
            const cr = canvas.getBoundingClientRect();
            const br = dlg.querySelector<HTMLElement>(".smap-bar")!.getBoundingClientRect();
            return {
              cx: Math.round(cr.left + cr.width / 2),
              cy: Math.round(cr.top + cr.height / 2),
              barY: Math.round(br.top + br.height / 2),
              rawTop: canvas.scrollTop,
              top: Math.round(canvas.scrollTop),
              max: Math.round(canvas.scrollHeight - canvas.clientHeight),
              windowY: Math.round(window.scrollY),
            };
          });

        const initial = await measure();
        expect(initial.max).toBeGreaterThan(0);
        expect(initial.windowY).toBe(300);

        let cur = initial;
        for (let i = 0; i < 6 && cur.top < cur.max - 1; i++) {
          const settled = await swipe(cur.cx, cur.cy + 180, cur.cy - 220, cur.rawTop, true);
          expect(settled.moved).toBe(true);
          expect(settled.settled).toBe(true);
          cur = await measure();
        }
        expect(cur.top).toBeGreaterThanOrEqual(cur.max - 1);
        expect(cur.windowY).toBe(300);

        const atBottom = await swipe(cur.cx, cur.cy + 180, cur.cy - 220, cur.rawTop, false);
        expect(atBottom.settled).toBe(true);
        const onBar = await swipe(cur.cx, cur.barY + 20, cur.barY - 20, cur.rawTop, false);
        expect(onBar.settled).toBe(true);
        const after = await measure();
        expect(after.top).toBeGreaterThanOrEqual(after.max - 1);
        expect(after.windowY).toBe(300);
      } finally {
        await context.close();
      }
    },
    20_000,
  );

  test(
    "picking a story in expanded phone dialog syncs back to inline view and persists on reopen",
    async () => {
      const arch: ArchDoc = {
        ...(shop as ArchDoc),
        stories: [
          ...((shop as ArchDoc).stories ?? []),
          { id: "gift-wrap", label: "Gift wrap", title: "Wrap the order at checkout", steps: [{ from: "shopper", to: "web", say: "adds ribbon" }] },
        ],
        start: { story: "search-catches-up" },
      };

      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
      try {
        const page = await context.newPage();
        await page.goto(server.url, { waitUntil: "load" });
        await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
        await page.evaluate((d) => {
          (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = { title: "Map Selection Sync", blocks: [{ kind: "diagram", arch: d }] };
        }, arch);
        await page.waitForFunction(
          () => document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]")?.dataset.archState === "ready",
        );

        const readPanel = (sel: string) =>
          page.evaluate((s) => {
            const root = document.querySelector("cc-page")!.shadowRoot!;
            const el = root.querySelector<HTMLElement>(s)!;
            return {
              open: Boolean(root.querySelector("dialog.smap-dialog[open]")),
              compact: el.classList.contains("compact"),
              story: el.querySelector<HTMLButtonElement>('.smap-chips .smap-chip[aria-pressed="true"]')?.dataset.s ?? null,
              readout: el.querySelector<HTMLElement>(".smap-readout")!.innerText,
              lit: Array.from(el.querySelectorAll<SVGGElement>(".overview .block:not(.dim)")).map((g) => g.dataset.block).sort(),
            };
          }, sel);

        const before = await readPanel(".smap:not(.dialog)");
        await page.evaluate(() => document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>('.smap:not(.dialog) .smap-tools button[data-z="open"]')!.click());
        expect(await waitMapStable(page, { rootSels: ["dialog.smap-dialog[open] > .smap"], storyId: "search-catches-up" })).toBe(true);
        const opened = (await readPanel("dialog.smap-dialog[open] > .smap")).story;

        await page.evaluate(() => document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>('dialog.smap-dialog[open] .smap-chip[data-s="gift-wrap"]')!.click());
        expect(await waitMapStable(page, { rootSels: ["dialog.smap-dialog[open] > .smap", ".smap:not(.dialog)"], storyId: "gift-wrap" })).toBe(true);

        await page.evaluate(() => document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>('dialog.smap-dialog[open] [data-z="close"]')!.click());
        expect(await waitMapStable(page, { rootSels: [".smap:not(.dialog)"], storyId: "gift-wrap", closed: true })).toBe(true);
        const closed = await readPanel(".smap:not(.dialog)");

        await page.evaluate(() => document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>('.smap:not(.dialog) .smap-tools button[data-z="open"]')!.click());
        expect(await waitMapStable(page, { rootSels: ["dialog.smap-dialog[open] > .smap"], storyId: "gift-wrap" })).toBe(true);
        const reopened = await readPanel("dialog.smap-dialog[open] > .smap");

        expect({ compact: before.compact, story: before.story }).toEqual({ compact: false, story: "search-catches-up" });
        expect(opened).toBe("search-catches-up");
        expect(closed.open).toBe(false);
        expect(closed.story).toBe("gift-wrap");
        expect(closed.readout).toContain("Wrap the order at checkout");
        expect(closed.lit).toEqual(["shopper", "web"]);
        expect(reopened.story).toBe("gift-wrap");
        expect(reopened.readout).toContain("Wrap the order at checkout");
      } finally {
        await context.close();
      }
    },
    20_000,
  );

  test(
    "expanded phone dialog reveals offscreen destination and restores on reopen with or without start.story",
    async () => {
      const baseArch: ArchDoc = {
        arch: 1,
        name: "CeramicKilnHouse",
        title: "How thrown bowls move to racks",
        nodes: [
          { id: "wheel", kind: "service", name: "Clay Wheel", role: "Throws wet stoneware", status: "planned" },
          { id: "trimmer", kind: "service", name: "Trim Bench", role: "Carves foot rings cleanly", status: "planned" },
          { id: "glaze", kind: "app", name: "Glaze Station", role: "Dips bisque ware in baths", status: "live" },
          { id: "shelf", kind: "store", name: "Dry Shelf", role: "Holds green bowls overnight", status: "planned", medium: "pages" },
          { id: "packer", kind: "worker", name: "Crate Crew", role: "Wraps finished bowls in straw", status: "planned" },
          { id: "shopfront", kind: "app", name: "Studio Table", role: "Shows new bowls to visitors", status: "planned" },
          { id: "storage", kind: "store", name: "Back Crate Rack", role: "Stores extra boxed stoneware", status: "live", medium: "pages" },
        ],
        edges: [
          { from: "wheel", to: "trimmer", label: "set dry" },
          { from: "trimmer", to: "glaze", label: "bisque" },
          { from: "wheel", to: "shelf", label: "dry overnight" },
          { from: "packer", to: "shelf", label: "pull", kind: "control" },
          { from: "shopfront", to: "shelf", label: "check" },
          { from: "shopfront", to: "storage", label: "stock" },
        ],
        stories: [
          { id: "s-dry", label: "Dry on open shelf", tone: "ok", steps: [{ from: "wheel", to: "shelf", say: "Sets bowl flat" }, { from: "shopfront", to: "shelf", say: "Checks dry count" }] },
          { id: "s-pack", label: "Pack crates for shop", steps: [{ from: "wheel", to: "shelf", say: "Sets greenware out" }, { from: "packer", to: "shelf", say: "Wraps dry bisque cups" }, { from: "shopfront", to: "storage", say: "Moves boxed sets" }] },
          { id: "s-glaze", label: "Trim and dip in glaze", tone: "fail", steps: [{ from: "wheel", to: "trimmer", say: "Trims leather hard clay foot cleanly" }, { from: "trimmer", to: "glaze", say: "Dips warm bowl into cobalt glaze tub", mark: "risk" }] },
          { id: "s-stock", label: "Check studio shelf stock", steps: [{ from: "wheel", to: "shelf", say: "Sets bowl flat" }, { from: "shopfront", to: "shelf", say: "Counts bowls on wooden rack" }] },
        ],
      };

      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
      try {
        const page = await context.newPage();
        for (const withStart of [true, false]) {
          const arch: ArchDoc = withStart ? { ...baseArch, start: { story: "s-dry" } } : baseArch;
          const homeChip = withStart ? "s-dry" : "";
          await page.goto(server.url, { waitUntil: "load" });
          await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
          await page.evaluate((d) => { (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = { title: "Kiln House Workflow", blocks: [{ kind: "diagram", arch: d }] }; }, arch);
          await page.waitForFunction(() => document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]")?.dataset.archState === "ready");
          await page.evaluate(() => document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>('.smap-tools button[data-z="open"]')!.click());
          await page.waitForFunction((chip) => {
            const dlg = document.querySelector("cc-page")?.shadowRoot?.querySelector("dialog.smap-dialog[open]");
            const svg = dlg?.querySelector<SVGSVGElement>("svg.smap-svg");
            return Boolean(dlg?.querySelector(`.smap-chip[data-s="${chip}"][aria-pressed="true"]`) && svg && svg.viewBox.baseVal.width > 0);
          }, homeChip);

          const measure = async (wantStory: string) => {
            const settled = await waitMapStable(page, { rootSels: ["dialog.smap-dialog[open] > .smap"], storyId: wantStory, still: true });
            return page.evaluate((ok) => {
              const dlg = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>("dialog.smap-dialog[open] > .smap")!;
              const canvas = dlg.querySelector<HTMLElement>(".smap-canvas")!;
              const svg = dlg.querySelector<SVGSVGElement>("svg.smap-svg")!;
              const cr = canvas.getBoundingClientRect();
              const inFrame = (r: DOMRect) => r.left >= cr.left - 1 && r.right <= cr.right + 1 && r.top >= cr.top - 1 && r.bottom <= cr.bottom + 1;
              const box = (id: string) => svg.querySelector<SVGGElement>(`.overview .block[data-block="${id}"]`)!.getBoundingClientRect();
              return {
                settled: ok,
                story: dlg.querySelector<HTMLButtonElement>('.smap-chips .smap-chip[aria-pressed="true"]')?.dataset.s ?? null,
                scrollTop: canvas.scrollTop,
                titleInside: inFrame(svg.querySelector(".overview .thesis")!.getBoundingClientRect()),
                wheelInside: inFrame(box("wheel")),
                trimmerInside: inFrame(box("trimmer")),
                glazeInside: inFrame(box("glaze")),
              };
            }, settled);
          };

          const start = await measure(homeChip);
          expect(start).toEqual({ settled: true, story: homeChip, scrollTop: 0, titleInside: true, wheelInside: true, trimmerInside: true, glazeInside: false });

          await page.evaluate(() => document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>('dialog.smap-dialog[open] .smap-chip[data-s="s-glaze"]')!.click());
          const onGlaze = await measure("s-glaze");
          expect(onGlaze.settled).toBe(true);
          expect(onGlaze.story).toBe("s-glaze");
          expect(onGlaze.scrollTop).toBeGreaterThan(0);
          expect(onGlaze.trimmerInside).toBe(true);
          expect(onGlaze.glazeInside).toBe(true);

          await page.evaluate((chip) => document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>(`dialog.smap-dialog[open] .smap-chip[data-s="${chip}"]`)!.click(), homeChip);
          expect(await measure(homeChip)).toEqual(start);

          await page.evaluate(() => {
            const root = document.querySelector("cc-page")!.shadowRoot!;
            root.querySelector<HTMLButtonElement>('dialog.smap-dialog[open] .smap-chip[data-s="s-glaze"]')!.click();
            root.querySelector<HTMLButtonElement>('dialog.smap-dialog[open] [data-z="close"]')!.click();
            root.querySelector<HTMLButtonElement>('.smap-tools button[data-z="open"]')!.click();
          });
          const reopened = await measure("s-glaze");
          expect(reopened.settled).toBe(true);
          expect(reopened.story).toBe("s-glaze");
          expect(reopened.scrollTop).toBeGreaterThan(0);
          expect(reopened.trimmerInside).toBe(true);
          expect(reopened.glazeInside).toBe(true);
        }
      } finally {
        await context.close();
      }
    },
    30_000,
  );

  test(
    "phone fan-out map keeps each story step label closer to its own arrow than sibling arrows",
    async () => {
      const arch: ArchDoc = {
        arch: 1,
        name: "LoomMill",
        title: "Three weft threads feed one loom",
        nodes: [
          { id: "loom", kind: "service", name: "Lm", role: "Draws dyed yarn from spools" },
          { id: "shuttle", kind: "worker", name: "Shuttle", role: "Carries wool across" },
          { id: "spool", kind: "worker", name: "Spool", role: "Holds bleached linen yarn" },
          { id: "twine", kind: "worker", name: "Twine", role: "Spins thick border cord", status: "planned" },
        ],
        edges: [{ from: "loom", to: "twine" }, { from: "loom", to: "spool" }, { from: "loom", to: "shuttle" }],
        stories: [{
          id: "weave-a",
          label: "Weave wide rug on oak frame",
          title: "Passing wool, linen, and twine across the oak loom",
          tone: "pending",
          steps: [
            { from: "loom", to: "twine", say: "Threads border twine into reed" },
            { from: "loom", to: "shuttle", say: "Flies wool shuttle right" },
            { from: "loom", to: "spool", say: "Feeds linen thread evenly" },
          ],
        }],
        start: { story: "weave-a" },
      };

      for (const { vw, pad, wantW } of [{ vw: 390, pad: 41, wantW: 276 }, { vw: 326, pad: 16, wantW: 262 }]) {
        const context = await browser.newContext({ viewport: { width: vw, height: 844 }, deviceScaleFactor: 2 });
        try {
          const page = await context.newPage();
          await page.goto(server.url, { waitUntil: "load" });
          await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
          await page.evaluate(({ d, pad }) => {
            const main = document.querySelector("main")!;
            main.style.padding = `12px ${pad}px`;
            main.style.maxWidth = "none";
            (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = { title: d.title, blocks: [{ kind: "diagram", arch: d }] };
          }, { d: arch, pad });
          await page.waitForFunction(
            () => document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]")?.dataset.archState === "ready",
          );
          const res = await page.evaluate(async () => {
            await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
            const svg = document.querySelector("cc-page")!.shadowRoot!.querySelector<SVGSVGElement>("svg.smap-svg")!;
            const cr = svg.closest<HTMLElement>(".smap-canvas")!.getBoundingClientRect();
            const scale = cr.width / svg.viewBox.baseVal.width;
            const lines = new Map<number, Array<{ x: number; y: number }>>();
            const labels = new Map<number, { x: number; y: number; w: number; h: number }>();
            for (const g of svg.querySelectorAll<SVGGElement>(".overview .pathlayer > .step")) {
              const s = Number(g.dataset.step);
              const texts = Array.from(g.querySelectorAll<SVGTextElement>("text:not(.t-paper)"));
              if (texts.length) {
                const bbs = texts.map((t) => t.getBBox());
                const x = Math.min(...bbs.map((b) => b.x)), y = Math.min(...bbs.map((b) => b.y));
                labels.set(s, { x, y, w: Math.max(...bbs.map((b) => b.x + b.width)) - x, h: Math.max(...bbs.map((b) => b.y + b.height)) - y });
              } else {
                const p = Array.from(g.querySelectorAll<SVGPathElement>("path")).find((q) => !q.closest(".hl") && getComputedStyle(q).stroke !== "none" && q.getTotalLength() > 15);
                if (p) { const L = p.getTotalLength(); lines.set(s, Array.from({ length: 101 }, (_, i) => p.getPointAtLength((L * i) / 100))); }
              }
            }
            const dist = (b: { x: number; y: number; w: number; h: number }, pts: Array<{ x: number; y: number }>) =>
              Math.min(...pts.map((pt) => Math.hypot(Math.max(b.x - pt.x, 0, pt.x - (b.x + b.w)), Math.max(b.y - pt.y, 0, pt.y - (b.y + b.h))))) * scale;
            const proximity = [0, 1, 2].map((s) => ({
              step: s + 1,
              own: dist(labels.get(s)!, lines.get(s)!),
              other: Math.min(...[0, 1, 2].filter((k) => k !== s).map((k) => dist(labels.get(s)!, lines.get(k)!))),
            }));
            const hits = [...lines.values()].flatMap((pts) =>
              [...labels.entries()].filter(([, b]) => pts.some((pt) => pt.x >= b.x && pt.x <= b.x + b.w && pt.y >= b.y && pt.y <= b.y + b.h)).map(([s]) => s + 1),
            );
            const clippedX = Array.from(svg.querySelectorAll<SVGTextElement>(".overview .pathlayer > .step text:not(.t-paper)"))
              .filter((t) => { const r = t.getBoundingClientRect(); return r.left < cr.left - 1 || r.right > cr.right + 1; }).length;
            return { canvasW: Math.round(cr.width), scale, proximity, hits, clippedX };
          });
          expect(res.canvasW).toBe(wantW);
          expect(res.scale).toBeGreaterThanOrEqual(0.84 - 0.005);
          expect(res.hits).toEqual([]);
          expect(res.clippedX).toBe(0);
          for (const p of res.proximity) expect(p.own).toBeLessThan(p.other);
        } finally {
          await context.close();
        }
      }
    },
    30_000,
  );

  test(
    "desktop and phone story labels keep faded links as label obstacles",
    async () => {
      const arch: ArchDoc = {
        arch: 1,
        name: "ApiaryHouse",
        title: "Honey flow",
        nodes: [
          { id: "k", kind: "actor", name: "Alan", role: "Keeper" },
          { id: "y", kind: "app", name: "Yd", role: "Hives" },
          { id: "h", kind: "service", name: "Uncapper", role: "Slices" },
          { id: "s", kind: "service", name: "Spinner", role: "Spins" },
          { id: "p1", kind: "worker", name: "Filter", role: "Sifts" },
          { id: "p2", kind: "worker", name: "Warmer", role: "Warms" },
          { id: "v1", kind: "store", name: "Jar", role: "Glass", medium: "memory" },
          { id: "v2", kind: "store", name: "Cask", role: "Barrel", medium: "bucket" },
        ],
        edges: [
          { from: "k", to: "y" }, { from: "y", to: "h" }, { from: "h", to: "s" }, { from: "s", to: "p1" },
          { from: "p1", to: "v1" }, { from: "p1", to: "v2" }, { from: "p2", to: "v1" }, { from: "p2", to: "v2" },
          { from: "h", to: "v1" }, { from: "s", to: "v2" }, { from: "y", to: "s" }, { from: "h", to: "p1" },
          { from: "h", to: "p2" }, { from: "s", to: "p2" },
        ],
        stories: [{
          id: "harvest",
          label: "Pour warm honey",
          steps: [
            { from: "p1", to: "v1", say: "Pours clear jar batch" },
            { from: "p1", to: "v2", say: "Fills amber oak cask" },
          ],
        }],
        start: { story: "harvest" },
      };

      const viewports = [
        { width: 1280, height: 900, elWidth: "966px", padX: null as number | null, singleCol: false },
        { width: 390, height: 844, elWidth: "", padX: 16 as number | null, singleCol: true },
      ];
      for (const vp of viewports) {
        const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 2 });
        try {
          const page = await context.newPage();
          await page.goto(server.url, { waitUntil: "load" });
          await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
          await page.evaluate(({ d, elWidth, padX }) => {
            const main = document.querySelector("main")!;
            main.style.maxWidth = "none";
            if (padX != null) main.style.padding = `12px ${padX}px`;
            const el = document.querySelector("cc-page") as HTMLElement & { doc: unknown };
            if (elWidth) el.style.width = elWidth;
            el.doc = { title: d.title, blocks: [{ kind: "diagram", arch: d }] };
          }, { d: arch, elWidth: vp.elWidth, padX: vp.padX });
          await page.waitForFunction(
            () => document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]")?.dataset.archState === "ready",
          );
          const res = await page.evaluate(async () => {
            await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
            const smap = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>(".smap")!;
            const canvas = smap.querySelector<HTMLElement>(".smap-canvas")!;
            const svg = smap.querySelector<SVGSVGElement>("svg.smap-svg")!;
            const blockRects = Array.from(svg.querySelectorAll<SVGRectElement>(".overview .block > rect.paper")).map((r) => {
              const b = r.getBoundingClientRect();
              return { left: b.left, right: b.right, top: b.top, bottom: b.bottom, width: b.width, height: b.height };
            });
            const faded = Array.from(svg.querySelectorAll<SVGGElement>(".overview .link.dim"))
              .map((g) => {
                const p = Array.from(g.querySelectorAll<SVGPathElement>("path")).find((q) => getComputedStyle(q).stroke !== "none" && q.getTotalLength() > 15);
                if (!p) return [];
                const L = p.getTotalLength();
                return Array.from({ length: 101 }, (_, i) => p.getPointAtLength((L * i) / 100));
              })
              .filter((pts) => pts.length > 0);
            const hits: number[] = [];
            let labelCount = 0;
            for (const g of svg.querySelectorAll<SVGGElement>(".overview .pathlayer > .step")) {
              const texts = Array.from(g.querySelectorAll<SVGTextElement>("text:not(.t-paper)"));
              if (!texts.length) continue;
              labelCount += 1;
              const bbs = texts.map((t) => t.getBBox());
              const x0 = Math.min(...bbs.map((b) => b.x)), y0 = Math.min(...bbs.map((b) => b.y));
              const x1 = Math.max(...bbs.map((b) => b.x + b.width)), y1 = Math.max(...bbs.map((b) => b.y + b.height));
              if (faded.some((pts) => pts.some((pt) => pt.x >= x0 && pt.x <= x1 && pt.y >= y0 && pt.y <= y1))) hits.push(Number(g.dataset.step) + 1);
            }
            return {
              compact: smap.classList.contains("compact"),
              canvasW: Math.round(canvas.getBoundingClientRect().width),
              blockRects,
              fadedCount: faded.length,
              labelCount,
              hits,
            };
          });
          expect(res.compact).toBe(false);
          expect(res.blockRects).toHaveLength(arch.nodes.length);
          expect(res.blockRects.every((b) => b.width > 0 && b.height > 0)).toBe(true);
          let sideBySidePairs = 0;
          for (let i = 0; i < res.blockRects.length; i += 1) {
            const a = res.blockRects[i]!;
            for (let j = i + 1; j < res.blockRects.length; j += 1) {
              const b = res.blockRects[j]!;
              const horizDisjoint = a.right < b.left || b.right < a.left;
              const vertOverlap = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
              if (horizDisjoint && vertOverlap >= Math.min(a.height, b.height) * 0.5) sideBySidePairs += 1;
            }
          }
          if (vp.singleCol) {
            expect(res.canvasW).toBe(326);
            const leftSpan = Math.max(...res.blockRects.map((b) => b.left)) - Math.min(...res.blockRects.map((b) => b.left));
            const rightSpan = Math.max(...res.blockRects.map((b) => b.right)) - Math.min(...res.blockRects.map((b) => b.right));
            const byTop = [...res.blockRects].sort((a, b) => a.top - b.top);
            expect(leftSpan).toBeLessThanOrEqual(1);
            expect(rightSpan).toBeLessThanOrEqual(1);
            expect(byTop.slice(1).every((b, idx) => b.top > byTop[idx]!.bottom)).toBe(true);
            expect(sideBySidePairs).toBe(0);
          } else {
            expect(res.canvasW).toBeGreaterThanOrEqual(900);
            expect(sideBySidePairs).toBeGreaterThan(0);
          }
          expect(res.fadedCount).toBe(arch.edges!.length - arch.stories![0]!.steps.length);
          expect(res.labelCount).toBe(arch.stories![0]!.steps.length);
          expect(res.hits).toEqual([]);
        } finally {
          await context.close();
        }
      }
    },
    30_000,
  );

  test(
    "narrow 276px phone map does not cut a long unbroken node name or leave a blank band",
    async () => {
      const arch: ArchDoc = {
        arch: 1,
        name: "KilnGauge",
        title: "Long unbroken kiln thermostat label stays inside the 276px column",
        nodes: [
          { id: "gauge", kind: "service", name: "StonewareKilnThermometerUnit", role: "Reads upper chamber pyrometer every minute" },
          { id: "vent", kind: "worker", name: "Damper", role: "Adjusts flue draw as heat climbs" },
          { id: "shelf", kind: "store", medium: "disk", name: "Logbook", role: "Records hourly firing cone notes" },
        ],
        edges: [
          { from: "gauge", to: "vent", label: "set draw" },
          { from: "vent", to: "shelf", label: "log heat" },
        ],
        stories: [
          {
            id: "soak",
            label: "Cone six soak",
            tone: "ok",
            steps: [
              { from: "gauge", to: "vent", say: "Signals damper to close slightly" },
              { from: "vent", to: "shelf", say: "Records steady cone six hold" },
            ],
          },
        ],
        start: { story: "soak" },
      };

      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
      try {
        const page = await context.newPage();
        await page.goto(server.url, { waitUntil: "load" });
        await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
        await page.evaluate((d) => {
          const main = document.querySelector("main")!;
          main.style.padding = "12px 41px";
          main.style.maxWidth = "none";
          (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = { title: "Kiln Thermostat", blocks: [{ kind: "diagram", arch: d }] };
        }, arch);
        await page.waitForFunction(
          () => document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]")?.dataset.archState === "ready",
        );

        const res = await page.evaluate(async () => {
          await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
          const host = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>("[data-cc-arch-key]")!;
          const smap = host.querySelector<HTMLElement>(".smap")!;
          const canvas = host.querySelector<HTMLElement>(".smap-canvas")!;
          const svg = host.querySelector<SVGSVGElement>("svg.smap-svg")!;
          const cr = canvas.getBoundingClientRect();
          const inside = (r: DOMRect) => r.left >= cr.left - 1 && r.right <= cr.right + 1 && r.top >= cr.top - 1 && r.bottom <= cr.bottom + 1;
          const blocks = Array.from(svg.querySelectorAll<SVGGElement>(".overview .block"));
          const texts = Array.from(svg.querySelectorAll<SVGTextElement>(".overview text")).filter((t) => t.textContent?.trim());
          const gaugeText = svg.querySelector<SVGTextElement>('.overview .block[data-block="gauge"] > text')!;
          const contentRects = [svg.querySelector(".overview .thesis")!, ...blocks, ...texts].map((el) => el.getBoundingClientRect());
          const maxBottom = Math.max(...contentRects.map((r) => r.bottom));
          const smapHandle = (host.querySelector(".arch-map") as unknown as { smap?: { audit: () => Promise<Array<{ rule: string; text: string }>> } })?.smap;
          return {
            canvasW: Math.round(cr.width),
            cut: smap.classList.contains("cut"),
            titleInside: inside(svg.querySelector(".overview .thesis")!.getBoundingClientRect()),
            gaugeTextInside: inside(gaugeText.getBoundingClientRect()),
            clippedBoxes: blocks.filter((g) => !inside(g.getBoundingClientRect())).length,
            clippedX: texts.filter((t) => { const r = t.getBoundingClientRect(); return r.left < cr.left - 1 || r.right > cr.right + 1; }).map((t) => t.textContent?.trim() ?? ""),
            bottomGap: Math.round(cr.bottom - maxBottom),
            nameIssues: ((smapHandle ? await smapHandle.audit() : []) as Array<{ rule: string }>).filter((a) => a.rule === "name"),
          };
        });

        expect(res.canvasW).toBe(276);
        expect(res.cut).toBe(false);
        expect(res.titleInside).toBe(true);
        expect(res.gaugeTextInside).toBe(true);
        expect(res.clippedBoxes).toBe(0);
        expect(res.clippedX).toEqual([]);
        expect(res.bottomGap).toBeLessThanOrEqual(48);
        expect(res.nameIssues).toEqual([]);
      } finally {
        await context.close();
      }
    },
    20_000,
  );

  test(
    "first paint keeps title, bounds, and vertical spacing clean on 276px four-option and seven-option plus Whole maps",
    async () => {
      const fourOptionKiln: ArchDoc = {
        arch: 1,
        name: "KilnSchedule",
        title: "Four stoneware firing schedules share one clay wheel and brick kiln",
        nodes: [
          { id: "wheel", kind: "actor", name: "Potter Wheel", role: "Throws bowls and mugs from wet stoneware" },
          { id: "bench", kind: "service", name: "Drying Bench", role: "Rests damp ware until rims firm up" },
          { id: "bisque", kind: "worker", name: "Bisque Rack", role: "Stacks dry ware for low first firing" },
          { id: "glaze", kind: "service", name: "Glaze Bath", role: "Dips porous cups into ash or celadon glaze" },
          { id: "kiln", kind: "store", medium: "disk", name: "Wood Kiln", role: "Fires stacked shelves up to cone ten", tag: "KILN" },
          { id: "crate", kind: "store", medium: "bucket", name: "Show Crate", role: "Packs cooled bowls for weekend market" },
        ],
        edges: [
          { from: "wheel", to: "bench", label: "set damp ware" },
          { from: "bench", to: "bisque", label: "stack dry" },
          { from: "bisque", to: "glaze", label: "dip cups" },
          { from: "glaze", to: "kiln", label: "load shelves" },
          { from: "kiln", to: "crate", label: "pack cooled" },
        ],
        stories: [
          { id: "slow-bisque", label: "Slow bisque warm", tone: "ok", steps: [{ from: "wheel", to: "bench", say: "Sets thick platters to dry" }, { from: "bench", to: "bisque", say: "Stacks dry bowls on top" }, { from: "bisque", to: "kiln", say: "Warms kiln gently overnight" }] },
          { id: "celadon-dip", label: "Celadon glaze run", tone: "pending", steps: [{ from: "bisque", to: "glaze", say: "Dips stoneware cups in pale green" }, { from: "glaze", to: "kiln", say: "Loads reduction shelves tightly" }, { from: "kiln", to: "crate", say: "Unpacks glossy bowls at dawn" }] },
          { id: "ash-finish", label: "Wood ash firing", tone: "pending", steps: [{ from: "glaze", to: "kiln", say: "Dusts shoulders with pine ash" }, { from: "kiln", to: "crate", say: "Sorts toasted pieces by tone" }] },
          { id: "rush-mug", label: "Fast market mugs", tone: "fail", steps: [{ from: "wheel", to: "bench", say: "Trims thin mugs early" }, { from: "glaze", to: "kiln", say: "Fires tall mugs on lower deck", mark: "risk" }] },
        ],
        start: { story: "slow-bisque" },
      };

      const sevenOptionGarden: ArchDoc = {
        arch: 1,
        name: "GardenPlots",
        title: "Seven seasonal plot rotations share one compost shed and rainwater line",
        nodes: [
          { id: "shed", kind: "actor", name: "Tool Shed", role: "Stages trowels, seed packets, and twine" },
          { id: "nursery", kind: "service", name: "Cold Frame", role: "Starts spring brassicas and sweet peas" },
          { id: "compost", kind: "worker", name: "Compost Bay", role: "Sifts dark leaf mold onto empty beds" },
          { id: "rain", kind: "store", medium: "bucket", name: "Rain Barrel", role: "Feeds gravity drip lines across beds" },
          { id: "beds", kind: "store", medium: "pages", name: "Raised Beds", role: "Grows herbs, greens, roots, and beans" },
        ],
        edges: [
          { from: "shed", to: "nursery", label: "sow trays" },
          { from: "nursery", to: "beds", label: "plant out" },
          { from: "compost", to: "beds", label: "top dress" },
          { from: "rain", to: "beds", label: "drip feed" },
        ],
        stories: [
          { id: "opt-peas", label: "Early snap peas", tone: "ok", steps: [{ from: "shed", to: "nursery", say: "Soaks pea seed before dawn" }, { from: "nursery", to: "beds", say: "Sets trellis rows in south bed" }] },
          { id: "opt-greens", label: "Spring leaf greens", steps: [{ from: "compost", to: "beds", say: "Spreads fine compost over loam" }, { from: "rain", to: "beds", say: "Mists young lettuce daily" }] },
          { id: "opt-herbs", label: "Perennial herb edge", steps: [{ from: "nursery", to: "beds", say: "Plants thyme along warm stone" }] },
          { id: "opt-roots", label: "Deep root carrots", steps: [{ from: "compost", to: "beds", say: "Loosens sandy soil for roots" }, { from: "rain", to: "beds", say: "Keeps seedbed evenly damp" }] },
          { id: "opt-beans", label: "Summer pole beans", steps: [{ from: "shed", to: "nursery", say: "Ties cedar poles into arches" }, { from: "nursery", to: "beds", say: "Trains green vines upward" }] },
          { id: "opt-squash", label: "Autumn squash bed", steps: [{ from: "compost", to: "beds", say: "Mounds rich mulch in sunny plot" }, { from: "rain", to: "beds", say: "Waters deep under broad leaves" }] },
          { id: "opt-cover", label: "Winter clover cover", steps: [{ from: "shed", to: "beds", say: "Broadcasts crimson clover seed" }, { from: "compost", to: "beds", say: "Tucks beds under dry straw" }] },
        ],
      };

      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
      try {
        const page = await context.newPage();
        const measureFirstPaint = async (arch: ArchDoc) => {
          await page.goto(server.url, { waitUntil: "load" });
          await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
          await page.evaluate((d) => {
            const main = document.querySelector("main")!;
            main.style.padding = "12px 41px";
            main.style.maxWidth = "none";
            (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = { title: d.title, blocks: [{ kind: "diagram", arch: d }] };
          }, arch);
          await page.waitForFunction(
            () => document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]")?.dataset.archState === "ready",
          );
          return page.evaluate(async () => {
            await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
            const host = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>("[data-cc-arch-key]")!;
            const smap = host.querySelector<HTMLElement>(".smap")!;
            const canvas = host.querySelector<HTMLElement>(".smap-canvas")!;
            const svg = host.querySelector<SVGSVGElement>("svg.smap-svg")!;
            const cr = canvas.getBoundingClientRect();
            const vb = svg.viewBox.baseVal;
            const inside = (r: DOMRect) =>
              r.left >= cr.left - 1 && r.right <= cr.right + 1 && r.top >= cr.top - 1 && r.bottom <= cr.bottom + 1;
            const shown = (el: Element) => {
              for (let n: Element | null = el; n && n !== svg; n = n.parentElement) {
                const cs = getComputedStyle(n);
                if (cs.display === "none" || cs.visibility === "hidden" || Number(cs.opacity) < 0.35) return false;
              }
              return true;
            };
            const thesis = svg.querySelector(".overview .thesis")!;
            const blocks = Array.from(svg.querySelectorAll<SVGGElement>(".overview .block"));
            const texts = Array.from(svg.querySelectorAll<SVGTextElement>(".overview text")).filter((t) => t.textContent?.trim() && shown(t));
            const bands = [thesis.getBoundingClientRect(), ...blocks.map((g) => g.getBoundingClientRect()), ...texts.map((t) => t.getBoundingClientRect())]
              .filter((r) => r.height > 0)
              .sort((a, b) => a.top - b.top);
            let maxBandGap = 0;
            let reach = bands[0]?.bottom ?? cr.top;
            for (const b of bands.slice(1)) {
              if (b.top > reach) maxBandGap = Math.max(maxBandGap, b.top - reach);
              if (b.bottom > reach) reach = b.bottom;
            }
            const topGap = (bands[0]?.top ?? cr.top) - cr.top;
            const bottomGap = cr.bottom - reach;
            const chips = Array.from(smap.querySelectorAll<HTMLButtonElement>(".smap-chips .smap-chip"));
            return {
              canvasW: Math.round(cr.width),
              canvasH: Math.round(cr.height),
              scale: cr.width / vb.width,
              cut: smap.classList.contains("cut"),
              chipCount: chips.length,
              activeChip: chips.find((c) => c.getAttribute("aria-pressed") === "true")?.dataset.s ?? null,
              titleInside: inside(thesis.getBoundingClientRect()),
              clippedBoxes: blocks.filter((g) => !inside(g.getBoundingClientRect())).length,
              clippedX: texts.filter((t) => { const r = t.getBoundingClientRect(); return r.left < cr.left - 1 || r.right > cr.right + 1; }).map((t) => t.textContent?.trim() ?? ""),
              clippedY: texts.filter((t) => { const r = t.getBoundingClientRect(); return r.top < cr.top - 1 || r.bottom > cr.bottom + 1; }).map((t) => t.textContent?.trim() ?? ""),
              topGap: Math.round(topGap),
              bottomGap: Math.round(bottomGap),
              maxBandGap: Math.round(maxBandGap),
            };
          });
        };

        const four = await measureFirstPaint(fourOptionKiln);
        expect(four.canvasW).toBe(276);
        expect(four.canvasH).toBeGreaterThanOrEqual(600);
        expect(four.chipCount).toBe(5);
        expect(four.activeChip).toBe("slow-bisque");
        expect(four.scale).toBeGreaterThanOrEqual(0.84 - 0.005);
        expect(four.cut).toBe(false);
        expect(four.titleInside).toBe(true);
        expect(four.clippedBoxes).toBe(0);
        expect(four.clippedX).toEqual([]);
        expect(four.clippedY).toEqual([]);
        expect(four.topGap).toBeLessThanOrEqual(48);
        expect(four.bottomGap).toBeLessThanOrEqual(48);
        expect(four.maxBandGap).toBeLessThanOrEqual(260);

        const sevenWhole = await measureFirstPaint(sevenOptionGarden);
        expect(sevenWhole.canvasW).toBe(276);
        expect(sevenWhole.canvasH).toBeGreaterThanOrEqual(600);
        expect(sevenWhole.chipCount).toBe(8);
        expect(sevenWhole.activeChip).toBe("");
        expect(sevenWhole.scale).toBeGreaterThanOrEqual(0.84 - 0.005);
        expect(sevenWhole.cut).toBe(false);
        expect(sevenWhole.titleInside).toBe(true);
        expect(sevenWhole.clippedBoxes).toBe(0);
        expect(sevenWhole.clippedX).toEqual([]);
        expect(sevenWhole.clippedY).toEqual([]);
        expect(sevenWhole.topGap).toBeLessThanOrEqual(48);
        expect(sevenWhole.bottomGap).toBeLessThanOrEqual(48);
        expect(sevenWhole.maxBandGap).toBeLessThanOrEqual(260);
      } finally {
        await context.close();
      }
    },
    30_000,
  );

  test(
    "desktop multi-story first arrows and 276px phone return rails keep step labels attached",
    async () => {
      const desktopSeven: ArchDoc = {
        arch: 1,
        name: "CiderPress",
        title: "Seven orchard press runs share one wash hopper",
        nodes: [
          { id: "hop", kind: "actor", name: "Wash Hopper", role: "Rinses orchard apples" },
          { id: "mill", kind: "service", name: "Scratter Mill", role: "Grinds fruit to pomace" },
          { id: "press", kind: "worker", name: "Rack Press", role: "Squeezes sweet juice" },
          { id: "v1", kind: "store", medium: "bucket", name: "Vat One", role: "Dry heritage blend" },
          { id: "v2", kind: "store", medium: "bucket", name: "Vat Two", role: "Crisp russet batch" },
          { id: "v3", kind: "store", medium: "bucket", name: "Vat Three", role: "Oak barrel reserve" },
          { id: "v4", kind: "store", medium: "bucket", name: "Vat Four", role: "Spiced autumn cask" },
          { id: "v5", kind: "store", medium: "bucket", name: "Vat Five", role: "Late frost blend" },
          { id: "v6", kind: "store", medium: "bucket", name: "Vat Six", role: "Cellar trial jug" },
          { id: "v7", kind: "store", medium: "bucket", name: "Vat Seven", role: "Vinegar mother cask" },
        ],
        edges: [
          { from: "hop", to: "mill", label: "rinse" },
          { from: "mill", to: "press", label: "grind" },
          { from: "press", to: "v1", label: "vat 1" },
          { from: "press", to: "v2", label: "vat 2" },
          { from: "press", to: "v3", label: "vat 3" },
          { from: "press", to: "v4", label: "vat 4" },
          { from: "press", to: "v5", label: "vat 5" },
          { from: "press", to: "v6", label: "vat 6" },
          { from: "press", to: "v7", label: "vat 7" },
          { from: "hop", to: "v1", label: "run 1" },
          { from: "hop", to: "v2", label: "run 2" },
          { from: "hop", to: "v3", label: "run 3" },
          { from: "hop", to: "v4", label: "run 4" },
          { from: "hop", to: "v5", label: "run 5" },
          { from: "hop", to: "v6", label: "run 6" },
          { from: "hop", to: "v7", label: "run 7" },
        ],
        stories: [
          { id: "r1", label: "Run 1", steps: [{ from: "hop", to: "v1", say: "Routes run one to vat one" }, { from: "press", to: "v1", say: "Presses vat one" }] },
          { id: "r2", label: "Run 2", steps: [{ from: "hop", to: "v2", say: "Routes run two to vat two" }, { from: "press", to: "v2", say: "Presses vat two" }] },
          { id: "r3", label: "Run 3", steps: [{ from: "hop", to: "v3", say: "Routes run three to vat three" }, { from: "press", to: "v3", say: "Presses vat three" }] },
          { id: "r4", label: "Run 4", steps: [{ from: "hop", to: "v4", say: "Routes run four to vat four" }, { from: "press", to: "v4", say: "Presses vat four" }] },
          { id: "r5", label: "Run 5", steps: [{ from: "hop", to: "v5", say: "Routes run five to vat five" }, { from: "press", to: "v5", say: "Presses vat five" }] },
          { id: "r6", label: "Run 6", steps: [{ from: "hop", to: "v6", say: "Routes run six to vat six" }, { from: "press", to: "v6", say: "Presses vat six" }] },
          { id: "r7", label: "Run 7", steps: [{ from: "hop", to: "v7", say: "Routes run seven to vat seven" }, { from: "press", to: "v7", say: "Presses vat seven" }] },
        ],
        start: { story: "r1" },
      };

      const phoneReturn: ArchDoc = {
        arch: 1,
        name: "ParcelRoom",
        title: "Parcel station return rail above lower storage tiers",
        nodes: [
          { id: "b1", kind: "actor", name: "Intake Desk", role: "Logs incoming parcels" },
          { id: "b2", kind: "service", name: "Weigh Belt", role: "Checks box weight" },
          { id: "b3", kind: "worker", name: "Stamp Press", role: "Prints route tag" },
          { id: "b4", kind: "service", name: "Sort Gate", role: "Routes to dock bay" },
          { id: "b5", kind: "store", medium: "disk", name: "North Bay", role: "Holds local vans" },
          { id: "b6", kind: "store", medium: "disk", name: "South Bay", role: "Holds night freight" },
          { id: "b7", kind: "store", medium: "bucket", name: "Archive Bin", role: "Stores manifest slips" },
        ],
        edges: [
          { from: "b1", to: "b2", label: "log" },
          { from: "b2", to: "b3", label: "weigh" },
          { from: "b3", to: "b4", label: "stamp" },
          { from: "b4", to: "b5", label: "north" },
          { from: "b5", to: "b6", label: "south" },
          { from: "b6", to: "b7", label: "archive" },
          { from: "b4", to: "b1", label: "return slip" },
          { from: "b5", to: "b1", label: "north slip" },
        ],
        stories: [{
          id: "ret",
          label: "Return slip to desk",
          tone: "ok",
          steps: [
            { from: "b1", to: "b2", say: "Logs intake ticket at counter" },
            { from: "b2", to: "b3", say: "Weighs parcel on roller belt" },
            { from: "b3", to: "b4", say: "Stamps route tag onto crate" },
            { from: "b4", to: "b1", say: "Sends receipt slip back to intake desk" },
          ],
        }],
        start: { story: "ret" },
      };

      const desktopCtx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
      try {
        const page = await desktopCtx.newPage();
        await page.goto(server.url, { waitUntil: "load" });
        await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
        await page.evaluate((d) => {
          document.querySelector("main")!.style.maxWidth = "none";
          const el = document.querySelector("cc-page") as HTMLElement & { doc: unknown };
          el.style.width = "860px";
          el.doc = { title: d.title, blocks: [{ kind: "diagram", arch: d }] };
        }, desktopSeven);
        await page.waitForFunction(
          () => document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]")?.dataset.archState === "ready",
        );
        for (const sid of ["r4", "r6", "r7"]) {
          await page.evaluate((s) => {
            const smap = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>(".smap")!;
            smap.classList.add("still");
            smap.querySelector<HTMLButtonElement>(`.smap-chip[data-s="${s}"]`)!.click();
          }, sid);
          const distPx = await page.evaluate(async () => {
            await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
            const svg = document.querySelector("cc-page")!.shadowRoot!.querySelector<SVGSVGElement>("svg.smap-svg")!;
            const scale = svg.closest<HTMLElement>(".smap-canvas")!.getBoundingClientRect().width / svg.viewBox.baseVal.width;
            const g0a = Array.from(svg.querySelectorAll<SVGGElement>('.overview .pathlayer > .step[data-step="0"]')).find((g) => !g.querySelector("text"))!;
            const g0l = Array.from(svg.querySelectorAll<SVGGElement>('.overview .pathlayer > .step[data-step="0"]')).find((g) => g.querySelector("text"))!;
            const p = Array.from(g0a.querySelectorAll<SVGPathElement>("path")).find((q) => !q.closest(".hl") && getComputedStyle(q).stroke !== "none" && q.getTotalLength() > 15)!;
            const L = p.getTotalLength();
            const pts = Array.from({ length: 101 }, (_, i) => p.getPointAtLength((L * i) / 100));
            const b = g0l.getBBox();
            return Math.min(...pts.map((pt) => Math.hypot(Math.max(b.x - pt.x, 0, pt.x - (b.x + b.width)), Math.max(b.y - pt.y, 0, pt.y - (b.y + b.height))))) * scale;
          });
          expect(distPx).toBeLessThanOrEqual(16);
        }
      } finally {
        await desktopCtx.close();
      }

      const phoneCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
      try {
        const page = await phoneCtx.newPage();
        await page.goto(server.url, { waitUntil: "load" });
        await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
        await page.evaluate((d) => {
          const main = document.querySelector("main")!;
          main.style.padding = "12px 41px";
          main.style.maxWidth = "none";
          (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = { title: d.title, blocks: [{ kind: "diagram", arch: d }] };
        }, phoneReturn);
        await page.waitForFunction(
          () => document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]")?.dataset.archState === "ready",
        );
        const res = await page.evaluate(async () => {
          await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
          const svg = document.querySelector("cc-page")!.shadowRoot!.querySelector<SVGSVGElement>("svg.smap-svg")!;
          const cr = svg.closest<HTMLElement>(".smap-canvas")!.getBoundingClientRect();
          const scale = cr.width / svg.viewBox.baseVal.width;
          const b1 = svg.querySelector<SVGGElement>('.overview .block[data-block="b1"] rect.paper, .overview .block[data-block="b1"] .paper')!.getBBox();
          const g4a = Array.from(svg.querySelectorAll<SVGGElement>('.overview .pathlayer > .step[data-step="3"]')).find((g) => !g.querySelector("text"))!;
          const g4l = Array.from(svg.querySelectorAll<SVGGElement>('.overview .pathlayer > .step[data-step="3"]')).find((g) => g.querySelector("text"))!;
          const p = Array.from(g4a.querySelectorAll<SVGPathElement>("path")).find((q) => !q.closest(".hl") && getComputedStyle(q).stroke !== "none" && q.getTotalLength() > 15)!;
          const L = p.getTotalLength();
          const pts = Array.from({ length: 101 }, (_, i) => p.getPointAtLength((L * i) / 100));
          const b = g4l.getBBox();
          const distPx = Math.min(...pts.map((pt) => Math.hypot(Math.max(b.x - pt.x, 0, pt.x - (b.x + b.width)), Math.max(b.y - pt.y, 0, pt.y - (b.y + b.height))))) * scale;
          const clippedX = Array.from(svg.querySelectorAll<SVGTextElement>(".overview .pathlayer > .step text"))
            .filter((t) => !t.classList.contains("t-paper"))
            .filter((t) => { const r = t.getBoundingClientRect(); return r.left < cr.left - 1 || r.right > cr.right + 1; }).length;
          return { canvasW: Math.round(cr.width), scale, distPx, hasLead: Boolean(g4l.querySelector(".lead")), belowFirstTop: b.y >= b1.y, clippedX };
        });
        expect(res.canvasW).toBe(276);
        expect(res.scale).toBeGreaterThanOrEqual(0.84 - 0.005);
        expect(res.distPx).toBeLessThanOrEqual(16);
        expect(res.hasLead).toBe(false);
        expect(res.belowFirstTop).toBe(true);
        expect(res.clippedX).toBe(0);
      } finally {
        await phoneCtx.close();
      }
    },
    30_000,
  );

  test(
    "desktop six-node story 2 keeps option step labels near their routes without crossing other routes",
    async () => {
      const tideMill: ArchDoc = {
        arch: 1,
        name: "TideMill",
        title: "Six tide-mill stations turn coastal sluices into dry salt",
        nodes: [
          { id: "a", kind: "worker", name: "Sluice Valve", role: "Opens tidal timber gates on rising water" },
          { id: "b", kind: "worker", name: "Intake Channel", role: "Routes incoming seawater to boiling basins" },
          { id: "c", kind: "worker", name: "Brine Evaporator", role: "Warms shallow brine pans over cedar fires" },
          { id: "d", kind: "worker", name: "Salt Rake Grinder", role: "Scrapes coarse flakes off warm iron" },
          { id: "e", kind: "worker", name: "Drying Spinner", role: "Tumbles damp sea crystals in willow baskets" },
          { id: "f", kind: "doc", status: "planned", name: "Coastal Yield Ledger", role: "Logs daily barrel yield and clarity" },
        ],
        edges: [
          { from: "b", to: "a" },
          { from: "b", to: "c" },
          { from: "b", to: "d" },
          { from: "a", to: "e" },
          { from: "c", to: "e" },
          { from: "d", to: "e", kind: "copy" },
          { from: "e", to: "f" },
        ],
        stories: [
          {
            id: "s1",
            label: "Spring",
            steps: [
              { from: "b", to: "a", say: "Opens outer pine sluice boards" },
              { from: "b", to: "c", say: "Fills shallow boiler trays slow" },
              { from: "b", to: "d", say: "Holds rake bench clear of wet", mark: "stop" },
              { from: "a", to: "e", say: "Drains clear brine to spin" },
              { from: "c", to: "e", say: "Scoops warm dry crystals" },
              { from: "e", to: "f", say: "Marks dry weight in book" },
            ],
          },
          {
            id: "s2",
            label: "Flood tide",
            steps: [
              { from: "b", to: "a", say: "Wide bay" },
              { from: "b", to: "c", say: "Fills twin cedar boils" },
              { from: "b", to: "d", say: "Warms iron hearth before raking" },
              { from: "c", to: "e", say: "Pours dense salt baskets" },
              { from: "d", to: "e", say: "Copies flakes" },
              { from: "e", to: "f", say: "Writes evening tallies" },
            ],
          },
          {
            id: "s3",
            label: "Winter storm bypass",
            steps: [
              { from: "b", to: "a", say: "Shuts tidal gate fast", mark: "stop" },
              { from: "e", to: "f", say: "Logs storm halt note", mark: "stop" },
            ],
          },
        ],
      };

      const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
      try {
        const page = await context.newPage();
        await page.goto(server.url, { waitUntil: "load" });
        await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
        await page.evaluate((d) => {
          document.querySelector("main")!.style.maxWidth = "none";
          const el = document.querySelector("cc-page") as HTMLElement & { doc: unknown };
          el.style.width = "966px";
          el.doc = { title: d.title, blocks: [{ kind: "diagram", arch: d }] };
        }, tideMill);
        await page.waitForFunction(
          () => document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]")?.dataset.archState === "ready",
        );
        await page.evaluate(() => {
          const smap = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>(".smap")!;
          smap.classList.add("still");
          smap.querySelector<HTMLButtonElement>('.smap-chip[data-s="s2"]')!.click();
        });
        const res = await page.evaluate(async () => {
          await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
          const svg = document.querySelector("cc-page")!.shadowRoot!.querySelector<SVGSVGElement>("svg.smap-svg")!;
          const cr = svg.closest<HTMLElement>(".smap-canvas")!.getBoundingClientRect();
          const scale = cr.width / svg.viewBox.baseVal.width;
          const sample = (p: SVGPathElement) => {
            const L = p.getTotalLength();
            return Array.from({ length: 101 }, (_, i) => {
              const q = p.getPointAtLength((L * i) / 100);
              return [q.x, q.y] as [number, number];
            });
          };
          const ccw = (a: [number, number], b: [number, number], c: [number, number]) =>
            (c[1] - a[1]) * (b[0] - a[0]) - (b[1] - a[1]) * (c[0] - a[0]);
          const crosses = (a: [number, number], b: [number, number], poly: [number, number][]) => {
            for (let i = 0; i < poly.length - 1; i++) {
              const c = poly[i]!;
              const d = poly[i + 1]!;
              const d1 = ccw(a, b, c), d2 = ccw(a, b, d), d3 = ccw(c, d, a), d4 = ccw(c, d, b);
              if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) return true;
            }
            return false;
          };
          const stepGroups = Array.from(svg.querySelectorAll<SVGGElement>(".overview .pathlayer > .step"));
          const arrows = new Map<number, [number, number][]>();
          for (const g of stepGroups) {
            if (g.querySelector("text")) continue;
            const p = Array.from(g.querySelectorAll<SVGPathElement>("path")).find(
              (q) => !q.closest(".hl") && getComputedStyle(q).stroke !== "none" && q.getTotalLength() > 15,
            );
            if (p) arrows.set(Number(g.dataset.step), sample(p));
          }
          const links = Array.from(svg.querySelectorAll<SVGGElement>(".overview .link"))
            .map((g) => Array.from(g.querySelectorAll<SVGPathElement>("path")).find((q) => getComputedStyle(q).stroke !== "none" && q.getTotalLength() > 15))
            .filter((p): p is SVGPathElement => Boolean(p))
            .map(sample);
          let maxSep = 0;
          let leaderCrossings = 0;
          let labelCount = 0;
          let clipped = 0;
          for (const g of stepGroups) {
            const texts = Array.from(g.querySelectorAll<SVGTextElement>("text:not(.t-paper)"));
            if (!texts.length) continue;
            labelCount += 1;
            const idx = Number(g.dataset.step);
            const bbs = texts.map((t) => t.getBBox());
            const x0 = Math.min(...bbs.map((q) => q.x)), y0 = Math.min(...bbs.map((q) => q.y));
            const x1 = Math.max(...bbs.map((q) => q.x + q.width)), y1 = Math.max(...bbs.map((q) => q.y + q.height));
            const own = arrows.get(idx) || [];
            const distPx = Math.min(...own.map(([x, y]) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1)))) * scale;
            maxSep = Math.max(maxSep, distPx);
            if (texts.some((t) => { const r = t.getBoundingClientRect(); return r.left < cr.left - 1 || r.right > cr.right + 1 || r.top < cr.top - 1 || r.bottom > cr.bottom + 1; })) clipped += 1;
            const lead = g.querySelector<SVGPathElement>(".lead path");
            if (lead) {
              const L = lead.getTotalLength();
              const p0 = lead.getPointAtLength(0);
              const p1 = lead.getPointAtLength(L);
              const a: [number, number] = [p0.x, p0.y];
              const b: [number, number] = [p1.x, p1.y];
              for (const [k, pts] of arrows) if (k !== idx && crosses(a, b, pts)) leaderCrossings += 1;
              for (const pts of links) if (crosses(a, b, pts)) leaderCrossings += 1;
            }
          }
          return { scale, labelCount, maxSep, leaderCrossings, clipped };
        });

        expect(res.scale).toBeGreaterThanOrEqual(0.84 - 0.005);
        expect(res.labelCount).toBe(6);
        expect(res.clipped).toBe(0);
        expect(res.leaderCrossings).toBe(0);
        expect(res.maxSep).toBeLessThanOrEqual(80);
      } finally {
        await context.close();
      }
    },
    30_000,
  );

  test(
    "narrow 212px phone copy rail keeps ordinary step words intact beside their line",
    async () => {
      const bakery: ArchDoc = {
        arch: 1,
        name: "BakeryLine",
        title: "Seven bakery stations move dough from bench to bin",
        groups: [{ id: "prep", kind: "machine", label: "Prep room" }],
        nodes: [
          { id: "n1", kind: "actor", name: "Head Baker", role: "Starts the morning dough run" },
          { id: "n2", kind: "worker", group: "prep", name: "Flour Mixer", role: "Blends water and grain" },
          { id: "n3", kind: "worker", group: "prep", name: "Dough Bench", role: "Shapes each risen batch" },
          { id: "n4", kind: "store", medium: "disk", group: "prep", name: "Proofing Rack", role: "Holds shaped loaves warm" },
          { id: "n5", kind: "worker", name: "Deck Oven", role: "Bakes crust to golden" },
          { id: "n6", kind: "doc", name: "Bake Sheet", role: "Records oven batch logs" },
          { id: "n7", kind: "store", medium: "bucket", name: "Bread Bin", role: "Holds cooled loaves" },
        ],
        edges: [
          { from: "n1", to: "n2" },
          { from: "n2", to: "n3" },
          { from: "n3", to: "n4" },
          { from: "n1", to: "n4", kind: "copy" },
          { from: "n4", to: "n5" },
          { from: "n5", to: "n6" },
          { from: "n6", to: "n7" },
        ],
        notes: [
          { on: "n1", text: "Starts early before dawn" },
          { on: "n5", text: "Holds steady deck heat" },
        ],
        stories: [{
          id: "bake",
          label: "Morning bake",
          tone: "ok",
          steps: [
            { from: "n1", to: "n2", say: "Weighs flour for morning batch" },
            { from: "n2", to: "n3", say: "Kneads dough on bench" },
            { from: "n3", to: "n4", say: "Loads trays into rack" },
            { from: "n1", to: "n4", say: "Collects, checks every loaf" },
          ],
        }],
        start: { story: "bake" },
      };

      const context = await browser.newContext({ viewport: { width: 326, height: 844 }, deviceScaleFactor: 2 });
      try {
        const page = await context.newPage();
        await page.goto(server.url, { waitUntil: "load" });
        await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
        await page.evaluate((d) => {
          const main = document.querySelector("main")!;
          main.style.padding = "12px 41px";
          main.style.maxWidth = "none";
          (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = { title: d.title, blocks: [{ kind: "diagram", arch: d }] };
        }, bakery);
        await page.waitForFunction(
          () => document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]")?.dataset.archState === "ready",
        );
        const res = await page.evaluate(async () => {
          await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
          const svg = document.querySelector("cc-page")!.shadowRoot!.querySelector<SVGSVGElement>("svg.smap-svg")!;
          const cr = svg.closest<HTMLElement>(".smap-canvas")!.getBoundingClientRect();
          const scale = cr.width / svg.viewBox.baseVal.width;
          const g4a = Array.from(svg.querySelectorAll<SVGGElement>('.overview .pathlayer > .step[data-step="3"]')).find((g) => !g.querySelector("text"))!;
          const g4l = Array.from(svg.querySelectorAll<SVGGElement>('.overview .pathlayer > .step[data-step="3"]')).find((g) => g.querySelector("text"))!;
          const textEl = g4l.querySelector<SVGTextElement>("text:not(.t-paper)")!;
          const tb = textEl.getBBox();
          const db = g4l.querySelector<SVGCircleElement>("circle.disc")!.getBBox();
          const own = Array.from(g4a.querySelectorAll<SVGPathElement>("path")).find((q) => !q.closest(".hl") && getComputedStyle(q).stroke !== "none" && q.getTotalLength() > 15)!;
          const L = own.getTotalLength();
          const pts = Array.from({ length: 101 }, (_, i) => own.getPointAtLength((L * i) / 100));
          const distPx = Math.min(...pts.map((pt) => Math.hypot(Math.max(tb.x - pt.x, 0, pt.x - (tb.x + tb.width)), Math.max(tb.y - pt.y, 0, pt.y - (tb.y + tb.height))))) * scale;
          const allPaths = Array.from(svg.querySelectorAll<SVGPathElement>(".overview .pathlayer > .step path")).filter((q) => !q.closest(".hl") && getComputedStyle(q).stroke !== "none" && q.getTotalLength() > 15);
          const crossesLine = allPaths.some((q) => {
            const len = q.getTotalLength();
            for (let i = 0; i <= 100; i++) {
              const pt = q.getPointAtLength((len * i) / 100);
              if (pt.x > tb.x && pt.x < tb.x + tb.width && pt.y > tb.y && pt.y < tb.y + tb.height) return true;
            }
            return false;
          });
          const clippedX = Array.from(svg.querySelectorAll<SVGTextElement>(".overview .pathlayer > .step text"))
            .filter((t) => !t.classList.contains("t-paper"))
            .filter((t) => { const r = t.getBoundingClientRect(); return r.left < cr.left - 1 || r.right > cr.right + 1; }).length;
          return {
            canvasW: Math.round(cr.width),
            scale,
            distPx,
            hasLead: Boolean(g4l.querySelector(".lead")),
            clippedX,
            crossesLine,
            discClear: db.y + db.height < tb.y,
            lines: Array.from(textEl.querySelectorAll("tspan")).map((t) => t.textContent ?? ""),
          };
        });
        expect(res.canvasW).toBe(212);
        expect(res.scale).toBeGreaterThanOrEqual(0.84 - 0.005);
        expect(res.distPx).toBeGreaterThanOrEqual(4);
        expect(res.distPx).toBeLessThanOrEqual(16);
        expect(res.hasLead).toBe(false);
        expect(res.clippedX).toBe(0);
        expect(res.crossesLine).toBe(false);
        expect(res.discClear).toBe(true);
        expect(res.lines.join(" ")).toBe("Collects, checks every loaf");
        expect(res.lines.some((ln) => ln.includes("Collects,"))).toBe(true);
      } finally {
        await context.close();
      }
    },
    30_000,
  );

  test(
    "phone inline story 1 keeps solid and dashed routes clear of parallel boxes at 390px",
    async () => {
      const loomYard: ArchDoc = {
        arch: 1,
        name: "LoomYard",
        title: "How woven linen bolts travel from dye vat to wharf",
        nodes: [
          { id: "n0", kind: "artifact", name: "Linen Parcel", role: "Folded cloth sample bundle" },
          { id: "n1", kind: "worker", name: "Spool Wind Feeder", role: "Twists combed flax onto reels" },
          { id: "n2", kind: "store", medium: "disk", name: "Cool Yarn Cellar Bay", role: "Keeps damp bobbins supple" },
          { id: "n3", kind: "worker", name: "Shuttle Loom", role: "Weaves warp threads across reeds" },
          { id: "n4", kind: "store", medium: "disk", name: "Dry Cedar Bolt Rack Bin", role: "Stacks finished cloth rolls" },
          { id: "n5", kind: "external", name: "Canal Freight Office", role: "Books skiffs for town wool" },
          { id: "n6", kind: "actor", name: "Wharf Steward", role: "Checks woven bolts before loading cart" },
        ],
        edges: [
          { from: "n0", to: "n6", label: "shows cloth sample" },
          { from: "n6", to: "n5", label: "files weekly ferry loads sheet" },
          { from: "n3", to: "n1", label: "asks fresh bobbins" },
          { from: "n1", to: "n2", label: "packs wound spools" },
          { from: "n3", to: "n2", label: "pulls damp yarn spools" },
          { from: "n3", to: "n4", label: "sends rolled bolts out" },
          { from: "n3", to: "n5", label: "sends ready crate count sheet" },
          { from: "n5", to: "n3", label: "returns skiff dock receipt" },
          { from: "n3", to: "n6", label: "sends finished cloth slip" },
          { from: "n6", to: "n3", label: "marks loom batch done" },
        ],
        stories: [
          {
            id: "s1",
            label: "Full seasonal weaving",
            tone: "ok",
            steps: [
              { from: "n0", to: "n6", say: "Brings cloth swatches" },
              { from: "n6", to: "n5", say: "Books river ferry loads spaces" },
              { from: "n3", to: "n1", say: "Requests fresh combed flax bobbins" },
              { from: "n1", to: "n2", say: "Loads full wound yarn reels" },
              { from: "n3", to: "n2", say: "Draws damp warp spools" },
              { from: "n3", to: "n4", say: "Stacks woven bolts onto racks" },
              { from: "n3", to: "n5", say: "Sends packed cloth box tally" },
              { from: "n5", to: "n3", say: "Returns stamped wharf slip" },
            ],
          },
          {
            id: "s2",
            label: "Quick summer bolt rush",
            steps: [
              { from: "n0", to: "n6", say: "Brings cloth swatches" },
              { from: "n6", to: "n5", say: "Books river ferry loads spaces" },
              { from: "n3", to: "n2", say: "Draws ready damp warp spools" },
              { from: "n3", to: "n5", say: "Sends packed linen crate tallies" },
              { from: "n3", to: "n6", say: "Shows woven cloth bundle" },
              { from: "n6", to: "n3", say: "Approves loom run for loading" },
            ],
          },
          {
            id: "s3",
            label: "Dock log",
            steps: [{ from: "n6", to: "n5", say: "Confirms evening skiff departure" }],
          },
        ],
        start: { story: "s1" },
      };

      const variants: Array<{ arch: ArchDoc; expectDashed: boolean }> = [
        { arch: loomYard, expectDashed: false },
        {
          arch: {
            ...loomYard,
            edges: loomYard.edges!.map((e, i) => (i === 0 ? { ...e, kind: "async" } : e)),
          },
          expectDashed: true,
        },
      ];

      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
      try {
        const parallelFailures: string[] = [];
        const labelClearanceFailures: string[] = [];
        for (const variant of variants) {
          for (const padX of [41, 33]) {
            const page = await context.newPage();
            await page.goto(server.url, { waitUntil: "load" });
            await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
            await page.evaluate(
              ({ d, px }) => {
                const main = document.querySelector("main")!;
                main.style.padding = `12px ${px}px`;
                main.style.maxWidth = "none";
                (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = {
                  title: d.title,
                  blocks: [{ kind: "diagram", arch: d }],
                };
              },
              { d: variant.arch, px: padX },
            );
            await page.waitForFunction(
              () => document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]")?.dataset.archState === "ready",
            );
            const res = await page.evaluate(async () => {
              await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
              const svg = document.querySelector("cc-page")!.shadowRoot!.querySelector<SVGSVGElement>("svg.smap-svg")!;
              const cr = svg.closest<HTMLElement>(".smap-canvas")!.getBoundingClientRect();
              const scale = cr.width / svg.viewBox.baseVal.width;
              const boxes = Array.from(svg.querySelectorAll<SVGGElement>(".overview .block")).map((g) => {
                const h = g.querySelector<SVGRectElement>("rect.hit")!.getBBox();
                return { x: h.x + 8, y: h.y + 8, w: h.width - 16, h: h.height - 16 };
              });
              const candidates: Array<{ path: SVGPathElement; isLead: boolean }> = [];
              for (const g of svg.querySelectorAll<SVGGElement>(".overview .link.lit")) {
                const shaft = Array.from(g.querySelectorAll<SVGPathElement>("path")).find((q) => getComputedStyle(q).stroke !== "none");
                if (shaft) candidates.push({ path: shaft, isLead: false });
              }
              for (const g of svg.querySelectorAll<SVGGElement>(".overview .pathlayer > .step")) {
                if (g.querySelector("text")) continue;
                const shaft = Array.from(g.querySelectorAll<SVGPathElement>("path")).find(
                  (q) => !q.closest(".hl") && getComputedStyle(q).stroke !== "none",
                );
                if (shaft) candidates.push({ path: shaft, isLead: false });
              }
              for (const p of svg.querySelectorAll<SVGPathElement>(".overview .pathlayer > .step .lead path")) {
                if (getComputedStyle(p).stroke !== "none") candidates.push({ path: p, isLead: true });
              }
              let solidMinClearancePx = Infinity;
              let solidClearanceSamples = 0;
              let solidParallelSamples = 0;
              let dashedMinClearancePx = Infinity;
              let dashedClearanceSamples = 0;
              let dashedParallelSamples = 0;
              for (const { path: p, isLead } of candidates) {
                const dash = p.getAttribute("stroke-dasharray") ?? getComputedStyle(p).strokeDasharray;
                const isDashed = Boolean(dash && dash !== "none");
                const L = p.getTotalLength();
                if (L < (isLead ? 1 : 15)) continue;
                const trim = isLead ? 0 : Math.min(14, L * 0.2);
                const n = Math.max(40, Math.ceil(L / 4));
                for (let i = 0; i <= n; i++) {
                  const s = (L * i) / n;
                  if (s < trim || s > L - trim) continue;
                  const pt = p.getPointAtLength(s);
                  let matchedSpan = false;
                  let nearestPx = Infinity;
                  for (const b of boxes) {
                    const dx = Math.max(b.x - pt.x, 0, pt.x - (b.x + b.w));
                    const dy = Math.max(b.y - pt.y, 0, pt.y - (b.y + b.h));
                    const distPx = Math.hypot(dx, dy) * scale;
                    if (distPx < nearestPx) nearestPx = distPx;
                    const inY = pt.y >= b.y && pt.y <= b.y + b.h;
                    const inX = pt.x >= b.x && pt.x <= b.x + b.w;
                    if (inY || inX) {
                      matchedSpan = true;
                      if (isDashed) {
                        dashedClearanceSamples += 1;
                        if (inY) dashedParallelSamples += 1;
                        dashedMinClearancePx = Math.min(dashedMinClearancePx, distPx);
                      } else {
                        solidClearanceSamples += 1;
                        if (inY) solidParallelSamples += 1;
                        solidMinClearancePx = Math.min(solidMinClearancePx, distPx);
                      }
                    }
                  }
                  if (isLead && !matchedSpan && nearestPx < Infinity) {
                    dashedClearanceSamples += 1;
                    dashedMinClearancePx = Math.min(dashedMinClearancePx, nearestPx);
                  }
                }
              }
              const solidRoutes = Array.from(svg.querySelectorAll<SVGPathElement>(".overview .pathlayer > .step path"))
                .filter((p) => {
                  const dash = p.getAttribute("stroke-dasharray") ?? getComputedStyle(p).strokeDasharray;
                  return (
                    !p.closest(".hl") &&
                    !p.closest(".lead") &&
                    !(dash && dash !== "none") &&
                    getComputedStyle(p).stroke !== "none" &&
                    p.getTotalLength() >= 15
                  );
                })
                .map((p) => {
                  const len = p.getTotalLength();
                  const m = Math.max(40, Math.ceil(len / 4));
                  const ctm = p.getScreenCTM();
                  const pts = Array.from({ length: m + 1 }, (_, i) => p.getPointAtLength((len * i) / m));
                  const screenPts = ctm
                    ? pts.map((pt) => ({
                        x: ctm.a * pt.x + ctm.c * pt.y + ctm.e,
                        y: ctm.b * pt.x + ctm.d * pt.y + ctm.f,
                      }))
                    : [];
                  return {
                    step: p.closest<SVGGElement>(".step")!.dataset.step,
                    pts,
                    screenPts,
                  };
                });
              const ptToSeg = (x: number, y: number, a: { x: number; y: number }, b: { x: number; y: number }) => {
                const dx = b.x - a.x;
                const dy = b.y - a.y;
                const l2 = dx * dx + dy * dy;
                const t = l2 ? Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / l2)) : 0;
                return Math.hypot(x - (a.x + dx * t), y - (a.y + dy * t));
              };
              const isValidRect = (r: { left: number; top: number; right: number; bottom: number }) =>
                Number.isFinite(r.left) &&
                Number.isFinite(r.top) &&
                Number.isFinite(r.right) &&
                Number.isFinite(r.bottom) &&
                r.right > r.left &&
                r.bottom > r.top;
              const segHitsRect = (
                a: { x: number; y: number },
                b: { x: number; y: number },
                r: { left: number; top: number; right: number; bottom: number },
              ) => {
                const dx = b.x - a.x;
                const dy = b.y - a.y;
                let t0 = 0;
                let t1 = 1;
                for (const [p, q] of [
                  [-dx, a.x - r.left],
                  [dx, r.right - a.x],
                  [-dy, a.y - r.top],
                  [dy, r.bottom - a.y],
                ] as const) {
                  if (p === 0) {
                    if (q < 0) return false;
                  } else {
                    const t = q / p;
                    if (p < 0) {
                      if (t > t1) return false;
                      if (t > t0) t0 = t;
                    } else {
                      if (t < t0) return false;
                      if (t < t1) t1 = t;
                    }
                  }
                }
                return t0 <= t1;
              };
              const storyLabels: Array<{
                step: string;
                steps: Set<string>;
                rect: { left: number; top: number; right: number; bottom: number };
              }> = [];
              let invalidLabelMeasurements = 0;
              for (const g of svg.querySelectorAll<SVGGElement>(".overview .pathlayer > .step")) {
                const els = Array.from(g.querySelectorAll<SVGGraphicsElement>("circle.disc, text:not(.t-paper)"));
                if (!els.length) continue;
                const rects = els.map((el) => el.getBoundingClientRect()).filter(isValidRect);
                const steps = new Set<string>(
                  [g.dataset.step, ...Array.from(g.querySelectorAll<SVGGElement>(".step")).map((r) => r.dataset.step)].filter(
                    (s): s is string => Boolean(s),
                  ),
                );
                if (rects.length !== els.length || !steps.size) {
                  invalidLabelMeasurements += 1;
                  continue;
                }
                storyLabels.push({
                  step: g.dataset.step ?? "",
                  steps,
                  rect: {
                    left: Math.min(...rects.map((r) => r.left)),
                    top: Math.min(...rects.map((r) => r.top)),
                    right: Math.max(...rects.map((r) => r.right)),
                    bottom: Math.max(...rects.map((r) => r.bottom)),
                  },
                });
              }
              const validSolidRoutes = solidRoutes.filter((rt) => {
                const valid =
                  Boolean(rt.step) &&
                  rt.screenPts.length >= 2 &&
                  rt.screenPts.every((pt) => Number.isFinite(pt.x) && Number.isFinite(pt.y));
                if (!valid) invalidLabelMeasurements += 1;
                return valid;
              });
              let solidLabelComparisons = 0;
              let solidLabelSegmentComparisons = 0;
              let solidLabelIntersections = 0;
              let firstLabelIntersection = "";
              for (const label of storyLabels) {
                for (const rt of validSolidRoutes) {
                  if (label.steps.has(rt.step!)) continue;
                  solidLabelComparisons += 1;
                  for (let j = 0; j < rt.screenPts.length - 1; j++) {
                    solidLabelSegmentComparisons += 1;
                    if (segHitsRect(rt.screenPts[j]!, rt.screenPts[j + 1]!, label.rect)) {
                      solidLabelIntersections += 1;
                      if (!firstLabelIntersection) firstLabelIntersection = `step=${label.step}->route=${rt.step}`;
                    }
                  }
                }
              }
              let leaderPaths = 0;
              let eligibleLeaders = 0;
              let parallelComparisons = 0;
              let maxParallelPx = 0;
              for (const p of svg.querySelectorAll<SVGPathElement>(".overview .pathlayer > .step .lead path")) {
                leaderPaths += 1;
                if (getComputedStyle(p).stroke === "none" || !p.getAttribute("stroke-dasharray")) continue;
                const L = p.getTotalLength();
                if (L < 15) continue;
                eligibleLeaders += 1;
                const ownStep = p.closest<SVGGElement>(".step")!.dataset.step;
                const n = Math.max(40, Math.ceil(L / 2));
                const dsPx = (L / n) * scale;
                const samples = Array.from({ length: n }, (_, i) => p.getPointAtLength((L * (i + 0.5)) / n));
                for (const rt of solidRoutes) {
                  if (rt.step === ownStep) continue;
                  parallelComparisons += 1;
                  let nearPx = 0;
                  for (const pt of samples) {
                    let minD = Infinity;
                    for (let j = 0; j < rt.pts.length - 1; j++) {
                      const d = ptToSeg(pt.x, pt.y, rt.pts[j]!, rt.pts[j + 1]!);
                      if (d < minD) minD = d;
                    }
                    if (minD * scale <= 8) nearPx += dsPx;
                  }
                  if (nearPx > maxParallelPx) maxParallelPx = nearPx;
                }
              }
              const texts = Array.from(svg.querySelectorAll<SVGTextElement>(".pathlayer text")).filter(
                (t) => !t.classList.contains("t-paper"),
              );
              const clippedX = texts.filter((t) => {
                const r = t.getBoundingClientRect();
                return r.left < cr.left - 1 || r.right > cr.right + 1;
              }).length;
              return {
                scale,
                labelCount: texts.length,
                clippedX,
                solidClearanceSamples,
                solidParallelSamples,
                solidMinClearancePx,
                dashedClearanceSamples,
                dashedParallelSamples,
                dashedMinClearancePx,
                solidRouteCount: solidRoutes.length,
                storyLabelCount: storyLabels.length,
                invalidLabelMeasurements,
                solidLabelComparisons,
                solidLabelSegmentComparisons,
                solidLabelIntersections,
                firstLabelIntersection,
                leaderPaths,
                eligibleLeaders,
                parallelComparisons,
                maxParallelPx,
              };
            });
            expect(res.scale).toBeGreaterThanOrEqual(0.84 - 0.005);
            expect(res.labelCount).toBe(8);
            expect(res.storyLabelCount).toBe(8);
            expect(res.clippedX).toBe(0);
            expect(res.solidClearanceSamples).toBeGreaterThan(0);
            expect(res.solidParallelSamples).toBeGreaterThan(0);
            expect(res.solidMinClearancePx).toBeGreaterThanOrEqual(9.7);
            if (
              res.invalidLabelMeasurements > 0 ||
              res.solidLabelComparisons <= 0 ||
              res.solidLabelSegmentComparisons <= 0 ||
              res.solidLabelIntersections > 0
            ) {
              labelClearanceFailures.push(
                `expectDashed=${variant.expectDashed} padX=${padX} storyLabels=${res.storyLabelCount} solidRoutes=${res.solidRouteCount} invalid=${res.invalidLabelMeasurements} comparisons=${res.solidLabelComparisons} segments=${res.solidLabelSegmentComparisons} intersections=${res.solidLabelIntersections} first=${res.firstLabelIntersection}`,
              );
            }
            if (variant.expectDashed) {
              expect(res.dashedClearanceSamples).toBeGreaterThan(0);
              expect(res.dashedParallelSamples).toBeGreaterThan(0);
              expect(res.dashedMinClearancePx).toBeGreaterThanOrEqual(9.7);
            } else if (res.dashedClearanceSamples > 0) {
              expect(res.dashedMinClearancePx).toBeGreaterThanOrEqual(9.7);
            }
            if (res.parallelComparisons <= 0) {
              parallelFailures.push(
                `expectDashed=${variant.expectDashed} padX=${padX} solidRoutes=${res.solidRouteCount} leaderPaths=${res.leaderPaths} eligibleLeaders=${res.eligibleLeaders} parallelComparisons=${res.parallelComparisons}`,
              );
            }
            expect(res.maxParallelPx).toBeLessThanOrEqual(32);
            await page.close();
          }
        }
        expect(labelClearanceFailures).toEqual([]);
        expect(parallelFailures).toEqual([]);
      } finally {
        await context.close();
      }
    },
    30_000,
  );

  test(
    "desktop seven-story six-node map keeps step labels beside their own route without crossing another route",
    async () => {
      const seedShed: ArchDoc = {
        arch: 1,
        name: "SeedShed",
        title: "Six botanical stations dry harvested pods into sealed glass jars",
        nodes: [
          { id: "a", kind: "actor", name: "Growers", role: "Harvests ripe seed pods" },
          { id: "b", kind: "service", name: "H3", role: "Guides daily drying runs" },
          { id: "c", kind: "actor", name: "Seed Curator", role: "Inspects sealed seed jars" },
          { id: "d", kind: "worker", name: "Sievers", role: "Separates chaff from pods" },
          { id: "e", kind: "worker", name: "Dryer", role: "Warms trays with mild air" },
          { id: "f", kind: "worker", name: "Vault", role: "Stores labeled glass jars" },
        ],
        edges: [
          { from: "a", to: "e" },
          { from: "a", to: "f" },
          { from: "c", to: "e" },
          { from: "c", to: "f" },
          { from: "b", to: "f" },
          { from: "b", to: "e" },
          { from: "b", to: "d" },
        ],
        stories: [
          {
            id: "s1",
            label: "Autumn lot",
            steps: [
              { from: "b", to: "f", say: "Checks cool glass jars on shelf 4" },
              { from: "b", to: "d", say: "Starts brass mesh shaker 2" },
              { from: "b", to: "e", say: "Sets warm airflow across bay" },
            ],
          },
          {
            id: "s2",
            label: "Vault check",
            steps: [
              { from: "b", to: "f", say: "Logs sealed flower jars on top tier" },
              { from: "c", to: "f", say: "Inspects stacked glass tubes" },
              { from: "a", to: "e", say: "Loads fresh pod trays" },
            ],
          },
          {
            id: "s3",
            label: "Fine sift",
            steps: [
              { from: "b", to: "f", say: "Verifies labeled packet weights" },
              { from: "b", to: "d", say: "Feeds tiny clover pods cleanly" },
            ],
          },
          {
            id: "s4",
            label: "Warm dry",
            steps: [
              { from: "a", to: "f", say: "Hangs damp herb clusters" },
              { from: "a", to: "e", say: "Slides washed trays into warmer" },
              { from: "b", to: "e", say: "Locks damper" },
            ],
          },
          {
            id: "s5",
            label: "Cool pack",
            steps: [
              { from: "b", to: "f", say: "Checks winter jar labels early" },
              { from: "b", to: "e", say: "Shifts dried pods onto screens" },
            ],
          },
          {
            id: "s6",
            label: "Tray rinse",
            steps: [
              { from: "a", to: "f", say: "Drains rinsed seed jars onto shelves" },
              { from: "b", to: "f", say: "Clears vault counts" },
              { from: "b", to: "e", say: "Starts gentle cedar air sweeps" },
            ],
          },
          {
            id: "s7",
            label: "Final jar",
            steps: [
              { from: "a", to: "f", say: "Drops dry flower stems" },
              { from: "b", to: "f", say: "Records plain harvest mass" },
              { from: "b", to: "e", say: "Runs brisk vent cycle" },
            ],
          },
        ],
      };

      const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
      try {
        const page = await context.newPage();
        const failures: string[] = [];
        for (const hostWidth of [966, 1080, 1240]) {
          await page.goto(server.url, { waitUntil: "load" });
          await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
          await page.evaluate(
            ({ d, w }) => {
              document.querySelector("main")!.style.maxWidth = "none";
              const el = document.querySelector("cc-page") as HTMLElement & { doc: unknown };
              el.style.width = `${w}px`;
              el.doc = { title: d.title, blocks: [{ kind: "diagram", arch: d }] };
            },
            { d: seedShed, w: hostWidth },
          );
          await page.waitForFunction(
            () => document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]")?.dataset.archState === "ready",
          );
          let labelCount = 0;
          let clipped = 0;
          for (const story of seedShed.stories!) {
            await page.evaluate((id) => {
              const smap = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>(".smap")!;
              smap.classList.add("still");
              smap.querySelector<HTMLButtonElement>(`.smap-chip[data-s="${id}"]`)!.click();
            }, story.id);
            const res = await page.evaluate(async () => {
              await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
              const svg = document.querySelector("cc-page")!.shadowRoot!.querySelector<SVGSVGElement>("svg.smap-svg")!;
              const cr = svg.closest<HTMLElement>(".smap-canvas")!.getBoundingClientRect();
              const scale = cr.width / svg.viewBox.baseVal.width;
              const sample = (p: SVGPathElement) => {
                const L = p.getTotalLength();
                return Array.from({ length: 101 }, (_, i) => {
                  const q = p.getPointAtLength((L * i) / 100);
                  return [q.x, q.y] as [number, number];
                });
              };
              const distBox = (x0: number, y0: number, x1: number, y1: number, poly: [number, number][]) =>
                Math.min(...poly.map(([x, y]) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1))));
              const ccw = (a: [number, number], b: [number, number], c: [number, number]) =>
                (c[1] - a[1]) * (b[0] - a[0]) - (b[1] - a[1]) * (c[0] - a[0]);
              const crosses = (a: [number, number], b: [number, number], poly: [number, number][]) => {
                for (let i = 0; i < poly.length - 1; i++) {
                  const c = poly[i]!;
                  const d = poly[i + 1]!;
                  const d1 = ccw(a, b, c), d2 = ccw(a, b, d), d3 = ccw(c, d, a), d4 = ccw(c, d, b);
                  if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) return true;
                }
                return false;
              };
              const stepGroups = Array.from(svg.querySelectorAll<SVGGElement>(".overview .pathlayer > .step"));
              const arrows = new Map<number, [number, number][]>();
              for (const g of stepGroups) {
                if (g.querySelector("text")) continue;
                const p = Array.from(g.querySelectorAll<SVGPathElement>("path")).find(
                  (q) => !q.closest(".hl") && getComputedStyle(q).stroke !== "none" && q.getTotalLength() > 15,
                );
                if (p) arrows.set(Number(g.dataset.step), sample(p));
              }
              const out = [];
              for (const g of stepGroups) {
                const els = Array.from(g.querySelectorAll<SVGGraphicsElement>("circle.disc, text:not(.t-paper)"));
                if (!els.length) continue;
                const idx = Number(g.dataset.step);
                const bbs = els.map((e) => e.getBBox());
                const x0 = Math.min(...bbs.map((q) => q.x)), y0 = Math.min(...bbs.map((q) => q.y));
                const x1 = Math.max(...bbs.map((q) => q.x + q.width)), y1 = Math.max(...bbs.map((q) => q.y + q.height));
                const own = arrows.get(idx) || [];
                const ownD = distBox(x0, y0, x1, y1, own) * scale;
                let otherAct = Infinity;
                for (const [k, pts] of arrows) if (k !== idx) otherAct = Math.min(otherAct, distBox(x0, y0, x1, y1, pts) * scale);
                const clip = Array.from(g.querySelectorAll<SVGTextElement>("text:not(.t-paper)")).some((t) => {
                  const r = t.getBoundingClientRect();
                  return r.left < cr.left - 1 || r.right > cr.right + 1 || r.top < cr.top - 1 || r.bottom > cr.bottom + 1;
                });
                const lead = g.querySelector<SVGPathElement>(".lead path");
                let leadPts: { x0: number; y0: number; x1: number; y1: number } | null = null;
                const crossed: number[] = [];
                if (lead) {
                  const L = lead.getTotalLength();
                  const p0 = lead.getPointAtLength(0);
                  const p1 = lead.getPointAtLength(L);
                  leadPts = { x0: p0.x, y0: p0.y, x1: p1.x, y1: p1.y };
                  for (const [k, pts] of arrows) if (k !== idx && crosses([p0.x, p0.y], [p1.x, p1.y], pts)) crossed.push(k);
                }
                out.push({ step: idx + 1, ownD, otherAct, clip, crossed, lead: leadPts });
              }
              return out;
            });
            for (const l of res) {
              labelCount += 1;
              const lead = l.lead
                ? `(${l.lead.x0.toFixed(2)},${l.lead.y0.toFixed(2)})->(${l.lead.x1.toFixed(2)},${l.lead.y1.toFixed(2)})`
                : "none";
              if (l.otherAct + 0.5 < l.ownD) {
                failures.push(
                  `proximity width=${hostWidth} story=${story.id} step=${l.step} ownD=${l.ownD.toFixed(2)} otherAct=${l.otherAct.toFixed(2)} lead=${lead}`,
                );
              }
              for (const k of l.crossed) {
                failures.push(
                  `crossing width=${hostWidth} story=${story.id} step=${l.step} crossedRoute=${k} ownD=${l.ownD.toFixed(2)} otherAct=${l.otherAct.toFixed(2)} lead=${lead}`,
                );
              }
              if (l.clip) clipped += 1;
            }
          }
          expect(labelCount).toBe(19);
          expect(clipped).toBe(0);
        }
        expect(failures).toEqual([]);
      } finally {
        await context.close();
      }
    },
    30_000,
  );

  test(
    "stacked single-column label placer falls back without a leader when normal and strict leader candidates are exhausted",
    async () => {
      const kilnStack: ArchDoc = {
        arch: 1,
        name: "KilnStack",
        title: "Two kiln stations sit close along one stack",
        nodes: [
          { id: "a", kind: "worker", lane: "main", name: "Clay Press", role: "Shapes damp bricks" },
          { id: "b", kind: "worker", lane: "background", name: "Kiln Rack", role: "Holds stacked trays" },
        ],
        edges: [{ from: "a", to: "b" }],
        stories: [
          {
            id: "s1",
            label: "Tight stack",
            steps: [{ from: "a", to: "b", say: "Loads brick tray" }],
          },
        ],
        start: { story: "s1" },
      };

      const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
      try {
        const page = await context.newPage();
        await page.goto(server.url, { waitUntil: "load" });
        await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
        await page.evaluate((d) => {
          document.querySelector("main")!.style.maxWidth = "none";
          const el = document.querySelector("cc-page") as HTMLElement & { doc: unknown };
          el.style.width = "488px";
          el.doc = { title: d.title, blocks: [{ kind: "diagram", arch: d }] };
        }, kilnStack);
        await page.waitForFunction(
          () => document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]")?.dataset.archState === "ready",
        );
        const res = await page.evaluate(async () => {
          await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
          const svg = document.querySelector("cc-page")!.shadowRoot!.querySelector<SVGSVGElement>("svg.smap-svg")!;
          const cr = svg.closest<HTMLElement>(".smap-canvas")!.getBoundingClientRect();
          const boxOf = (id: string) => {
            const p = svg.querySelector<SVGRectElement>(`.overview .block[data-block="${id}"] rect.paper`)!.getBBox();
            return { x: p.x - 2, y: p.y - 2, w: p.width + 4, h: p.height + 4 };
          };
          const boxA = boxOf("a");
          const boxB = boxOf("b");
          const stepGroups = Array.from(svg.querySelectorAll<SVGGElement>('.overview .pathlayer > .step[data-step="0"]'));
          const arrowGroup = stepGroups.find((g) => !g.querySelector("text"))!;
          const labelGroups = stepGroups.filter((g) => Boolean(g.querySelector("text")));
          const labelGroup = labelGroups[0]!;
          const routePath = Array.from(arrowGroup.querySelectorAll<SVGPathElement>("path")).find(
            (p) => !p.closest(".hl") && getComputedStyle(p).stroke !== "none" && p.getTotalLength() > 10,
          )!;
          const routeLen = routePath.getTotalLength();
          const routePts = Array.from({ length: 41 }, (_, i) => routePath.getPointAtLength((routeLen * i) / 40));
          const labelEls = Array.from(labelGroup.querySelectorAll<SVGGraphicsElement>("circle.disc, text:not(.t-paper)"));
          const bbs = labelEls.map((e) => e.getBBox());
          const lx0 = Math.min(...bbs.map((b) => b.x));
          const ly0 = Math.min(...bbs.map((b) => b.y));
          const lx1 = Math.max(...bbs.map((b) => b.x + b.width));
          const ly1 = Math.max(...bbs.map((b) => b.y + b.height));
          const routeDistSvg = Math.min(
            ...routePts.map((pt) => Math.hypot(Math.max(lx0 - pt.x, 0, pt.x - lx1), Math.max(ly0 - pt.y, 0, pt.y - ly1))),
          );
          const overlaps = (b: { x: number; y: number; w: number; h: number }) =>
            lx0 < b.x + b.w && b.x < lx1 && ly0 < b.y + b.h && b.y < ly1;
          const textEl = labelGroup.querySelector<SVGTextElement>("text:not(.t-paper)")!;
          const labelText = Array.from(textEl.querySelectorAll("tspan"))
            .map((t) => t.textContent ?? "")
            .join(" ");
          const clippedX = Array.from(labelGroup.querySelectorAll<SVGTextElement>("text:not(.t-paper)")).filter((t) => {
            const r = t.getBoundingClientRect();
            return r.left < cr.left - 1 || r.right > cr.right + 1;
          }).length;
          return {
            canvasW: Math.round(cr.width),
            sameColumn: Math.abs(boxA.x - boxB.x) < 1,
            blockGap: Math.round(boxB.y - (boxA.y + boxA.h)),
            routeLen,
            labelCount: labelGroups.length,
            labelText,
            hasLead: Boolean(labelGroup.querySelector(".lead")),
            routeDistSvg,
            overlapsBlock: overlaps(boxA) || overlaps(boxB),
            clippedX,
          };
        });

        expect(res.canvasW).toBe(440);
        expect(res.sameColumn).toBe(true);
        expect(res.blockGap).toBe(22);
        expect(res.routeLen).toBeCloseTo(22, 0);
        expect(res.labelCount).toBe(1);
        expect(res.labelText).toBe("Loads brick tray");
        expect(res.hasLead).toBe(false);
        expect(res.routeDistSvg).toBeGreaterThan(62);
        expect(res.overlapsBlock).toBe(false);
        expect(res.clippedX).toBe(0);
      } finally {
        await context.close();
      }
    },
    30_000,
  );

  const glassStudioNodes: ArchDoc["nodes"] = [
    { id: "furnace", kind: "worker", name: "Glory furnace", role: "Keeps glass molten" },
    { id: "bench", kind: "actor", name: "Blowing bench", role: "Shapes each piece" },
    { id: "annealer", kind: "store", medium: "memory", name: "Annealing oven", role: "Cools pieces slowly" },
    { id: "cutter", kind: "worker", name: "Cold cutter", role: "Trims the rims" },
    { id: "wheel", kind: "worker", name: "Polish wheel", role: "Buffs the edges" },
    { id: "kiln", kind: "log", medium: "disk", name: "Kiln logbook", role: "Records each firing" },
    { id: "shelf", kind: "app", name: "Gallery shelf", role: "Shows the finished work" },
  ];
  const glassStudioWeekSteps = [
    { from: "shelf", to: "bench", say: "Takes a commission for six tall vases" },
    { from: "furnace", to: "bench", say: "Hands over a gather of clear glass" },
    { from: "bench", to: "annealer", say: "Sets the first hot vase in the oven" },
    { from: "furnace", to: "kiln", say: "Logs the furnace heat at the hour" },
    { from: "annealer", to: "kiln", say: "Logs the cooling curve overnight" },
    { from: "annealer", to: "cutter", say: "Moves the cooled vase to the cutter" },
    { from: "cutter", to: "bench", say: "Sends a cracked rim back to be redone" },
    { from: "furnace", to: "bench", say: "Gathers fresh glass for the second try" },
    { from: "bench", to: "annealer", say: "Sets the new vase in to cool slowly" },
    { from: "annealer", to: "cutter", say: "Passes the vase on once it is cold" },
    { from: "cutter", to: "wheel", say: "Trims the rim flat for polishing" },
    { from: "wheel", to: "annealer", say: "Rewarms one vase with a hazy lip" },
    { from: "wheel", to: "shelf", say: "Places six polished vases on show" },
    { from: "kiln", to: "shelf", say: "Prints the firing record on the tag" },
  ];
  const glassStudioCrackSteps = [
    { from: "cutter", to: "bench", say: "Sends it back" },
    { from: "furnace", to: "bench", say: "Regathers" },
    { from: "bench", to: "annealer", say: "Recools" },
    { from: "annealer", to: "cutter", say: "Retrims" },
  ];
  const glassStudioWordyArch: ArchDoc = {
    arch: 1,
    name: "Glass studio",
    title: "Molten glass is blown, cooled, cut and polished, and the logbook follows every firing to the shelf",
    nodes: glassStudioNodes,
    edges: [
      { from: "furnace", to: "bench", label: "gather" },
      { from: "bench", to: "annealer", label: "hot piece" },
      { from: "annealer", to: "cutter", label: "cooled" },
      { from: "cutter", to: "wheel", label: "trimmed" },
      { from: "wheel", to: "shelf", label: "polished" },
      { from: "furnace", to: "kiln", label: "temperature", kind: "async" },
      { from: "annealer", to: "kiln", label: "cool curve", kind: "async" },
      { from: "cutter", to: "bench", label: "cracked rim", kind: "control" },
      { from: "shelf", to: "bench", label: "commission", kind: "control" },
      { from: "wheel", to: "annealer", label: "rewarm", kind: "control" },
      { from: "kiln", to: "shelf", label: "provenance" },
      { from: "furnace", to: "annealer", label: "spare heat" },
    ],
    notes: [
      { edge: { from: "shelf", to: "bench" }, text: "Commissions need six weeks from order to shelf" },
      { edge: { from: "cutter", to: "bench" }, text: "About one rim in five cracks and goes back" },
      { edge: { from: "wheel", to: "annealer" }, text: "Only vases with a hazy lip are rewarmed" },
      { edge: { from: "kiln", to: "shelf" }, text: "Every tag carries the firing date and heat" },
    ],
    stories: [
      { id: "week", label: "Commission week", tone: "ok", steps: glassStudioWeekSteps },
      { id: "crack", label: "Cracked batch", tone: "fail", steps: glassStudioCrackSteps },
    ],
  };

  for (const { outerPad, wantW } of [
    { outerPad: 41, wantW: 276 },
    { outerPad: 40, wantW: 278 },
  ]) {
    test(
      `narrow ${wantW}px phone story maps keep edge notes and step labels inside horizontal bounds at readable scale`,
      async () => {
        const nodes = glassStudioNodes;
        const weekSteps = glassStudioWeekSteps;
        const chainWeekSteps = [
          ...weekSteps.slice(0, 3),
          { from: "bench", to: "kiln", say: "Counts the pieces into the logbook" },
          { from: "kiln", to: "furnace", say: "Books the next firing for the morning" },
          ...weekSteps.slice(5, 13),
          { from: "shelf", to: "kiln", say: "Enters each sale in the kiln logbook" },
        ];
        const crackSteps = glassStudioCrackSteps;
        const wordyArch = glassStudioWordyArch;
        const chainArch: ArchDoc = {
          arch: 1,
          name: "Glass studio line",
          title: "One line from the furnace to the logbook, with commissions, cracks and the next firing looping back",
          nodes,
          edges: [
            { from: "furnace", to: "bench", label: "gather" },
            { from: "bench", to: "annealer", label: "hot piece" },
            { from: "annealer", to: "cutter", label: "cooled" },
            { from: "cutter", to: "wheel", label: "trimmed" },
            { from: "wheel", to: "shelf", label: "polished" },
            { from: "shelf", to: "kiln", label: "sale entry" },
            { from: "kiln", to: "furnace", label: "next firing", kind: "control" },
            { from: "shelf", to: "bench", label: "commission", kind: "control" },
            { from: "cutter", to: "bench", label: "cracked rim", kind: "control" },
            { from: "wheel", to: "annealer", label: "rewarm", kind: "control" },
            { from: "furnace", to: "annealer", label: "spare heat" },
            { from: "bench", to: "kiln", label: "piece count", kind: "async" },
          ],
          notes: [
            { edge: { from: "kiln", to: "furnace" }, text: "Fires again at dawn" },
            { edge: { from: "shelf", to: "bench" }, text: "Six weeks lead time" },
            { edge: { from: "cutter", to: "bench" }, text: "One in five cracks" },
            { edge: { from: "wheel", to: "annealer" }, text: "Hazy lips only" },
          ],
          stories: [
            { id: "week", label: "Commission week", tone: "ok", steps: chainWeekSteps },
            { id: "crack", label: "Cracked batch", tone: "fail", steps: crackSteps },
          ],
        };

        const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
        try {
          const page = await context.newPage();
          for (const arch of [wordyArch, chainArch]) {
            await page.goto(server.url, { waitUntil: "load" });
            await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
            await page.evaluate(
              ({ d, pad }) => {
                const main = document.querySelector("main")!;
                main.style.padding = `12px ${pad}px`;
                main.style.maxWidth = "none";
                (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = { title: d.title, blocks: [{ kind: "diagram", arch: d }] };
              },
              { d: arch, pad: outerPad },
            );
            await page.waitForFunction(
              () => document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]")?.dataset.archState === "ready",
            );
            await page.evaluate(() => {
              const smap = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>(".smap")!;
              smap.classList.add("still");
              smap.querySelector<HTMLButtonElement>('.smap-chip[data-s="week"]')!.click();
            });
            const res = await page.evaluate(async () => {
              await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
              const host = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>("[data-cc-arch-key]")!;
              const smap = host.querySelector<HTMLElement>(".smap")!;
              const svg = host.querySelector<SVGSVGElement>("svg.smap-svg")!;
              const cr = host.querySelector<HTMLElement>(".smap-canvas")!.getBoundingClientRect();
              const scale = cr.width / svg.viewBox.baseVal.width;
              const overX = (r: { left: number; right: number }) => r.left < cr.left - 0.5 || r.right > cr.right + 0.5;
              const shown = (el: Element, minOpacity = 0.35) => {
                for (let n: Element | null = el; n && n !== svg; n = n.parentElement) {
                  const cs = getComputedStyle(n);
                  if (cs.display === "none" || cs.visibility === "hidden" || Number(cs.opacity) < minOpacity) return false;
                }
                return true;
              };
              const alpha = (c: string): number => {
                if (!c || c === "none" || c === "transparent") return 0;
                const slash = c.match(/\/\s*([0-9.]+)\s*\)/);
                if (slash) return Number(slash[1]);
                const m = c.match(/rgba?\(([^)]+)\)/);
                if (!m) return 1;
                const channels = m[1];
                if (channels === undefined) throw new Error(`Missing color channels in ${c}`);
                const parts = channels.split(/[\s,/]+/).filter(Boolean).map(Number);
                if (parts.length < 4) return 1;
                const value = parts[3];
                if (value === undefined) throw new Error(`Missing alpha channel in ${c}`);
                return value;
              };
              const painted = (el: Element, minOpacity = 0.35) => {
                if (!shown(el, minOpacity)) return false;
                const cs = getComputedStyle(el);
                const hasFill = cs.fill !== "none" && !cs.fill.startsWith("url(") && alpha(cs.fill) * Number(cs.fillOpacity || 1) > 0.05;
                const hasStroke = cs.stroke !== "none" && alpha(cs.stroke) * Number(cs.strokeOpacity || 1) > 0.05 && parseFloat(cs.strokeWidth || "0") > 0;
                return hasFill || hasStroke;
              };
              const paintX = (el: Element) => {
                const r = el.getBoundingClientRect();
                const cs = getComputedStyle(el);
                const sw =
                  el.tagName.toLowerCase() !== "text" && cs.stroke !== "none" && alpha(cs.stroke) * Number(cs.strokeOpacity || 1) > 0.05
                    ? parseFloat(cs.strokeWidth || "0")
                    : 0;
                const pad = (sw * scale) / 2;
                return { left: r.left - pad, right: r.right + pad };
              };
              const notes = Array.from(svg.querySelectorAll<SVGGElement>(".overview .note"));
              const stepLabels = Array.from(svg.querySelectorAll<SVGGElement>(".overview .pathlayer > .step")).filter((g) => Boolean(g.querySelector("text")));
              const blocks = Array.from(svg.querySelectorAll<SVGGElement>(".overview .block"));
              const thesis = svg.querySelector<SVGGElement>(".overview .thesis")!;
              const texts = Array.from(svg.querySelectorAll<SVGTextElement>(".overview text")).filter((t) => Boolean(t.textContent?.trim()) && shown(t));
              const px = (t: SVGTextElement) => Number(t.getAttribute("font-size")) * t.getScreenCTM()!.a;
              const stepDiscTexts = Array.from(svg.querySelectorAll<SVGTextElement>(".overview .pathlayer > .step text.t-paper")).filter(
                (t) => Boolean(t.textContent?.trim()) && shown(t),
              );
              const stepBodyTexts = Array.from(svg.querySelectorAll<SVGTextElement>(".overview .pathlayer > .step text:not(.t-paper)")).filter(
                (t) => Boolean(t.textContent?.trim()) && shown(t),
              );
              const paintedNotes = Array.from(svg.querySelectorAll<SVGElement>(".overview .note path, .overview .note rect, .overview .note text")).filter((el) =>
                painted(el),
              );
              const paintedRoutes = Array.from(svg.querySelectorAll<SVGElement>(".overview .link path, .overview .pathlayer > .step path, .overview .lead path")).filter(
                (el) => painted(el, 0.05),
              );
              const paintedStepLabels = Array.from(
                svg.querySelectorAll<SVGElement>(".overview .pathlayer > .step circle, .overview .pathlayer > .step text, .overview .pathlayer > .step .lead path"),
              ).filter((el) => painted(el));
              const describeOver = (el: Element, label: string) => {
                const b = paintX(el);
                const overL = Math.max(0, cr.left - b.left);
                const overR = Math.max(0, b.right - cr.right);
                return `${label} (left -${overL.toFixed(2)}px, right +${overR.toFixed(2)}px)`;
              };
              const cutSides = (
                [
                  ["left", "--fl"],
                  ["top", "--ft"],
                  ["right", "--fr"],
                  ["bottom", "--fb"],
                ] as const
              )
                .filter(([, prop]) => parseFloat(svg.style.getPropertyValue(prop) || "0") > 0)
                .map(([side]) => side);
              const step7Group = stepLabels.find((g) => g.dataset.step === "6");
              const step7Texts = step7Group
                ? Array.from(step7Group.querySelectorAll<SVGTextElement>("text:not(.t-paper)")).filter((t) => Boolean(t.textContent?.trim()) && shown(t))
                : [];
              const step7Lines = step7Texts.flatMap((t) => {
                const spans = Array.from(t.querySelectorAll<SVGTSpanElement>("tspan")).filter((s) => Boolean(s.textContent?.trim()));
                return (spans.length ? spans : [t]).map((el) => ({ text: el.textContent?.trim() ?? "", rect: el.getBoundingClientRect() }));
              });
              const actualRoutePaths = Array.from(
                svg.querySelectorAll<SVGPathElement>(".overview .link path, .overview .pathlayer > .step path"),
              ).filter((p) => {
                if (p.closest(".hl") || p.closest(".lead") || !painted(p, 0.05)) return false;
                const cs = getComputedStyle(p);
                return cs.stroke !== "none" && parseFloat(cs.strokeWidth || "0") > 0 && p.getTotalLength() > 15;
              });
              const segHitsRect = (ax: number, ay: number, bx: number, by: number, r: { left: number; right: number; top: number; bottom: number }) => {
                let t0 = 0;
                let t1 = 1;
                const dx = bx - ax;
                const dy = by - ay;
                for (const [p, q] of [
                  [-dx, ax - r.left],
                  [dx, r.right - ax],
                  [-dy, ay - r.top],
                  [dy, r.bottom - ay],
                ] as const) {
                  if (Math.abs(p) < 1e-9) {
                    if (q < 0) return false;
                  } else {
                    const t = q / p;
                    if (p < 0) {
                      if (t > t1) return false;
                      if (t > t0) t0 = t;
                    } else {
                      if (t < t0) return false;
                      if (t < t1) t1 = t;
                    }
                  }
                }
                return t0 <= t1;
              };
              const svgPt = svg.createSVGPoint();
              const step7RouteHits: string[] = [];
              for (const p of actualRoutePaths) {
                const ctm = p.getScreenCTM();
                if (!ctm) continue;
                const len = p.getTotalLength();
                const steps = Math.max(24, Math.ceil(len / 4));
                const halfSw = (parseFloat(getComputedStyle(p).strokeWidth || "0") * scale) / 2;
                const stepAttr = p.closest(".step")?.getAttribute("data-step");
                const routeId = stepAttr != null ? `step-${Number(stepAttr) + 1}` : `link-${p.closest(".link")?.getAttribute("data-link") ?? "?"}`;
                let prev: DOMPoint | null = null;
                for (let i = 0; i <= steps; i += 1) {
                  const raw = p.getPointAtLength((len * i) / steps);
                  svgPt.x = raw.x;
                  svgPt.y = raw.y;
                  const cur = svgPt.matrixTransform(ctm);
                  if (prev) {
                    for (const ln of step7Lines) {
                      const box = {
                        left: ln.rect.left - halfSw,
                        right: ln.rect.right + halfSw,
                        top: ln.rect.top - halfSw,
                        bottom: ln.rect.bottom + halfSw,
                      };
                      if (segHitsRect(prev.x, prev.y, cur.x, cur.y, box)) {
                        const hit = `${ln.text} x ${routeId}`;
                        if (!step7RouteHits.includes(hit)) step7RouteHits.push(hit);
                      }
                    }
                  }
                  prev = cur;
                }
              }
              return {
                canvasW: Math.round(cr.width),
                scale,
                cut: smap.classList.contains("cut"),
                cutSides,
                noteCount: notes.length,
                stepLabelCount: stepLabels.length,
                minStepDiscPx: stepDiscTexts.length ? Math.min(...stepDiscTexts.map(px)) : 0,
                minStepBodyPx: stepBodyTexts.length ? Math.min(...stepBodyTexts.map(px)) : 0,
                paintedNoteCount: paintedNotes.length,
                paintedRouteCount: paintedRoutes.length,
                paintedStepLabelCount: paintedStepLabels.length,
                actualRouteCount: actualRoutePaths.length,
                step7LineCount: step7Lines.length,
                step7RouteHits,
                titleOverX: overX(thesis.getBoundingClientRect()),
                clippedBlocks: blocks.filter((g) => overX(g.getBoundingClientRect())).length,
                clippedNotes: notes.filter((g) => overX(g.getBoundingClientRect())).map((g) => g.textContent?.trim() ?? ""),
                clippedSteps: stepLabels.filter((g) => overX(g.getBoundingClientRect())).map((g) => g.textContent?.trim() ?? ""),
                clippedTexts: texts.filter((t) => overX(t.getBoundingClientRect())).map((t) => t.textContent?.trim() ?? ""),
                clippedNotePlates: paintedNotes
                  .filter((el) => overX(paintX(el)))
                  .map((el) => describeOver(el, el.closest(".note")?.textContent?.trim() ?? el.tagName)),
                clippedRoutes: paintedRoutes
                  .filter((el) => overX(paintX(el)))
                  .map((el) => describeOver(el, el.closest(".step")?.getAttribute("data-step") ?? el.closest(".link")?.getAttribute("data-link") ?? "lead")),
                clippedPaintedSteps: paintedStepLabels
                  .filter((el) => overX(paintX(el)))
                  .map((el) => describeOver(el, el.closest(".step")?.textContent?.trim() ?? el.tagName)),
              };
            });
            expect(res.canvasW).toBe(wantW);
            expect(res.scale, `${arch.name} at ${wantW}px: measured scale ${res.scale}`).toBeGreaterThanOrEqual(0.84 - 0.005);
            expect(res.minStepDiscPx, `${arch.name} at ${wantW}px: step disc px ${res.minStepDiscPx}`).toBeGreaterThanOrEqual(13 * 0.84 - 0.05);
            expect(res.minStepBodyPx, `${arch.name} at ${wantW}px: step body px ${res.minStepBodyPx}`).toBeGreaterThanOrEqual(15 * 0.84 - 0.05);
            expect(
              res.cut,
              `${arch.name} at ${wantW}px: cut=${res.cut} sides=[${res.cutSides.join(",")}] notes=[${res.clippedNotePlates.join("; ")}] routes=[${res.clippedRoutes.join("; ")}] steps=[${res.clippedPaintedSteps.join("; ")}]`,
            ).toBe(false);
            expect(res.noteCount).toBe(4);
            expect(res.stepLabelCount).toBeGreaterThan(0);
            expect(res.paintedNoteCount).toBeGreaterThan(0);
            expect(res.paintedRouteCount).toBeGreaterThan(0);
            expect(res.paintedStepLabelCount).toBeGreaterThan(0);
            expect(res.actualRouteCount, `${arch.name} at ${wantW}px: actual route paths`).toBeGreaterThan(0);
            expect(res.step7LineCount, `${arch.name} at ${wantW}px: step 7 text lines`).toBeGreaterThan(0);
            expect(res.step7RouteHits, `${arch.name} at ${wantW}px: step 7 text lines cross routes`).toEqual([]);
            expect(res.titleOverX).toBe(false);
            expect(res.clippedBlocks).toBe(0);
            expect(res.clippedNotes).toEqual([]);
            expect(res.clippedSteps).toEqual([]);
            expect(res.clippedTexts).toEqual([]);
            expect(res.clippedNotePlates).toEqual([]);
            expect(res.clippedRoutes).toEqual([]);
            expect(res.clippedPaintedSteps).toEqual([]);
          }
        } finally {
          await context.close();
        }
      },
      30_000,
    );
  }

  for (const { outerPad, wantW } of [
    { outerPad: 41, wantW: 276 },
    { outerPad: 40, wantW: 278 },
  ]) {
    test(
      `expanded phone dialog keeps foreign dashed leaders clear of wrapped step text from ${wantW}px column`,
      async () => {
        const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
        try {
          const page = await context.newPage();
          await page.goto(server.url, { waitUntil: "load" });
          await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
          await page.evaluate(
            ({ d, pad }) => {
              const main = document.querySelector("main")!;
              main.style.padding = `12px ${pad}px`;
              main.style.maxWidth = "none";
              (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = {
                title: d.title,
                blocks: [{ kind: "diagram", arch: d }],
              };
            },
            { d: glassStudioWordyArch, pad: outerPad },
          );
          await page.waitForFunction(
            () => document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]")?.dataset.archState === "ready",
          );
          const inlineW = await page.evaluate(() => {
            const smap = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>(".smap:not(.dialog)")!;
            smap.classList.add("still");
            return Math.round(smap.querySelector<HTMLElement>(".smap-canvas")!.getBoundingClientRect().width);
          });
          expect(inlineW).toBe(wantW);

          await page.evaluate(() => {
            document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>('.smap:not(.dialog) .smap-chip[data-s="week"]')!.click();
          });
          expect(await waitMapStable(page, { rootSels: [".smap:not(.dialog)"], storyId: "week", minSteps: 1, still: true })).toBe(true);

          await page.evaluate(() => {
            document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>('.smap:not(.dialog) .smap-chip[data-s="crack"]')!.click();
          });
          expect(await waitMapStable(page, { rootSels: [".smap:not(.dialog)"], storyId: "crack", minSteps: 1, still: true })).toBe(true);

          await page.evaluate(() => {
            document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>('.smap:not(.dialog) .smap-tools button[data-z="open"]')!.click();
          });
          expect(await waitMapStable(page, { rootSels: ["dialog.smap-dialog[open] > .smap"], storyId: "crack", minSteps: 1, still: true })).toBe(true);

          await page.evaluate(() => {
            document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>('dialog.smap-dialog[open] .smap-chip[data-s="week"]')!.click();
          });
          expect(await waitMapStable(page, { rootSels: ["dialog.smap-dialog[open] > .smap"], storyId: "week", minSteps: 1, still: true })).toBe(true);

          const res = await page.evaluate(async () => {
            await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
            const dlg = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>("dialog.smap-dialog[open] > .smap")!;
            const svg = dlg.querySelector<SVGSVGElement>("svg.smap-svg")!;
            const cr = dlg.querySelector<HTMLElement>(".smap-canvas")!.getBoundingClientRect();
            const scale = cr.width / svg.viewBox.baseVal.width;
            const overX = (r: { left: number; right: number }) => r.left < cr.left - 0.5 || r.right > cr.right + 0.5;
            const shown = (el: Element, minOpacity = 0.35) => {
              for (let n: Element | null = el; n && n !== svg; n = n.parentElement) {
                const cs = getComputedStyle(n);
                if (cs.display === "none" || cs.visibility === "hidden" || Number(cs.opacity) < minOpacity) return false;
              }
              return true;
            };
            const alpha = (c: string): number => {
              if (!c || c === "none" || c === "transparent") return 0;
              const slashVal = c.match(/\/\s*([0-9.]+)\s*\)/)?.[1];
              if (slashVal !== undefined) return Number(slashVal);
              const channels = c.match(/rgba?\(([^)]+)\)/)?.[1];
              if (channels === undefined) return 1;
              const parts = channels.split(/[\s,/]+/).filter(Boolean).map(Number);
              return parts.length < 4 ? 1 : (parts[3] ?? 1);
            };
            const paintedStroke = (p: SVGPathElement, minOpacity = 0.05) => {
              if (!shown(p, minOpacity) || !p.getScreenCTM()) return false;
              const cs = getComputedStyle(p);
              const r = p.getBoundingClientRect();
              return (
                cs.stroke !== "none" &&
                alpha(cs.stroke) * Number(cs.strokeOpacity || 1) > 0.05 &&
                parseFloat(cs.strokeWidth || "0") > 0 &&
                p.getTotalLength() > 2 &&
                (r.width > 0 || r.height > 0)
              );
            };
            const isDashed = (p: SVGPathElement) => {
              const da = getComputedStyle(p).strokeDasharray;
              if (!da || da === "none") return false;
              const nums = (da.match(/[0-9.]+/g) ?? []).map(Number);
              return nums.length >= 2 && nums.every((n) => n > 0);
            };
            const segHitsRect = (ax: number, ay: number, bx: number, by: number, r: { left: number; right: number; top: number; bottom: number }) => {
              let t0 = 0;
              let t1 = 1;
              const dx = bx - ax;
              const dy = by - ay;
              for (const [p, q] of [
                [-dx, ax - r.left],
                [dx, r.right - ax],
                [-dy, ay - r.top],
                [dy, r.bottom - ay],
              ] as const) {
                if (Math.abs(p) < 1e-9) {
                  if (q < 0) return false;
                } else {
                  const t = q / p;
                  if (p < 0) {
                    if (t > t1) return false;
                    if (t > t0) t0 = t;
                  } else {
                    if (t < t0) return false;
                    if (t < t1) t1 = t;
                  }
                }
              }
              return t0 <= t1;
            };
            const px = (t: SVGTextElement) => Number(t.getAttribute("font-size")) * t.getScreenCTM()!.a;
            const stepGroups = Array.from(svg.querySelectorAll<SVGGElement>(".overview .pathlayer > .step")).filter((g) => Boolean(g.querySelector("text")) && shown(g));
            const linesOf = (g: SVGGElement) =>
              Array.from(g.querySelectorAll<SVGTextElement>("text:not(.t-paper)"))
                .filter((t) => Boolean(t.textContent?.trim()) && shown(t))
                .flatMap((t) => {
                  const spans = Array.from(t.querySelectorAll<SVGTSpanElement>("tspan")).filter((s) => Boolean(s.textContent?.trim()));
                  return (spans.length ? spans : [t]).map((el, idx) => ({ idx: idx + 1, text: el.textContent?.trim() ?? "", rect: el.getBoundingClientRect() }));
                });
            const step14Group = stepGroups.find((g) => g.dataset.step === "13");
            const step14Lines = step14Group ? linesOf(step14Group) : [];
            const leaderPaths = Array.from(svg.querySelectorAll<SVGPathElement>(".overview .lead path")).filter((p) => paintedStroke(p, 0.05));
            const tagNoteText = "Every tag carries the firing date and heat";
            const tagNoteGroups = Array.from(svg.querySelectorAll<SVGGElement>(".overview .note")).filter(
              (g) => shown(g) && linesOf(g).map((l) => l.text).join(" ") === tagNoteText,
            );
            const tagNoteGroup = tagNoteGroups.length === 1 ? tagNoteGroups[0] : undefined;
            const prev = tagNoteGroup?.previousElementSibling;
            const tagNoteLeadGroup = prev instanceof SVGGElement && prev.classList.contains("lead") ? prev : null;
            const tagNoteLeaderPaths = tagNoteLeadGroup
              ? Array.from(tagNoteLeadGroup.querySelectorAll<SVGPathElement>("path")).filter(
                  (p) => paintedStroke(p, 0.35) && isDashed(p) && leaderPaths.includes(p) && step14Group != null && !step14Group.contains(p),
                )
              : [];
            const routePaths = Array.from(svg.querySelectorAll<SVGPathElement>(".overview .link path, .overview .pathlayer > .step path")).filter((p) => {
              if (p.closest(".hl") || p.closest(".lead") || !shown(p, 0.05)) return false;
              const cs = getComputedStyle(p);
              return cs.stroke !== "none" && parseFloat(cs.strokeWidth || "0") > 0 && p.getTotalLength() > 15;
            });
            const svgPt = svg.createSVGPoint();
            const sampleHits = (paths: SVGPathElement[], targets: Array<{ g: SVGGElement; id: string; lines: Array<{ idx: number; text: string; rect: DOMRect }> }>, skipOwn: boolean) => {
              const hits: string[] = [];
              for (const p of paths) {
                const ctm = p.getScreenCTM();
                if (!ctm) continue;
                const len = p.getTotalLength();
                const count = Math.max(24, Math.ceil(len / 2));
                const halfSw = (parseFloat(getComputedStyle(p).strokeWidth || "0") * scale) / 2;
                const ownerStep = p.closest(".step")?.getAttribute("data-step");
                const srcId = tagNoteLeaderPaths.includes(p)
                  ? "tag-note-lead"
                  : ownerStep != null
                    ? `step-${Number(ownerStep) + 1}`
                    : p.closest(".overview > g")?.getAttribute("class") || "note-lead";
                let prev: DOMPoint | null = null;
                for (let i = 0; i <= count; i += 1) {
                  const raw = p.getPointAtLength((len * i) / count);
                  svgPt.x = raw.x;
                  svgPt.y = raw.y;
                  const cur = svgPt.matrixTransform(ctm);
                  if (prev) {
                    for (const target of targets) {
                      if (skipOwn && target.g.contains(p)) continue;
                      for (const ln of target.lines) {
                        const box = {
                          left: ln.rect.left - halfSw,
                          right: ln.rect.right + halfSw,
                          top: ln.rect.top - halfSw,
                          bottom: ln.rect.bottom + halfSw,
                        };
                        if (segHitsRect(prev.x, prev.y, cur.x, cur.y, box)) {
                          const hit = `${target.id} line ${ln.idx} "${ln.text}" x ${srcId}`;
                          if (!hits.includes(hit)) hits.push(hit);
                        }
                      }
                    }
                  }
                  prev = cur;
                }
              }
              return hits;
            };
            const allTargets = stepGroups.map((g) => ({
              g,
              id: `step-${Number(g.dataset.step ?? "-1") + 1}`,
              lines: linesOf(g),
            }));
            const step14Target = step14Group ? [{ g: step14Group, id: "step-14", lines: step14Lines }] : [];
            const stepDiscTexts = Array.from(svg.querySelectorAll<SVGTextElement>(".overview .pathlayer > .step text.t-paper")).filter(
              (t) => Boolean(t.textContent?.trim()) && shown(t),
            );
            const stepBodyTexts = Array.from(svg.querySelectorAll<SVGTextElement>(".overview .pathlayer > .step text:not(.t-paper)")).filter(
              (t) => Boolean(t.textContent?.trim()) && shown(t),
            );
            return {
              dialogW: Math.round(cr.width),
              scale,
              minStepDiscPx: stepDiscTexts.length ? Math.min(...stepDiscTexts.map(px)) : 0,
              minStepBodyPx: stepBodyTexts.length ? Math.min(...stepBodyTexts.map(px)) : 0,
              step14Text: step14Lines.map((l) => l.text).join(" "),
              step14LineCount: step14Lines.length,
              tagNoteCount: tagNoteGroups.length,
              tagNoteLeaderCount: tagNoteLeaderPaths.length,
              foreignLeaderCount: step14Group ? leaderPaths.filter((p) => !step14Group.contains(p)).length : 0,
              routeCount: routePaths.length,
              step14LeaderHits: sampleHits(leaderPaths, step14Target, true),
              allStepLeaderHits: sampleHits(leaderPaths, allTargets, true),
              step14RouteHits: sampleHits(routePaths, step14Target, false),
              clippedSteps: stepGroups.filter((g) => overX(g.getBoundingClientRect())).map((g) => g.textContent?.trim() ?? ""),
            };
          });

          expect(res.dialogW).toBe(390);
          expect(res.scale, `inline ${wantW}px -> expanded dialog scale ${res.scale}`).toBeGreaterThanOrEqual(0.84 - 0.005);
          expect(res.minStepDiscPx, `inline ${wantW}px -> expanded disc px ${res.minStepDiscPx}`).toBeGreaterThanOrEqual(13 * 0.84 - 0.05);
          expect(res.minStepBodyPx, `inline ${wantW}px -> expanded body px ${res.minStepBodyPx}`).toBeGreaterThanOrEqual(15 * 0.84 - 0.05);
          expect(res.step14Text).toBe("Prints the firing record on the tag");
          expect(res.step14LineCount, `inline ${wantW}px -> step 14 wrapped lines`).toBe(6);
          expect(res.tagNoteCount, `inline ${wantW}px -> firing-date note visible`).toBe(1);
          expect(res.tagNoteLeaderCount, `inline ${wantW}px -> firing-date note painted dashed connector measured`).toBe(1);
          expect(res.foreignLeaderCount, `inline ${wantW}px -> visible foreign leaders`).toBeGreaterThan(0);
          expect(res.routeCount, `inline ${wantW}px -> visible route paths`).toBeGreaterThan(0);
          expect(res.step14LeaderHits, `inline ${wantW}px -> foreign dashed leader crosses step 14`).toEqual([]);
          expect(res.allStepLeaderHits, `inline ${wantW}px -> foreign dashed leader crosses story step`).toEqual([]);
          expect(res.step14RouteHits, `inline ${wantW}px -> route crosses step 14`).toEqual([]);
          expect(res.clippedSteps, `inline ${wantW}px -> clipped dialog steps`).toEqual([]);
        } finally {
          await context.close();
        }
      },
      30_000,
    );
  }

  test(
    "story block steps via step nav, Next/Back buttons, and j/k/Arrow keys without hijacking Ask textarea",
    async () => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const page = await context.newPage();
      const errors: string[] = [];
      page.on("pageerror", (err) => errors.push(err.message));
      page.on("console", (msg) => {
        if (msg.type() === "error") errors.push(msg.text());
      });

      const doc: PageDoc = {
        title: "Story Stepper Test",
        blocks: [
          {
            kind: "story",
            id: "story-1",
            title: "Cutover steps",
            beats: [
              { label: "Drain", text: "Drain in-flight writes before flipping." },
              { label: "Flip", text: "Route new traffic to the new cluster." },
              { label: "Verify", text: "Check zero checksum drift after cutover." },
            ],
          },
          { kind: "cards", title: "Decision", items: ["dec-401"], scope: "lane:shopdb-v2" },
        ],
      };

      const readStepper = () =>
        page.evaluate(() => {
          const root = document.querySelector("cc-page")!.shadowRoot!;
          const navBtns = Array.from(root.querySelectorAll<HTMLButtonElement>(".cc-step-nav .cc-step-btn"));
          const footBtns = Array.from(root.querySelectorAll<HTMLButtonElement>(".cc-step-foot button[data-cc-step]"));
          return {
            activeIdx: navBtns.findIndex((b) => b.getAttribute("aria-current") === "step"),
            seenIndices: navBtns
              .map((b, i) => (b.classList.contains("seen") ? i : -1))
              .filter((i) => i >= 0),
            bodyText: (root.querySelector(".cc-step-body")?.textContent ?? "").trim(),
            footLabels: footBtns.map((b) => (b.textContent ?? "").trim()),
          };
        });

      try {
        await page.goto(server.url, { waitUntil: "load" });
        await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
        await page.evaluate(
          ({ d, rows }) => {
            const el = document.querySelector("cc-page") as HTMLElement & { doc: unknown; rows: unknown };
            el.tabIndex = 0;
            el.rows = rows;
            el.doc = d;
          },
          { d: doc, rows: SHARED_ROWS },
        );

        expect(await readStepper()).toEqual({
          activeIdx: 0,
          seenIndices: [],
          bodyText: "Drain in-flight writes before flipping.",
          footLabels: ["Next: Flip ›"],
        });

        // Click Next button, then jump directly via step nav button, then click Back
        await page.evaluate(() => {
          document
            .querySelector("cc-page")!
            .shadowRoot!.querySelector<HTMLButtonElement>('.cc-step-foot button[data-index="1"]')!
            .click();
        });
        expect(await readStepper()).toEqual({
          activeIdx: 1,
          seenIndices: [0],
          bodyText: "Route new traffic to the new cluster.",
          footLabels: ["‹ Back", "Next: Verify ›"],
        });

        await page.evaluate(() => {
          document
            .querySelector("cc-page")!
            .shadowRoot!.querySelector<HTMLButtonElement>('.cc-step-nav button[data-index="2"]')!
            .click();
        });
        expect(await readStepper()).toEqual({
          activeIdx: 2,
          seenIndices: [0, 1],
          bodyText: "Check zero checksum drift after cutover.",
          footLabels: ["‹ Back"],
        });

        await page.evaluate(() => {
          document
            .querySelector("cc-page")!
            .shadowRoot!.querySelector<HTMLButtonElement>('.cc-step-foot button[data-index="1"]')!
            .click();
        });
        expect((await readStepper()).activeIdx).toBe(1);

        // Keyboard stepping via j / ArrowRight / k / ArrowLeft with boundary clamping
        await page.evaluate(() => {
          (document.querySelector("cc-page") as HTMLElement).focus();
        });
        await page.keyboard.press("j");
        expect((await readStepper()).activeIdx).toBe(2);
        await page.keyboard.press("ArrowRight");
        expect((await readStepper()).activeIdx).toBe(2);
        await page.keyboard.press("k");
        expect((await readStepper()).activeIdx).toBe(1);
        await page.keyboard.press("ArrowLeft");
        expect((await readStepper()).activeIdx).toBe(0);
        await page.keyboard.press("k");
        expect((await readStepper()).activeIdx).toBe(0);

        // Move to middle step so neither j nor k is at a boundary, then type j and k in the Ask textarea
        await page.keyboard.press("j");
        expect((await readStepper()).activeIdx).toBe(1);
        const askReady = await page.evaluate(() => {
          const root = document.querySelector("cc-page")!.shadowRoot!;
          const details = root.querySelector<HTMLDetailsElement>('details[data-key="ask-dec-401"]')!;
          details.open = true;
          const textarea = details.querySelector<HTMLTextAreaElement>("textarea")!;
          textarea.focus();
          const rect = textarea.getBoundingClientRect();
          return {
            visible: rect.width > 0 && rect.height > 0,
            focused: root.activeElement === textarea,
          };
        });
        expect(askReady).toEqual({ visible: true, focused: true });

        const readAskDraft = () =>
          page.evaluate(
            () =>
              document
                .querySelector("cc-page")!
                .shadowRoot!.querySelector<HTMLTextAreaElement>('details[data-key="ask-dec-401"] textarea')!.value,
          );

        await page.keyboard.press("j");
        expect(await readAskDraft()).toBe("j");
        expect(await readStepper()).toEqual({
          activeIdx: 1,
          seenIndices: [0],
          bodyText: "Route new traffic to the new cluster.",
          footLabels: ["‹ Back", "Next: Verify ›"],
        });

        await page.keyboard.press("k");
        expect(await readAskDraft()).toBe("jk");
        expect(await readStepper()).toEqual({
          activeIdx: 1,
          seenIndices: [0],
          bodyText: "Route new traffic to the new cluster.",
          footLabels: ["‹ Back", "Next: Verify ›"],
        });

        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    },
    20_000,
  );

  test(
    "chart block displays labels and plotted bars inside chart bounds at 390px phone width",
    async () => {
      const chartDoc = BLOCK_EXAMPLES.find((e) => e.id === "chart")!.doc;
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
      const page = await context.newPage();
      const errors: string[] = [];
      page.on("pageerror", (err) => errors.push(err.message));
      page.on("console", (msg) => {
        if (msg.type() === "error") errors.push(msg.text());
      });

      try {
        await page.goto(server.url, { waitUntil: "load" });
        await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
        await page.evaluate((d) => {
          (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = d;
        }, chartDoc);
        await page.evaluate(async () => {
          await document.fonts.ready;
          await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
        });

        const res = await page.evaluate(() => {
          const root = document.querySelector("cc-page")!.shadowRoot!;
          const svg = root.querySelector<SVGSVGElement>("svg.cc-svg-chart")!;
          const svgRect = svg.getBoundingClientRect();
          const svgStyle = getComputedStyle(svg);
          const inner = {
            left: svgRect.left + (parseFloat(svgStyle.borderLeftWidth) || 0),
            right: svgRect.right - (parseFloat(svgStyle.borderRightWidth) || 0),
            top: svgRect.top + (parseFloat(svgStyle.borderTopWidth) || 0),
            bottom: svgRect.bottom - (parseFloat(svgStyle.borderBottomWidth) || 0),
          };
          const withinChart = (r: DOMRect) =>
            r.left >= inner.left - 0.5 &&
            r.right <= inner.right + 0.5 &&
            r.top >= inner.top - 0.5 &&
            r.bottom <= inner.bottom + 0.5;
          const isVisible = (el: Element) => {
            const cs = getComputedStyle(el);
            return cs.display !== "none" && cs.visibility !== "hidden" && Number(cs.opacity) > 0;
          };

          const labels = Array.from(svg.querySelectorAll<SVGTextElement>("text")).map((t) => {
            const r = t.getBoundingClientRect();
            return {
              text: (t.textContent ?? "").trim(),
              visible: isVisible(t) && r.width > 0 && r.height > 0,
              insideChart: withinChart(r),
              left: r.left,
              right: r.right,
              top: r.top,
            };
          });

          const bars = Array.from(svg.querySelectorAll<SVGRectElement>("rect")).map((rect) => {
            const r = rect.getBoundingClientRect();
            const fill = getComputedStyle(rect).fill;
            return {
              title: (rect.querySelector("title")?.textContent ?? "").trim(),
              visible: isVisible(rect) && fill !== "none" && fill !== "transparent" && r.width > 0 && r.height > 0,
              insideChart: withinChart(r),
              height: r.height,
              left: r.left,
              right: r.right,
              bottom: r.bottom,
            };
          });

          return {
            docOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            svgVisible: isVisible(svg) && svgRect.width > 0 && svgRect.height > 0,
            svgInViewport: svgRect.left >= 0 && svgRect.right <= window.innerWidth + 0.5,
            labels,
            bars,
          };
        });

        expect(errors).toEqual([]);
        expect(res.docOverflow).toBe(false);
        expect(res.svgVisible).toBe(true);
        expect(res.svgInViewport).toBe(true);

        const labelTexts = res.labels.map((l) => l.text);
        for (const expected of ["0", "1.5", "3", "4.5", "6", "wal_core", "mvcc_lock", "btree_key", "txn_log", "Module", "Seconds"]) {
          expect(labelTexts).toContain(expected);
        }
        for (const label of res.labels) {
          expect(label.visible).toBe(true);
          expect(label.insideChart).toBe(true);
        }

        const catLabels = ["wal_core", "mvcc_lock", "btree_key", "txn_log"].map((name) => {
          const hit = res.labels.find((l) => l.text === name);
          if (!hit) throw new Error(`Missing category label ${name}`);
          return hit;
        });
        for (let i = 1; i < catLabels.length; i++) {
          expect(catLabels[i - 1]!.right).toBeLessThan(catLabels[i]!.left);
        }

        expect(res.bars.map((b) => b.title)).toEqual([
          "wal_core: 4.2",
          "mvcc_lock: 2.8",
          "btree_key: 5.6",
          "txn_log: 3.1",
        ]);
        for (let i = 0; i < res.bars.length; i++) {
          const bar = res.bars[i]!;
          const catLabel = catLabels[i]!;
          expect(bar.visible).toBe(true);
          expect(bar.insideChart).toBe(true);
          expect(bar.bottom).toBeLessThan(catLabel.top);
          const barCenter = (bar.left + bar.right) / 2;
          const labelCenter = (catLabel.left + catLabel.right) / 2;
          expect(Math.abs(barCenter - labelCenter)).toBeLessThan(4);
        }
        const [walBar, mvccBar, btreeBar, txnBar] = res.bars;
        expect(btreeBar!.height).toBeGreaterThan(walBar!.height);
        expect(walBar!.height).toBeGreaterThan(txnBar!.height);
        expect(txnBar!.height).toBeGreaterThan(mvccBar!.height);
      } finally {
        await context.close();
      }
    },
    20_000,
  );

  test(
    "compare block displays recommendation badge and signed points with their options at 1280px and 390px",
    async () => {
      const compareDoc = BLOCK_EXAMPLES.find((e) => e.id === "compare")!.doc;

      for (const width of [1280, 390]) {
        const context = await browser.newContext({
          viewport: { width, height: width <= 480 ? 844 : 900 },
          deviceScaleFactor: 2,
        });
        const page = await context.newPage();
        const errors: string[] = [];
        page.on("pageerror", (err) => errors.push(err.message));
        page.on("console", (msg) => {
          if (msg.type() === "error") errors.push(msg.text());
        });

        try {
          await page.goto(server.url, { waitUntil: "load" });
          await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
          await page.evaluate((d) => {
            (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = d;
          }, compareDoc);
          await page.evaluate(async () => {
            await document.fonts.ready;
            await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
          });

          const res = await page.evaluate(() => {
            const root = document.querySelector("cc-page")!.shadowRoot!;
            const isVisible = (el: Element) => {
              const cs = getComputedStyle(el);
              return cs.display !== "none" && cs.visibility !== "hidden" && Number(cs.opacity) > 0;
            };
            const cards = Array.from(root.querySelectorAll<HTMLElement>("article.cc-compare-card")).map((card) => {
              const cardRect = card.getBoundingClientRect();
              const cardStyle = getComputedStyle(card);
              const badgeEl = card.querySelector<HTMLElement>(":scope > header .cc-rec");
              const badgeRect = badgeEl?.getBoundingClientRect();
              const badgeStyle = badgeEl ? getComputedStyle(badgeEl) : null;
              const points = Array.from(card.querySelectorAll<HTMLLIElement>("ul.cc-compare-pts > li")).map((li) => {
                const liRect = li.getBoundingClientRect();
                const liStyle = getComputedStyle(li);
                const markerStyle = getComputedStyle(li, "::marker");
                return {
                  text: (li.textContent ?? "").trim(),
                  visible: isVisible(li) && liRect.width > 0 && liRect.height > 0,
                  display: liStyle.display,
                  textColor: liStyle.color,
                  marker: markerStyle.content.replace(/^["']|["']$/g, "").trim(),
                  markerColor: markerStyle.color,
                  insideCardWithMarkerRoom:
                    liRect.left > cardRect.left + 8 &&
                    liRect.right <= cardRect.right + 0.5 &&
                    liRect.top >= cardRect.top - 0.5 &&
                    liRect.bottom <= cardRect.bottom + 0.5,
                };
              });
              return {
                title: (card.querySelector(":scope > header > strong")?.textContent ?? "").trim(),
                consequence: (card.querySelector(":scope > p.cc-compare-text")?.textContent ?? "").trim(),
                visible: isVisible(card) && cardRect.width > 0 && cardRect.height > 0,
                inViewport: cardRect.left >= 0 && cardRect.right <= window.innerWidth + 0.5,
                backgroundColor: cardStyle.backgroundColor,
                borderColor: cardStyle.borderTopColor,
                badge:
                  badgeEl && badgeRect && badgeStyle
                    ? {
                        text: (badgeEl.textContent ?? "").trim(),
                        visible: isVisible(badgeEl) && badgeRect.width > 0 && badgeRect.height > 0,
                        color: badgeStyle.color,
                        backgroundColor: badgeStyle.backgroundColor,
                        insideCard:
                          badgeRect.left >= cardRect.left - 0.5 &&
                          badgeRect.right <= cardRect.right + 0.5 &&
                          badgeRect.top >= cardRect.top - 0.5 &&
                          badgeRect.bottom <= cardRect.bottom + 0.5,
                      }
                    : null,
                points,
              };
            });

            return {
              docOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
              cards,
            };
          });

          expect(errors).toEqual([]);
          expect(res.docOverflow).toBe(false);
          expect(res.cards).toHaveLength(2);

          const [verus, kani] = res.cards;
          if (!verus || !kani) throw new Error("Expected two compare option cards");

          expect(verus.title).toBe("Verus");
          expect(verus.consequence).toBe("Proves unbounded invariants on pure Rust modules in seconds.");
          expect(verus.visible).toBe(true);
          expect(verus.inViewport).toBe(true);
          expect(verus.badge).not.toBeNull();
          expect(verus.badge!.text).toBe("Recommended");
          expect(verus.badge!.visible).toBe(true);
          expect(verus.badge!.insideCard).toBe(true);
          expect(verus.badge!.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
          expect(verus.badge!.color).not.toBe(verus.badge!.backgroundColor);

          expect(kani.title).toBe("Kani");
          expect(kani.consequence).toBe("Model-checks arbitrary Rust with bounded unwinding.");
          expect(kani.visible).toBe(true);
          expect(kani.inViewport).toBe(true);
          expect(kani.badge).toBeNull();

          expect(verus.backgroundColor).not.toBe(kani.backgroundColor);
          expect(verus.borderColor).not.toBe(kani.borderColor);

          expect(verus.points.map((p) => ({ sign: p.marker, text: p.text }))).toEqual([
            { sign: "+", text: "4.2s proof runtime in CI" },
            { sign: "+", text: "Zero runtime overhead" },
            { sign: "−", text: "Requires isolating pure core from async I/O" },
          ]);
          expect(kani.points.map((p) => ({ sign: p.marker, text: p.text }))).toEqual([
            { sign: "+", text: "Works on existing code without refactor" },
            { sign: "−", text: "State explosion on queue depth > 4" },
          ]);

          const allPoints = [...verus.points, ...kani.points];
          for (const pt of allPoints) {
            expect(pt.visible).toBe(true);
            expect(pt.display).toBe("list-item");
            expect(pt.insideCardWithMarkerRoom).toBe(true);
            expect(pt.markerColor).not.toBe(pt.textColor);
          }
          const plusColors = new Set(allPoints.filter((p) => p.marker === "+").map((p) => p.markerColor));
          const minusColors = new Set(allPoints.filter((p) => p.marker === "−").map((p) => p.markerColor));
          expect(plusColors.size).toBe(1);
          expect(minusColors.size).toBe(1);
          expect([...plusColors][0]).not.toBe([...minusColors][0]);
        } finally {
          await context.close();
        }
      }
    },
    20_000,
  );

  test(
    "two arch diagrams with repeated story step labels keep answer buttons responsive, render all labels, and cancel stale teardown",
    async () => {
      const makeHarbor = (name: string, title: string): ArchDoc => ({
        arch: 1,
        name,
        title,
        nodes: [
          { id: "dock", kind: "actor", name: "Dock Clerk", role: "Logs morning ferry tickets" },
          { id: "gate", kind: "service", name: "Pier Gate", role: "Checks boarding pass order" },
          { id: "ferry", kind: "worker", name: "Bay Ferry", role: "Carries bikes across channel" },
          { id: "bell", kind: "service", name: "Signal Bell", role: "Rings departure warning chime" },
          { id: "ledger", kind: "store", medium: "disk", name: "Trip Ledger", role: "Saves sailed crossing counts" },
          { id: "cove", kind: "actor", name: "Cove Keeper", role: "Opens arrival slip on shore" },
        ],
        edges: [
          { from: "dock", to: "gate", label: "check ticket" },
          { from: "gate", to: "ferry", label: "board slip" },
          { from: "gate", to: "bell", label: "ring bell" },
          { from: "ferry", to: "ledger", label: "save log" },
          { from: "ferry", to: "cove", label: "dock boat" },
          { from: "bell", to: "cove", label: "send chime", kind: "async" },
        ],
        stories: [
          {
            id: "morning-run",
            label: "Morning crossing",
            tone: "ok",
            steps: [
              { from: "dock", to: "gate", say: "Check boarding pass" },
              { from: "gate", to: "ferry", say: "Load commuter bikes" },
              { from: "gate", to: "ferry", say: "Check boarding pass" },
              { from: "ferry", to: "ledger", say: "Record trip count" },
              { from: "ferry", to: "cove", say: "Clear arrival slip" },
              { from: "ferry", to: "ledger", say: "Record trip count" },
            ],
          },
          {
            id: "fog-hold",
            label: "Fog hold",
            tone: "pending",
            steps: [
              { from: "dock", to: "gate", say: "Check boarding pass" },
              { from: "gate", to: "bell", say: "Ring fog chime", mark: "stop" },
              { from: "bell", to: "cove", say: "Hold arrival slip" },
            ],
          },
        ],
        start: { story: "morning-run" },
      });

      const doc: PageDoc = {
        title: "Harbor Schedule Choice",
        blocks: [
          {
            kind: "options",
            id: "pick",
            title: "Choose crossing plan",
            card: "card-harbor",
            options: [
              { label: "Keep twin piers", detail: "Runs both ferries on ten-minute headway" },
              { label: "Hold one slip", detail: "Saves fuel during low tide" },
            ],
            recommended: "Keep twin piers",
          },
          { kind: "diagram", id: "arch-west", title: "West pier", arch: makeHarbor("WestPier", "West pier morning ferry path") },
          { kind: "diagram", id: "arch-east", title: "East pier", arch: makeHarbor("EastPier", "East pier backup ferry path") },
        ],
      };

      const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
      try {
        const page = await context.newPage();
        await page.goto(server.url, { waitUntil: "load" });
        await page.waitForFunction(() => Boolean(customElements.get("cc-page")));

        const tap = await page.evaluate((d) => {
          const el = document.querySelector("cc-page") as HTMLElement & {
            doc: unknown;
            rows: unknown;
            now: number;
          };
          const picked: Array<{ card: string; label: string }> = [];
          el.addEventListener("cc-answer", (ev) => picked.push((ev as CustomEvent).detail));
          const t0 = performance.now();
          el.doc = d;
          el.rows = { all: { tasks: [] } };
          el.now = 1_700_000_000_000;
          const openMs = performance.now() - t0;
          const btn = el.shadowRoot!.querySelector<HTMLButtonElement>('button[data-cc-answer="card-harbor"]')!;
          btn.click();
          return { openMs, picked };
        }, doc);

        expect(tap.openMs).toBeLessThan(500);
        expect(tap.picked).toEqual([{ card: "card-harbor", label: "Keep twin piers" }]);

        await page.waitForFunction(() => {
          const root = document.querySelector("cc-page")?.shadowRoot;
          if (!root) return false;
          const hosts = Array.from(root.querySelectorAll<HTMLElement>("[data-cc-arch-key]"));
          return hosts.length === 2 && hosts.every((h) => h.dataset.archState === "ready");
        });

        const settled = await page.evaluate(() => {
          const el = document.querySelector("cc-page") as HTMLElement & {
            updateRows: (scope: string, patch: unknown) => void;
          };
          const root = el.shadowRoot!;
          const hosts = Array.from(root.querySelectorAll<HTMLElement>("[data-cc-arch-key]"));
          const archesBefore = hosts.map((h) => h.querySelector(".arch"));
          el.updateRows("all", { tasks: [{ id: "t-harbor", title: "Log tide", role: "Clerk", state: "working" }] });
          const preserved = hosts.every((h, i) => h.querySelector(".arch") === archesBefore[i] && h.dataset.archState === "ready");
          const stepCounts = hosts.map((h) => h.querySelectorAll(".overview .pathlayer > .step text:not(.t-paper)").length);
          const readoutCounts = hosts.map((h) => h.querySelectorAll(".smap-readout > ol > li").length);
          const chip = hosts[0]!.querySelector<HTMLButtonElement>('.smap-chip[data-s="fog-hold"]')!;
          chip.click();
          const fogSteps = hosts[0]!.querySelectorAll(".smap-readout > ol > li").length;
          return { preserved, stepCounts, readoutCounts, fogSteps };
        });

        expect(settled.preserved).toBe(true);
        expect(settled.stepCounts.every((n) => n >= 4)).toBe(true);
        expect(settled.readoutCounts).toEqual([6, 6]);
        expect(settled.fogSteps).toBe(3);

        const afterStaleTeardown = await page.evaluate(async (d) => {
          const el = document.querySelector("cc-page") as HTMLElement & { doc: unknown };
          el.doc = null;
          el.doc = d;
          el.doc = null;
          await new Promise((r) => setTimeout(r, 30));
          return el.shadowRoot!.querySelectorAll("[data-cc-arch-key], .arch").length;
        }, doc);
        expect(afterStaleTeardown).toBe(0);
      } finally {
        await context.close();
      }
    },
    20_000,
  );

  test(
    "phone charts render legible non-clipping axes at 320px/390px, keep every bar label including desktop, and phone Mermaid/DOT enlargement grows with pan",
    async () => {
      const glazeLabels = ["celadon_blue", "tenmoku", "shino_white", "ash", "copper_red"];
      const orchardLabels = [
        "honeycrisp_north",
        "fuji_lowfield",
        "bramley_hedge",
        "pink_lady_east",
        "braeburn_ridge",
        "russet_south",
      ];
      const doc: PageDoc = {
        title: "Phone Chart and Diagram Readability",
        blocks: [
          {
            kind: "chart",
            id: "phone-bar",
            title: "Verification time by module",
            chartType: "bar",
            xLabel: "Module",
            yLabel: "Seconds",
            data: [
              { x: "wal_core", y: 4.2 },
              { x: "mvcc_lock", y: 2.8 },
              { x: "btree_key", y: 5.6 },
              { x: "txn_log", y: 3.1 },
            ],
          },
          {
            kind: "chart",
            id: "phone-bar-5",
            title: "Kiln tests by glaze",
            chartType: "bar",
            xLabel: "Glaze",
            yLabel: "Kiln tests",
            data: [
              { x: "celadon_blue", y: 12 },
              { x: "tenmoku", y: 18 },
              { x: "shino_white", y: 9 },
              { x: "ash", y: 15 },
              { x: "copper_red", y: 21 },
            ],
          },
          {
            kind: "chart",
            id: "phone-bar-6",
            title: "Harvest crates by orchard block",
            chartType: "bar",
            xLabel: "Orchard block",
            yLabel: "Crates",
            data: [
              { x: "honeycrisp_north", y: 24 },
              { x: "fuji_lowfield", y: 19 },
              { x: "bramley_hedge", y: 31 },
              { x: "pink_lady_east", y: 27 },
              { x: "braeburn_ridge", y: 15 },
              { x: "russet_south", y: 22 },
            ],
          },
          {
            kind: "chart",
            id: "phone-line",
            title: "Weekly error trend",
            chartType: "line",
            xLabel: "Week",
            yLabel: "Errors",
            data: [
              { x: "Week 1", y: 18, series: "Before" },
              { x: "Week 2", y: 14, series: "Before" },
              { x: "Week 3", y: 12, series: "Before" },
              { x: "Week 4", y: 16, series: "Before" },
              { x: "Week 5", y: 11, series: "Before" },
              { x: "Week 6", y: 9, series: "Before" },
              { x: "Week 1", y: 8, series: "After" },
              { x: "Week 2", y: 6, series: "After" },
              { x: "Week 3", y: 5, series: "After" },
              { x: "Week 4", y: 4, series: "After" },
              { x: "Week 5", y: 3, series: "After" },
              { x: "Week 6", y: 2, series: "After" },
            ],
          },
          {
            kind: "diagram",
            id: "phone-flow-lr",
            title: "Harbour relay",
            source:
              "flowchart LR\n  buoy[Harbour buoy] -->|hourly| queue[Report queue] --> almanac[(Tide almanac)]",
          },
          {
            kind: "diagram",
            id: "phone-flow-td",
            title: "Vertical intake pipeline",
            source:
              "flowchart TD\n  intake[Inspect harbour payload] --> verify[Verify digest checksum] --> stage[Stage archive bundle] --> publish[Publish daily bulletin] --> audit[Record operator audit]",
          },
          {
            kind: "diagram",
            id: "phone-dot",
            format: "dot",
            source: 'digraph G { a [label="Ingest"]; b [label="Archive"]; a -> b [label="flush"]; }',
            caption: "Two-step archive path.",
          },
        ],
      };

      for (const [width, height] of [
        [320, 568],
        [390, 844],
        [1280, 900],
      ] as const) {
        const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2 });
        try {
          const page = await context.newPage();
          await page.goto(server.url, { waitUntil: "load" });
          await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
          await page.evaluate((d) => {
            (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = d;
          }, doc);
          await page.evaluate(async () => {
            await document.fonts.ready;
            await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
          });

          const chartMetrics = await page.evaluate(() => {
            const root = document.querySelector("cc-page")!.shadowRoot!;
            return ["phone-bar", "phone-bar-5", "phone-bar-6", "phone-line"].map((key) => {
              const svg = root.querySelector<SVGSVGElement>(`[data-cc-visual-key="${key}"] svg.cc-svg-chart`)!;
              const svgRect = svg.getBoundingClientRect();
              const cs = getComputedStyle(svg);
              const inner = {
                left: svgRect.left + (parseFloat(cs.borderLeftWidth) || 0),
                right: svgRect.right - (parseFloat(cs.borderRightWidth) || 0),
                top: svgRect.top + (parseFloat(cs.borderTopWidth) || 0),
                bottom: svgRect.bottom - (parseFloat(cs.borderBottomWidth) || 0),
              };
              const scale = svgRect.width / svg.viewBox.baseVal.width;
              const texts = Array.from(svg.querySelectorAll<SVGTextElement>("text")).map((t) => {
                const r = t.getBoundingClientRect();
                const rotated = Boolean(t.getAttribute("transform")?.includes("rotate"));
                return {
                  text: (t.textContent ?? "").trim(),
                  cls: t.getAttribute("class") ?? "",
                  svgFontPx: parseFloat(getComputedStyle(t).fontSize),
                  renderedFontPx: parseFloat(getComputedStyle(t).fontSize) * scale,
                  glyphSpan: rotated ? r.width : r.height,
                  inside:
                    r.left >= inner.left - 0.5 &&
                    r.right <= inner.right + 0.5 &&
                    r.top >= inner.top - 0.5 &&
                    r.bottom <= inner.bottom + 0.5,
                  left: r.left,
                  right: r.right,
                  top: r.top,
                  bottom: r.bottom,
                };
              });
              const anyTextOverlap = texts.some((a, i) =>
                texts.slice(i + 1).some(
                  (b) => a.left < b.right - 0.5 && a.right > b.left + 0.5 && a.top < b.bottom - 0.5 && a.bottom > b.top + 0.5,
                ),
              );
              const bars = Array.from(svg.querySelectorAll<SVGRectElement>("rect"))
                .filter((rect) => Boolean(rect.querySelector("title")))
                .map((rect) => {
                  const r = rect.getBoundingClientRect();
                  return {
                    title: (rect.querySelector("title")?.textContent ?? "").trim(),
                    inside:
                      r.width > 0 &&
                      r.height > 0 &&
                      r.left >= inner.left - 0.5 &&
                      r.right <= inner.right + 0.5 &&
                      r.top >= inner.top - 0.5 &&
                      r.bottom <= inner.bottom + 0.5,
                  };
                });
              return {
                key,
                vbW: svg.viewBox.baseVal.width,
                vbH: svg.viewBox.baseVal.height,
                docOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
                allInside: texts.every((t) => t.inside),
                minFontPx: Math.min(...texts.map((t) => t.renderedFontPx)),
                minSpanPx: Math.min(...texts.map((t) => t.glyphSpan)),
                anyTextOverlap,
                labels: texts.map((t) => t.text),
                tickSvgFontPx: texts.find((t) => t.cls === "cc-chart-tick")?.svgFontPx ?? 0,
                bars,
              };
            });
          });

          for (const m of chartMetrics) {
            expect(m.docOverflow).toBe(false);
            expect(m.allInside).toBe(true);
            expect(m.minFontPx).toBeGreaterThanOrEqual(9.5);
            expect(m.minSpanPx).toBeGreaterThanOrEqual(10);
            expect(m.anyTextOverlap).toBe(false);
            if (width === 1280) {
              expect(m.vbW).toBe(560);
              expect(m.vbH).toBe(240);
              expect(m.tickSvgFontPx).toBe(10);
            }
          }

          const bar4 = chartMetrics.find((m) => m.key === "phone-bar")!;
          for (const name of ["wal_core", "mvcc_lock", "btree_key", "txn_log"]) {
            expect(bar4.labels).toContain(name);
          }
          expect(bar4.bars.length).toBe(4);
          expect(bar4.bars.every((b) => b.inside)).toBe(true);

          const bar5 = chartMetrics.find((m) => m.key === "phone-bar-5")!;
          for (const name of glazeLabels) {
            expect(bar5.labels).toContain(name);
          }
          expect(bar5.bars.length).toBe(5);
          expect(bar5.bars.every((b) => b.inside)).toBe(true);

          const bar6 = chartMetrics.find((m) => m.key === "phone-bar-6")!;
          expect(bar6.bars.length).toBe(6);
          expect(bar6.bars.every((b) => b.inside)).toBe(true);
          if (width === 390) {
            for (const name of orchardLabels) {
              expect(bar6.labels).toContain(name);
            }
          }

          const line = chartMetrics.find((m) => m.key === "phone-line")!;
          expect(line.labels).toContain("Before");
          expect(line.labels).toContain("After");

          if (width <= 390) {
            for (const chartKey of ["phone-bar-5", "phone-bar-6"] as const) {
              const chartZoom = await page.evaluate((k) => {
                const root = document.querySelector("cc-page")!.shadowRoot!;
                const trigger = root.querySelector<HTMLButtonElement>(`[data-cc-visual-key="${k}"] button[data-cc-zoom-visual]`)!;
                const svg = trigger.querySelector<SVGSVGElement>("svg")!;
                const svgRect = svg.getBoundingClientRect();
                const tick = svg.querySelector<SVGTextElement>("text.cc-chart-tick")!;
                const tickRect = tick.getBoundingClientRect();
                const inlineFontPx = parseFloat(getComputedStyle(tick).fontSize) * (svgRect.width / svg.viewBox.baseVal.width);
                const inlineCategories = Array.from(svg.querySelectorAll<SVGTextElement>("text.cc-chart-tick"))
                  .map((t) => (t.textContent ?? "").trim())
                  .filter((text) => Number.isNaN(Number(text)));
                const inlineAspect = svg.viewBox.baseVal.width / svg.viewBox.baseVal.height;
                trigger.click();
                const dialog = root.querySelector<HTMLDialogElement>("dialog.cc-lightbox")!;
                const stage = dialog.querySelector<HTMLElement>(".cc-lightbox-stage")!;
                const lbSvg = stage.querySelector<SVGSVGElement>("svg")!;
                const lbRect = lbSvg.getBoundingClientRect();
                const lbTick = lbSvg.querySelector<SVGTextElement>("text.cc-chart-tick")!;
                const lbTickRect = lbTick.getBoundingClientRect();
                const lbFontPx = parseFloat(getComputedStyle(lbTick).fontSize) * (lbRect.width / lbSvg.viewBox.baseVal.width);
                const lbCategories = Array.from(lbSvg.querySelectorAll<SVGTextElement>("text.cc-chart-tick"))
                  .map((t) => (t.textContent ?? "").trim())
                  .filter((text) => Number.isNaN(Number(text)));
                const lbAspect = lbSvg.viewBox.baseVal.width / lbSvg.viewBox.baseVal.height;
                stage.scrollLeft = 80;
                return {
                  open: dialog.open,
                  widthRatio: lbRect.width / svgRect.width,
                  heightRatio: lbRect.height / svgRect.height,
                  inlineFontPx,
                  lbFontPx,
                  fontRatio: lbFontPx / inlineFontPx,
                  textHeightRatio: lbTickRect.height / tickRect.height,
                  textWidthRatio: lbTickRect.width / tickRect.width,
                  inlineCategories,
                  lbCategories,
                  aspectDiff: Math.abs(lbAspect - inlineAspect),
                  canPan: stage.scrollLeft > 0,
                  dialogFits: dialog.getBoundingClientRect().right <= window.innerWidth + 1,
                  pageOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
                };
              }, chartKey);

              expect(chartZoom.open).toBe(true);
              expect(chartZoom.widthRatio).toBeGreaterThanOrEqual(1.5);
              expect(chartZoom.heightRatio).toBeGreaterThanOrEqual(1.5);
              expect(chartZoom.lbFontPx).toBeGreaterThan(chartZoom.inlineFontPx);
              expect(chartZoom.fontRatio).toBeGreaterThanOrEqual(1.45);
              expect(chartZoom.textHeightRatio).toBeGreaterThanOrEqual(1.45);
              expect(chartZoom.textWidthRatio).toBeGreaterThanOrEqual(1.45);
              expect(chartZoom.aspectDiff).toBeLessThan(0.01);
              expect(chartZoom.lbCategories).toEqual(chartZoom.inlineCategories);
              expect(chartZoom.lbCategories.length).toBe(chartKey === "phone-bar-5" ? 5 : 6);
              if (chartKey === "phone-bar-6" && width === 390) {
                expect(chartZoom.lbCategories).toEqual(orchardLabels);
              }
              expect(chartZoom.canPan).toBe(true);
              expect(chartZoom.dialogFits).toBe(true);
              expect(chartZoom.pageOverflow).toBe(false);

              await page.keyboard.press("Escape");
              await page.waitForFunction((k) => {
                const root = document.querySelector("cc-page")?.shadowRoot;
                const dialog = root?.querySelector<HTMLDialogElement>("dialog.cc-lightbox");
                const trigger = root?.querySelector<HTMLButtonElement>(`[data-cc-visual-key="${k}"] button[data-cc-zoom-visual]`);
                return Boolean(dialog && !dialog.open && trigger && root?.activeElement === trigger);
              }, chartKey);
            }
          }

          if (width === 390) {
            for (const key of ["phone-flow-lr", "phone-flow-td", "phone-dot"]) {
              const zoom = await page.evaluate((k) => {
                const root = document.querySelector("cc-page")!.shadowRoot!;
                const trigger = root.querySelector<HTMLButtonElement>(`[data-cc-visual-key="${k}"] button[data-cc-zoom-visual]`)!;
                const svg = trigger.querySelector<SVGSVGElement>("svg")!;
                const svgRect = svg.getBoundingClientRect();
                const textRect = svg.querySelector<SVGTextElement>("text")!.getBoundingClientRect();
                trigger.click();
                const dialog = root.querySelector<HTMLDialogElement>("dialog.cc-lightbox")!;
                const stage = dialog.querySelector<HTMLElement>(".cc-lightbox-stage")!;
                const lbSvg = stage.querySelector<SVGSVGElement>("svg")!;
                const lbRect = lbSvg.getBoundingClientRect();
                const lbTextRect = lbSvg.querySelector<SVGTextElement>("text")!.getBoundingClientRect();
                stage.scrollLeft = 80;
                const pannedX = stage.scrollLeft;
                stage.scrollTop = 80;
                const pannedY = stage.scrollTop;
                return {
                  open: dialog.open,
                  widthRatio: lbRect.width / svgRect.width,
                  heightRatio: lbRect.height / svgRect.height,
                  textHeightRatio: lbTextRect.height / textRect.height,
                  textWidthRatio: lbTextRect.width / textRect.width,
                  canPan: pannedX > 0 || pannedY > 0,
                  dialogFits: dialog.getBoundingClientRect().right <= window.innerWidth + 1,
                  pageOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
                };
              }, key);

              expect(zoom.open).toBe(true);
              expect(zoom.widthRatio).toBeGreaterThanOrEqual(1.45);
              expect(zoom.heightRatio).toBeGreaterThanOrEqual(1.45);
              expect(zoom.textHeightRatio).toBeGreaterThanOrEqual(1.45);
              expect(zoom.textWidthRatio).toBeGreaterThanOrEqual(1.45);
              expect(zoom.canPan).toBe(true);
              expect(zoom.dialogFits).toBe(true);
              expect(zoom.pageOverflow).toBe(false);

              await page.keyboard.press("Escape");
              await page.waitForFunction((k) => {
                const root = document.querySelector("cc-page")?.shadowRoot;
                const dialog = root?.querySelector<HTMLDialogElement>("dialog.cc-lightbox");
                const trigger = root?.querySelector<HTMLButtonElement>(`[data-cc-visual-key="${k}"] button[data-cc-zoom-visual]`);
                return Boolean(dialog && !dialog.open && trigger && root?.activeElement === trigger);
              }, key);
              const closed = await page.evaluate((k) => {
                const root = document.querySelector("cc-page")!.shadowRoot!;
                const dialog = root.querySelector<HTMLDialogElement>("dialog.cc-lightbox")!;
                const trigger = root.querySelector<HTMLButtonElement>(`[data-cc-visual-key="${k}"] button[data-cc-zoom-visual]`)!;
                return { open: dialog.open, focusReturned: root.activeElement === trigger };
              }, key);
              expect(closed).toEqual({ open: false, focusReturned: true });
            }
          }
        } finally {
          await context.close();
        }
      }
    },
    30_000,
  );

  test(
    "visual lightbox shows an external directional overflow cue for enlarged Mermaid, DOT, and charts on phone, updates on pan and resize, and stays hidden when desktop views fit",
    async () => {
      const doc: PageDoc = {
        title: "Lightbox Overflow Cue Checks",
        blocks: [
          {
            kind: "diagram",
            id: "dock-flow",
            title: "Berry dock path",
            source:
              "flowchart LR\n  dock[Dock gate] --> weigh[Weigh crates] --> chill[Cold room] --> ferry[Morning ferry]",
          },
          {
            kind: "diagram",
            id: "roast-dot",
            format: "dot",
            source:
              'digraph G { rankdir=LR; a [label="Green beans"]; b [label="Drum roast"]; c [label="Seal bags"]; a -> b -> c; }',
            caption: "Three-step roastery line.",
          },
          {
            kind: "chart",
            id: "greenhouse-p99",
            title: "Greenhouse p99 watering delay",
            chartType: "bar",
            xLabel: "House",
            yLabel: "ms",
            data: [
              { x: "Glasshouse", y: 42 },
              { x: "Shadehouse", y: 118 },
            ],
          },
          {
            kind: "diagram",
            id: "kiln-td",
            title: "Kiln unloading checklist",
            source:
              "flowchart TD\n  s1[Open kiln] --> s2[Check cones] --> s3[Unstack shelf] --> s4[Sand foot] --> s5[Log glaze] --> s6[Wrap bowl] --> s7[Pack crate]",
          },
        ],
      };

      const readCue = async (page: Page, labelToCheck?: string) =>
        page.evaluate((lbl) => {
          const root = document.querySelector("cc-page")!.shadowRoot!;
          const dialog = root.querySelector<HTMLDialogElement>("dialog.cc-lightbox")!;
          const box = dialog.querySelector<HTMLElement>(".cc-lightbox-scroll")!;
          const stage = dialog.querySelector<HTMLElement>(".cc-lightbox-stage")!;
          const cue = dialog.querySelector<HTMLElement>("[data-cc-lightbox-scroll-cue]")!;
          const closeBtn = dialog.querySelector<HTMLElement>(".cc-lightbox-close")!;
          const dialogRect = dialog.getBoundingClientRect();
          const stageRect = stage.getBoundingClientRect();
          const cueRect = cue.getBoundingClientRect();
          const closeRect = closeBtn.getBoundingClientRect();
          const cs = getComputedStyle(cue);
          let labelInView = false;
          if (lbl) {
            const match = Array.from(stage.querySelectorAll<SVGTextElement>("svg text")).find(
              (t) => (t.textContent ?? "").trim() === lbl,
            );
            if (match) {
              const r = match.getBoundingClientRect();
              labelInView =
                r.left >= stageRect.left - 1 &&
                r.right <= stageRect.right + 1 &&
                r.top >= stageRect.top - 1 &&
                r.bottom <= stageRect.bottom + 1;
            }
          }
          return {
            open: dialog.open,
            visible: cs.display !== "none" && cueRect.width > 0 && cueRect.height > 0,
            text: (cue.textContent ?? "").trim(),
            outsideStage: !stage.contains(cue) && cueRect.top >= stageRect.bottom - 1,
            insideDialog:
              cueRect.left >= dialogRect.left - 1 &&
              cueRect.right <= dialogRect.right + 1 &&
              cueRect.bottom <= dialogRect.bottom + 1,
            noCloseOverlap:
              cueRect.top >= closeRect.bottom - 1 ||
              cueRect.right <= closeRect.left + 1 ||
              cueRect.left >= closeRect.right - 1,
            left: box.dataset.scrollLeft ?? "",
            right: box.dataset.scrollRight ?? "",
            up: box.dataset.scrollUp ?? "",
            down: box.dataset.scrollDown ?? "",
            overflow: box.dataset.scrollOverflow ?? "",
            maxScrollX: stage.scrollWidth - stage.clientWidth,
            maxScrollY: stage.scrollHeight - stage.clientHeight,
            labelInView,
          };
        }, labelToCheck);

      const waitFrame = async (page: Page) =>
        page.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));

      // Phone viewport: enlarged horizontal & vertical cues, panning to both ends, and resize to desktop
      {
        const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
        try {
          const page = await context.newPage();
          await page.goto(server.url, { waitUntil: "load" });
          await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
          await page.evaluate((d) => {
            (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = d;
          }, doc);
          await page.evaluate(async () => {
            await document.fonts.ready;
          });
          await waitFrame(page);

          for (const spec of [
            { key: "dock-flow", startLabel: "Dock gate", endLabel: "Morning ferry" },
            { key: "roast-dot", startLabel: "Green beans", endLabel: "Seal bags" },
            { key: "greenhouse-p99", startLabel: "Glasshouse", endLabel: "Shadehouse" },
          ]) {
            await page.evaluate((k) => {
              document
                .querySelector("cc-page")!
                .shadowRoot!.querySelector<HTMLButtonElement>(`[data-cc-visual-key="${k}"] button[data-cc-zoom-visual]`)!
                .click();
            }, spec.key);

            const start = await readCue(page, spec.startLabel);
            expect(start.open).toBe(true);
            expect(start.visible).toBe(true);
            expect(start.outsideStage).toBe(true);
            expect(start.insideDialog).toBe(true);
            expect(start.noCloseOverlap).toBe(true);
            expect(start.overflow).toBe("1");
            expect(start.left).toBe("");
            expect(start.right).toBe("1");
            expect(start.text).toBe("Scroll →");
            expect(start.labelInView).toBe(true);

            await page.evaluate(() => {
              const stage = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>(".cc-lightbox-stage")!;
              stage.scrollLeft = Math.round((stage.scrollWidth - stage.clientWidth) / 2);
            });
            await waitFrame(page);
            const mid = await readCue(page);
            expect(mid.visible).toBe(true);
            expect(mid.left).toBe("1");
            expect(mid.right).toBe("1");
            expect(mid.text).toBe("Scroll ← →");

            await page.evaluate(() => {
              const stage = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>(".cc-lightbox-stage")!;
              stage.scrollLeft = stage.scrollWidth;
            });
            await waitFrame(page);
            const end = await readCue(page, spec.endLabel);
            expect(end.visible).toBe(true);
            expect(end.left).toBe("1");
            expect(end.right).toBe("");
            expect(end.text).toBe("Scroll ←");
            expect(end.labelInView).toBe(true);

            await page.evaluate(() => {
              const stage = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>(".cc-lightbox-stage")!;
              stage.scrollLeft = 0;
            });
            await waitFrame(page);
            const back = await readCue(page, spec.startLabel);
            expect(back.text).toBe("Scroll →");
            expect(back.labelInView).toBe(true);

            await page.keyboard.press("Escape");
            await page.waitForFunction((k) => {
              const root = document.querySelector("cc-page")?.shadowRoot;
              const dialog = root?.querySelector<HTMLDialogElement>("dialog.cc-lightbox");
              const trigger = root?.querySelector<HTMLButtonElement>(`[data-cc-visual-key="${k}"] button[data-cc-zoom-visual]`);
              return Boolean(dialog && !dialog.open && trigger && root?.activeElement === trigger);
            }, spec.key);
          }

          // Vertical-overflow Mermaid TD cues ↓ -> ↑ ↓ -> ↑
          await page.evaluate(() => {
            document
              .querySelector("cc-page")!
              .shadowRoot!.querySelector<HTMLButtonElement>('[data-cc-visual-key="kiln-td"] button[data-cc-zoom-visual]')!
              .click();
          });
          const tdTop = await readCue(page, "Open kiln");
          expect(tdTop.visible).toBe(true);
          expect(tdTop.outsideStage).toBe(true);
          expect(tdTop.down).toBe("1");
          expect(tdTop.up).toBe("");
          expect(tdTop.text).toContain("↓");
          expect(tdTop.text).not.toContain("↑");

          await page.evaluate(() => {
            const stage = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>(".cc-lightbox-stage")!;
            stage.scrollTop = Math.round((stage.scrollHeight - stage.clientHeight) / 2);
          });
          await waitFrame(page);
          const tdMid = await readCue(page);
          expect(tdMid.up).toBe("1");
          expect(tdMid.down).toBe("1");
          expect(tdMid.text).toContain("↑");
          expect(tdMid.text).toContain("↓");

          await page.evaluate(() => {
            const stage = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>(".cc-lightbox-stage")!;
            stage.scrollTop = stage.scrollHeight;
          });
          await waitFrame(page);
          const tdEnd = await readCue(page, "Pack crate");
          expect(tdEnd.up).toBe("1");
          expect(tdEnd.down).toBe("");
          expect(tdEnd.text).toContain("↑");
          expect(tdEnd.text).not.toContain("↓");
          expect(tdEnd.labelInView).toBe(true);

          await page.keyboard.press("Escape");
          await page.waitForFunction(() => {
            const dialog = document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLDialogElement>("dialog.cc-lightbox");
            return Boolean(dialog && !dialog.open);
          });

          // Resize while lightbox is open: phone -> desktop hides cue, back to phone shows cue
          await page.evaluate(() => {
            document
              .querySelector("cc-page")!
              .shadowRoot!.querySelector<HTMLButtonElement>('[data-cc-visual-key="greenhouse-p99"] button[data-cc-zoom-visual]')!
              .click();
          });
          expect((await readCue(page)).text).toBe("Scroll →");
          await page.setViewportSize({ width: 1280, height: 900 });
          await waitFrame(page);
          const resizedWide = await readCue(page);
          expect(resizedWide.visible).toBe(false);
          expect(resizedWide.overflow).toBe("");
          expect(resizedWide.text).toBe("");

          await page.setViewportSize({ width: 390, height: 844 });
          await waitFrame(page);
          const resizedPhone = await readCue(page);
          expect(resizedPhone.visible).toBe(true);
          expect(resizedPhone.text).toBe("Scroll →");

          await page.keyboard.press("Escape");
        } finally {
          await context.close();
        }
      }

      // Desktop viewport: fitting Mermaid, DOT, and chart hide the cue; resizing to phone reveals it
      {
        const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
        try {
          const page = await context.newPage();
          await page.goto(server.url, { waitUntil: "load" });
          await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
          await page.evaluate((d) => {
            (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = d;
          }, doc);
          await page.evaluate(async () => {
            await document.fonts.ready;
          });
          await waitFrame(page);

          for (const key of ["dock-flow", "roast-dot", "greenhouse-p99"]) {
            await page.evaluate((k) => {
              document
                .querySelector("cc-page")!
                .shadowRoot!.querySelector<HTMLButtonElement>(`[data-cc-visual-key="${k}"] button[data-cc-zoom-visual]`)!
                .click();
            }, key);
            const fit = await readCue(page);
            expect(fit.open).toBe(true);
            expect(fit.maxScrollX).toBeLessThanOrEqual(3);
            expect(fit.maxScrollY).toBeLessThanOrEqual(3);
            expect(fit.visible).toBe(false);
            expect(fit.overflow).toBe("");
            expect(fit.text).toBe("");

            if (key === "roast-dot") {
              await page.setViewportSize({ width: 390, height: 844 });
              await waitFrame(page);
              const narrowed = await readCue(page);
              expect(narrowed.visible).toBe(true);
              expect(narrowed.outsideStage).toBe(true);
              expect(narrowed.text).toBe("Scroll →");

              await page.setViewportSize({ width: 1280, height: 900 });
              await waitFrame(page);
              const restored = await readCue(page);
              expect(restored.visible).toBe(false);
              expect(restored.text).toBe("");
            }

            await page.keyboard.press("Escape");
            await page.waitForFunction((k) => {
              const root = document.querySelector("cc-page")?.shadowRoot;
              const dialog = root?.querySelector<HTMLDialogElement>("dialog.cc-lightbox");
              const trigger = root?.querySelector<HTMLButtonElement>(`[data-cc-visual-key="${k}"] button[data-cc-zoom-visual]`);
              return Boolean(dialog && !dialog.open && trigger && root?.activeElement === trigger);
            }, key);
          }
        } finally {
          await context.close();
        }
      }
    },
    30_000,
  );
});
