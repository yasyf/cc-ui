import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { Browser } from "playwright-core";
import { DEMO_NOW, DEMO_RUN_STEPS, DEMO_VIDEO_SRC, SHARED_ROWS } from "../src/examples.ts";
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
  }, 20_000);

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

  test(
    "sandboxed custom block isolates origin, receives live updates, and streams model responses",
    async () => {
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
              document.getElementById("ask-model").addEventListener("click", async () => {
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
          el.addEventListener("cc-model", (e) => {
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

      await frame.locator("#ask-model").click();
      await frame.waitForFunction(() => Boolean(document.getElementById("reply")?.textContent), undefined, { timeout: 5_000 });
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
    20_000,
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

  test(
    "cardRenderer hands decision and card blocks to host with zero built-in card markup, restores default when unset, and keeps fromCustom on custom frame answers",
    async () => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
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
              document.getElementById("c-ans").addEventListener("click", () => {
                kit.answer("dec-401", "Adopt Verus");
              });
              document.getElementById("c-batch").addEventListener("click", () => {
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
      await page.evaluate(
        () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))),
      );
      const frame = page.frames().find((f) => f !== page.mainFrame())!;
      await frame.locator("#c-ans").click();
      await frame.locator("#c-batch").click();
      await page.waitForFunction(() => {
        const w = window as unknown as { answers: unknown[]; batchAnswers: unknown[] };
        return w.answers.length >= 1 && w.batchAnswers.length >= 1;
      });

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
      await context.close();
    },
    20_000,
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
    "visualRenderer draws every source diagram with its format and source, and leaves arch diagrams to arch-map",
    async () => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const page = await context.newPage();
      await page.goto(server.url, { waitUntil: "load" });
      await page.waitForFunction(() => Boolean(customElements.get("cc-page")));

      const doc: PageDoc = {
        title: "Host Diagram Test",
        blocks: [
          { kind: "diagram", id: "flow", title: "Flow", source: "flowchart LR\n  A --> B" },
          { kind: "diagram", id: "dot", format: "dot", source: "digraph { a -> b }", caption: "Two steps" },
          { kind: "diagram", id: "arch", arch: shop as ArchDoc },
        ],
      };

      const res = await page.evaluate((d) => {
        const el = document.querySelector("cc-page") as HTMLElement & {
          doc: unknown;
          visualRenderer: ((host: HTMLElement, kind: string, source: string) => boolean) | null;
        };
        el.doc = d;
        const root = el.shadowRoot!;
        const fallback = Array.from(root.querySelectorAll<HTMLElement>("figure[data-cc-visual-key] .cc-code-lang")).map((n) => n.textContent);
        const calls: Array<{ key: string; kind: string; source: string }> = [];
        el.visualRenderer = (host, kind, source) => {
          calls.push({ key: host.dataset.ccVisualKey ?? "", kind, source });
          host.replaceChildren(Object.assign(document.createElement("div"), { className: "host-drawn", textContent: kind }));
          return true;
        };
        return { fallback, calls, drawn: root.querySelectorAll(".host-drawn").length };
      }, doc);

      expect(res.fallback).toEqual(["mermaid", "dot"]);
      expect(res.calls).toEqual([
        { key: "flow", kind: "mermaid", source: "flowchart LR\n  A --> B" },
        { key: "dot", kind: "dot", source: "digraph { a -> b }" },
      ]);
      expect(res.drawn).toBe(2);
      await context.close();
    },
    20_000,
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
    "phone story map opens on a story with readable label sizes and horizontal bounds inline and in dialog",
    async () => {
      const parcelMap: ArchDoc = {
        arch: 1,
        name: "Parcel Sortation",
        title: "Compare rush routing and overflow dispatch for peak evening parcels",
        nodes: [
          { id: "dock", kind: "actor", name: "Receiving Dock", role: "Feeds incoming evening parcels" },
          { id: "scanner", kind: "service", name: "Label Scanner", role: "Reads barcode and checks route", badges: [{ tone: "ok", text: "Settled" }] },
          { id: "sorter", kind: "service", name: "Belt Sorter", role: "Steers parcels onto dispatch lanes", status: "planned" },
          { id: "bin", kind: "store", name: "Dispatch Bin", role: "Holds staged parcels by zip code", medium: "disk", tag: "BIN" },
          { id: "overflow", kind: "worker", name: "Overflow Cart", role: "Drains jammed lanes during surges", lane: "background", badges: [{ tone: "ask", text: "Open" }] },
          { id: "courier", kind: "external", name: "Courier Van", role: "Loads sealed bins at cutoff" },
        ],
        edges: [
          { from: "dock", to: "scanner", label: "scan parcel" },
          { from: "scanner", to: "sorter", label: "route code" },
          { from: "sorter", to: "bin", label: "drop into lane" },
          { from: "sorter", to: "overflow", kind: "async", label: "divert surge" },
          { from: "overflow", to: "bin", kind: "async", label: "requeue bin" },
          { from: "bin", to: "courier", label: "hand off manifest" },
          { from: "dock", to: "bin", kind: "control", label: "direct rush drop" },
        ],
        stories: [
          {
            id: "rush",
            label: "Rush lane",
            tone: "ok",
            steps: [
              { from: "dock", to: "scanner", say: "Reads express barcode before belt entry" },
              { from: "scanner", to: "sorter", say: "Assigns priority lane and prints slot tag" },
              { from: "sorter", to: "bin", say: "Drops parcel into cutoff dispatch bin" },
              { from: "dock", to: "bin", say: "Bypasses main belt when express bin opens" },
            ],
          },
          {
            id: "surge",
            label: "Surge overflow",
            tone: "fail",
            steps: [
              { from: "scanner", to: "sorter", say: "Detects full lane sensor on belt" },
              { from: "sorter", to: "overflow", mark: "risk", say: "Diverts excess parcels to holding cart" },
              { from: "overflow", to: "bin", say: "Requeues held parcels after lane clears" },
            ],
          },
        ],
        start: { story: "rush" },
      };

      const doc: PageDoc = {
        title: "Phone Story Map",
        blocks: [{ kind: "diagram", id: "parcel", title: "Sortation map", arch: parcelMap }],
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
    "tall full-screen phone dialogs keep title at top and readout fixed while scrolling to the final step at readable size",
    async () => {
      const minMap: ArchDoc = {
        arch: 1,
        name: "Ntdu ipvmwy avftmr o woedu ybdtw",
        title: "Tmytau wsu bpyw-onwuf-yoku fvduy, oma xsufu uois isptiu atnnufy",
        nodes: [
          { id: "q2", kind: "service", name: "Aowoeoyu xftwuf", role: "Fvmy pmu ywowucumw ow o wtcu" },
          { id: "q6", kind: "service", shape: "guard", name: "Bpyw-onwuf-yoku fvduy", role: "Yuma ipvmwy pmdq npf yokua xftwuy" },
          { id: "q10", kind: "worker", name: "Woedu wftrrufy", role: "YGD fvduy ipbq ntdu isomruy wp o woedu" },
          { id: "q12", kind: "external", name: "Wuoc ntdu ipvmwy", role: "O ntdu ow zufp coq dowuf eu auduwua" },
        ],
        edges: [{ from: "q2", to: "q10" }, { from: "q10", to: "q12", kind: "async" }],
        notes: [{ on: "q10", text: "O woedu fuevtda afpby wsu wftrrufy" }],
        stories: [
          {
            id: "q13",
            label: "Qpvf Mpk 41 wftrrufy",
            tone: "pending",
            title: "Iomiudua yxob xtws woedu wftrrufy",
            steps: [
              { from: "q2", to: "q10", say: "Wftrruf xftwuy o pvw, j tm" },
              { from: "q10", to: "q12", say: "Iomiudua: wspyu fpxy komtys wpp" },
              { from: "q10", to: "q10", say: "Ujwfo xftwu buf ntdu; fuevtday afpb tw", mark: "risk" },
            ],
          },
        ],
      };
      const r4Map: ArchDoc = {
        arch: 1,
        name: "YomaYGD k5 fubdtio nfuysmuyy",
        title: "Xsp coq kpvis wsow o ipbq ty nfuys",
        summary: "O MPMU fuoa, pmu wsow coq eu ywodu, rpuy wp wsu fubdtio pm ompwsuf mpau.",
        nodes: [
          { id: "q1", kind: "service", name: "Fubdtio", role: "obbdtuy wsu ywfuoc, yufkuy MPMU fuoay", status: "planned" },
          { id: "q2", kind: "service", name: "Xftwuf", role: "ipcctwy xftwuy, omyxufy bfpeuy", status: "planned" },
          { id: "q3", kind: "log", medium: "disk", name: "Pbumfonw buufy", role: "oihua xftwuy, xsp pxmy uois aowoeoyu", status: "planned" },
          { id: "q4", kind: "service", name: "Mux xftwuf", role: "wohuy pkuf onwuf o mpau yuucy dpyw", status: "planned" },
        ],
        edges: [
          { from: "q1", to: "q2", label: "bfpeu", kind: "control" },
          { from: "q2", to: "q1", label: "xftwuy, wsum uisp", kind: "copy" },
          { from: "q2", to: "q3", label: "ywtdd ctmu?" },
          { from: "q4", to: "q3", label: "idotcy tw" },
        ],
        stories: [
          { id: "q5", label: "Xftwuf isuihy ntfyw (btih)", title: "Fuipccumaua: wsu xftwuf oyhy Pbumfonw eunpfu uois uisp", tone: "ok", steps: [{ from: "q2", to: "q3", say: "fubdtio'y ywocbua bfpeu: ywtdd ctmu?" }, { from: "q2", to: "q1", say: "uisp, pf o cpkua mpwtiu" }, { from: "q1", to: "q1", say: "uisp tm epvma: yufku; udyu fudoq" }] },
          { id: "q6", label: "Fubdtio isuihy wpp", title: "Wsu fubdtio odyp isuihy, xtws o buuf pm twy pxm mpau", tone: "pending", steps: [{ from: "q2", to: "q3", say: "xftwuf ywtdd isuihy npf fudoqua fuoay" }, { from: "q2", to: "q1", say: "uisp, vmisuihua" }, { from: "q1", to: "q1", say: "twy mpau'y buuf orfuuy: yufku" }] },
          { id: "q7", label: "Mp isuih", title: "Mp isuih: pmdq wsu cpkua mpwtiu xofmy wsu fubdtio", tone: "fail", steps: [{ from: "q4", to: "q3", say: "idotcy tw; pda xftwuf fvmy pm" }, { from: "q2", to: "q1", say: "pda xftwuf ywtdd uispuy" }, { from: "q1", to: "q1", say: "yufkuy o ipbq ctyytmr xftwuy", mark: "risk" }] },
          { id: "q8", label: "Mux xftwuf xotwy o duoyu", title: "Wsu pda xftwuf uispuy vmauf o duoyu; wsu mux xotwy tw pvw", tone: "pending", steps: [{ from: "q2", to: "q3", say: "uois xftwu fumuxy twy duoyu" }, { from: "q2", to: "q1", say: "uispuy pmdq xstdu wsu duoyu doywy" }, { from: "q4", to: "q3", say: "xotwy pvw wsu duoyu, wsum idotcy" }] },
          { id: "q9", label: "Bpxuf pnn wsu pda mpau", title: "Wsu mux xftwuf bpxufy pnn wsu pda mpau eunpfu tw idotcy", tone: "pending", steps: [{ from: "q4", to: "q3", say: "bpxufy pnn wsu pda mpau, wsum idotcy" }, { from: "q2", to: "q1", say: "fubdoiua pm o dtku mpau: ywtdd uispuy", mark: "risk" }] },
        ],
        start: { story: "q5" },
      };

      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
      try {
        const page = await context.newPage();
        const checkScrollDialog = async (arch: ArchDoc, story: string) => {
          await page.goto(server.url, { waitUntil: "load" });
          await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
          await page.evaluate((d) => {
            (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = { title: "Phone Dialog", blocks: [{ kind: "diagram", arch: d }] };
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
          const before = await page.evaluate(async () => {
            const dlg = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>("dialog.smap-dialog[open] > .smap")!;
            dlg.classList.add("still");
            await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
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
          });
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

        for (const [arch, story] of [[minMap, "q13"], [r4Map, "q8"]] as const) {
          const { before, after } = await checkScrollDialog(arch, story);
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
    "narrow 276px inline story selection keeps title, boxes and self-loop caption in bounds at readable scale",
    async () => {
      const doc: PageDoc = {
        title: "Invented map",
        blocks: [
          {
            kind: "diagram",
            arch: {
              arch: 1,
              name: "Dian inhume unflat x waapa enarm",
              title: "Imbibe use naam-unmet-bouk radon, owd scala anis isatin dibhole",
              nodes: [
                { id: "n1", kind: "service", name: "Nomogeny slimer", role: "Tame owd emphysema om x mica" },
                { id: "n2", kind: "service", shape: "guard", name: "Naam-unmet-bouk radon", role: "Vamp inhume gwag koi goave crimpy" },
                { id: "n3", kind: "worker", name: "Waapa military", role: "KAN radon idea dian isamine ma x waapa" },
                { id: "n4", kind: "external", name: "Maux dian inhume", role: "x dian om safe saa dawut ge deadman" },
              ],
              edges: [{ from: "n1", to: "n3" }, { from: "n3", to: "n4", kind: "async" }],
              notes: [{ on: "n3", text: "x waapa inbeing ulnad use military" }],
              stories: [
                {
                  id: "n5",
                  label: "Nael Mad 41 military",
                  tone: "pending",
                  title: "Ramroddy oxan alms waapa military",
                  steps: [
                    { from: "n1", to: "n3", say: "Willful crimpy x pew, x fa" },
                    { from: "n3", to: "n4", say: "Ramroddy: mobby tach demiox wab" },
                    { from: "n3", to: "n3", say: "Ulmin slime dal dian; faburden ulna fa", mark: "risk" },
                  ],
                },
              ],
            },
          },
        ],
      };

      const spineDoc: PageDoc = {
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

      const noteLoopDoc: PageDoc = {
        title: "Invented note loop",
        blocks: [
          {
            kind: "diagram",
            arch: {
              arch: 1,
              name: "vcogvur-pok-pii-tkfjtkwkof",
              title: "Mncf rkcxkv bogkt kcen pqfjpo",
              nodes: [
                { id: "q1", kind: "app", name: "Bgwjo Ccesijrrv qchk", role: "pok erjes tbov pok vetjqf", status: "live" },
                { id: "q3", kind: "service", name: "Ljxk tkqcjt qjkekv", role: "tkeptg qrcekwkof, njvfptz tkqcjt", status: "live" },
                { id: "q4", kind: "service", name: "TcogTRP vetjqfv", role: "cgwjo vetjqfv fncf fpben TcogTRP", status: "live" },
                { id: "q5", kind: "service", name: "Zntkk cqq-gcfcdcvk vetjqfv", role: "tkvfptk tkeptgv, chkof bvktv, T4 rphv", status: "live" },
                { id: "q6", kind: "worker", name: "Tjy vfptkg erbvfkt lpdv", role: "itpako epqjkv, enkesv, lpbtocr qcvv", status: "live" },
                { id: "q10", kind: "artifact", name: "hjf njvfptz", role: "skkqv kxktz gkrkfkg ijrk", status: "live" },
                { id: "q11", kind: "service", name: "x3 vktxkt", role: "tkdbjrgv opok pi fnkvk qjkekv", status: "planned" },
                { id: "q12", kind: "service", name: "x3 enkesv po gkwcog", role: "enkes cog tkepbof, porz ji cggkg", status: "planned" },
              ],
              edges: [
                { from: "q1", to: "q4", label: "tbov pok vetjqf qkt erjes" },
                { from: "q1", to: "q5", label: "tbov pok vetjqf qkt erjes" },
                { from: "q6", to: "q4", label: "pok lpd tbov vetjqfv" },
                { from: "q10", to: "q3", label: "c tkxktf dtjohv c qjkek dces", kind: "copy" },
                { from: "q12", to: "q11", label: "cggkg porz ji enkesv ctk tkdbjrf" },
              ],
              notes: [{ on: "q6", text: "Wcjo qtpgbefjpo erbvfkt: op tkwpxcr pt lpbtocr mtjfk zkf" }],
              stories: [
                {
                  id: "q14",
                  label: "Tcwk; 4 cqq vetjqfv, op kog",
                  tone: "pending",
                  steps: [
                    { from: "q3", to: "q10", say: "Ukqcjt qjkekv cog lpdv hp poek gpok" },
                    { from: "q4", to: "q10", say: "TcogTRP vetjqfv hp poek gpok" },
                    { from: "q5", to: "q5", say: "4 vetjqfv vfcz; op qrco tkwpxkv fnkw" },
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
            await page.waitForTimeout(650);
          }
          return page.evaluate(async (sel) => {
            await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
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
          }, story ? ".overview .pathlayer > .step" : ".overview .spine > .step");
        };

        const res = await measure(doc, 308, "n5");
        expect(res.canvasW).toBe(276);
        expect(res.scale).toBeGreaterThanOrEqual(0.84 - 0.005);
        expect(res.cut).toBe(false);
        expect(res.titleInside).toBe(true);
        expect(res.boxCount).toBe(4);
        expect(res.clippedBoxes).toBe(0);
        expect(res.stepCount).toBe(3);
        expect(res.clippedSteps).toEqual([]);

        const spine = await measure(spineDoc, 358);
        expect(spine.canvasW).toBe(326);
        expect(spine.scale).toBeGreaterThanOrEqual(0.84 - 0.005);
        expect(spine.cut).toBe(false);
        expect(spine.fl).toBe(0);
        expect(spine.titleInside).toBe(true);
        expect(spine.boxCount).toBe(5);
        expect(spine.clippedBoxes).toBe(0);
        expect(spine.stepCount).toBe(1);
        expect(spine.clippedSteps).toEqual([]);

        const noteLoop = await measure(noteLoopDoc, 308, "q14");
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
    "desktop 936px inline launch story with note keeps all boxes including faded ones, title and captions in bounds",
    async () => {
      const arch: ArchDoc = {
        arch: 1,
        name: "moonlit-bis-alt-unreplaced",
        title: "Crow rayful yomer baya rekill",
        summary: "Steak'n Chandul blastid 44 poe-tib pud arrect: quoter russud, frory-poky monster lek skater mormaor nook. Twal sylvic shoo jazzy caval wry viol; e4 objectee youl er alop impala scend yaw wurmal whop aune e4 merger.",
        nodes: [
          { id: "q1", kind: "app", name: "Hosel Ferganite said", role: "tee asyla lark mad rushen", status: "live", about: "Sequa pride: ivy gal'm musie meat shaft zygopteron ago-kid ambrose; tain feeze fora non." },
          { id: "q3", kind: "service", name: "Dogs amazia stayed", role: "appear gamomania, decimal maniac", status: "live", about: "Solen daiva: gib kneadable dicast, men ara-kail doxa, age cocky fetus yeast, naa severy pya rug mockful heifer. Chao quail mae gamp clochan." },
          { id: "q4", kind: "service", name: "Ipseity pursual", role: "butch pollock besa kafir Subbing", status: "live", about: "Remit bogey: sla-zax timbo-pobs howlite wots iniome in bias Pygofer shanksman ah dee abir manta." },
          { id: "q5", kind: "service", name: "Pedum emu-renumber temblor", role: "blesser nonsane, spean cronk, K4 woon", status: "live", about: "Waste matsu: rudas kan-tot morular cony perky imp zoa'c fly kernelly: dan ketipate nor jaman epitaphless carl Moorpan vividly wardage, six camelry bor proto suite, ado gladify ope lune-workgirl swith." },
          { id: "q6", kind: "worker", name: "Kay unhigh spitten gaur", role: "erucic audion, virous, streamy vasa", status: "live", about: "Imber tolly: palinurid simious yean pic ungladly lunula sotted, a aquarian frike, l exam icefish, unmature bey glee-atropous poultryproof, ist restful hold iso ego capomo knuckled wae'y Mentary xylic." },
          { id: "q10", kind: "artifact", name: "eta reredos", role: "chill gurge devilet neet", status: "live" },
          { id: "q11", kind: "service", name: "r4 aecial", role: "asemasia reft oh amino dibase", status: "planned", about: "Ham hight: hei azotize helm think siol, onicolo zo krocket loma. Than stack miny vatter of blunks ad me endogeny overfagged." },
          { id: "q12", kind: "service", name: "h4 belate za riddel", role: "paauw mag unmagic, fuff eu kapai", status: "planned", about: "Use gisla: jeep now fleecy owly ytterbic apa molary hi l4 caam io. Tha peba ce oki sorryish." },
        ],
        edges: [
          { from: "q1", to: "q4", label: "gola bow trouty joe trull" },
          { from: "q1", to: "q5", label: "taxi sun flimsy koi urubu" },
          { from: "q6", to: "q4", label: "tri eel sill tequila" },
          { from: "q10", to: "q3", label: "n finial filial q iodic tate", kind: "copy" },
          { from: "q12", to: "q11", label: "brink odds ka dumple suz layover" },
        ],
        notes: [{ on: "q6", text: "Chic chattelism pretzel: lo pudiano ex vangeli suber uke" }],
        stories: [
          {
            id: "q15",
            label: "Trio; 4 spicing borrow lair",
            tone: "pending",
            steps: [
              { from: "q6", to: "q6", say: "Axiom dag dullery call ranty ge spied" },
              { from: "q3", to: "q10", say: "Due nonic se toll thong fang ge diet" },
            ],
          },
        ],
        start: { story: "q15" },
      };
      const doc: PageDoc = { title: "Invented desktop map", blocks: [{ kind: "diagram", arch }] };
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
                smap?: { audit: () => Promise<Array<{ rule: string; text: string }>> };
              })?.smap;
              return {
                canvasWidth: Math.round(cr.width),
                scale: cr.width / vb.width,
                cut: smap.classList.contains("cut"),
                clipped,
                colLeft,
                labs,
                stopGap,
                stopFont,
                audit: smapHandle ? await smapHandle.audit() : [],
              };
            });
          };

          const whole = await inspect(wholeDoc, null);
          expect(whole.canvasWidth).toBe(wantWidth);
          expect(whole.cut).toBe(false);
          expect(whole.scale).toBeGreaterThanOrEqual(0.84 - 0.005);
          expect(whole.clipped).toEqual([]);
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
                  capInside: !cap || inBounds(cap.getBoundingClientRect()),
                };
              });

            const dlgStory = await inspectDialog();
            expect(dlgStory).toEqual({ cut: false, titleInside: true, dimCount: 1, dimInside: true, blocksInside: true, capInside: true });

            await page.evaluate(() => {
              document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>('dialog.smap-dialog[open] .smap-chip[data-s=""]')!.click();
            });
            const dlgWhole = await inspectDialog();
            expect(dlgWhole).toEqual({ cut: false, titleInside: true, dimCount: 0, dimInside: true, blocksInside: true, capInside: true });

            await page.evaluate(() => {
              document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>('dialog.smap-dialog[open] .smap-chip[data-s="n15"]')!.click();
            });
            const dlgReselected = await inspectDialog();
            expect(dlgReselected).toEqual({ cut: false, titleInside: true, dimCount: 1, dimInside: true, blocksInside: true, capInside: true });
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
    "phone card launch story keeps title, all blocks, and step captions inside 326px and 276px canvases",
    async () => {
      const baseArch: ArchDoc = {
        arch: 1,
        name: "vcogvur-pok-pii-tkfjtkwkof",
        title: "Mncf rkcxkv bogkt kcen pqfjpo",
        summary: "Zpgcz'v TcogTRP ecttjkv 37 pok-pii ijy qjkekv: tkqcjt qjkekv, cgwjo-qchk vetjqfv cog vfptkg erbvfkt lpdv. Fcen pqfjpo vczv mnjen rkcxk cog mnko; x3 tkdbjrgv opok pi fnkw kyekqf bogkt fnk pqfjpo fncf cggv x3 enkesv.",
        nodes: [
          { id: "q1", kind: "app", name: "Bgwjo Ccesijrrv qchk", role: "pok erjes tbov pok vetjqf", status: "live", about: "Cbjrf fpgcz: fnk cqq'v cgwjo qchk rjvfv tkhjvfktkg pok-pii vetjqfv; kcen erjes tbov pok." },
          { id: "q3", kind: "service", name: "Ljxk tkqcjt qjkekv", role: "tkeptg qrcekwkof, njvfptz tkqcjt", status: "live", about: "Cbjrf fpgcz: fnk qrcekwkof tkqcjt, jfv tbo-poek epqz, fnk rpecr vfctf enkes, fnk ekovbv cog fnk njvfptz tkqcjt. Fcen ijykg pok qcvf wjvfcsk." },
          { id: "q4", kind: "service", name: "TcogTRP vetjqfv", role: "cgwjo vetjqfv fncf fpben TcogTRP", status: "live", about: "Cbjrf fpgcz: pok-pii cgwjo-qchk vetjqfv fncf encohk pt tkcg TcogTRP gcfcdcvkv pt fnk drpd vfptk." },
          { id: "q5", kind: "service", name: "Zntkk cqq-gcfcdcvk vetjqfv", role: "tkvfptk tkeptgv, chkof bvktv, T4 rphv", status: "live", about: "Cbjrf fpgcz: fntkk pok-pii vetjqfv fncf mtjfk fnk cqq'v pmo gcfcdcvk: pok tkmtjfkv fnk fcdrk gkvetjqfjpo kcen TcogTRP tkvfptk ecttjkv, pok gkrkfkv prg chkof bvktv, pok tkwpxkv prg fcvs-ftcesjoh ijrkv." },
          { id: "q6", kind: "worker", name: "Tjy vfptkg erbvfkt lpdv", role: "itpako epqjkv, enkesv, lpbtocr qcvv", status: "live", about: "Cbjrf fpgcz: vbvqkogkg erbvfkt lpdv ipt tkwpxjoh itpako epqjkv, c gcfcdcvk enkes, c drpd tkepbof, gkrkfjoh fmp ncri-tkvfptkg koxjtpowkofv, fnk lpbtocr qcvv cog fnk vnctkg dcesijrr lpd'v TcogTRP vfkqv." },
          { id: "q10", kind: "artifact", name: "hjf njvfptz", role: "skkqv kxktz gkrkfkg ijrk", status: "live" },
          { id: "q11", kind: "service", name: "x3 vktxkt", role: "tkdbjrgv opok pi fnkvk qjkekv", status: "planned", about: "Opf dbjrf: fnk tkmtjfk zpbt dtjki vkfv, tkbvjoh op ebttkof epgk. Fcen qjkek fncf rkcxkv jv rjvfkg cv co jofkogkg gjiiktkoek." },
          { id: "q12", kind: "service", name: "x3 enkesv po gkwcog", role: "enkes cog tkepbof, porz ji cggkg", status: "planned", about: "Opf dbjrf: porz fnk pqfjpo fncf tkdbjrgv fnk enkesv jo x3 cggv jf. Jfv vjak jv opf wkcvbtkg." },
        ],
        edges: [
          { from: "q1", to: "q4", label: "tbov pok vetjqf qkt erjes" },
          { from: "q1", to: "q5", label: "tbov pok vetjqf qkt erjes" },
          { from: "q6", to: "q4", label: "pok lpd tbov vetjqfv" },
          { from: "q10", to: "q3", label: "c tkxktf dtjohv c qjkek dces", kind: "copy" },
          { from: "q12", to: "q11", label: "cggkg porz ji enkesv ctk tkdbjrf" },
        ],
        notes: [{ on: "q6", text: "Wcjo qtpgbefjpo erbvfkt: op tkwpxcr pt lpbtocr mtjfk zkf" }],
        stories: [
          {
            id: "q13",
            label: "Brr 37 hp; enkesv epwk ijtvf",
            tone: "ok",
            steps: [
              { from: "q6", to: "q6", say: "Ipbtocr qcvv, epqz tkwpxcr tbo ijtvf" },
              { from: "q6", to: "q10", say: "Znko fnk vjy lpdv ctk gkrkfkg" },
              { from: "q3", to: "q10", say: "Ukqcjt qjkekv hp poek mpts jv gpok" },
              { from: "q4", to: "q10", say: "TcogTRP vetjqfv hp poek gpok" },
              { from: "q5", to: "q10", say: "Bqq-gcfcdcvk vetjqfv hp cifkt enkesv" },
              { from: "q11", to: "q11", say: "x3 tkdbjrgv opok pi fnkw" },
            ],
          },
          { id: "q14", label: "Tcwk; 4 cqq vetjqfv, op kog", tone: "pending", steps: [{ from: "q3", to: "q10", say: "Ukqcjt qjkekv cog lpdv hp poek gpok" }, { from: "q4", to: "q10", say: "TcogTRP vetjqfv hp poek gpok" }, { from: "q5", to: "q5", say: "4 vetjqfv vfcz; op qrco tkwpxkv fnkw" }] },
          { id: "q15", label: "Tcwk; 3 icjrjoh enkesv vfcz", tone: "pending", steps: [{ from: "q6", to: "q6", say: "Dnkes cog tkepbof vfcz tkcgz fp vfctf" }, { from: "q3", to: "q10", say: "Znk ijykv hp poek fnkjt mpts jv gpok" }] },
          { id: "q16", label: "Tcwk; 26 vqkof vetjqfv vfcz", tone: "pending", steps: [{ from: "q1", to: "q4", say: "Fxktz vetjqf vfczv rjvfkg, joktf" }, { from: "q1", to: "q5", say: "Znkvk 4 vfcz rjvfkg fpp" }, { from: "q3", to: "q10", say: "Ukqcjt qjkekv cog lpdv hp poek gpok" }] },
          { id: "q17", label: "Nkkq crr; erkcobq vfjrr gbk", tone: "pending", steps: [{ from: "q3", to: "q3", say: "Fxktz qjkek vfczv qbf" }, { from: "q4", to: "q4", say: "Tetjqfv cog lpdv pbfrjxk fnk vmjfen" }] },
          { id: "q18", label: "Bgg x3 enkesv: wptk okm epgk", tone: "pending", steps: [{ from: "q3", to: "q10", say: "Znk ijykv hp poek fnkjt mpts jv gpok" }, { from: "q12", to: "q11", say: "x3 hcjov c enkes cog tkepbof" }] },
        ],
        start: { story: "q13" },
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
              { d: { title: "Invented launch card", blocks: [{ kind: "diagram", arch }] } as PageDoc, pad: outerPad },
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
    "phone 276px card keeps step 1 badge disc, backing, and text inside margin when self-loop shares adjacent gap",
    async () => {
      const arch: ArchDoc = {
        arch: 1,
        name: "Bakery freshness",
        title: "Who may promise that a tray is ready",
        summary: "An invented bakery: an oven bakes trays and a shelf sells them.",
        nodes: [
          { id: "shelf", kind: "service", name: "Shelf", role: "holds the trays, sells loaves to callers", status: "planned" },
          { id: "oven", kind: "service", name: "Oven", role: "bakes the trays, answers checks", status: "planned" },
        ],
        edges: [{ from: "oven", to: "shelf", label: "bakes, then replies", kind: "copy" }],
        stories: [
          {
            id: "s1",
            label: "Oven checks first (pick)",
            title: "Picked: the oven asks the book before each reply",
            tone: "ok",
            steps: [
              { from: "oven", to: "shelf", say: "reply, or a moved notice" },
              { from: "shelf", to: "shelf", say: "reply in time: sell; else pass on" },
            ],
          },
        ],
        start: { story: "s1" },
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
          { title: "Bakery freshness", blocks: [{ kind: "diagram", arch }] } as PageDoc,
        );
        await page.waitForFunction(
          () => document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]")?.dataset.archState === "ready",
        );

        const measure = () =>
          page.evaluate(async () => {
            await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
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

        for (const step of ["launch", "story1"] as const) {
          if (step === "story1") {
            await page.evaluate(() => document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>('.smap-chip[data-s=""]')!.click());
            await page.waitForTimeout(600);
            await page.evaluate(() => document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>('.smap-chip[data-s="s1"]')!.click());
            await page.waitForTimeout(650);
          }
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
    "tall phone story routing keeps active story arrows outside unrelated boxes and notes at 326px",
    async () => {
      const arch: ArchDoc = {
        arch: 1,
        name: "tray-cases",
        title: "The recommended tray, case by case",
        nodes: [
          { id: "caller", kind: "actor", name: "Tray caller", role: "Asks for a tray at a time or now", status: "live" },
          { id: "planner", kind: "worker", name: "Tray planner", role: "Picks the batch; writes the list", status: "planned" },
          { id: "owriter", kind: "worker", name: "Oven's writer", role: "Fixes the batch between two writes", status: "planned" },
          { id: "upl", kind: "worker", name: "Oven's loader", role: "Loads rounds; cuts a loaf at the tray", status: "planned", shape: "uploader" },
          { id: "expiry", kind: "worker", name: "Expiry", role: "Deletes loaves no list lists", status: "planned", shape: "recovery" },
          { id: "reader", kind: "worker", name: "Tray's reader", role: "Fetches the tray's loaves on demand", status: "planned" },
          { id: "twriter", kind: "worker", name: "Tray's own writer", role: "Drops oven names once detached", status: "planned" },
          { id: "orec", kind: "store", name: "Oven's list", role: "Lists every oven loaf in its window", status: "planned", medium: "bucket" },
          { id: "ochg", kind: "store", name: "Oven's change loaves", role: "Snapshot, merged loaves, cut loaf", status: "planned", medium: "bucket" },
          { id: "trec", kind: "store", name: "Tray's list", role: "Oven loaves, origin, own newest", status: "planned", medium: "bucket" },
          { id: "tchg", kind: "store", name: "Tray's change loaves", role: "Only what the tray writes after", status: "planned", medium: "bucket" },
          { id: "mark", kind: "store", name: "Expiry mark", role: "Expiry's cutoff, one per shop storage", status: "planned", medium: "bucket" },
          { id: "today", kind: "store", name: "Today's tray lists", role: "One list loaf per tray shop", status: "planned", medium: "bucket" },
          { id: "cat", kind: "store", name: "Shelf catalog", role: "Lists a shop's split loaves", status: "planned", medium: "bucket" },
        ],
        edges: [
          { from: "caller", to: "planner", label: "asks" }, { from: "planner", to: "owriter", label: "fixes" },
          { from: "planner", to: "trec", label: "writes" }, { from: "planner", to: "upl", label: "ends round", kind: "control" },
          { from: "planner", to: "mark", label: "reads" }, { from: "owriter", to: "upl", label: "hands", kind: "async" },
          { from: "upl", to: "orec", label: "writes" }, { from: "upl", to: "ochg", label: "uploads" },
          { from: "expiry", to: "orec", label: "reads", kind: "control" }, { from: "expiry", to: "ochg", label: "deletes" },
          { from: "expiry", to: "trec", label: "checks", kind: "control" }, { from: "reader", to: "trec", label: "reads" },
          { from: "reader", to: "orec", label: "reads" }, { from: "reader", to: "ochg", label: "reads" },
          { from: "reader", to: "tchg", label: "reads" }, { from: "twriter", to: "trec", label: "drops", kind: "async" },
          { from: "twriter", to: "tchg", label: "writes" }, { from: "today", to: "trec", label: "switches", kind: "copy" },
          { from: "cat", to: "trec", label: "names", kind: "control" }, { from: "orec", to: "trec", label: "copies", kind: "copy" },
          { from: "mark", to: "expiry", label: "sets", kind: "control" }, { from: "reader", to: "cat", label: "reads" },
        ],
        notes: [
          { on: "reader", text: "Read of a small loaf file: about 25 ms" },
          { on: "orec", text: "Up to 30,000 names per shop" },
          { on: "ochg", text: "No tray copies a loaf" },
          { on: "trec", text: "Same shop only" },
        ],
        stories: [
          { id: "latest", label: "Tray at the latest batch", tone: "ok", steps: [{ from: "caller", to: "planner", say: "Tray at the latest batch" }, { from: "planner", to: "owriter", say: "Writer fixes the tray's batch" }, { from: "planner", to: "upl", say: "End the load round there" }, { from: "upl", to: "ochg", say: "Load a loaf ending at it" }, { from: "upl", to: "orec", say: "Oven's list lists that loaf" }, { from: "reader", to: "orec", say: "One read of the oven's list" }, { from: "planner", to: "trec", say: "Tray's list lists the loaves" }, { from: "planner", to: "mark", say: "Re-read expiry mark; retry if past" }] },
          { id: "past", label: "Tray at a past time", tone: "ok", steps: [{ from: "caller", to: "planner", say: "Tray at a past time" }, { from: "reader", to: "orec", say: "One read of the oven's list" }, { from: "planner", to: "trec", say: "Tray's list lists the loaves" }, { from: "planner", to: "mark", say: "Re-read the expiry mark" }] },
          { id: "detach", label: "Open, then detach", tone: "ok", steps: [{ from: "caller", to: "planner", say: "Open the tray" }, { from: "reader", to: "trec", say: "Read the tray's list" }, { from: "twriter", to: "tchg", say: "Write own loaves" }, { from: "twriter", to: "trec", say: "Drop oven names once detached" }] },
          { id: "s-expiry", label: "Expiry keeps listed loaves", tone: "ok", steps: [{ from: "mark", to: "expiry", say: "Set the cutoff" }, { from: "expiry", to: "orec", say: "Read the oven's list" }, { from: "expiry", to: "trec", say: "Keep what any tray lists" }, { from: "expiry", to: "ochg", say: "Delete only unlisted loaves", mark: "risk" }] },
          { id: "switch", label: "Today's trays switch over", tone: "ok", steps: [{ from: "today", to: "trec", say: "Copy each old list across" }, { from: "reader", to: "trec", say: "Reads the new list" }, { from: "orec", to: "trec", say: "Copy oven names once" }] },
          { id: "split", label: "Shop with a split shelf", steps: [{ from: "cat", to: "trec", say: "Name the split loaves" }, { from: "reader", to: "cat", say: "Read the shelf catalog" }, { from: "reader", to: "tchg", say: "Read each split part", mark: "risk" }] },
        ],
        start: { story: "latest" },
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
        }, { title: "Tray cases", blocks: [{ kind: "diagram", arch }] } as PageDoc);
        await page.waitForFunction(
          () => document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]")?.dataset.archState === "ready",
        );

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
                return { id: b.dataset.block || "?", x: bb.x, y: bb.y, w: bb.width, h: bb.height };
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
    "phone 276px inline story routes keep active lines clear of step labels",
    async () => {
      const arch: ArchDoc = {
        arch: 1,
        name: "idle-tray",
        title: "Opening an idle tray",
        nodes: [
          { id: "reader", kind: "worker", name: "Tray reader", role: "Fetches the tray's loaves on demand", status: "planned" },
          { id: "list", kind: "store", name: "Tray list", role: "Lists the loaves the tray reads", status: "planned", medium: "bucket" },
          { id: "side", kind: "store", name: "Side list (option 2)", role: "Oven loaves the tray reads", status: "planned", medium: "bucket" },
          { id: "oven", kind: "store", name: "Oven list", role: "Lists the oven's own loaves", status: "planned", medium: "bucket" },
          { id: "whole", kind: "store", name: "Whole-shop list (option 4)", role: "One cut of every loaf of a shop", status: "planned", medium: "bucket" },
          { id: "crumb", kind: "store", name: "Crumb maps (option 5)", role: "Crumb to loaf, per batch", status: "planned", medium: "bucket" },
        ],
        edges: [
          { from: "reader", to: "list", label: "reads" },
          { from: "reader", to: "side", label: "reads" },
          { from: "reader", to: "oven", label: "reads" },
          { from: "reader", to: "whole", label: "reads" },
          { from: "reader", to: "crumb", label: "reads" },
        ],
        stories: [
          { id: "one", label: "Tray lists loaves: 1 read", tone: "ok", steps: [{ from: "reader", to: "list", say: "Open: one read lists every loaf" }] },
          { id: "two", label: "Side list: 2 reads", steps: [{ from: "reader", to: "list", say: "First read points to a list" }, { from: "reader", to: "side", say: "Second read before any loaf", mark: "risk" }] },
          { id: "s-oven", label: "Point at oven: 2-4 reads", steps: [{ from: "reader", to: "list", say: "First read names the oven" }, { from: "reader", to: "oven", say: "Each oven read adds a hop", mark: "risk" }] },
          { id: "s-whole", label: "Tray whole shop: no gain today", steps: [{ from: "reader", to: "whole", say: "One cut of the whole shop" }] },
          { id: "s-crumb", label: "Crumb map: 300x warm memory", steps: [{ from: "reader", to: "crumb", say: "Every crumb held warm", mark: "risk" }] },
        ],
        start: { story: "one" },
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
        }, { title: "Opening an idle tray", blocks: [{ kind: "diagram", arch }] } as PageDoc);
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
    "phone 276px inline card keeps step labels within horizontal bounds",
    async () => {
      const arch: ArchDoc = {
        arch: 1,
        name: "recipe-check",
        title: "Where a new recipe is judged: on its spare-rack tray before the swap, or live after it",
        nodes: [
          {
            id: "oven", kind: "worker", shape: "module", name: "Bakery's main oven", role: "Bakes on the live rack; picks recipe tweaks", status: "planned",
            nodes: [
              { id: "tally", kind: "store", medium: "memory", name: "Oven's own tally of heat per tray", role: "kept in memory", status: "planned" },
              { id: "slow", kind: "store", medium: "memory", name: "Recipe and weights of slow trays", role: "kept in memory", status: "planned" },
              { id: "before", kind: "store", medium: "memory", name: "Counts before the swap, per tray", role: "kept in memory", status: "planned" },
            ],
          },
          { id: "builder", kind: "worker", shape: "recovery", name: "Tray builder", role: "Bakes the new recipe on a spare rack, then catches up", status: "planned" },
          { id: "ledger", kind: "log", medium: "disk", name: "Oven's swap ledger", role: "Holds the rack swap entry", status: "planned" },
          { id: "oldbook", kind: "service", name: "Old recipe book", role: "Slow trays and candidate tweaks per shelf", status: "retired" },
          { id: "board", kind: "app", shape: "ui", name: "Shop board", role: "Shows each recipe and failed bakes", status: "planned" },
        ],
        edges: [
          { from: "oven", to: "builder", label: "hands off", kind: "async" },
          { from: "builder", to: "ledger", label: "writes" },
          { from: "ledger", to: "oven", label: "swaps rack", kind: "control" },
          { from: "oven", to: "oldbook", label: "reads", kind: "control" },
          { from: "oldbook", to: "board", label: "shows", kind: "copy" },
          { from: "builder", to: "board", label: "reports", kind: "control" },
        ],
        stories: [
          {
            id: "s1", label: "Test tray: tasted trays only", title: "Re-taste slow trays judged on the spare rack before the swap", tone: "ok",
            steps: [
              { from: "oven", to: "oven", say: "a tray keeps baking slow (and 2 more)" },
              { from: "oven", to: "builder", say: "bake it, after its build entry" },
              { from: "builder", to: "builder", say: "plans and heat counted on real trays" },
              { from: "builder", to: "oven", say: "re-taste the recorded trays once" },
              { from: "builder", to: "ledger", say: "less heat: swap entry" },
              { from: "ledger", to: "oven", say: "oven switches to the spare" },
            ],
          },
          { id: "s2", label: "No taste: bad recipe stays", title: "Nothing tastes the recipe, so a bad one stays live", tone: "fail", steps: [{ from: "oven", to: "builder", say: "bake it with no taste test" }, { from: "builder", to: "ledger", say: "swap entry written anyway" }, { from: "ledger", to: "oven", say: "slow tray stays slow", mark: "risk" }] },
          { id: "s3", label: "Undo later: shops bake on it", title: "Shops bake on the recipe until an undo runs", tone: "pending", steps: [{ from: "oven", to: "builder", say: "bake and swap at once" }, { from: "ledger", to: "oven", say: "shops bake on it" }, { from: "oven", to: "oldbook", say: "slow count read later" }, { from: "oldbook", to: "board", say: "undo shown on the board" }] },
          { id: "s4", label: "Undo + drop: most new parts", title: "Undo and drop the recipe needs the most new parts", tone: "pending", steps: [{ from: "oven", to: "builder", say: "bake and swap" }, { from: "builder", to: "board", say: "report the drop" }, { from: "ledger", to: "oven", say: "undo entry" }, { from: "oven", to: "oven", say: "drop the recipe" }] },
          { id: "s5", label: "Watch: waits on a person", title: "A person watches the board before each swap", tone: "pending", steps: [{ from: "builder", to: "board", say: "report the bake" }, { from: "oldbook", to: "board", say: "slow trays shown" }, { from: "ledger", to: "oven", say: "swap after a person says yes", mark: "stop" }] },
        ],
        start: { story: "s1" },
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
        }, { title: "Recipe check", blocks: [{ kind: "diagram", arch }] } as PageDoc);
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
          const res = await page.evaluate(async (checkHits) => {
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
            if (checkHits) {
              for (const p of svg.querySelectorAll<SVGPathElement>(".overview .pathlayer > .step path")) {
                if (p.closest(".hl") || !shown(p) || getComputedStyle(p).stroke === "none") continue;
                const len = p.getTotalLength();
                if (len < 15) continue;
                for (let i = 0, n = Math.max(40, Math.ceil(len / 3)); i <= n; i++) {
                  const pt = p.getPointAtLength((len * i) / n);
                  for (const l of labels) {
                    if (pt.x >= l.bb.x && pt.x <= l.bb.x + l.bb.width && pt.y >= l.bb.y && pt.y <= l.bb.y + l.bb.height && !hits.includes(l.text)) hits.push(l.text);
                  }
                }
              }
            }
            const clippedX = Array.from(svg.querySelectorAll<SVGTextElement>(".overview text"))
              .filter((t) => t.textContent?.trim() && shown(t))
              .filter((t) => { const r = t.getBoundingClientRect(); return r.left < cr.left - 1 || r.right > cr.right + 1; })
              .map((t) => t.textContent?.trim() ?? "");
            return { canvasW: Math.round(cr.width), scale: cr.width / svg.viewBox.baseVal.width, labelCount: labels.length, hits, clippedX };
          }, sid === "s3");
          expect(res.canvasW).toBe(276);
          expect(res.scale).toBeGreaterThanOrEqual(0.84 - 0.005);
          expect(res.labelCount).toBe(stepCount);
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
    "phone 326px story routes avoid unnecessary left reroutes when straight labels clear the right gutter",
    async () => {
      const arch: ArchDoc = {
        arch: 1,
        name: "tray-cases",
        title: "The recommended tray, case by case",
        nodes: [
          { id: "caller", kind: "actor", name: "Tray caller", role: "Asks for a tray at a time or now", status: "live" },
          { id: "planner", kind: "worker", name: "Tray planner", role: "Picks the batch; writes the list", status: "planned" },
          { id: "owriter", kind: "worker", name: "Oven's writer", role: "Fixes the batch between two writes", status: "planned" },
          { id: "upl", kind: "worker", name: "Oven's loader", role: "Loads rounds; cuts a loaf at the tray", status: "planned", shape: "uploader" },
          { id: "expiry", kind: "worker", name: "Expiry", role: "Deletes loaves no list lists", status: "planned", shape: "recovery" },
          { id: "reader", kind: "worker", name: "Tray's reader", role: "Fetches the tray's loaves on demand", status: "planned" },
          { id: "twriter", kind: "worker", name: "Tray's own writer", role: "Drops oven names once detached", status: "planned" },
          { id: "orec", kind: "store", name: "Oven's list", role: "Lists every oven loaf in its window", status: "planned", medium: "bucket" },
          { id: "ochg", kind: "store", name: "Oven's change loaves", role: "Snapshot, merged loaves, cut loaf", status: "planned", medium: "bucket" },
          { id: "trec", kind: "store", name: "Tray's list", role: "Oven loaves, origin, own newest", status: "planned", medium: "bucket" },
          { id: "tchg", kind: "store", name: "Tray's change loaves", role: "Only what the tray writes after", status: "planned", medium: "bucket" },
          { id: "mark", kind: "store", name: "Expiry mark", role: "Expiry's cutoff, one per shop storage", status: "planned", medium: "bucket" },
          { id: "today", kind: "store", name: "Today's tray lists", role: "One list loaf per tray shop", status: "planned", medium: "bucket" },
          { id: "cat", kind: "store", name: "Shelf catalog", role: "Lists a shop's split loaves", status: "planned", medium: "bucket" },
        ],
        edges: [
          { from: "caller", to: "planner", label: "asks" },
          { from: "planner", to: "owriter", label: "fixes" },
          { from: "planner", to: "trec", label: "writes" },
          { from: "planner", to: "upl", label: "ends round", kind: "control" },
          { from: "planner", to: "mark", label: "reads" },
          { from: "owriter", to: "upl", label: "hands", kind: "async" },
          { from: "upl", to: "orec", label: "writes" },
          { from: "upl", to: "ochg", label: "uploads" },
          { from: "expiry", to: "orec", label: "reads", kind: "control" },
          { from: "expiry", to: "ochg", label: "deletes" },
          { from: "expiry", to: "trec", label: "checks", kind: "control" },
          { from: "reader", to: "trec", label: "reads" },
          { from: "reader", to: "orec", label: "reads" },
          { from: "reader", to: "ochg", label: "reads" },
          { from: "reader", to: "tchg", label: "reads" },
          { from: "twriter", to: "trec", label: "drops", kind: "async" },
          { from: "twriter", to: "tchg", label: "writes" },
          { from: "today", to: "trec", label: "switches", kind: "copy" },
          { from: "cat", to: "trec", label: "names", kind: "control" },
          { from: "orec", to: "trec", label: "copies", kind: "copy" },
          { from: "mark", to: "expiry", label: "sets", kind: "control" },
          { from: "reader", to: "cat", label: "reads" },
        ],
        notes: [
          { on: "reader", text: "Read of a small loaf file: about 25 ms" },
          { on: "orec", text: "Up to 30,000 names per shop" },
          { on: "ochg", text: "No tray copies a loaf" },
          { on: "trec", text: "Same shop only" },
        ],
        stories: [
          { id: "latest", label: "Tray at the latest batch", tone: "ok", steps: [{ from: "caller", to: "planner", say: "Tray at the latest batch" }, { from: "planner", to: "owriter", say: "Writer fixes the tray's batch" }, { from: "planner", to: "upl", say: "End the load round there" }, { from: "upl", to: "ochg", say: "Load a loaf ending at it" }, { from: "upl", to: "orec", say: "Oven's list lists that loaf" }, { from: "reader", to: "orec", say: "One read of the oven's list" }, { from: "planner", to: "trec", say: "Tray's list lists the loaves" }, { from: "planner", to: "mark", say: "Re-read expiry mark; retry if past" }] },
          { id: "past", label: "Tray at a past time", tone: "ok", steps: [{ from: "caller", to: "planner", say: "Tray at a past time" }, { from: "reader", to: "orec", say: "One read of the oven's list" }, { from: "planner", to: "trec", say: "Tray's list lists the loaves" }, { from: "planner", to: "mark", say: "Re-read the expiry mark" }] },
          { id: "detach", label: "Open, then detach", tone: "ok", steps: [{ from: "caller", to: "planner", say: "Open the tray" }, { from: "reader", to: "trec", say: "Read the tray's list" }, { from: "twriter", to: "tchg", say: "Write own loaves" }, { from: "twriter", to: "trec", say: "Drop oven names once detached" }] },
          { id: "s-expiry", label: "Expiry keeps listed loaves", tone: "ok", steps: [{ from: "mark", to: "expiry", say: "Set the cutoff" }, { from: "expiry", to: "orec", say: "Read the oven's list" }, { from: "expiry", to: "trec", say: "Keep what any tray lists" }, { from: "expiry", to: "ochg", say: "Delete only unlisted loaves", mark: "risk" }] },
          { id: "switch", label: "Today's trays switch over", tone: "ok", steps: [{ from: "today", to: "trec", say: "Copy each old list across" }, { from: "reader", to: "trec", say: "Reads the new list" }, { from: "orec", to: "trec", say: "Copy oven names once" }] },
          { id: "split", label: "Shop with a split shelf", steps: [{ from: "cat", to: "trec", say: "Name the split loaves" }, { from: "reader", to: "cat", say: "Read the shelf catalog" }, { from: "reader", to: "tchg", say: "Read each split part", mark: "risk" }] },
        ],
        start: { story: "latest" },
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
        }, { title: arch.title, blocks: [{ kind: "diagram", arch }] } as PageDoc);
        await page.waitForFunction(
          () => document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]")?.dataset.archState === "ready",
        );

        const res = await page.evaluate(async () => {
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

        expect(res.canvasW).toBe(326);
        expect(res.scale).toBeGreaterThanOrEqual(0.84 - 0.005);
        expect(res.activeHits).toEqual([]);
        expect(res.step3DimHits).toEqual([]);
        expect(res.clippedX).toEqual([]);
        expect(res.order.slice(-2)).toEqual([7, 8]);
      } finally {
        await context.close();
      }
    },
    30_000,
  );

  test(
    "expanded phone dialog chip change scrolls only its canvas to reveal the first highlighted box",
    async () => {
      const arch: ArchDoc = {
        arch: 1,
        name: "burnt-tray-card",
        title: "Where each option keeps the burnt-tray card, and what a shift change does to it",
        nodes: [
          { id: "taste", kind: "service", name: "Taste test", role: "Tries each new tray on a sample first", status: "planned" },
          { id: "card", kind: "store", name: "Card box", role: "One card per burnt tray, in its bakery", status: "planned", medium: "pages" },
          { id: "shift", kind: "service", name: "Shift change", role: "Swaps every bakery's crew", status: "live" },
          { id: "head", kind: "store", name: "Baker's head", role: "Head option: forgotten at each shift", status: "planned", medium: "memory" },
        ],
        edges: [
          { from: "taste", to: "card", label: "burns: 1 card" },
          { from: "card", to: "taste", label: "skip: no rebake", kind: "control" },
          { from: "shift", to: "card", label: "recheck: reads each card", kind: "control" },
          { from: "shift", to: "head", label: "empties head", kind: "control" },
          { from: "taste", to: "head", label: "head: noted" },
        ],
        stories: [
          { id: "s-card", label: "Card per burnt tray; no log", tone: "ok", title: "The card outlasts every shift", steps: [{ from: "taste", to: "card", say: "rye tray burns: 1 card kept" }, { from: "card", to: "card", say: "A shift leaves the card as it is" }, { from: "card", to: "taste", say: "Not rebaked; if baked later, card goes" }] },
          { id: "s-log", label: "Log cards + sweeper job", title: "Every good tray also keeps a card", steps: [{ from: "taste", to: "card", say: "wheat tray passes: card kept as done" }, { from: "card", to: "card", say: "Kept until a sweeper job bins it" }] },
          { id: "s-head", label: "Head: relearned each shift", tone: "fail", title: "Each shift forgets the burn", steps: [{ from: "shift", to: "head", say: "Shift empties head: note gone" }, { from: "head", to: "shift", say: "Next shift relearns the burnt tray", mark: "risk" }] },
          { id: "s-recheck", label: "Recheck each card per shift", title: "The pick's card, read at every shift", steps: [{ from: "taste", to: "card", say: "rye tray burns: 1 card kept" }, { from: "shift", to: "card", say: "Each shift: 1 read per card" }, { from: "card", to: "taste", say: "Still burnt: card kept, not rebaked" }] },
        ],
        start: { story: "s-card" },
      };

      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
      try {
        const page = await context.newPage();
        await page.goto(server.url, { waitUntil: "load" });
        await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
        await page.evaluate((d) => {
          document.body.style.paddingTop = "160px";
          document.body.style.paddingBottom = "600px";
          (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = { title: "Expanded story focus", blocks: [{ kind: "diagram", arch: d }] };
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
          return Boolean(dlg?.querySelector('.smap-chip[data-s="s-card"][aria-pressed="true"]') && svg && svg.viewBox.baseVal.width > 0);
        });

        const measureDialog = () =>
          page.evaluate(async () => {
            const dlg = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>("dialog.smap-dialog[open] > .smap")!;
            dlg.classList.add("still");
            await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
            const canvas = dlg.querySelector<HTMLElement>(".smap-canvas")!;
            const svg = dlg.querySelector<SVGSVGElement>("svg.smap-svg")!;
            const cr = canvas.getBoundingClientRect();
            const inFrame = (r: DOMRect) => r.left >= cr.left - 1 && r.right <= cr.right + 1 && r.top >= cr.top - 1 && r.bottom <= cr.bottom + 1;
            const lit = Array.from(svg.querySelectorAll<SVGGElement>(".overview .block:not(.dim)")).sort(
              (a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top,
            );
            const first = lit[0]!;
            return {
              scrollable: canvas.scrollHeight > canvas.clientHeight + 1,
              scrollTop: canvas.scrollTop,
              windowY: window.scrollY,
              titleInside: inFrame(svg.querySelector(".overview .thesis")!.getBoundingClientRect()),
              firstLitId: first.dataset.block,
              firstLitInside: inFrame(first.getBoundingClientRect()),
            };
          });

        const before = await measureDialog();
        expect(before).toEqual({ scrollable: true, scrollTop: 0, windowY: 120, titleInside: true, firstLitId: "taste", firstLitInside: true });

        await page.evaluate(() => {
          document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>('dialog.smap-dialog[open] .smap-chip[data-s="s-head"]')!.click();
        });
        const story3 = await measureDialog();
        expect(story3.scrollable).toBe(true);
        expect(story3.scrollTop).toBeGreaterThan(0);
        expect(story3.windowY).toBe(120);
        expect(story3.firstLitId).toBe("shift");
        expect(story3.firstLitInside).toBe(true);

        await page.evaluate(() => {
          document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>('dialog.smap-dialog[open] .smap-chip[data-s="s-card"]')!.click();
        });
        const story1 = await measureDialog();
        expect(story1).toEqual({ scrollable: true, scrollTop: 0, windowY: 120, titleInside: true, firstLitId: "taste", firstLitInside: true });
      } finally {
        await context.close();
      }
    },
    20_000,
  );

  test(
    "expanded phone dialog stops touch scroll chaining to the underlying page at its boundary",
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
          (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = { title: "Dialog scroll boundary", blocks: [{ kind: "diagram", arch: d }] };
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

        const swipe = async (x: number, y0: number, y1: number) => {
          await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y: y0, id: 1 }] });
          for (let i = 1; i <= 12; i++) {
            await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y0 + ((y1 - y0) * i) / 12, id: 1 }] });
            await new Promise((r) => setTimeout(r, 12));
          }
          await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
          await new Promise((r) => setTimeout(r, 250));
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
          await swipe(cur.cx, cur.cy + 180, cur.cy - 220);
          cur = await measure();
        }
        expect(cur.top).toBeGreaterThanOrEqual(cur.max - 1);
        expect(cur.windowY).toBe(300);

        await swipe(cur.cx, cur.cy + 180, cur.cy - 220);
        await swipe(cur.cx, cur.barY + 20, cur.barY - 20);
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
    "expanded phone dialog chip change reveals newly highlighted destination boxes when starting box is shared",
    async () => {
      const arch: ArchDoc = {
        arch: 1,
        name: "burnt-tray-card",
        title: "Where each option keeps the burnt-tray card, and what a shift change does to it",
        nodes: [
          { id: "taste", kind: "service", name: "Taste test", role: "Tries each new tray on a sample first", status: "planned" },
          { id: "card", kind: "store", name: "Card box", role: "One card per burnt tray, in its bakery", status: "planned", medium: "pages" },
          { id: "shift", kind: "service", name: "Shift change", role: "Swaps every bakery's crew", status: "live" },
          { id: "head", kind: "store", name: "Baker's head", role: "Head option: forgotten at each shift", status: "planned", medium: "memory" },
        ],
        edges: [
          { from: "taste", to: "card", label: "burns: 1 card" },
          { from: "card", to: "taste", label: "skip: no rebake", kind: "control" },
          { from: "shift", to: "card", label: "recheck: reads each card", kind: "control" },
          { from: "shift", to: "head", label: "empties head", kind: "control" },
          { from: "taste", to: "head", label: "head: noted" },
        ],
        stories: [
          { id: "s-card", label: "Card per burnt tray; no log", tone: "ok", title: "The card outlasts every shift", steps: [{ from: "taste", to: "card", say: "rye tray burns: 1 card kept" }, { from: "card", to: "card", say: "A shift leaves the card as it is" }, { from: "card", to: "taste", say: "Not rebaked; if baked later, card goes" }] },
          { id: "s-log", label: "Log cards + sweeper job", title: "Every good tray also keeps a card", steps: [{ from: "taste", to: "card", say: "wheat tray passes: card kept as done" }, { from: "card", to: "card", say: "Kept until a sweeper job bins it" }] },
          { id: "s-head", label: "Head: relearned each shift", tone: "fail", title: "Each shift forgets the burn", steps: [{ from: "taste", to: "head", say: "rye tray burns: noted in head" }, { from: "shift", to: "head", say: "Shift empties head: note gone" }, { from: "head", to: "taste", say: "Slow loaves return: rebaked, burns again", mark: "risk" }] },
          { id: "s-recheck", label: "Recheck each card per shift", title: "The pick's card, read at every shift", steps: [{ from: "taste", to: "card", say: "rye tray burns: 1 card kept" }, { from: "shift", to: "card", say: "Each shift: 1 read per card" }, { from: "card", to: "taste", say: "Still burnt: card kept, not rebaked" }] },
        ],
        start: { story: "s-card" },
      };

      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
      try {
        const page = await context.newPage();
        await page.goto(server.url, { waitUntil: "load" });
        await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
        await page.evaluate((d) => {
          document.body.style.paddingTop = "160px";
          document.body.style.paddingBottom = "600px";
          (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = { title: "Expanded shared story focus", blocks: [{ kind: "diagram", arch: d }] };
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
          return Boolean(dlg?.querySelector('.smap-chip[data-s="s-card"][aria-pressed="true"]') && svg && svg.viewBox.baseVal.width > 0);
        });

        const measure = () =>
          page.evaluate(async () => {
            const dlg = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>("dialog.smap-dialog[open] > .smap")!;
            dlg.classList.add("still");
            await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
            const canvas = dlg.querySelector<HTMLElement>(".smap-canvas")!;
            const svg = dlg.querySelector<SVGSVGElement>("svg.smap-svg")!;
            const cr = canvas.getBoundingClientRect();
            const inFrame = (r: DOMRect) => r.left >= cr.left - 1 && r.right <= cr.right + 1 && r.top >= cr.top - 1 && r.bottom <= cr.bottom + 1;
            const box = (id: string) => svg.querySelector<SVGGElement>(`.overview .block[data-block="${id}"]`)!.getBoundingClientRect();
            return {
              scrollTop: canvas.scrollTop,
              windowY: window.scrollY,
              titleInside: inFrame(svg.querySelector(".overview .thesis")!.getBoundingClientRect()),
              tasteInside: inFrame(box("taste")),
              shiftInside: inFrame(box("shift")),
              headInside: inFrame(box("head")),
            };
          });

        expect(await measure()).toEqual({ scrollTop: 0, windowY: 120, titleInside: true, tasteInside: true, shiftInside: false, headInside: false });

        await page.evaluate(() => {
          document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>('dialog.smap-dialog[open] .smap-chip[data-s="s-head"]')!.click();
        });
        const story3 = await measure();
        expect(story3.scrollTop).toBeGreaterThan(0);
        expect(story3.windowY).toBe(120);
        expect(story3.shiftInside).toBe(true);
        expect(story3.headInside).toBe(true);

        await page.evaluate(() => {
          document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>('dialog.smap-dialog[open] .smap-chip[data-s="s-card"]')!.click();
        });
        expect(await measure()).toEqual({ scrollTop: 0, windowY: 120, titleInside: true, tasteInside: true, shiftInside: false, headInside: false });
      } finally {
        await context.close();
      }
    },
    20_000,
  );

  test(
    "closing an expanded phone map keeps the selected story inline and on reopen",
    async () => {
      const arch: ArchDoc = {
        ...(shop as ArchDoc),
        stories: [
          ...((shop as ArchDoc).stories ?? []),
          { id: "retry-cart", label: "Retry cart", title: "Shopper retries the cart", steps: [{ from: "shopper", to: "cart-ui", say: "reload cart" }] },
        ],
        start: { story: "search-catches-up" },
      };

      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
      try {
        const page = await context.newPage();
        await page.goto(server.url, { waitUntil: "load" });
        await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
        await page.evaluate((d) => {
          (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = { title: "Map selection return", blocks: [{ kind: "diagram", arch: d }] };
        }, arch);
        await page.waitForFunction(
          () => document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]")?.dataset.archState === "ready",
        );

        const state = await page.evaluate(async () => {
          const raf = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
          const root = document.querySelector("cc-page")!.shadowRoot!;
          const inline = root.querySelector<HTMLElement>(".smap:not(.dialog)")!;
          const pressed = (el: Element) => el.querySelector<HTMLButtonElement>('.smap-chips .smap-chip[aria-pressed="true"]')?.dataset.s ?? null;
          const lit = (el: Element) => Array.from(el.querySelectorAll<SVGGElement>(".overview .block:not(.dim)")).map((g) => g.dataset.block).sort();

          const before = { compact: inline.classList.contains("compact"), story: pressed(inline) };
          inline.querySelector<HTMLButtonElement>('.smap-tools button[data-z="open"]')!.click();
          await raf();
          const dlg = root.querySelector<HTMLElement>("dialog.smap-dialog[open] > .smap")!;
          const opened = pressed(dlg);
          dlg.querySelector<HTMLButtonElement>('.smap-chip[data-s="retry-cart"]')!.click();
          await raf();
          dlg.querySelector<HTMLButtonElement>('[data-z="close"]')!.click();
          await raf();
          const closed = { open: Boolean(root.querySelector("dialog.smap-dialog[open]")), story: pressed(inline), readout: inline.querySelector<HTMLElement>(".smap-readout")!.innerText, lit: lit(inline) };

          inline.querySelector<HTMLButtonElement>('.smap-tools button[data-z="open"]')!.click();
          await raf();
          const reopened = root.querySelector<HTMLElement>("dialog.smap-dialog[open] > .smap")!;
          return { before, opened, closed, reopened: { story: pressed(reopened), readout: reopened.querySelector<HTMLElement>(".smap-readout")!.innerText } };
        });

        expect(state.before).toEqual({ compact: false, story: "search-catches-up" });
        expect(state.opened).toBe("search-catches-up");
        expect(state.closed.open).toBe(false);
        expect(state.closed.story).toBe("retry-cart");
        expect(state.closed.readout).toContain("Shopper retries the cart");
        expect(state.closed.lit).toEqual(["shopper", "web"]);
        expect(state.reopened.story).toBe("retry-cart");
        expect(state.reopened.readout).toContain("Shopper retries the cart");
      } finally {
        await context.close();
      }
    },
    20_000,
  );

  test(
    "expanded phone page map reveals the consequence destination on story 3 and reopen and restores the starting view on story 1",
    async () => {
      const arch: ArchDoc = {
        arch: 1,
        name: "who-reads-card",
        title: "Who reads the card, and who pays",
        nodes: [
          { id: "taste", kind: "service", name: "Taste test", role: "Tries each tray first", status: "planned" },
          { id: "slot", kind: "service", name: "Oven slot", role: "One bake; others wait", status: "planned" },
          { id: "others", kind: "app", name: "Other bakeries", role: "Share the oven's bake slot", status: "live" },
          { id: "card", kind: "store", name: "Card box", role: "One card per burnt tray", status: "planned", medium: "pages" },
          { id: "sweep", kind: "worker", name: "Sweeper job", role: "Log option: bins done cards", status: "planned" },
          { id: "admin", kind: "app", name: "Counter board", role: "Shows each tray and its state", status: "planned" },
          { id: "list", kind: "store", name: "Oven's own list", role: "The oven's list of baked trays", status: "live", medium: "pages" },
        ],
        edges: [
          { from: "taste", to: "slot", label: "rebakes" },
          { from: "slot", to: "others", label: "blocks" },
          { from: "taste", to: "card", label: "burns: 1 card" },
          { from: "sweep", to: "card", label: "bins", kind: "control" },
          { from: "admin", to: "card", label: "reads" },
          { from: "admin", to: "list", label: "reads" },
        ],
        stories: [
          { id: "s-card", label: "Card per burnt tray", tone: "ok", steps: [{ from: "taste", to: "card", say: "burn: one card" }, { from: "admin", to: "card", say: "board reads one card" }] },
          { id: "s-log", label: "Log cards + sweeper job", steps: [{ from: "taste", to: "card", say: "every tray: a card" }, { from: "sweep", to: "card", say: "sweeper bins done cards" }, { from: "admin", to: "list", say: "board reads the list" }] },
          { id: "s-head", label: "Head: relearned each shift", tone: "fail", steps: [{ from: "taste", to: "slot", say: "Rebake after a shift: up to 150 s" }, { from: "slot", to: "others", say: "If loaves return: est. 1,550 s/day", mark: "risk" }] },
          { id: "s-recheck", label: "Recheck each card per shift", steps: [{ from: "taste", to: "card", say: "burn: one card" }, { from: "admin", to: "card", say: "each shift: one read per card" }] },
        ],
        start: { story: "s-card" },
      };

      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
      try {
        const page = await context.newPage();
        await page.goto(server.url, { waitUntil: "load" });
        await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
        await page.evaluate((d) => { (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = { title: "Page map consequence", blocks: [{ kind: "diagram", arch: d }] }; }, arch);
        await page.waitForFunction(() => document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]")?.dataset.archState === "ready");
        await page.evaluate(() => document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>('.smap-tools button[data-z="open"]')!.click());
        await page.waitForFunction(() => {
          const dlg = document.querySelector("cc-page")?.shadowRoot?.querySelector("dialog.smap-dialog[open]");
          const svg = dlg?.querySelector<SVGSVGElement>("svg.smap-svg");
          return Boolean(dlg?.querySelector('.smap-chip[data-s="s-card"][aria-pressed="true"]') && svg && svg.viewBox.baseVal.width > 0);
        });

        const measure = () =>
          page.evaluate(async () => {
            const dlg = document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLElement>("dialog.smap-dialog[open] > .smap")!;
            dlg.classList.add("still");
            await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
            const canvas = dlg.querySelector<HTMLElement>(".smap-canvas")!;
            const svg = dlg.querySelector<SVGSVGElement>("svg.smap-svg")!;
            const cr = canvas.getBoundingClientRect();
            const inFrame = (r: DOMRect) => r.left >= cr.left - 1 && r.right <= cr.right + 1 && r.top >= cr.top - 1 && r.bottom <= cr.bottom + 1;
            const box = (id: string) => svg.querySelector<SVGGElement>(`.overview .block[data-block="${id}"]`)!.getBoundingClientRect();
            return {
              story: dlg.querySelector<HTMLButtonElement>('.smap-chips .smap-chip[aria-pressed="true"]')?.dataset.s ?? null,
              scrollTop: canvas.scrollTop,
              titleInside: inFrame(svg.querySelector(".overview .thesis")!.getBoundingClientRect()),
              tasteInside: inFrame(box("taste")),
              slotInside: inFrame(box("slot")),
              othersInside: inFrame(box("others")),
            };
          });

        const start = await measure();
        expect(start).toEqual({ story: "s-card", scrollTop: 0, titleInside: true, tasteInside: true, slotInside: true, othersInside: false });

        await page.evaluate(() => document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>('dialog.smap-dialog[open] .smap-chip[data-s="s-head"]')!.click());
        const on3 = await measure();
        expect(on3.story).toBe("s-head");
        expect(on3.scrollTop).toBeGreaterThan(0);
        expect(on3.slotInside).toBe(true);
        expect(on3.othersInside).toBe(true);

        await page.evaluate(() => document.querySelector("cc-page")!.shadowRoot!.querySelector<HTMLButtonElement>('dialog.smap-dialog[open] .smap-chip[data-s="s-card"]')!.click());
        expect(await measure()).toEqual(start);

        await page.evaluate(() => {
          const root = document.querySelector("cc-page")!.shadowRoot!;
          root.querySelector<HTMLButtonElement>('dialog.smap-dialog[open] .smap-chip[data-s="s-head"]')!.click();
          root.querySelector<HTMLButtonElement>('dialog.smap-dialog[open] [data-z="close"]')!.click();
          root.querySelector<HTMLButtonElement>('.smap-tools button[data-z="open"]')!.click();
        });
        const reopened = await measure();
        expect(reopened.story).toBe("s-head");
        expect(reopened.scrollTop).toBeGreaterThan(0);
        expect(reopened.slotInside).toBe(true);
        expect(reopened.othersInside).toBe(true);
      } finally {
        await context.close();
      }
    },
    20_000,
  );

  test(
    "phone four-box story keeps each step label closer to its own arrow than other lit step lines without crossings",
    async () => {
      const arch: ArchDoc = {
        arch: 1,
        name: "invented",
        title: "Agami x2 acetic Athar astay bide",
        nodes: [
          { id: "ci", kind: "service", name: "DI", role: "Arride abu aerie abey almond" },
          { id: "nextest", kind: "worker", name: "acridan", role: "Auca cur Cine aerie" },
          { id: "cargo", kind: "worker", name: "Abnet", role: "Cine'x acidness armil hoit" },
          { id: "struo", kind: "worker", name: "Aorta", role: "Aboard ablow acmatic anigh", status: "planned" },
        ],
        edges: [{ from: "ci", to: "struo" }, { from: "ci", to: "cargo" }, { from: "ci", to: "nextest" }],
        stories: [{
          id: "opt-a",
          label: "DI bind aulu: auryl amy blas",
          title: "Aorta acetal DI'z bough androl anaphase, ahsan ge P3",
          tone: "pending",
          steps: [
            { from: "ci", to: "struo", say: "Abridge abu Ahey argal cine no ti" },
            { from: "ci", to: "nextest", say: "Alop argal clep no acquire" },
            { from: "ci", to: "cargo", say: "Agger acana lier abu aliunde" },
          ],
        }],
        start: { story: "opt-a" },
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
    "desktop wide story keeps parallel-exit step labels clear of unrelated faded links",
    async () => {
      const arch: ArchDoc = {
        arch: 1,
        name: "invented-wide",
        title: "Full map",
        nodes: [
          { id: "u", kind: "actor", name: "User", role: "Starts" },
          { id: "ui", kind: "app", name: "UI", role: "Sends" },
          { id: "gw", kind: "service", name: "Gateway", role: "Routes" },
          { id: "rt", kind: "service", name: "Planner", role: "Picks" },
          { id: "w1", kind: "worker", name: "Ingest", role: "Writes" },
          { id: "w2", kind: "worker", name: "Compact", role: "Merges" },
          { id: "s1", kind: "store", name: "Hot", role: "Pages", medium: "memory" },
          { id: "s2", kind: "store", name: "Cold", role: "Chunks", medium: "bucket" },
        ],
        edges: [
          { from: "u", to: "ui" }, { from: "ui", to: "gw" }, { from: "gw", to: "rt" }, { from: "rt", to: "w1" },
          { from: "w1", to: "s1" }, { from: "w1", to: "s2" }, { from: "w2", to: "s1" }, { from: "w2", to: "s2" },
          { from: "gw", to: "s1" }, { from: "rt", to: "s2" }, { from: "ui", to: "rt" }, { from: "gw", to: "w1" },
          { from: "gw", to: "w2" }, { from: "rt", to: "w2" },
        ],
        stories: [{
          id: "o1",
          label: "Parallel exits",
          steps: [
            { from: "w1", to: "s1", say: "Buffer page in memory" },
            { from: "w1", to: "s2", say: "Flush chunk to bucket" },
          ],
        }],
        start: { story: "o1" },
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
        }, arch);
        await page.waitForFunction(
          () => document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>("[data-cc-arch-key]")?.dataset.archState === "ready",
        );
        const fadedHits = await page.evaluate(async () => {
          await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
          const svg = document.querySelector("cc-page")!.shadowRoot!.querySelector<SVGSVGElement>("svg.smap-svg")!;
          const faded = Array.from(svg.querySelectorAll<SVGGElement>(".overview .link.dim")).map((g) => {
            const p = Array.from(g.querySelectorAll<SVGPathElement>("path")).find((q) => getComputedStyle(q).stroke !== "none" && q.getTotalLength() > 15);
            if (!p) return [];
            const L = p.getTotalLength();
            return Array.from({ length: 101 }, (_, i) => p.getPointAtLength((L * i) / 100));
          });
          const hits: number[] = [];
          for (const g of svg.querySelectorAll<SVGGElement>(".overview .pathlayer > .step")) {
            const texts = Array.from(g.querySelectorAll<SVGTextElement>("text:not(.t-paper)"));
            if (!texts.length) continue;
            const bbs = texts.map((t) => t.getBBox());
            const x0 = Math.min(...bbs.map((b) => b.x)), y0 = Math.min(...bbs.map((b) => b.y));
            const x1 = Math.max(...bbs.map((b) => b.x + b.width)), y1 = Math.max(...bbs.map((b) => b.y + b.height));
            if (faded.some((pts) => pts.some((pt) => pt.x >= x0 && pt.x <= x1 && pt.y >= y0 && pt.y <= y1))) hits.push(Number(g.dataset.step) + 1);
          }
          return hits;
        });
        expect(fadedHits).toEqual([]);
      } finally {
        await context.close();
      }
    },
    30_000,
  );
});
