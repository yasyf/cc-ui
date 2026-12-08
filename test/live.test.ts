import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { resolve } from "node:path";
import type { Browser } from "playwright-core";
import { DEMO_NOW, SHARED_ROWS } from "../src/examples.ts";
import { launchChromium, startAssetServer } from "../src/shot.ts";
import type { PageDoc } from "../src/types.ts";

let browser: Browser;
let server: { url: string; stop: () => void };

beforeAll(async () => {
  const bundlePath = resolve(import.meta.dir, "..", "dist", "cc-page.js");
  server = startAssetServer(bundlePath);
  browser = await launchChromium();
});

afterAll(async () => {
  await browser.close();
  server.stop();
});

describe("live updates, events, and sandboxed custom block", () => {
  test(
    "live update of tasks block updates bars, dollars, records, and preserves open folds",
    async () => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const page = await context.newPage();
      await page.goto(server.url, { waitUntil: "networkidle" });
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
                record: { kind: "PR", title: "monorepo#9820", url: "https://github.com/Forge-AI/monorepo/pull/9820" },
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
      expect(after.row103Record).toContain("monorepo#9820");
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
    "emits DOM events for taps, batch approvals, ask input, open routes, and lazy run steps",
    async () => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const page = await context.newPage();
      await page.goto(server.url, { waitUntil: "networkidle" });
      await page.waitForFunction(() => Boolean(customElements.get("cc-page")));

      const doc: PageDoc = {
        title: "Interactive Events Test",
        blocks: [
          { kind: "waits", title: "Decision", scope: "lane:ssql-v2" },
          { kind: "approve", title: "Approve PRs", scope: "lane:ssql-v2" },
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
          for (const name of ["cc-answer", "cc-answers", "cc-open", "cc-ask", "cc-input", "cc-load-steps"]) {
            el.addEventListener(name, (e) => captured.push({ type: name, detail: (e as CustomEvent).detail }));
          }
          el.rows = rows;
          el.doc = doc;
          const root = el.shadowRoot!;

          root.querySelector<HTMLButtonElement>('[data-cc-answer="dec-401"][data-cc-label="Adopt Verus"]')!.click();
          root.querySelector<HTMLButtonElement>("[data-cc-batch]")!.click();
          root.querySelector<HTMLButtonElement>('[data-cc-open="#/queue/all"]')!.click();

          const askDetails = root.querySelector<HTMLDetailsElement>('details[data-key="ask-dec-401"]')!;
          askDetails.open = true;
          const textarea = askDetails.querySelector<HTMLTextAreaElement>("textarea")!;
          textarea.value = "What is the p99 impact?";
          textarea.dispatchEvent(new Event("input", { bubbles: true }));
          el.updateRows("lane:ssql-v2", {});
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
      expect(events.captured.find((e) => e.type === "cc-answers")?.detail).toEqual({
        picks: [
          { card: "tap:monorepo#9801", label: "Approve" },
          { card: "tap:monorepo#9804", label: "Approve" },
        ],
      });
      expect(events.captured.find((e) => e.type === "cc-open")?.detail).toEqual({ route: "#/queue/all" });
      expect(events.captured.find((e) => e.type === "cc-ask")?.detail).toEqual({
        text: "What is the p99 impact?",
        about: "dec-401",
      });
      expect(events.captured.find((e) => e.type === "cc-load-steps")?.detail).toEqual({ run: "run-lazy" });
      await context.close();
    },
    20_000,
  );

  test(
    "sandboxed custom block isolates origin, receives live updates, and streams model responses",
    async () => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const page = await context.newPage();
      await page.goto(server.url, { waitUntil: "networkidle" });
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
});
