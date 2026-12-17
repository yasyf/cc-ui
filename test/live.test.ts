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
      await page.waitForFunction(() => true);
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
    "inline arch maps keep badges, roles, notes, and labels on wide pages and show the kit's glimpse on phones",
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

        const inspectMaps = () =>
          page.evaluate(async () => {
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
        const inspected = await inspectMaps();

        expect(inspected.overflow).toBe(false);

        expect(inspected.small.compact).toBe(false);
        const wide = viewport.width === 1280;
        if (wide) {
          expect(inspected.design.compact).toBe(false);
          expect(inspected.bookshop.compact).toBe(false);
        }
        if (viewport.width === 390) {
          expect(inspected.design.compact).toBe(true);
          expect(inspected.bookshop.compact).toBe(true);
        }
        for (const map of [inspected.design, inspected.bookshop]) {
          expect(map.barShown).toBe(!map.compact);
          expect(map.glimpseHidden).toBe(!map.compact);
        }

        if (!inspected.design.compact) {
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
        }

        if (!inspected.bookshop.compact) {
          expect(inspected.bookshop.roles).toHaveLength(7);
          expect(inspected.bookshop.notes).toEqual(["events kept for 7 days", "about 2 s behind"]);
          expect(inspected.bookshop.labels.length + inspected.bookshop.steps.length).toBeGreaterThanOrEqual(6);
        }

        if (wide) {
          expect(inspected.small.canvasHeight).toBeLessThan(480);
          expect(inspected.design.canvasHeight).toBeLessThan(520);
          expect(inspected.bookshop.canvasHeight).toBeLessThan(820);
          expect(inspected.bookshop.audit).toEqual([]);
        } else {
          expect(inspected.bookshop.audit).toEqual([]);
          if (viewport.width === 390) {
            expect(inspected.design.clipped).toEqual([]);
            expect(inspected.design.cut).toBe(false);
            expect(inspected.bookshop.clipped).toEqual([]);
            expect(inspected.bookshop.cut).toBe(false);
            await page.evaluate(async () => {
              document.documentElement.setAttribute("data-print", "");
              await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
            });
            const printed = await inspectMaps();
            expect(printed.design.compact).toBe(false);
            expect(printed.design.clipped).toEqual([]);
            expect(printed.design.cut).toBe(false);
            expect(printed.design.noteLinkNearest["Single ACID transaction"]?.nearest).toBe("commit row");
            expect(printed.design.noteLinkNearest["Single ACID transaction"]?.gap).toBeGreaterThan(20);
            expect(printed.bookshop.compact).toBe(false);
            expect(printed.bookshop.clipped).toEqual([]);
            expect(printed.bookshop.cut).toBe(false);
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

        const readMap = () =>
          page.evaluate(async () => {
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
        let res = await readMap();

        expect(res.overflow).toBe(false);
        expect(res.canvasWidth).toBe(width - 114);
        if (width === 390) {
          expect(res.compact).toBe(true);
          expect(res.cut).toBe(false);
          expect(res.clipped).toEqual([]);
          expect(res.audit).toEqual([]);
          await page.evaluate(async () => {
            document.documentElement.setAttribute("data-print", "");
            await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
          });
          res = await readMap();
        }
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
        expect(interactive.barsVisible).toBe(viewport.width === 1280);
        expect(interactive.glimpsesHidden).toBe(viewport.width === 1280);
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

        const isPhone = viewport.width === 390;
        if (isPhone) {
          const compact = await page.evaluate(() => {
            const root = document.querySelector("cc-page")!.shadowRoot!;
            const smap = root.querySelector<HTMLElement>(".smap")!;
            const wasCompact = smap.classList.contains("compact");
            smap.querySelector<HTMLButtonElement>(".smap-open")!.click();
            return wasCompact;
          });
          expect(compact).toBe(true);
          await page.waitForFunction(() =>
            Boolean(document.querySelector("cc-page")?.shadowRoot?.querySelector("dialog.smap-dialog[open] svg.smap-svg")),
          );
        }

        const settle = (inId: string, offId: string) =>
          page.waitForFunction(
            ({ inBlock, offBlock, useDialog }) => {
              const root = document.querySelector("cc-page")?.shadowRoot;
              const svg = root?.querySelector<SVGSVGElement>(useDialog ? "dialog.smap-dialog[open] svg.smap-svg" : "svg.smap-svg");
              const on = svg?.querySelector(`.overview .block[data-block="${inBlock}"]`);
              const off = svg?.querySelector(`.overview .block[data-block="${offBlock}"]`);
              if (!svg || !on || !off || on.classList.contains("dim") || !off.classList.contains("dim")) return false;
              return svg.getAnimations({ subtree: true }).every((a) => a.playState !== "running");
            },
            { inBlock: inId, offBlock: offId, useDialog: isPhone },
          );

        const snap = async (inId: string, offId: string) =>
          page.evaluate(
            ({ inBlock, offBlock, useDialog }) => {
              const root = document.querySelector("cc-page")!.shadowRoot!;
              const svg = root.querySelector<SVGSVGElement>(useDialog ? "dialog.smap-dialog[open] svg.smap-svg" : "svg.smap-svg")!;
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
            { inBlock: inId, offBlock: offId, useDialog: isPhone },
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

        await page.evaluate((useDialog) => {
          document
            .querySelector("cc-page")!
            .shadowRoot!.querySelector<HTMLButtonElement>(
              useDialog
                ? 'dialog.smap-dialog[open] .smap-chips .smap-chip[data-s="declined"]'
                : '.smap-chips .smap-chip[data-s="declined"]',
            )!
            .click();
        }, isPhone);

        await settle("payments", "relay");
        check(await snap("payments", "relay"));
        await context.close();
      }
    },
    20_000,
  );

  test(
    "compact summary preserves show(view), keeps 11px floor, hides deeper nav in print, and real cc-page ownership blocks stray answers while keeping delegated clicks",
    async () => {
      const ccPageBundle = readFileSync(resolve(import.meta.dir, "..", "dist", "cc-page.js"), "utf8");
      const archBundle = readFileSync(resolve(import.meta.dir, "..", "dist", "arch-map.js"), "utf8");
      const smapBundle = readFileSync(resolve(import.meta.dir, "..", "dist", "system-map.js"), "utf8");
      const doc: ArchDoc = {
        arch: 1,
        name: "Synthetic Flow",
        title: "Synthetic map for compact view, ownership, floor, and print checks",
        groups: [{ id: "core", label: "Core zone", kind: "zone" }],
        nodes: [
          { id: "caller", kind: "actor", name: "Caller", role: "Submits incoming workflow requests" },
          { id: "gate", kind: "service", name: "Gateway", role: "Validates tokens and routes traffic", group: "core" },
          {
            id: "hub",
            kind: "service",
            name: "Router Hub",
            role: "Dispatches work and tracks state",
            group: "core",
            nodes: [
              { id: "intake", kind: "service", name: "Intake", role: "Parses requests and queues jobs" },
              {
                id: "worker",
                kind: "worker",
                name: "Worker",
                role: "Runs scheduled background tasks",
                nodes: [{ id: "step", kind: "worker", name: "Runner", role: "Executes one atomic step" }],
              },
            ],
          },
          { id: "ledger", kind: "store", name: "Ledger", role: "Persists durable workflow state", medium: "disk", group: "core" },
          { id: "relay", kind: "worker", name: "Relay", role: "Ships batched downstream updates", lane: "background", status: "planned", group: "core" },
          { id: "sink", kind: "external", name: "Sink", role: "Receives delivered webhook events", lane: "background" },
        ],
        edges: [
          { from: "caller", to: "gate", label: "submit" },
          { from: "gate", to: "intake", label: "forward" },
          { from: "intake", to: "step", label: "enqueue" },
          { from: "step", to: "ledger", label: "commit" },
          { from: "ledger", to: "relay", kind: "async", label: "stream" },
          { from: "relay", to: "sink", kind: "async", label: "deliver" },
        ],
        notes: [
          { on: "ledger", text: "Durable state kept across restarts" },
          { edge: { from: "relay", to: "sink" }, text: "Batched every two seconds" },
        ],
        stories: [
          { id: "alpha", label: "Alpha path", tone: "ok", steps: [{ from: "caller", to: "gate", say: "send alpha" }] },
          { id: "beta", label: "Beta path", tone: "fail", steps: [{ from: "relay", to: "sink", say: "send beta" }] },
        ],
      };

      const testServer = Bun.serve({
        hostname: "127.0.0.1",
        port: 0,
        fetch(req) {
          const p = new URL(req.url).pathname;
          if (p === "/cc-page.js") return new Response(ccPageBundle, { headers: { "content-type": "text/javascript; charset=utf-8" } });
          if (p === "/arch-map.js") return new Response(archBundle, { headers: { "content-type": "text/javascript; charset=utf-8" } });
          if (p === "/system-map.js") return new Response(smapBundle, { headers: { "content-type": "text/javascript; charset=utf-8" } });
          return new Response(
            `<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0}</style><script type="module" src="/cc-page.js"></script></head><body><cc-page></cc-page></body></html>`,
            { headers: { "content-type": "text/html; charset=utf-8" } },
          );
        },
      });

      const baseUrl = `http://127.0.0.1:${testServer.port}/`;
      try {
        // 1) Compact summary: 11px floor, show(view) retention on dialog & expansion, print .smap-deeper
        {
          const context = await browser.newContext({ viewport: { width: 1280, height: 640 } });
          try {
            const page = await context.newPage();
            await page.goto(baseUrl, { waitUntil: "load" });
            await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
            const result = await page.evaluate(async (d) => {
              const raf = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
              const { mount } = (await import("/arch-map.js" as string)) as {
                mount: (
                  host: HTMLElement,
                  doc: unknown,
                  opts?: Record<string, unknown>,
                ) => { ready: Promise<void>; show: (v: Record<string, unknown>) => void };
              };
              const host = document.createElement("div");
              host.style.width = "390px";
              document.body.append(host);
              const handle = mount(host, d, { compact: false });
              await handle.ready;
              await raf();

              const smap = host.querySelector<HTMLElement>(".smap")!;
              const svg = host.querySelector<SVGSVGElement>(".smap-svg")!;
              const glimpse = host.querySelector<HTMLElement>(".smap-glimpse")!;
              const initialCompact = smap.classList.contains("compact");
              const shown = (el: Element) => {
                for (let n: Element | null = el; n && n !== svg; n = n.parentElement) {
                  const cs = getComputedStyle(n);
                  if (cs.display === "none" || cs.visibility === "hidden" || Number(cs.opacity) < 0.35) return false;
                }
                return true;
              };
              const visiblePx = Array.from(svg.querySelectorAll("text"))
                .filter((t) => t.textContent?.trim() && shown(t))
                .map((t) => Number(t.getAttribute("font-size")) * t.getScreenCTM()!.a);

              handle.show({ story: "alpha" });
              handle.show({ story: "beta" });

              const readDlgStory = () =>
                host.querySelector<HTMLButtonElement>('dialog.smap-dialog[open] .smap-chips .smap-chip[aria-pressed="true"]')?.dataset.s ?? null;
              const closeDlg = async () => {
                host.querySelector<HTMLButtonElement>('dialog.smap-dialog[open] [data-z="close"]')!.click();
                await raf();
              };

              glimpse.querySelector<HTMLButtonElement>(".smap-open")!.click();
              await raf();
              const openStory = readDlgStory();
              await closeDlg();

              svg.dispatchEvent(new MouseEvent("click", { bubbles: true }));
              await raf();
              const bgStory = readDlgStory();
              await closeDlg();

              glimpse.querySelector<HTMLButtonElement>('.smap-chip[data-s="alpha"]')!.click();
              await raf();
              const chipStory = readDlgStory();
              await closeDlg();

              handle.show({ block: "hub", part: "worker" });
              host.style.width = "1200px";
              for (let i = 0; i < 60 && smap.classList.contains("compact"); i++) await raf();
              await raf();

              const widenedInside = smap.classList.contains("inside");
              const widenedReadout = host.querySelector<HTMLElement>(".smap-readout")!.innerText;
              const deeper = host.querySelector<HTMLElement>(".smap-deeper");
              const deeperScreen = deeper ? getComputedStyle(deeper).display : null;

              document.documentElement.setAttribute("data-print", "");
              await raf();
              const deeperPrint = host.querySelector<HTMLElement>(".smap-deeper");
              const printDisplays = {
                deeper: deeperPrint ? getComputedStyle(deeperPrint).display : null,
                bar: getComputedStyle(host.querySelector<HTMLElement>(".smap-bar")!).display,
                glimpse: getComputedStyle(glimpse).display,
              };

              document.documentElement.removeAttribute("data-print");
              await raf();
              const deeperAfterUnprint = host.querySelector<HTMLElement>(".smap-deeper");
              const unprintDeeper = deeperAfterUnprint ? getComputedStyle(deeperAfterUnprint).display : null;

              return {
                initialCompact,
                compact: smap.classList.contains("compact"),
                visibleTextCount: visiblePx.length,
                minSummaryPx: Math.min(...visiblePx),
                openStory,
                bgStory,
                chipStory,
                widenedInside,
                widenedReadout,
                deeperScreen,
                printDisplays,
                unprintDeeper,
              };
            }, doc);

            expect(result.initialCompact).toBe(true);
            expect(result.compact).toBe(false);
            expect(result.visibleTextCount).toBeGreaterThan(0);
            expect(result.minSummaryPx).toBeGreaterThanOrEqual(11);
            expect(result.openStory).toBe("beta");
            expect(result.bgStory).toBe("beta");
            expect(result.chipStory).toBe("alpha");
            expect(result.widenedInside).toBe(true);
            expect(result.widenedReadout).toContain("Worker");
            expect(result.deeperScreen).not.toBeNull();
            expect(result.deeperScreen).not.toBe("none");
            expect(result.printDisplays).toEqual({ deeper: "none", bar: "none", glimpse: "none" });
            expect(result.unprintDeeper).not.toBeNull();
            expect(result.unprintDeeper).not.toBe("none");
          } finally {
            await context.close();
          }
        }

        // 2) Real <cc-page> answer handler in compact (phone, mouse+touch+keyboard) and full (desktop, mouse+keyboard),
        //    covering background, opener, chips, dialog, mounted host, nested shadow path, arch & system-map validation errors,
        //    unrelated delegated listeners, and deliberate answer emission.
        for (const mode of ["compact", "full"] as const) {
          const isCompact = mode === "compact";
          const context = await browser.newContext({
            viewport: isCompact ? { width: 390, height: 844 } : { width: 1280, height: 900 },
            hasTouch: isCompact,
          });
          try {
            const page = await context.newPage();
            await page.goto(baseUrl, { waitUntil: "load" });
            await page.waitForFunction(() => Boolean(customElements.get("cc-page")));

            await page.evaluate(
              async ({ archDoc, hostWidth }) => {
                const raf = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
                const el = document.querySelector("cc-page") as HTMLElement & { doc: unknown };
                el.doc = { title: "Map Ownership", blocks: [{ kind: "text", text: "Harness" }] };
                await raf();

                const w = window as unknown as {
                  ccAnswers: Array<Record<string, unknown>>;
                  docClicks: number;
                  rootClicks: number;
                };
                w.ccAnswers = [];
                w.docClicks = 0;
                w.rootClicks = 0;
                el.addEventListener("cc-answer", (e) => w.ccAnswers.push((e as CustomEvent).detail));
                document.addEventListener("click", () => { w.docClicks += 1; });
                el.shadowRoot!.addEventListener("click", () => { w.rootClicks += 1; });

                const { mount: mountArch } = (await import("/arch-map.js" as string)) as {
                  mount: (host: HTMLElement, d: unknown, o?: Record<string, unknown>) => { ready: Promise<void> };
                };
                const { mount: mountMap } = (await import("/system-map.js" as string)) as {
                  mount: (host: HTMLElement, m: unknown, o?: Record<string, unknown>) => { ready: Promise<void> };
                };

                const mountRoot = el.shadowRoot!.querySelector<HTMLElement>(".cc-mount")!;
                const mkOption = (id: string, label: string) => {
                  const opt = document.createElement("div");
                  opt.id = id;
                  opt.dataset.ccAnswer = "dec-own";
                  opt.dataset.ccLabel = label;
                  opt.style.padding = "8px";
                  const pick = document.createElement("span");
                  pick.className = "pick-label";
                  pick.textContent = label;
                  pick.style.display = "inline-block";
                  pick.style.padding = "8px 12px";
                  opt.append(pick);
                  mountRoot.append(opt);
                  return opt;
                };

                // Option A: valid arch-map directly inside [data-cc-answer] with clickable host padding
                const optA = mkOption("opt-a", "Pick A");
                const hostA = document.createElement("div");
                hostA.id = "host-a";
                hostA.style.width = `${hostWidth}px`;
                hostA.style.padding = "12px";
                hostA.style.boxSizing = "border-box";
                optA.append(hostA);
                const handleA = mountArch(hostA, archDoc, { compact: false });

                // Option B: valid arch-map inside a nested open ShadowRoot inside [data-cc-answer]
                const optB = mkOption("opt-b", "Pick B");
                const shadowBox = document.createElement("div");
                shadowBox.id = "shadow-box";
                const innerShadow = shadowBox.attachShadow({ mode: "open" });
                const shadowOutside = document.createElement("span");
                shadowOutside.id = "shadow-outside";
                shadowOutside.textContent = "Shadow Pick B";
                shadowOutside.style.display = "inline-block";
                shadowOutside.style.padding = "8px 12px";
                const hostB = document.createElement("div");
                hostB.id = "host-b";
                hostB.style.width = `${hostWidth}px`;
                hostB.style.padding = "12px";
                hostB.style.boxSizing = "border-box";
                innerShadow.append(shadowOutside, hostB);
                optB.append(shadowBox);
                const handleB = mountArch(hostB, archDoc, { compact: false });

                // Option C: invalid arch-map validation error
                const optC = mkOption("opt-c", "Pick C");
                const hostC = document.createElement("div");
                hostC.id = "host-c";
                hostC.style.padding = "12px";
                optC.append(hostC);
                const handleC = mountArch(hostC, { arch: 1, name: "", title: "", nodes: [] }, { compact: false });

                // Option D: direct invalid system-map validation error
                const optD = mkOption("opt-d", "Pick D");
                const hostD = document.createElement("div");
                hostD.id = "host-d";
                hostD.style.padding = "12px";
                optD.append(hostD);
                const handleD = mountMap(
                  hostD,
                  { title: "Invalid system map", blocks: [{ id: "s", kind: "store", name: "Store", role: "Missing medium" }] },
                  { skin: "clean" },
                );

                await Promise.all([handleA.ready, handleB.ready, handleC.ready, handleD.ready]);
                await raf();
              },
              { archDoc: doc, hostWidth: isCompact ? 370 : 1080 },
            );

            const readCounters = () =>
              page.evaluate(() => {
                const w = window as unknown as {
                  ccAnswers: Array<Record<string, unknown>>;
                  docClicks: number;
                  rootClicks: number;
                };
                const root = document.querySelector("cc-page")!.shadowRoot!;
                const smapA = root.querySelector<HTMLElement>("#host-a .smap")!;
                const dlgA = root.querySelector<HTMLDialogElement>("#host-a dialog.smap-dialog");
                return {
                  answers: [...w.ccAnswers],
                  docClicks: w.docClicks,
                  rootClicks: w.rootClicks,
                  compactA: smapA.classList.contains("compact"),
                  dlgOpenA: Boolean(dlgA?.open),
                };
              });

            const pointOf = async (inNestedShadow: boolean, selector: string, corner = false) =>
              page.evaluate(
                ({ nested, sel, useCorner }) => {
                  const root = document.querySelector("cc-page")!.shadowRoot!;
                  const scope = nested ? root.querySelector<HTMLElement>("#shadow-box")!.shadowRoot! : root;
                  const el = scope.querySelector<HTMLElement | SVGElement>(sel)!;
                  el.scrollIntoView({ block: "center", inline: "center" });
                  const r = el.getBoundingClientRect();
                  return useCorner
                    ? { x: Math.round(r.left + 4), y: Math.round(r.top + 4) }
                    : { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
                },
                { nested: inNestedShadow, sel: selector, useCorner: corner },
              );

            const clickAt = async (inNestedShadow: boolean, selector: string, corner = false) => {
              const p = await pointOf(inNestedShadow, selector, corner);
              await page.mouse.click(p.x, p.y);
            };

            const tapAt = async (inNestedShadow: boolean, selector: string, corner = false) => {
              const p = await pointOf(inNestedShadow, selector, corner);
              await page.touchscreen.tap(p.x, p.y);
            };

            const focusEl = async (inNestedShadow: boolean, selector: string) => {
              await page.evaluate(
                ({ nested, sel }) => {
                  const root = document.querySelector("cc-page")!.shadowRoot!;
                  const scope = nested ? root.querySelector<HTMLElement>("#shadow-box")!.shadowRoot! : root;
                  const el = scope.querySelector<HTMLElement | SVGElement>(sel)!;
                  el.scrollIntoView({ block: "center", inline: "center" });
                  (el as HTMLElement).focus();
                },
                { nested: inNestedShadow, sel: selector },
              );
            };

            const init = await readCounters();
            expect(init.compactA).toBe(isCompact);
            expect(init.answers).toEqual([]);

            if (isCompact) {
              // Mouse: background -> opens dialog, dialog backdrop, dialog chip, dialog close
              await clickAt(false, "#host-a .smap-svg", true);
              await page.waitForFunction(() => Boolean(document.querySelector("cc-page")?.shadowRoot?.querySelector("#host-a dialog.smap-dialog[open]")));
              const afterBg = await readCounters();
              expect(afterBg.answers).toEqual([]);
              expect(afterBg.docClicks).toBeGreaterThan(0);
              expect(afterBg.rootClicks).toBeGreaterThan(0);

              // Dialog element, dialog background, dialog chip, and close
              await page.evaluate(() => {
                document
                  .querySelector("cc-page")!
                  .shadowRoot!.querySelector<HTMLDialogElement>("#host-a dialog.smap-dialog[open]")!
                  .dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true }));
              });
              await clickAt(false, "#host-a dialog.smap-dialog[open] .smap-svg", true);
              await clickAt(false, '#host-a dialog.smap-dialog[open] .smap-chips .smap-chip[data-s="alpha"]');
              await clickAt(false, '#host-a dialog.smap-dialog[open] [data-z="close"]');
              const afterDlg = await readCounters();
              expect(afterDlg.dlgOpenA).toBe(false);
              expect(afterDlg.answers).toEqual([]);
              expect(afterDlg.docClicks).toBeGreaterThan(afterBg.docClicks);

              // Opener button + close
              await clickAt(false, "#host-a .smap-open");
              await page.waitForFunction(() => Boolean(document.querySelector("cc-page")?.shadowRoot?.querySelector("#host-a dialog.smap-dialog[open]")));
              await clickAt(false, '#host-a dialog.smap-dialog[open] [data-z="close"]');
              const afterOpener = await readCounters();
              expect(afterOpener.answers).toEqual([]);
              expect(afterOpener.docClicks).toBeGreaterThan(afterDlg.docClicks);

              // Glimpse chip + close
              await clickAt(false, '#host-a .smap-glimpse .smap-chip[data-s="beta"]');
              await page.waitForFunction(() => Boolean(document.querySelector("cc-page")?.shadowRoot?.querySelector("#host-a dialog.smap-dialog[open]")));
              await clickAt(false, '#host-a dialog.smap-dialog[open] [data-z="close"]');

              // Arch key + mounted host padding
              await clickAt(false, "#host-a .arch-key");
              await clickAt(false, "#host-a", true);
              const afterHost = await readCounters();
              expect(afterHost.answers).toEqual([]);
              expect(afterHost.docClicks).toBeGreaterThan(afterOpener.docClicks);

              // Real touch taps: opener, dialog chip, close, background, glimpse chip
              await tapAt(false, "#host-a .smap-open");
              await page.waitForFunction(() => Boolean(document.querySelector("cc-page")?.shadowRoot?.querySelector("#host-a dialog.smap-dialog[open]")));
              await tapAt(false, '#host-a dialog.smap-dialog[open] .smap-chips .smap-chip[data-s="alpha"]');
              await tapAt(false, '#host-a dialog.smap-dialog[open] [data-z="close"]');
              await tapAt(false, "#host-a .smap-svg", true);
              await page.waitForFunction(() => Boolean(document.querySelector("cc-page")?.shadowRoot?.querySelector("#host-a dialog.smap-dialog[open]")));
              await tapAt(false, '#host-a dialog.smap-dialog[open] [data-z="close"]');
              await tapAt(false, '#host-a .smap-glimpse .smap-chip[data-s="beta"]');
              await page.waitForFunction(() => Boolean(document.querySelector("cc-page")?.shadowRoot?.querySelector("#host-a dialog.smap-dialog[open]")));
              await tapAt(false, '#host-a dialog.smap-dialog[open] [data-z="close"]');
              const afterTouch = await readCounters();
              expect(afterTouch.answers).toEqual([]);
              expect(afterTouch.docClicks).toBeGreaterThan(afterHost.docClicks);

              // Real keyboard exploration: opener Enter, dialog chip Space, Escape (clears story then closes), glimpse chip Space + Escape
              await focusEl(false, "#host-a .smap-open");
              await page.keyboard.press("Enter");
              await page.waitForFunction(() => Boolean(document.querySelector("cc-page")?.shadowRoot?.querySelector("#host-a dialog.smap-dialog[open]")));
              await focusEl(false, '#host-a dialog.smap-dialog[open] .smap-chips .smap-chip[data-s="alpha"]');
              await page.keyboard.press("Space");
              await page.keyboard.press("Escape");
              await page.keyboard.press("Escape");
              await page.waitForFunction(() => !document.querySelector("cc-page")?.shadowRoot?.querySelector("#host-a dialog.smap-dialog[open]"));
              await focusEl(false, '#host-a .smap-glimpse .smap-chip[data-s="beta"]');
              await page.keyboard.press("Space");
              await page.waitForFunction(() => Boolean(document.querySelector("cc-page")?.shadowRoot?.querySelector("#host-a dialog.smap-dialog[open]")));
              await focusEl(false, '#host-a dialog.smap-dialog[open] [data-z="close"]');
              await page.keyboard.press("Enter");
              await page.waitForFunction(() => !document.querySelector("cc-page")?.shadowRoot?.querySelector("#host-a dialog.smap-dialog[open]"));
              const afterKeys = await readCounters();
              expect(afterKeys.answers).toEqual([]);
              expect(afterKeys.docClicks).toBeGreaterThan(afterTouch.docClicks);

              // Shadow path: opener, dialog close, mounted host inside nested ShadowRoot
              await clickAt(true, "#host-b .smap-open");
              await page.waitForFunction(() =>
                Boolean(document.querySelector("cc-page")?.shadowRoot?.querySelector("#shadow-box")?.shadowRoot?.querySelector("#host-b dialog.smap-dialog[open]")),
              );
              await clickAt(true, '#host-b dialog.smap-dialog[open] [data-z="close"]');
              await clickAt(true, "#host-b", true);
              const afterShadow = await readCounters();
              expect(afterShadow.answers).toEqual([]);
              expect(afterShadow.docClicks).toBeGreaterThan(afterKeys.docClicks);
            } else {
              // Full (desktop) mode: chips, background, tools/dialog, block exploration, .smap-deeper, arch-key, mounted host
              await clickAt(false, '#host-a .smap-bar .smap-chips .smap-chip[data-s="alpha"]');
              const afterChip = await readCounters();
              expect(afterChip.answers).toEqual([]);
              expect(afterChip.docClicks).toBeGreaterThan(0);
              expect(afterChip.rootClicks).toBeGreaterThan(0);

              await clickAt(false, "#host-a .smap-svg", true);
              await clickAt(false, '#host-a .smap-tools [data-z="in"]');
              await clickAt(false, '#host-a .smap-tools [data-z="open"]');
              await page.waitForFunction(() => Boolean(document.querySelector("cc-page")?.shadowRoot?.querySelector("#host-a dialog.smap-dialog[open]")));
              await clickAt(false, '#host-a dialog.smap-dialog[open] .smap-chips .smap-chip[data-s="beta"]');
              await clickAt(false, '#host-a dialog.smap-dialog[open] [data-z="close"]');
              await clickAt(false, "#host-a .arch-key");
              await clickAt(false, "#host-a", true);
              const afterFullMouse = await readCounters();
              expect(afterFullMouse.answers).toEqual([]);
              expect(afterFullMouse.docClicks).toBeGreaterThan(afterChip.docClicks);
              expect(afterFullMouse.rootClicks).toBeGreaterThan(afterChip.rootClicks);

              // Keyboard exploration in full mode: chip Enter, block Enter (opens hub -> worker -> .smap-deeper), deeper Enter, open Space + Escape
              await focusEl(false, '#host-a .smap-bar .smap-chips .smap-chip[data-s="beta"]');
              await page.keyboard.press("Enter");
              await focusEl(false, '#host-a .overview .block[data-block="hub"]');
              await page.keyboard.press("Enter");
              await page.waitForFunction(() => Boolean(document.querySelector("cc-page")?.shadowRoot?.querySelector("#host-a .smap-deeper")));
              await focusEl(false, "#host-a .smap-deeper");
              await page.keyboard.press("Enter");
              await focusEl(false, '#host-a .smap-tools [data-z="open"]');
              await page.keyboard.press("Space");
              await page.waitForFunction(() => Boolean(document.querySelector("cc-page")?.shadowRoot?.querySelector("#host-a dialog.smap-dialog[open]")));
              await focusEl(false, '#host-a dialog.smap-dialog[open] [data-z="close"]');
              await page.keyboard.press("Enter");
              await page.waitForFunction(() => !document.querySelector("cc-page")?.shadowRoot?.querySelector("#host-a dialog.smap-dialog[open]"));
              const afterFullKeys = await readCounters();
              expect(afterFullKeys.answers).toEqual([]);
              expect(afterFullKeys.docClicks).toBeGreaterThan(afterFullMouse.docClicks);

              // Shadow path in full mode: chip, background, mounted host inside nested ShadowRoot
              await clickAt(true, '#host-b .smap-bar .smap-chips .smap-chip[data-s="alpha"]');
              await clickAt(true, "#host-b .smap-svg", true);
              await clickAt(true, "#host-b", true);
              const afterShadow = await readCounters();
              expect(afterShadow.answers).toEqual([]);
              expect(afterShadow.docClicks).toBeGreaterThan(afterFullKeys.docClicks);
            }

            // Validation errors (both arch-map and direct system-map) + their mounted hosts
            const beforeErrors = await readCounters();
            await clickAt(false, "#host-c .arch-problems li");
            await clickAt(false, "#host-c", true);
            await clickAt(false, "#host-d .smap-problems li");
            await clickAt(false, "#host-d", true);
            const afterErrors = await readCounters();
            expect(afterErrors.answers).toEqual([]);
            expect(afterErrors.docClicks).toBeGreaterThan(beforeErrors.docClicks);
            expect(afterErrors.rootClicks).toBeGreaterThan(beforeErrors.rootClicks);

            // Deliberate answers outside maps (direct option and nested shadow sibling) each emit once
            await clickAt(false, "#opt-a .pick-label");
            const afterPickA = await readCounters();
            expect(afterPickA.answers).toEqual([{ card: "dec-own", label: "Pick A" }]);

            await clickAt(true, "#shadow-outside");
            const afterPickB = await readCounters();
            expect(afterPickB.answers).toEqual([
              { card: "dec-own", label: "Pick A" },
              { card: "dec-own", label: "Pick B" },
            ]);
          } finally {
            await context.close();
          }
        }
      } finally {
        testServer.stop(true);
      }
    },
    45_000,
  );
});
