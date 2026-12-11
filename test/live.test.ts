import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { resolve } from "node:path";
import type { Browser } from "playwright-core";
import { DEMO_NOW, DEMO_RUN_STEPS, SHARED_ROWS } from "../src/examples.ts";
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
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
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
            const smapHandle = (host.querySelector(".arch-map") as unknown as { smap?: { audit: () => Promise<Array<{ rule: string; text: string }>> } })?.smap;
            const audit = smapHandle ? await smapHandle.audit() : [];
            return {
              compact: smap.classList.contains("compact"),
              barShown: getComputedStyle(bar).display !== "none",
              glimpseHidden: getComputedStyle(glimpse).display === "none",
              canvasHeight: Math.round(canvas.getBoundingClientRect().height),
              roles,
              badgesByBlock,
              notes,
              labels,
              steps,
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
          expect(inspected.bookshop.canvasHeight).toBeLessThan(560);
        } else {
          expect(inspected.design.canvasHeight).toBeLessThanOrEqual(Math.ceil(viewport.height * 0.8) + 1);
          expect(inspected.bookshop.audit).toEqual([]);
        }

        await context.close();
      }
    },
    30_000,
  );
});
