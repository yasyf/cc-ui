import { beforeAll, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import type { Browser } from "playwright-core";
import {
  BLOCK_EXAMPLES,
  COMPOSITE_EXAMPLE,
  DEMO_AFTER_IMG_SRC,
  DEMO_BEFORE_IMG_SRC,
  DEMO_IMAGE_SRC,
  DEMO_NOW,
  DEMO_RUN_STEPS,
  DEMO_VIDEO_POSTER,
  DEMO_VIDEO_SRC,
  SHARED_ROWS,
} from "../src/examples.ts";
import { PAGE_SCHEMA } from "../src/schema.ts";
import { buildGallery } from "../scripts/gallery.ts";
import { auditRenderedPage, shotDocument, startAssetServer } from "../src/shot.ts";
import { renderDiffBlock, renderRunBlock, stepNarration } from "../src/blocks/activity.ts";
import { renderPageHtml, resolveRows, type LoadedRunSteps } from "../src/blocks/index.ts";
import { renderCalloutBlock, renderCompareBlock, renderRiskBlock, renderStoryBlock } from "../src/blocks/narrative.ts";
import { renderLiveBlock } from "../src/blocks/queue.ts";
import { renderTasksBlock } from "../src/blocks/tasks.ts";
import { clock } from "../src/lib/dom.ts";
import { buildFlowSvgMarkup, renderChartSvg, renderCodeHtml } from "../src/lib/visuals.ts";
import type { ArchDoc, CodeHighlighter, PageDoc, SubjectRow, TaskRow } from "../src/types.ts";
import { getBrowser } from "./browser.ts";
import shop from "./fixtures/arch-shop.json";

describe("render gate at 1280px and 390px", () => {
  let browser: Browser;

  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  const assertDistinctRenderWidths = <TAudit extends { readonly width: number }>(
    audits: readonly TAudit[],
    label: string,
  ): readonly TAudit[] => {
    const widths = audits.map((audit) => audit.width);
    const sorted = [...widths].sort((a, b) => a - b);
    if (sorted.length !== 2 || sorted[0] !== 390 || sorted[1] !== 1280) {
      throw new Error(`[${label}] expected distinct render widths 390 and 1280, got [${widths.join(", ")}]`);
    }
    return audits;
  };

  for (const example of BLOCK_EXAMPLES) {
    test(
      `renders ${example.id} (${example.kind}) without overflow or errors`,
      async () => {
        const res = await shotDocument({
          doc: example.doc,
          rows: example.rows,
          widths: [1280, 390],
          now: DEMO_NOW,
          browser,
        });
        expect(res.valid).toBe(true);
        for (const audit of assertDistinctRenderWidths(res.audits, `block:${example.id}`)) {
          expect(audit.faults).toEqual([]);
          expect(audit.overflow).toBe(false);
          expect(audit.scrollWidth).toBeLessThanOrEqual(audit.innerWidth + 1);
        }
        expect(res.passed).toBe(true);
      },
      20_000,
    );
  }

  test(
    "renders full composite page at 1280px and 390px without overflow",
    async () => {
      const res = await shotDocument({
        doc: COMPOSITE_EXAMPLE.doc,
        rows: COMPOSITE_EXAMPLE.rows,
        widths: [1280, 390],
        now: DEMO_NOW,
        browser,
      });
      expect(res.valid).toBe(true);
      expect(res.passed).toBe(true);

      const requiredWidths = [390, 1280] as const;
      const requiredWidthSet = new Set<number>(requiredWidths);
      const assertCompositeAuditWidths = <TAudit extends { readonly width: number }>(
        audits: readonly TAudit[],
      ): readonly TAudit[] => {
        const counts = new Map<number, number>();
        for (const audit of audits) {
          counts.set(audit.width, (counts.get(audit.width) ?? 0) + 1);
        }
        const issues: string[] = [];
        for (const width of requiredWidths) {
          const count = counts.get(width) ?? 0;
          if (count === 0) issues.push(`missing width ${width}`);
          else if (count !== 1) issues.push(`expected 1 audit for width ${width}, got ${count}`);
        }
        const unexpected = audits.map((audit) => audit.width).filter((width) => !requiredWidthSet.has(width));
        if (unexpected.length > 0) issues.push(`unexpected width(s): ${unexpected.join(", ")}`);
        if (issues.length > 0) {
          throw new Error(`[composite-page] incomplete audit widths: ${issues.join("; ")}`);
        }
        return audits;
      };

      const checkedAudits = assertCompositeAuditWidths(res.audits);
      expect(() => assertCompositeAuditWidths([...checkedAudits].reverse())).not.toThrow();
      console.log(
        `[composite-page] width-guard complete: passed | widths=${checkedAudits.map((audit) => audit.width).join(",")}`,
      );
      for (const [missingWidth, otherWidth] of [
        [390, 1280],
        [1280, 390],
      ] as const) {
        const filtered = checkedAudits.filter((audit) => audit.width !== missingWidth);
        expect(filtered).toHaveLength(checkedAudits.length - 1);
        let thrownMessage: string | null = null;
        try {
          assertCompositeAuditWidths(filtered);
        } catch (err) {
          thrownMessage = err instanceof Error ? err.message : String(err);
        }
        expect(thrownMessage).not.toBeNull();
        expect(thrownMessage ?? "").toMatch(new RegExp(`\\b${missingWidth}\\b`));
        expect(thrownMessage ?? "").not.toMatch(new RegExp(`\\b${otherWidth}\\b`));
        console.log(`[composite-page] width-guard omit-${missingWidth}: rejected | ${thrownMessage}`);
      }

      for (const audit of checkedAudits) {
        expect(audit.faults).toEqual([]);
        expect(audit.overflow).toBe(false);
      }
    },
    20_000,
  );

  test(
    "composite page with host cardRenderer passes 1280px and 390px gate",
    async () => {
      const server = startAssetServer(resolve(import.meta.dir, "..", "dist", "cc-page.js"));
      const doc = {
        ...COMPOSITE_EXAMPLE.doc,
        blocks: [
          ...COMPOSITE_EXAMPLE.doc.blocks,
          { kind: "change" as const, change: "shop#9801" },
          {
            kind: "options" as const,
            title: "Choose proof policy",
            card: "dec-401",
            recommended: "Gate core modules",
            options: [
              { label: "Gate core modules", detail: "Block merge on proof failure." },
              { label: "Advisory only", detail: "Warn without blocking." },
            ],
          },
        ],
      };
      try {
        for (const width of [1280, 390]) {
          const context = await browser.newContext({
            viewport: { width, height: width <= 480 ? 844 : 900 },
            deviceScaleFactor: 2,
          });
          const page = await context.newPage();
          const runtimeErrors: string[] = [];
          page.on("pageerror", (err) => runtimeErrors.push(`pageerror: ${err.message}`));
          page.on("console", (msg) => {
            if (msg.type() === "error") runtimeErrors.push(`console.error: ${msg.text()}`);
          });
          await page.goto(server.url, { waitUntil: "load" });
          await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
          await page.evaluate(
            ({ doc, rows, now }) => {
              const el = document.querySelector("cc-page") as HTMLElement & {
                doc: unknown;
                rows: unknown;
                now: number;
                cardRenderer: (card: { title: string; kind: string }, host: HTMLElement) => void;
              };
              el.now = now;
              el.cardRenderer = (card, host) => {
                const box = document.createElement("div");
                box.style.cssText = "padding:14px;border:1px solid #dfe4de;border-radius:12px;background:#fff;max-width:100%";
                box.textContent = `${card.kind}: ${card.title}`;
                host.appendChild(box);
              };
              el.rows = rows;
              el.doc = doc;
            },
            { doc, rows: COMPOSITE_EXAMPLE.rows, now: DEMO_NOW },
          );
          await page.waitForFunction(() => {
            const root = document.querySelector("cc-page")?.shadowRoot;
            if (!root) return false;
            return Array.from(root.querySelectorAll<HTMLElement>("[data-cc-arch-key]")).every(
              (a) => a.getBoundingClientRect().width === 0 || a.dataset.archState === "ready",
            );
          });
          const audit = await auditRenderedPage(page, width, runtimeErrors);
          expect(audit.faults).toEqual([]);
          expect(audit.overflow).toBe(false);
          expect(audit.scrollWidth).toBeLessThanOrEqual(audit.innerWidth + 1);
          await context.close();
        }
      } finally {
        server.stop();
      }
    },
    20_000,
  );

  test(
    "run block passes 1280px and 390px gate with inline record and lazy steps expanded",
    async () => {
      const server = startAssetServer(resolve(import.meta.dir, "..", "dist", "cc-page.js"));
      const runDoc = BLOCK_EXAMPLES.find((e) => e.id === "run")!.doc;
      const steps = [
        ...DEMO_RUN_STEPS,
        {
          id: "s4",
          tool: "shell",
          arg: "cargo test --workspace --manifest-path crates/shopdb/Cargo.toml -- --nocapture --test-threads=1",
          ok: true,
          at: DEMO_NOW - 60_000,
          duration_ms: 1850,
          input: "cargo test --workspace",
          output: `${"ok line\n".repeat(220)}done`,
        },
      ];
      try {
        for (const width of [1280, 390]) {
          const context = await browser.newContext({
            viewport: { width, height: width <= 480 ? 844 : 900 },
            deviceScaleFactor: 2,
          });
          const page = await context.newPage();
          const runtimeErrors: string[] = [];
          page.on("pageerror", (err) => runtimeErrors.push(`pageerror: ${err.message}`));
          page.on("console", (msg) => {
            if (msg.type() === "error") runtimeErrors.push(`console.error: ${msg.text()}`);
          });
          await page.goto(server.url, { waitUntil: "load" });
          await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
          await page.evaluate(
            ({ doc, rows, now, steps }) => {
              const el = document.querySelector("cc-page") as HTMLElement & {
                doc: unknown;
                rows: unknown;
                now: number;
                loadSteps: (runId: string) => Promise<unknown>;
              };
              el.now = now;
              el.loadSteps = async () => steps;
              el.rows = rows;
              el.doc = doc;
            },
            { doc: runDoc, rows: SHARED_ROWS, now: DEMO_NOW, steps },
          );
          await page.evaluate(() => {
            const root = document.querySelector("cc-page")!.shadowRoot!;
            const recFold = root.querySelector<HTMLDetailsElement>('details[data-key="prod-run-1092-0"]')!;
            recFold.open = true;
            const stepsFold = root.querySelector<HTMLDetailsElement>('details[data-cc-steps-run="run-1092"]')!;
            stepsFold.open = true;
            stepsFold.dispatchEvent(new Event("toggle"));
          });
          await page.waitForFunction(() => {
            const root = document.querySelector("cc-page")?.shadowRoot;
            return (root?.querySelectorAll(".cc-run-steps > li").length ?? 0) === 4;
          });
          await page.evaluate(() => {
            const root = document.querySelector("cc-page")!.shadowRoot!;
            const stepFold = root.querySelector<HTMLDetailsElement>('li[data-key="rstep-run-1092-s4"] details')!;
            stepFold.open = true;
          });
          const audit = await auditRenderedPage(page, width, runtimeErrors);
          expect(audit.faults).toEqual([]);
          expect(audit.overflow).toBe(false);
          expect(audit.scrollWidth).toBeLessThanOrEqual(audit.innerWidth + 1);
          await context.close();
        }
      } finally {
        server.stop();
      }
    },
    20_000,
  );

  test(
    "cc-ui shot CLI outputs valid PNGs for 1280/390 gate and 1200 Slack width",
    async () => {
      const scratch = mkdtempSync(join(tmpdir(), "cc-ui-shot-"));
      try {
        const docPath = join(scratch, "doc.json");
        const rowsPath = join(scratch, "rows.json");
        const outDir = join(scratch, "gate");
        const slackOut = join(scratch, "slack.png");
        writeFileSync(docPath, JSON.stringify(COMPOSITE_EXAMPLE.doc));
        writeFileSync(rowsPath, JSON.stringify(COMPOSITE_EXAMPLE.rows));

        const cli = resolve(import.meta.dir, "..", "bin", "cc-ui.ts");
        const gateProc = Bun.spawnSync(["bun", cli, "shot", docPath, "--rows", rowsPath, "--now", String(DEMO_NOW), "--out", outDir]);
        expect(gateProc.exitCode).toBe(0);
        const desktopPng = readFileSync(join(outDir, "desktop-1280.png"));
        const mobilePng = readFileSync(join(outDir, "mobile-390.png"));
        expect(desktopPng.subarray(0, 4)).toEqual(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
        expect(mobilePng.subarray(0, 4)).toEqual(Buffer.from([0x89, 0x50, 0x4e, 0x47]));

        const slackProc = Bun.spawnSync([
          "bun",
          cli,
          "shot",
          docPath,
          "--rows",
          rowsPath,
          "--now",
          String(DEMO_NOW),
          "--width",
          "1200",
          "--out",
          slackOut,
        ]);
        expect(slackProc.exitCode).toBe(0);
        const slackPng = readFileSync(slackOut);
        expect(slackPng.subarray(0, 4)).toEqual(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
      } finally {
        rmSync(scratch, { recursive: true, force: true });
      }
    },
    30_000,
  );

  test(
    "renders arch-shop fixture and a mermaid source in diagram blocks at 1280px and 390px without overflow",
    async () => {
      const archDoc = shop as ArchDoc;
      const doc: PageDoc = {
        title: "Bookshop System Architecture",
        blocks: [
          { kind: "diagram", title: "Bookshop diagram", arch: archDoc },
          { kind: "diagram", title: "Bookshop flow", source: "flowchart LR\n  Browser --> Shop --> Inventory --> Warehouse --> Courier --> Customer" },
        ],
      };
      const res = await shotDocument({
        doc,
        widths: [1280, 390],
        browser,
      });
      expect(res.valid).toBe(true);
      const checkedAudits = assertDistinctRenderWidths(res.audits, "arch-shop-mermaid");
      const phoneAudit = checkedAudits.find((audit) => audit.width === 390)!;
      const desktopAudit = checkedAudits.find((audit) => audit.width === 1280)!;
      for (const [pairLabel, duplicatePair, expectedWidths] of [
        ["dup-390", [phoneAudit, phoneAudit], "[390, 390]"],
        ["dup-1280", [desktopAudit, desktopAudit], "[1280, 1280]"],
      ] as const) {
        let thrownMessage: string | null = null;
        try {
          assertDistinctRenderWidths(duplicatePair, "arch-shop-mermaid");
        } catch (err) {
          thrownMessage = err instanceof Error ? err.message : String(err);
        }
        expect(thrownMessage).not.toBeNull();
        expect(thrownMessage ?? "").toContain(expectedWidths);
        console.log(`[arch-shop-mermaid] width-guard ${pairLabel}: rejected | ${thrownMessage}`);
      }
      const reversedAudits = [...checkedAudits].reverse();
      expect(reversedAudits.map((audit) => audit.width)).not.toEqual(checkedAudits.map((audit) => audit.width));
      expect(assertDistinctRenderWidths(reversedAudits, "arch-shop-mermaid")).toBe(reversedAudits);
      console.log(
        `[arch-shop-mermaid] width-guard reversed: accepted | widths=${reversedAudits.map((audit) => audit.width).join(",")}`,
      );
      for (const audit of checkedAudits) {
        expect(audit.faults).toEqual([]);
        expect(audit.overflow).toBe(false);
        expect(audit.scrollWidth).toBeLessThanOrEqual(audit.innerWidth + 1);
      }
      expect(res.passed).toBe(true);
    },
    20_000,
  );

  test(
    "video block plays local and data sources with clickable chapters at 1280px and 390px",
    async () => {
      const scratch = mkdtempSync(join(tmpdir(), "cc-ui-video-"));
      const b64 = DEMO_VIDEO_SRC.slice("data:video/webm;base64,".length);
      writeFileSync(join(scratch, "demo.webm"), Buffer.from(b64, "base64"));
      const server = startAssetServer(resolve(import.meta.dir, "..", "dist", "cc-page.js"), scratch);
      const doc: PageDoc = {
        title: "Video Playback Gate",
        blocks: [
          {
            kind: "video",
            id: "local-vid",
            title: "Local relative walkthrough",
            src: "./demo.webm",
            poster: DEMO_VIDEO_POSTER,
            alt: "Local synthetic WAL walkthrough",
            caption: "Served from a relative local path with HTTP Range support.",
            chapters: [
              { at: 0, label: "WAL core split" },
              { at: 1.5, label: "Verus proofs" },
              { at: 3, label: "Staging replay" },
            ],
          },
          {
            kind: "video",
            id: "inline-vid",
            title: "Inline data video",
            src: DEMO_VIDEO_SRC,
            alt: "Inline synthetic WAL walkthrough",
          },
        ],
      };

      try {
        for (const width of [1280, 390]) {
          const context = await browser.newContext({
            viewport: { width, height: width <= 480 ? 844 : 900 },
            deviceScaleFactor: 2,
          });
          const page = await context.newPage();
          const runtimeErrors: string[] = [];
          page.on("pageerror", (err) => runtimeErrors.push(`pageerror: ${err.message}`));
          page.on("console", (msg) => {
            if (msg.type() === "error") runtimeErrors.push(`console.error: ${msg.text()}`);
          });
          await page.goto(server.url, { waitUntil: "load" });
          await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
          await page.evaluate((d) => {
            (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = d;
          }, doc);

          await page.waitForFunction(() => {
            const root = document.querySelector("cc-page")?.shadowRoot;
            if (!root) return false;
            const vids = Array.from(root.querySelectorAll<HTMLVideoElement>("video.cc-video"));
            return vids.length === 2 && vids.every((v) => v.readyState >= 2 && Number.isFinite(v.duration) && v.duration > 0 && v.videoWidth > 0);
          });

          const playback = await page.evaluate(async () => {
            const root = document.querySelector("cc-page")!.shadowRoot!;
            const localVideo = root.querySelector<HTMLVideoElement>('[data-key="local-vid"] video.cc-video')!;
            localVideo.muted = true;
            await localVideo.play();
            await new Promise<void>((resolvePlay) => {
              const start = performance.now();
              const check = () => {
                if (localVideo.currentTime > 0.05 || performance.now() - start > 3000) resolvePlay();
                else setTimeout(check, 25);
              };
              setTimeout(check, 25);
            });
            const playedTime = localVideo.currentTime;
            const wasPlaying = !localVideo.paused;
            localVideo.pause();

            const chapterBtn = root.querySelector<HTMLButtonElement>('[data-key="local-vid"] [data-cc-at="3"]')!;
            chapterBtn.click();
            const seekedTime = localVideo.currentTime;
            return {
              playedTime,
              wasPlaying,
              duration: localVideo.duration,
              videoWidth: localVideo.videoWidth,
              seekedTime,
              chapterActive: chapterBtn.classList.contains("on") && chapterBtn.getAttribute("aria-pressed") === "true",
            };
          });

          expect(playback.wasPlaying).toBe(true);
          expect(playback.playedTime).toBeGreaterThan(0.05);
          expect(playback.duration).toBeGreaterThan(3);
          expect(playback.videoWidth).toBe(320);
          expect(Math.abs(playback.seekedTime - 3)).toBeLessThan(0.5);
          expect(playback.chapterActive).toBe(true);

          const audit = await auditRenderedPage(page, width, runtimeErrors);
          expect(audit.faults).toEqual([]);
          expect(audit.overflow).toBe(false);
          await context.close();
        }
      } finally {
        server.stop();
        rmSync(scratch, { recursive: true, force: true });
      }
    },
    30_000,
  );

  test(
    "image lightbox and before_after image pair render cleanly at 1280px and 390px",
    async () => {
      const server = startAssetServer(resolve(import.meta.dir, "..", "dist", "cc-page.js"));
      const doc: PageDoc = {
        title: "Image and Before-After Pair Gate",
        blocks: [
          {
            kind: "image",
            id: "snap",
            title: "Staging snapshot",
            src: DEMO_IMAGE_SRC,
            alt: "Staging replay dashboard",
            caption: "Click to zoom.",
          },
          {
            kind: "before_after",
            id: "pair",
            title: "Before and after latency",
            before: { src: DEMO_BEFORE_IMG_SRC, alt: "Before extraction" },
            after: { src: DEMO_AFTER_IMG_SRC, alt: "After extraction" },
            caption: "Synthetic replay comparison.",
          },
        ],
      };

      try {
        for (const width of [1280, 390]) {
          const context = await browser.newContext({
            viewport: { width, height: width <= 480 ? 844 : 900 },
            deviceScaleFactor: 2,
          });
          const page = await context.newPage();
          const runtimeErrors: string[] = [];
          page.on("pageerror", (err) => runtimeErrors.push(`pageerror: ${err.message}`));
          page.on("console", (msg) => {
            if (msg.type() === "error") runtimeErrors.push(`console.error: ${msg.text()}`);
          });
          await page.goto(server.url, { waitUntil: "load" });
          await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
          await page.evaluate((d) => {
            (document.querySelector("cc-page") as HTMLElement & { doc: unknown }).doc = d;
          }, doc);

          await page.waitForFunction(() => {
            const root = document.querySelector("cc-page")?.shadowRoot;
            if (!root) return false;
            const imgs = Array.from(root.querySelectorAll<HTMLImageElement>("img.cc-image"));
            return imgs.length === 3 && imgs.every((img) => img.complete && img.naturalWidth > 0);
          });

          const audit = await auditRenderedPage(page, width, runtimeErrors);
          expect(audit.faults).toEqual([]);
          expect(audit.overflow).toBe(false);

          const zoom = await page.evaluate(() => {
            const root = document.querySelector("cc-page")!.shadowRoot!;
            const trigger = root.querySelector<HTMLButtonElement>('[data-key="snap"] .cc-image-trigger')!;
            trigger.click();
            const dialog = root.querySelector<HTMLDialogElement>("dialog.cc-lightbox")!;
            const opened = dialog.open;
            const imgAlt = dialog.querySelector<HTMLImageElement>("img.cc-lightbox-img")!.alt;
            dialog.querySelector<HTMLButtonElement>(".cc-lightbox-close")!.click();
            return { opened, imgAlt, closed: !dialog.open };
          });

          expect(zoom).toEqual({ opened: true, imgAlt: "Staging replay dashboard", closed: true });
          await context.close();
        }
      } finally {
        server.stop();
      }
    },
    20_000,
  );

  test(
    "full change PR card renders video first, diagrams, body sections, checks, reviews, stack, stale head, and answers at 1280px and 390px",
    async () => {
      const server = startAssetServer(resolve(import.meta.dir, "..", "dist", "cc-page.js"));
      const changeDoc = BLOCK_EXAMPLES.find((e) => e.id === "change")!.doc;
      const baseChange = changeDoc.blocks[0]!;
      const doc: PageDoc = {
        ...changeDoc,
        blocks: [
          baseChange.kind === "change"
            ? { ...baseChange, askedHead: "000111222333" }
            : baseChange,
        ],
      };

      try {
        for (const width of [1280, 390]) {
          const context = await browser.newContext({
            viewport: { width, height: width <= 480 ? 844 : 900 },
            deviceScaleFactor: 2,
          });
          const page = await context.newPage();
          const runtimeErrors: string[] = [];
          page.on("pageerror", (err) => runtimeErrors.push(`pageerror: ${err.message}`));
          page.on("console", (msg) => {
            if (msg.type() === "error") runtimeErrors.push(`console.error: ${msg.text()}`);
          });
          await page.goto(server.url, { waitUntil: "load" });
          await page.waitForFunction(() => Boolean(customElements.get("cc-page")));

          await page.evaluate((d) => {
            const w = window as unknown as {
              visualCalls: Array<{ kind: string; source: string }>;
              answers: unknown[];
            };
            w.visualCalls = [];
            w.answers = [];
            const el = document.querySelector("cc-page") as HTMLElement & {
              doc: unknown;
              visualRenderer: (host: HTMLElement, kind: string, source: string) => boolean;
            };
            el.addEventListener("cc-answer", (e) => w.answers.push((e as CustomEvent).detail));
            el.visualRenderer = (host, kind, source) => {
              w.visualCalls.push({ kind, source });
              const rendered = document.createElement("div");
              rendered.className = "host-pr-diagram";
              rendered.textContent = `${kind} rendered`;
              host.replaceChildren(rendered);
              return true;
            };
            el.doc = d;
          }, doc);

          await page.waitForFunction(() => {
            const root = document.querySelector("cc-page")?.shadowRoot;
            if (!root) return false;
            const arch = root.querySelector<HTMLElement>("[data-cc-arch-key]");
            const video = root.querySelector<HTMLVideoElement>("video.cc-video");
            return Boolean(arch && arch.dataset.archState === "ready" && video && video.readyState >= 2);
          });

          const details = await page.evaluate(() => {
            const w = window as unknown as {
              visualCalls: Array<{ kind: string; source: string }>;
              answers: unknown[];
            };
            const root = document.querySelector("cc-page")!.shadowRoot!;
            const videosWrap = root.querySelector(".cc-pr-videos")!;
            const imagesWrap = root.querySelector(".cc-pr-images")!;
            const videoBeforeImage = Boolean(
              videosWrap.compareDocumentPosition(imagesWrap) & Node.DOCUMENT_POSITION_FOLLOWING,
            );
            const bodySections = Array.from(root.querySelectorAll<HTMLElement>("[data-pr-body]")).map(
              (n) => n.dataset.prBody,
            );
            const stackItems = root.querySelectorAll(".cc-stack-item").length;
            const decidesText = root.querySelector(".cc-stack-decides")?.textContent ?? "";
            const staleText = root.querySelector(".cc-pr-stale")?.textContent ?? "";
            const archMounted = Boolean(root.querySelector(".cc-arch-host .arch"));
            const mermaidMounted = Boolean(root.querySelector(".host-pr-diagram"));
            root.querySelector<HTMLButtonElement>('[data-cc-answer="tap:shop#9801"][data-cc-label="Approve"]')!.click();
            return {
              videoBeforeImage,
              bodySections,
              stackItems,
              decidesText,
              staleText,
              archMounted,
              mermaidMounted,
              visualCalls: w.visualCalls,
              answers: w.answers,
            };
          });

          expect(details.videoBeforeImage).toBe(true);
          expect(details.bodySections).toEqual([
            "summary",
            "refresher",
            "stored_data",
            "surprise",
            "show_me",
            "plan",
            "staging",
          ]);
          expect(details.stackItems).toBe(3);
          expect(details.decidesText).toContain("shop#9804");
          expect(details.staleText).toContain("0001112");
          expect(details.staleText).toContain("f3a6f23");
          expect(details.archMounted).toBe(true);
          expect(details.mermaidMounted).toBe(true);
          expect(details.visualCalls).toHaveLength(1);
          expect(details.visualCalls[0]!.kind).toBe("mermaid");
          expect(details.answers).toEqual([{ card: "tap:shop#9801", label: "Approve", head: "f3a6f2391b02" }]);

          const audit = await auditRenderedPage(page, width, runtimeErrors);
          expect(audit.faults).toEqual([]);
          expect(audit.overflow).toBe(false);
          await context.close();
        }
      } finally {
        server.stop();
      }
    },
    30_000,
  );

  test(
    "hosted gallery builds schemas and renders every kind cleanly at 1280px and 390px",
    async () => {
      const galleryDir = mkdtempSync(join(tmpdir(), "cc-ui-gallery-"));
      const built = buildGallery(galleryDir);
      expect(built.exampleCount).toBe(BLOCK_EXAMPLES.length);

      const distDir = resolve(import.meta.dir, "..", "dist");
      expect(readFileSync(join(galleryDir, "page.schema.json"), "utf8")).toBe(
        readFileSync(join(distDir, "page.schema.json"), "utf8"),
      );
      expect(readFileSync(join(galleryDir, "arch-map.schema.json"), "utf8")).toBe(
        readFileSync(join(distDir, "arch-map.schema.json"), "utf8"),
      );

      const mimeByExt: Record<string, string> = {
        ".html": "text/html; charset=utf-8",
        ".js": "text/javascript; charset=utf-8",
        ".json": "application/json; charset=utf-8",
      };
      const server = Bun.serve({
        hostname: "127.0.0.1",
        port: 0,
        fetch(req) {
          const path = new URL(req.url).pathname;
          const rel = path === "/" ? "index.html" : path.replace(/^\/+/, "");
          const target = join(galleryDir, rel);
          if (!existsSync(target)) return new Response("Not Found", { status: 404 });
          const ext = rel.slice(rel.lastIndexOf("."));
          return new Response(Bun.file(target), {
            headers: { "content-type": mimeByExt[ext] ?? "application/octet-stream" },
          });
        },
      });

      const schemaKinds = PAGE_SCHEMA.$defs.block.oneOf.map((b) => b.properties.kind.const);

      try {
        for (const width of [1280, 390]) {
          const context = await browser.newContext({
            viewport: { width, height: width <= 480 ? 844 : 900 },
            deviceScaleFactor: 2,
          });
          const page = await context.newPage();
          const runtimeErrors: string[] = [];
          page.on("pageerror", (err) => runtimeErrors.push(`pageerror: ${err.message}`));
          page.on("console", (msg) => {
            if (msg.type() === "error") runtimeErrors.push(`console.error: ${msg.text()}`);
          });

          await page.goto(`http://127.0.0.1:${server.port}/`, { waitUntil: "load" });
          await page.waitForFunction(() => {
            if (document.documentElement.dataset.galleryState !== "ready") return false;
            const pages = Array.from(document.querySelectorAll<HTMLElement>("cc-page"));
            if (!pages.length) return false;
            return pages.every((el) => {
              if (el.dataset.ccState !== "ready" || !el.shadowRoot) return false;
              const frames = Array.from(el.shadowRoot.querySelectorAll<HTMLIFrameElement>("iframe[data-cc-frame]"));
              if (!frames.every((f) => f.dataset.kitState === "ready")) return false;
              const arches = Array.from(el.shadowRoot.querySelectorAll<HTMLElement>("[data-cc-arch-key]"));
              if (!arches.every((a) => a.getBoundingClientRect().width === 0 || a.dataset.archState === "ready")) return false;
              const visuals = Array.from(el.shadowRoot.querySelectorAll<HTMLElement>("[data-cc-visual-state]"));
              return visuals.every((v) => v.getBoundingClientRect().width === 0 || v.dataset.ccVisualState === "ready");
            });
          });

          const check = await page.evaluate(() => {
            const kinds = Array.from(document.querySelectorAll<HTMLElement>("[data-gallery-kind]")).map(
              (el) => el.dataset.galleryKind ?? "",
            );
            const hasComposite = Boolean(document.querySelector('[data-gallery-id="composite"]'));
            const diagramCard = document.querySelector<HTMLElement>('#ex-diagram cc-page');
            const mermaidSvg = Boolean(diagramCard?.shadowRoot?.querySelector('[data-cc-visual="mermaid"] svg'));
            return {
              kinds,
              hasComposite,
              mermaidSvg,
              scrollWidth: document.documentElement.scrollWidth,
              innerWidth: window.innerWidth,
            };
          });

          expect(runtimeErrors).toEqual([]);
          expect(check.hasComposite).toBe(true);
          expect(check.mermaidSvg).toBe(true);
          expect(check.scrollWidth).toBeLessThanOrEqual(check.innerWidth + 1);
          const renderedKinds = new Set(check.kinds);
          for (const kind of schemaKinds) {
            expect(renderedKinds.has(kind)).toBe(true);
          }
          await context.close();
        }
      } finally {
        server.stop(true);
        rmSync(galleryDir, { recursive: true, force: true });
      }
    },
    45_000,
  );

  test(
    "shot supports --assets-root, audits all tabs, renders mermaid, and captures default video poster",
    async () => {
      const root = mkdtempSync(join(tmpdir(), "cc-ui-tooling-"));
      const docsDir = join(root, "docs");
      const mediaDir = join(root, "media");
      const outDir = join(root, "shots");
      mkdirSync(docsDir, { recursive: true });
      mkdirSync(mediaDir, { recursive: true });

      try {
        const videoB64 = DEMO_VIDEO_SRC.slice("data:video/webm;base64,".length);
        const videoFile = join(mediaDir, "walkthrough.webm");
        writeFileSync(videoFile, Buffer.from(videoB64, "base64"));

        const imgFile = join(mediaDir, "metrics.svg");
        const imgSvg = decodeURIComponent(DEMO_IMAGE_SRC.slice(DEMO_IMAGE_SRC.indexOf(",") + 1));
        writeFileSync(imgFile, imgSvg);

        const doc: PageDoc = {
          title: "Tooling Gate Verification",
          glance: {
            tone: "good",
            status: "All subsystems healthy",
            next: "Promote canary to 100%",
            why: "Replay held 38ms p99 across 120k writes.",
          },
          blocks: [
            {
              kind: "video",
              title: "No-poster walkthrough",
              src: "../media/walkthrough.webm",
              caption: "Local log at [staging report](../media/metrics.svg).",
            },
            {
              kind: "image",
              title: "Absolute assets-root snapshot",
              src: imgFile,
              alt: "Metrics snapshot loaded via assets-root",
            },
            {
              kind: "diagram",
              title: "Mermaid pipeline",
              format: "mermaid",
              source: "flowchart LR\n  A[Ingest] --> B[Verify] --> C[Replay] --> D[Canary] --> E[Promote]",
            },
            {
              kind: "change",
              group: "Pull requests",
              repo: "acme/shop",
              number: 101,
              title: "#101",
              headline: "Extract pure WAL state machine",
              status: "Ready to land",
              tone: "good",
              checks: "pass",
              review: "approved",
            },
            {
              kind: "change",
              group: "Pull requests",
              repo: "acme/shop",
              number: 102,
              title: "Add linearizable read barrier",
              status: "Waiting for staging replay verification across all three regional clusters",
              tone: "warn",
              checks: "pending",
              review: "approved",
            },
          ],
        };

        const res = await shotDocument({
          doc,
          widths: [1280, 390],
          out: outDir,
          baseDir: docsDir,
          assetsRoot: root,
          browser,
        });

        expect(res.valid).toBe(true);
        expect(res.passed).toBe(true);
        for (const audit of assertDistinctRenderWidths(res.audits, "assets-and-tabs")) {
          expect(audit.faults).toEqual([]);
          expect(audit.overflow).toBe(false);
          expect(audit.outPath && existsSync(audit.outPath)).toBe(true);
          expect(audit.tabPaths).toHaveLength(1);
          expect(existsSync(audit.tabPaths![0]!)).toBe(true);
        }

        const server = startAssetServer(resolve(import.meta.dir, "..", "dist", "cc-page.js"), docsDir, root);
        try {
          const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
          const page = await context.newPage();
          await page.goto(server.url, { waitUntil: "load" });
          await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
          await page.evaluate((d) => {
            const w = window as unknown as { __ccVisualRenderer?: unknown };
            const el = document.querySelector("cc-page") as HTMLElement & { doc: unknown; visualRenderer: unknown };
            el.visualRenderer = w.__ccVisualRenderer;
            el.doc = d;
          }, doc);
          await page.waitForFunction(() => {
            const rootEl = document.querySelector("cc-page")?.shadowRoot;
            if (!rootEl) return false;
            const fig = rootEl.querySelector<HTMLElement>('[data-cc-visual="mermaid"]');
            const vid = rootEl.querySelector<HTMLVideoElement>("video.cc-video");
            const img = rootEl.querySelector<HTMLImageElement>("img.cc-image");
            return Boolean(
              fig?.dataset.ccVisualState === "ready" &&
                fig.querySelector("svg") &&
                vid?.getAttribute("poster")?.startsWith("data:image/") &&
                img?.complete &&
                img.naturalWidth > 0,
            );
          });
          const checks = await page.evaluate(() => {
            const el = document.querySelector("cc-page")!;
            const rootEl = el.shadowRoot!;
            const tabs = Array.from(rootEl.querySelectorAll<HTMLButtonElement>("button[data-cc-tab]")).map((b) =>
              b.textContent?.trim(),
            );
            const sub = rootEl.querySelector(".cc-pr-sub");
            const ask = rootEl.querySelector(".cc-ask-form");
            const opened: string[] = [];
            el.addEventListener("cc-open", (ev) => opened.push((ev as CustomEvent<{ route: string }>).detail.route));
            const linkBtn = rootEl.querySelector<HTMLButtonElement>(".cc-video-figure figcaption button[data-cc-open]");
            linkBtn?.click();
            const linkHref = linkBtn?.getAttribute("data-cc-open") ?? undefined;
            return { tabs, hasSub: Boolean(sub), hasAsk: Boolean(ask), linkHref, opened };
          });
          expect(checks.tabs).toEqual(["#101", "#102"]);
          expect(checks.hasSub).toBe(false);
          expect(checks.hasAsk).toBe(false);
          expect(checks.linkHref).toBe("../media/metrics.svg");
          expect(checks.opened).toEqual(["../media/metrics.svg"]);
          await context.close();
        } finally {
          server.stop();
        }
      } finally {
        rmSync(root, { recursive: true, force: true });
      }
    },
    45_000,
  );

  test(
    "cc-ui shot --scale 2 paints an offscreen sandboxed custom frame below arch at real 2x DPR",
    async () => {
      const scratch = mkdtempSync(join(tmpdir(), "cc-ui-offscreen-dpr2-"));
      try {
        const docPath = join(scratch, "doc.json");
        const outPng = join(scratch, "shot.png");
        const archDoc = shop as ArchDoc;
        const doc: PageDoc = {
          title: "Offscreen Custom Frame at 2x Scale",
          blocks: [
            { kind: "diagram", id: "arch-top", title: "Primary topology", arch: archDoc },
            { kind: "diagram", id: "arch-mid", title: "Secondary topology", arch: archDoc },
            {
              kind: "custom",
              id: "offscreen-dpr2",
              title: "Below-the-fold high-DPI canvas",
              height: 140,
              html: '<canvas id="c" style="display:block;width:600px;height:120px"></canvas>',
              code: [
                "kit.live(() => {",
                "  requestAnimationFrame(() => {",
                "    const dpr = window.devicePixelRatio;",
                '    const c = document.getElementById("c");',
                "    c.width = Math.round(600 * dpr);",
                "    c.height = Math.round(120 * dpr);",
                '    const ctx = c.getContext("2d");',
                "    for (let x = 0; x < c.width; x++) {",
                '      ctx.fillStyle = window.origin === "null" && dpr === 2',
                '        ? (x % 2 === 0 ? "#e03131" : "#1971c2")',
                '        : "#ffd43b";',
                "      ctx.fillRect(x, 0, 1, c.height);",
                "    }",
                "  });",
                "});",
              ].join("\n"),
            },
          ],
        };
        writeFileSync(docPath, JSON.stringify(doc));

        const cli = resolve(import.meta.dir, "..", "bin", "cc-ui.ts");
        const proc = Bun.spawnSync(["bun", cli, "shot", docPath, "--width", "1280", "--scale", "2", "--out", outPng]);
        if (proc.exitCode !== 0) {
          throw new Error(`cc-ui shot failed (${proc.exitCode}): ${proc.stderr.toString()} ${proc.stdout.toString()}`);
        }
        const payload = JSON.parse(proc.stdout.toString()) as {
          passed: boolean;
          audits: Array<{ faults: string[]; overflow: boolean; height: number }>;
        };
        expect(payload.passed).toBe(true);
        expect(payload.audits[0]?.faults).toEqual([]);
        expect(payload.audits[0]?.overflow).toBe(false);
        expect(payload.audits[0]?.height).toBeGreaterThan(1000);

        const context = await browser.newContext();
        try {
          const page = await context.newPage();
          const pngUrl = `data:image/png;base64,${readFileSync(outPng).toString("base64")}`;
          const inspected = await page.evaluate(async (src) => {
            const img = new Image();
            img.src = src;
            await img.decode();
            const canvas = document.createElement("canvas");
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;
            const ctx = canvas.getContext("2d")!;
            ctx.drawImage(img, 0, 0);
            const { data, width, height } = ctx.getImageData(0, 1800, img.naturalWidth, img.naturalHeight - 1800);
            const isRed = (i: number) => data[i]! > 200 && data[i + 1]! < 80 && data[i + 2]! < 80;
            const isBlue = (i: number) => data[i]! < 80 && data[i + 2]! > 160;
            let bestSpan = 0;
            let bestFlips = 0;
            for (let y = 0; y < height; y++) {
              let minX = width;
              let maxX = -1;
              let flips = 0;
              const row = y * width * 4;
              for (let x = 0; x < width; x++) {
                const i = row + x * 4;
                const r = isRed(i);
                const b = isBlue(i);
                if (r || b) {
                  if (x < minX) minX = x;
                  if (x > maxX) maxX = x;
                  if (x + 1 < width && ((r && isBlue(i + 4)) || (b && isRed(i + 4)))) flips++;
                }
              }
              if (flips > bestFlips) {
                bestFlips = flips;
                bestSpan = maxX - minX + 1;
              }
            }
            return { width: img.naturalWidth, height: img.naturalHeight, bestSpan, bestFlips };
          }, pngUrl);
          expect(inspected.width).toBe(2560);
          expect(inspected.height).toBeGreaterThan(2000);
          expect(inspected.bestSpan).toBeGreaterThanOrEqual(1150);
          expect(inspected.bestFlips).toBeGreaterThanOrEqual(1000);
        } finally {
          await context.close();
        }
      } finally {
        rmSync(scratch, { recursive: true, force: true });
      }
    },
    30_000,
  );

  test(
    "cc-page applies el.codeHighlighter spans with shared styles and preserves main defaults for unmatched code and fences",
    async () => {
      const server = startAssetServer(resolve(import.meta.dir, "..", "dist", "cc-page.js"));
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      try {
        const page = await context.newPage();
        await page.goto(server.url, { waitUntil: "load" });
        await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
        await page.evaluate(() => {
          const el = document.querySelector("cc-page") as HTMLElement & {
            codeHighlighter: ((source: string, language: string) => Array<{ text: string; kind?: string }> | null) | null;
            doc: unknown;
          };
          el.codeHighlighter = (source, language) => {
            if (language.toLowerCase() !== "quarry") return null;
            if (source === "pipeline @in |> emit {|<a>|} count(@id)") {
              return [
                { text: "pipeline", kind: "keyword" },
                { text: " " },
                { text: "@in", kind: "variable" },
                { text: " " },
                { text: "|>", kind: "operator" },
                { text: " " },
                { text: "emit", kind: "keyword" },
                { text: " " },
                { text: "{|<a>|}", kind: "string" },
                { text: " " },
                { text: "count", kind: "built_in" },
                { text: "(" },
                { text: "@id", kind: "variable" },
                { text: ")" },
              ];
            }
            return null;
          };
          el.doc = {
            title: "Host Code Highlighter",
            blocks: [
              {
                kind: "code",
                id: "registered",
                language: "quarry",
                source: "pipeline @in |> emit {|<a>|} count(@id)",
              },
              {
                kind: "code",
                id: "unmatched",
                language: "unknown-dsl",
                source: 'const x = "<script>alert(1)</script>";',
              },
              {
                kind: "text",
                id: "fence",
                text: "```sh\necho ok\n```",
              },
            ],
          };
        });
        await page.waitForFunction(() => document.querySelector<HTMLElement>("cc-page")?.dataset.ccState === "ready");
        const inspected = await page.evaluate(() => {
          const root = document.querySelector("cc-page")!.shadowRoot!;
          const registered = root.querySelector('[data-key="registered"] pre.cc-code code')!;
          const unmatched = root.querySelector('[data-key="unmatched"] pre.cc-code code')!;
          const fence = root.querySelector('[data-key="fence"]')!;
          const baseColor = getComputedStyle(registered).color;
          const kwEl = registered.querySelector<HTMLElement>(".tok-kw");
          const strEl = registered.querySelector<HTMLElement>(".tok-str");
          const varEl = registered.querySelector<HTMLElement>(".tok-var");
          const fnEl = registered.querySelector<HTMLElement>(".tok-fn");
          return {
            baseColor,
            kwColor: kwEl ? getComputedStyle(kwEl).color : null,
            strColor: strEl ? getComputedStyle(strEl).color : null,
            varColor: varEl ? getComputedStyle(varEl).color : null,
            fnColor: fnEl ? getComputedStyle(fnEl).color : null,
            strText: strEl?.textContent ?? "",
            unmatchedHasKw: Boolean(unmatched.querySelector(".tok-kw")),
            unmatchedText: unmatched.textContent ?? "",
            fenceHasPre: Boolean(fence.querySelector("pre.cc-pre code")),
            fenceHasBadge: Boolean(fence.querySelector(".cc-code-lang")),
            scriptCount: root.querySelectorAll("script").length,
          };
        });
        expect(inspected.kwColor).not.toBeNull();
        expect(inspected.kwColor).not.toBe(inspected.baseColor);
        expect(inspected.strColor).not.toBe(inspected.baseColor);
        expect(inspected.varColor).not.toBe(inspected.baseColor);
        expect(inspected.fnColor).not.toBe(inspected.baseColor);
        expect(inspected.strText).toBe("{|<a>|}");
        expect(inspected.unmatchedHasKw).toBe(true);
        expect(inspected.unmatchedText).toBe('const x = "<script>alert(1)</script>";');
        expect(inspected.fenceHasPre).toBe(true);
        expect(inspected.fenceHasBadge).toBe(false);
        expect(inspected.scriptCount).toBe(0);
      } finally {
        await context.close();
        server.stop();
      }
    },
    20_000,
  );
});

test("a headless page omits its title and keeps its summary and blocks", () => {
  const doc: PageDoc = { title: "Ship it?", summary: "Yes, today.", blocks: [{ kind: "text", text: "Why now." }] };
  const state = {
    rows: {},
    now: 0,
    storySteps: new Map(),
    groupTabs: new Map(),
    archMounts: [],
    runSteps: new Map(),
    hasStepsLoader: false,
    hostedCards: null,
  };
  expect(renderPageHtml(doc, { ...state, headless: false })).toContain('class="cc-page-title"');
  const headless = renderPageHtml(doc, { ...state, headless: true });
  expect(headless).not.toContain('class="cc-page-title"');
  expect(headless).toContain("Yes, today.");
  expect(headless).toContain("Why now.");
});

test("a diff block renders every diff in scope and marks the reader's own notes", () => {
  const diffs = ["shop#1", "shop#2", "shop#3", "shop#4"].map((id) => ({
    id,
    files: [{ path: `src/${id.replace("#", "-")}.ts`, status: "modified" as const, added: 1, removed: 0, hunks: [] }],
    comments: [{ id: `${id}-c`, path: `src/${id.replace("#", "-")}.ts`, author: "dana", mine: id === "shop#4", body: "Looks right." }],
  }));
  const html = renderDiffBlock({ kind: "diff" }, diffs);
  expect(html).toContain("src/shop-4.ts");
  expect(html).toContain('class="cc-df-note mine"');
});

test("a diagram without a host renderer shows its source as code under its caption", () => {
  const doc: PageDoc = {
    title: "Flow",
    blocks: [{ kind: "diagram", id: "flow", format: "dot", source: "digraph { a -> b }", caption: "Two steps" }],
  };
  const html = renderPageHtml(doc, {
    rows: {},
    now: 0,
    storySteps: new Map(),
    groupTabs: new Map(),
    archMounts: [],
    runSteps: new Map(),
    hasStepsLoader: false,
    hostedCards: null,
    headless: false,
  });
  expect(html).toContain('data-cc-visual="dot"');
  expect(html).toContain('data-cc-visual-key="flow"');
  expect(html).toContain('<span class="cc-code-lang">dot</span>');
  expect(html).toContain("digraph { a -&gt; b }");
  expect(html).toContain("<figcaption>Two steps</figcaption>");
  expect(html).not.toContain("<svg");
});

test("resolveRows passes every host-supplied key through with all, scope, and block precedence", () => {
  const resolved = resolveRows(
    {
      all: { at: 100, budget: { total: 50 }, flags: { live: false }, kept: "from-all" },
      "lane:billing": { budget: { total: 250 }, zero: 0, kept: undefined },
      "block-1": { summary: "override", flags: { live: true } },
    },
    "lane:billing",
    "block-1",
  );
  expect(resolved.at).toBe(100);
  expect(resolved.budget).toEqual({ total: 250 });
  expect(resolved.flags).toEqual({ live: true });
  expect(resolved.summary).toBe("override");
  expect(resolved.zero).toBe(0);
  expect(resolved.kept).toBe("from-all");
});

test("cards block draws bare with cc-hosted-card only when hostedCards is active", () => {
  const doc: PageDoc = {
    title: "Hosted Cards",
    blocks: [{ kind: "cards", id: "c1", title: "Open items", scope: "lane:shopdb-v2" }],
  };
  const base = {
    rows: SHARED_ROWS,
    now: DEMO_NOW,
    storySteps: new Map(),
    groupTabs: new Map(),
    archMounts: [],
    runSteps: new Map(),
    hasStepsLoader: false,
    headless: false,
  };
  const hostedHtml = renderPageHtml(doc, { ...base, hostedCards: [] });
  expect(hostedHtml).toContain('class="cc-block kind-cards cc-hosted-card"');
  expect(hostedHtml).not.toContain('class="cc-block-title"');

  const builtinHtml = renderPageHtml(doc, { ...base, hostedCards: null });
  expect(builtinHtml).toContain('class="cc-block kind-cards"');
  expect(builtinHtml).not.toContain("cc-hosted-card");
  expect(builtinHtml).toContain('<h2 class="cc-block-title">Open items</h2>');
});

test("callout and risk bodies render markdown prose lists and paragraphs", () => {
  const calloutHtml = renderCalloutBlock({
    kind: "callout",
    title: "Before cutover",
    text: "Run two checks:\n\n- Drain queue\n- Verify checksums",
    tone: "good",
  });
  expect(calloutHtml).toContain('<div class="cc-prose">');
  expect(calloutHtml).toContain('<ul class="cc-list"><li>Drain queue</li><li>Verify checksums</li></ul>');
  expect(calloutHtml).toContain("<p>Run two checks:</p>");

  const riskHtml = renderRiskBlock({
    kind: "risk",
    title: "Five rollout risks",
    text: "1. First risk\n2. Second risk\n3. Third risk\n4. Fourth risk\n5. Fifth risk",
    tone: "warn",
  });
  expect(riskHtml).toContain('<div class="cc-prose">');
  expect(riskHtml).toContain(
    '<ol class="cc-list"><li>First risk</li><li>Second risk</li><li>Third risk</li><li>Fourth risk</li><li>Fifth risk</li></ol>',
  );
});

test("stepNarration uses step description or plain words for tool names", () => {
  expect(stepNarration({ tool: "shell", description: "Verify WAL core invariants", arg: "cargo verus" })).toBe(
    "Verify WAL core invariants",
  );
  expect(
    stepNarration({
      tool: "Bash",
      arg: "pytest -q",
      input: JSON.stringify({ command: "pytest -q", description: "Run unit test suite" }),
    }),
  ).toBe("Run unit test suite");
  expect(stepNarration({ tool: "read", arg: "crates/shopdb/src/wal.rs" })).toBe("Read crates/shopdb/src/wal.rs");
  expect(stepNarration({ tool: "shell", arg: "cargo test" })).toBe("Ran cargo test");
  expect(stepNarration({ tool: "write", arg: "notes/summary.md" })).toBe("Wrote notes/summary.md");
  expect(stepNarration({ tool: "Bash" })).toBe("Ran command");
  expect(stepNarration({ tool: "mcp__github__get_pull_request", arg: "42" })).toBe("Get pull request: 42");
});

test("job run renders one-line verdict with raw tail in collapsed pre and hides tokens and attach behind details", () => {
  const html = renderRunBlock(
    { kind: "run", run: "job-1" },
    [
      {
        id: "job-1",
        role: "Job",
        status: "failed",
        started: DEMO_NOW - 12_000,
        finished: DEMO_NOW,
        host: "box-1",
        attach: "ssh box-1 tmux attach -t job-1",
        tokens: { input: 500, output: 120 },
        result: "Collecting pytest\n# not a heading\n*not bold*\n=== 1 failed, 41 passed in 2.80s ===",
      },
    ],
    DEMO_NOW,
    new Map(),
    false,
  );
  expect(html).not.toContain('class="cc-prose"');
  expect(html).not.toContain("<h3");
  expect(html).toContain("1 failed, 41 passed in 2.80s");
  expect(html).toContain('<details class="cc-fold-inline cc-run-output" data-key="output-job-1">');
  expect(html).not.toContain('data-key="output-job-1" open');
  expect(html).toContain('<pre class="cc-pre"><code>Collecting pytest');
  expect(html).toContain('<details class="cc-fold-inline cc-run-details" data-key="details-job-1">');
  expect(html).not.toContain('data-key="details-job-1" open');
  expect(html).toContain("ssh box-1 tmux attach -t job-1");
  expect(html).toContain("500");
});

test("run block steps pill prefixes First while more pages remain and drops it once loaded", () => {
  const run = { id: "run-paged", role: "Worker", status: "done", has_steps: true };
  const steps = Array.from({ length: 50 }, (_, i) => ({ id: `s${i}`, tool: "read", arg: `f${i}.ts` }));

  const pagedHtml = renderRunBlock(
    { kind: "run", run: "run-paged" },
    [run],
    DEMO_NOW,
    new Map<string, LoadedRunSteps>([["run-paged", { status: "loaded", steps, next: 50 }]]),
    true,
  );
  expect(pagedHtml).toContain('<summary>What it did <span class="cc-pill">First 50 calls</span></summary>');

  const fullHtml = renderRunBlock(
    { kind: "run", run: "run-paged" },
    [run],
    DEMO_NOW,
    new Map<string, LoadedRunSteps>([["run-paged", { status: "loaded", steps }]]),
    true,
  );
  expect(fullHtml).toContain('<summary>What it did <span class="cc-pill">50 calls</span></summary>');
});

test("a subject row shows its reason whatever its tone, so a stopped task says why", async () => {
  const { renderSubjectRow } = await import("../src/blocks/queue.ts");
  const html = renderSubjectRow({ id: "task-1", title: "Rebuild the box", status: "stopped", reason: "stopped: replaced by task-2" });
  expect(html).toContain("stopped: replaced by task-2");
});

test("tasks block excludes stopped tasks from ring and swimlane totals and shows stopped count in stats", () => {
  const tasks: TaskRow[] = [
    { id: "t1", title: "Done one", role: "Builder", state: "done", started: DEMO_NOW - 120_000, finished: DEMO_NOW - 60_000, dollars: 1.5 },
    { id: "t2", title: "Stopped one", role: "Builder", state: "stopped", reason: "replaced" },
    { id: "t3", title: "Working one", role: "Builder", state: "working", started: DEMO_NOW - 30_000 },
    { id: "t4", title: "Merged one", role: "Operator", state: "merged", started: DEMO_NOW - 180_000, finished: DEMO_NOW - 120_000 },
    { id: "t5", title: "Stopped two", role: "Operator", state: "stopped" },
  ];
  const html = renderTasksBlock({ kind: "tasks", scope: "lane:test" }, tasks, DEMO_NOW);
  expect(html).toContain('aria-label="2 of 3 tasks done"');
  expect(html).toContain("<figcaption><strong>2</strong><span>/3</span></figcaption>");
  expect(html).toContain('<span class="cc-stat tone-plain"><strong>2</strong><small>stopped</small></span>');
  expect(html).toContain('data-key="lane-Builder"><div class="cc-swimlane-head"><strong>Builder</strong><span>1/2 done</span></div>');
  expect(html).toContain('data-key="lane-Operator"><div class="cc-swimlane-head"><strong>Operator</strong><span>1/1 done</span></div>');
  expect(html).not.toContain('data-key="tasks-finished"');
});

test("tasks block with 8 or fewer finished rows keeps all rows visible without folding", () => {
  const tasks: TaskRow[] = Array.from({ length: 8 }, (_, i) => ({
    id: `t-${i + 1}`,
    title: `Task ${i + 1}`,
    role: i < 4 ? "Operator" : "Builder",
    state: "done",
    started: DEMO_NOW - (20 - i) * 60_000,
    finished: DEMO_NOW - (10 - i) * 60_000,
  }));
  const html = renderTasksBlock({ kind: "tasks", scope: "ask:small" }, tasks, DEMO_NOW);
  expect(html).not.toContain('data-key="tasks-finished"');
  expect(html).not.toContain("more finished");
  expect(html).toContain('data-key="lane-Operator"');
  expect(html).toContain('data-key="lane-Builder"');
  for (let i = 1; i <= 8; i++) {
    expect(html).toContain(`data-key="task-t-${i}"`);
  }
});

test("tasks block with more than 8 rows puts live rows first in swimlanes and folds older finished rows", () => {
  const tasks: TaskRow[] = [
    { id: "d-old", title: "Oldest done", role: "Operator", state: "done", started: DEMO_NOW - 60 * 60_000, finished: DEMO_NOW - 50 * 60_000 },
    { id: "s-mid", title: "Stopped mid", role: "Operator", state: "stopped", finished: DEMO_NOW - 40 * 60_000 },
    { id: "d-3", title: "Third recent", role: "Builder", state: "done", started: DEMO_NOW - 35 * 60_000, finished: DEMO_NOW - 30 * 60_000 },
    { id: "d-2", title: "Second recent", role: "Reviewer", state: "done", started: DEMO_NOW - 25 * 60_000, finished: DEMO_NOW - 20 * 60_000 },
    { id: "d-1", title: "Most recent", role: "Operator", state: "done", started: DEMO_NOW - 15 * 60_000, finished: DEMO_NOW - 10 * 60_000 },
    { id: "live-work", title: "Working task", role: "Builder", state: "working", started: DEMO_NOW - 5 * 60_000 },
    { id: "live-held", title: "Held task", role: "Builder", state: "held", started: DEMO_NOW - 8 * 60_000 },
    { id: "live-fail", title: "Failed task", role: "Operator", state: "failed", started: DEMO_NOW - 12 * 60_000, finished: DEMO_NOW - 11 * 60_000 },
    { id: "live-queue", title: "Queued task", role: "Operator", state: "queued", queued: DEMO_NOW - 2 * 60_000 },
  ];
  const html = renderTasksBlock({ kind: "tasks", scope: "lane:big" }, tasks, DEMO_NOW);
  expect(html).toContain('aria-label="4 of 8 tasks done"');
  expect(html).toContain('<span class="cc-stat tone-plain"><strong>1</strong><small>stopped</small></span>');
  expect(html).toContain('data-key="lane-Operator"><div class="cc-swimlane-head"><strong>Operator</strong><span>2/4 done</span></div>');
  expect(html).toContain('data-key="lane-Builder"><div class="cc-swimlane-head"><strong>Builder</strong><span>1/3 done</span></div>');
  expect(html).not.toContain('data-key="lane-Reviewer"');

  const detailsIdx = html.indexOf('<details class="cc-tasks-more" data-key="tasks-finished">');
  expect(detailsIdx).toBeGreaterThan(-1);
  expect(html).not.toContain('data-key="tasks-finished" open');
  expect(html).toContain("<summary>2 more finished</summary>");

  const beforeDetails = html.slice(0, detailsIdx);
  const insideDetails = html.slice(detailsIdx);
  for (const id of ["live-work", "live-held", "live-fail", "live-queue", "d-1", "d-2", "d-3"]) {
    expect(beforeDetails).toContain(`data-key="task-${id}"`);
  }
  expect(beforeDetails.indexOf('data-key="task-live-queue"')).toBeLessThan(beforeDetails.indexOf('data-key="task-d-1"'));
  expect(beforeDetails.indexOf('data-key="task-d-1"')).toBeLessThan(beforeDetails.indexOf('data-key="task-d-2"'));
  expect(beforeDetails.indexOf('data-key="task-d-2"')).toBeLessThan(beforeDetails.indexOf('data-key="task-d-3"'));
  expect(insideDetails).toContain('data-key="task-s-mid"');
  expect(insideDetails).toContain('data-key="task-d-old"');
});

test("tasks block leaves duration empty on finished rows without start and end and omits zero or missing cost", () => {
  const tasks: TaskRow[] = [
    { id: "done-timed", title: "Done timed", role: "Builder", state: "done", started: DEMO_NOW - 120_000, finished: DEMO_NOW, dollars: 1.25 },
    { id: "done-notime", title: "Done no time", role: "Builder", state: "done", queued: DEMO_NOW - 60_000, dollars: 0 },
    { id: "done-startonly", title: "Done start only", role: "Builder", state: "done", started: DEMO_NOW - 60_000 },
    { id: "stopped-timed", title: "Stopped timed", role: "Builder", state: "stopped", started: DEMO_NOW - 90_000, finished: DEMO_NOW - 30_000, dollars: 0 },
    { id: "stopped-notime", title: "Stopped no time", role: "Builder", state: "stopped", queued: DEMO_NOW - 60_000 },
    { id: "queued-live", title: "Queued live", role: "Builder", state: "queued", queued: DEMO_NOW - 30_000 },
  ];
  const html = renderTasksBlock({ kind: "tasks", scope: "ask:meta" }, tasks, DEMO_NOW);
  const rowOf = (id: string) => {
    const start = html.indexOf(`data-key="task-${id}"`);
    const next = html.indexOf('data-key="task-', start + 1);
    return next === -1 ? html.slice(start) : html.slice(start, next);
  };

  expect(rowOf("done-timed")).toContain('<span class="cc-task-dur">2m</span>');
  expect(rowOf("done-timed")).toContain('<div class="cc-task-cost">$1.25</div>');

  expect(rowOf("done-notime")).toContain('<span class="cc-task-dur"></span>');
  expect(rowOf("done-notime")).not.toContain("queued");
  expect(rowOf("done-notime")).toContain('<div class="cc-task-cost"></div>');
  expect(rowOf("done-notime")).not.toContain("$0.00");
  expect(rowOf("done-notime")).not.toContain("cc-task-mobile-meta");

  expect(rowOf("done-startonly")).toContain('<span class="cc-task-dur"></span>');
  expect(rowOf("done-startonly")).toContain('<div class="cc-task-cost"></div>');

  expect(rowOf("stopped-timed")).toContain('<span class="cc-task-dur">1m</span>');
  expect(rowOf("stopped-timed")).toContain('<div class="cc-task-cost"></div>');
  expect(rowOf("stopped-timed")).not.toContain("$0.00");

  expect(rowOf("stopped-notime")).toContain('<span class="cc-task-dur"></span>');
  expect(rowOf("stopped-notime")).not.toContain("queued");
  expect(rowOf("stopped-notime")).toContain('<div class="cc-task-cost"></div>');

  expect(rowOf("queued-live")).toContain('<span class="cc-task-dur">queued</span>');
  expect(rowOf("queued-live")).toContain('<div class="cc-task-cost"></div>');
});

test("tasks block keeps same-day axis ticks and bar tooltips as times only", () => {
  const start = new Date(2026, 11, 9, 9, 0).getTime();
  const mid = new Date(2026, 11, 9, 11, 0).getTime();
  const end = new Date(2026, 11, 9, 15, 0).getTime();
  const tasks: TaskRow[] = [
    { id: "s1", title: "Morning run", role: "Builder", state: "done", started: start, finished: mid },
    { id: "s2", title: "Afternoon run", role: "Builder", state: "done", started: mid, finished: end },
  ];
  const html = renderTasksBlock({ kind: "tasks", scope: "ask:same-day" }, tasks, end);
  const ticksBlock = html.match(/<div class="cc-axis-ticks">([\s\S]*?)<\/div>/)?.[1] ?? "";
  const ticks = Array.from(ticksBlock.matchAll(/<span>([^<]+)<\/span>/g), (m) => m[1]!);
  const span = end - start;

  expect(ticks).toEqual([
    clock(start),
    clock(start + span * 0.333),
    clock(start + span * 0.666),
    clock(end),
  ]);
  for (const tick of ticks) {
    expect(tick).not.toContain("Dec");
  }
  expect(html).toContain(`title="${clock(start)}–${clock(mid)} (2h)"`);
  expect(html).not.toContain("Dec 9");
});

test("tasks block names the day on first tick of each day and in bar tooltips when span crosses midnight", () => {
  const start = new Date(2026, 11, 9, 14, 56).getTime();
  const d1End = new Date(2026, 11, 9, 15, 26).getTime();
  const crossStart = new Date(2026, 11, 9, 23, 50).getTime();
  const crossEnd = new Date(2026, 11, 10, 0, 15).getTime();
  const startOnly = new Date(2026, 11, 10, 8, 0).getTime();
  const queuedAt = new Date(2026, 11, 10, 9, 0).getTime();
  const end = new Date(2026, 11, 10, 9, 36).getTime();
  const tasks: TaskRow[] = [
    { id: "same-day-bar", title: "Dec 9 job", role: "Builder", state: "done", started: start, finished: d1End },
    { id: "midnight-bar", title: "Overnight job", role: "Builder", state: "done", started: crossStart, finished: crossEnd },
    { id: "start-only", title: "Started only", role: "Builder", state: "done", started: startOnly },
    { id: "queued-next", title: "Queued next day", role: "Builder", state: "queued", queued: queuedAt },
    { id: "last-done", title: "Final job", role: "Builder", state: "done", started: queuedAt, finished: end },
  ];
  const html = renderTasksBlock({ kind: "tasks", scope: "lane:overnight" }, tasks, end);
  const ticksBlock = html.match(/<div class="cc-axis-ticks">([\s\S]*?)<\/div>/)?.[1] ?? "";
  const ticks = Array.from(ticksBlock.matchAll(/<span>([^<]+)<\/span>/g), (m) => m[1]!);
  const span = end - start;

  expect(ticks).toEqual([
    `Dec 9, ${clock(start)}`,
    clock(start + span * 0.333),
    `Dec 10, ${clock(start + span * 0.666)}`,
    clock(end),
  ]);

  expect(html).toContain(`title="Dec 9, ${clock(start)}–${clock(d1End)} (30m)"`);
  expect(html).toContain(`title="Dec 9, ${clock(crossStart)}–Dec 10, ${clock(crossEnd)} (25m)"`);
  expect(html).toContain(`title="Dec 10, ${clock(startOnly)}"`);
  expect(html).toContain(`title="queued Dec 10, ${clock(queuedAt)} (queued)"`);
});

test("tasks block labels every distinct day across a multi-day span and keeps now for live work", () => {
  const start = new Date(2026, 11, 2, 23, 33).getTime();
  const firstEnd = new Date(2026, 11, 3, 0, 33).getTime();
  const workStart = new Date(2026, 11, 9, 18, 0).getTime();
  const now = new Date(2026, 11, 9, 19, 4).getTime();
  const tasks: TaskRow[] = [
    { id: "early", title: "Early task", role: "Operator", state: "done", started: start, finished: firstEnd },
    { id: "live", title: "Live task", role: "Builder", state: "working", started: workStart },
  ];
  const html = renderTasksBlock({ kind: "tasks", scope: "lane:week" }, tasks, now);
  const ticksBlock = html.match(/<div class="cc-axis-ticks">([\s\S]*?)<\/div>/)?.[1] ?? "";
  const ticks = Array.from(ticksBlock.matchAll(/<span>([^<]+)<\/span>/g), (m) => m[1]!);
  const span = now - start;

  expect(ticks).toEqual([
    `Dec 2, ${clock(start)}`,
    `Dec 5, ${clock(start + span * 0.333)}`,
    `Dec 7, ${clock(start + span * 0.666)}`,
    "now",
  ]);
  expect(html).toContain(`title="Dec 9, ${clock(workStart)}–now (1h 4m)"`);
});

test("tasks block draws repeated axis tick labels as empty spans on short spans and keeps four distinct labels on longer spans", () => {
  const shortStart = new Date(2026, 11, 9, 11, 59, 30).getTime();
  const shortEnd = shortStart + 40_000;
  const shortTasks: TaskRow[] = [
    { id: "short-1", title: "Quick step", role: "Builder", state: "done", started: shortStart, finished: shortEnd },
  ];
  const shortHtml = renderTasksBlock({ kind: "tasks", scope: "ask:short" }, shortTasks, shortEnd);
  const shortTicksBlock = shortHtml.match(/<div class="cc-axis-ticks">([\s\S]*?)<\/div>/)?.[1] ?? "";
  const shortTicks = Array.from(shortTicksBlock.matchAll(/<span>([^<]*)<\/span>/g), (m) => m[1]!);

  expect(shortTicks).toEqual([clock(shortStart), "", clock(shortEnd), ""]);
  const nonEmpty = shortTicks.filter(Boolean);
  for (let i = 1; i < nonEmpty.length; i++) {
    expect(nonEmpty[i]).not.toBe(nonEmpty[i - 1]);
  }

  const longStart = new Date(2026, 11, 9, 11, 50, 0).getTime();
  const longEnd = new Date(2026, 11, 9, 12, 0, 0).getTime();
  const longTasks: TaskRow[] = [
    { id: "long-1", title: "Longer step", role: "Builder", state: "done", started: longStart, finished: longEnd },
  ];
  const longHtml = renderTasksBlock({ kind: "tasks", scope: "ask:long" }, longTasks, longEnd);
  const longTicksBlock = longHtml.match(/<div class="cc-axis-ticks">([\s\S]*?)<\/div>/)?.[1] ?? "";
  const longTicks = Array.from(longTicksBlock.matchAll(/<span>([^<]*)<\/span>/g), (m) => m[1]!);
  const longSpan = longEnd - longStart;

  expect(longTicks).toEqual([
    clock(longStart),
    clock(longStart + longSpan * 0.333),
    clock(longStart + longSpan * 0.666),
    clock(longEnd),
  ]);
  expect(new Set(longTicks.filter(Boolean)).size).toBe(4);
});

test("inline tasks checklist renders todo and pending distinctly from waiting and done and excludes skipped and stopped from ringTotal", () => {
  const html = renderTasksBlock(
    {
      kind: "tasks",
      tasks: [
        { title: "Done item", state: "done", role: "Builder" },
        { title: "Working item", state: "working" },
        { title: "Waiting item", state: "waiting" },
        { title: "Todo item", state: "todo", detail: "Not started yet" },
        { title: "Pending item", state: "pending" },
        { title: "Blocked item", state: "blocked" },
        { title: "Failed item", state: "failed" },
        { title: "Skipped item", state: "skipped" },
        { title: "Stopped item", state: "stopped" },
      ],
    },
    [],
    DEMO_NOW,
  );
  expect(html).toContain('aria-label="1 of 7 tasks done"');
  expect(html).toContain('<span class="cc-stat tone-working"><strong>1</strong><small>working</small></span>');
  expect(html).toContain('<span class="cc-stat tone-todo"><strong>2</strong><small>todo</small></span>');
  expect(html).toContain('<span class="cc-stat tone-warn"><strong>1</strong><small>waiting</small></span>');
  expect(html).toContain('<span class="cc-stat tone-bad"><strong>1</strong><small>blocked</small></span>');
  expect(html).toContain('<span class="cc-stat tone-bad"><strong>1</strong><small>failed</small></span>');
  expect(html).toContain('<span class="cc-stat tone-plain"><strong>1</strong><small>skipped</small></span>');
  expect(html).toContain('<span class="cc-stat tone-plain"><strong>1</strong><small>stopped</small></span>');
  expect(html).toContain('<li class="cc-checklist-row tone-todo" data-state="todo">');
  expect(html).toContain('<li class="cc-checklist-row tone-todo" data-state="pending">');
  expect(html).toContain('<li class="cc-checklist-row tone-warn" data-state="waiting">');
  expect(html).toContain('<li class="cc-checklist-row tone-good" data-state="done">');
  expect(html).toContain('<li class="cc-checklist-row tone-plain inactive" data-state="skipped">');
  expect(html).toContain('<li class="cc-checklist-row tone-plain inactive" data-state="stopped">');
});

test("inline progress, path, status, table, timeline, and callout render widened states and tones distinctly", async () => {
  const { renderProgressBlock, renderPathBlock } = await import("../src/blocks/queue.ts");
  const { renderStatusBlock, renderCalloutBlock, renderTableBlock } = await import("../src/blocks/narrative.ts");
  const { renderTimelineBlock } = await import("../src/blocks/activity.ts");

  const progressHtml = renderProgressBlock(
    {
      kind: "progress",
      steps: [
        { label: "Done", state: "done", done: 2, total: 2 },
        { label: "Working", state: "working", done: 1, total: 2 },
        { label: "Waiting", state: "waiting", text: "On review" },
        { label: "Todo", state: "todo", done: 0, total: 2 },
        { label: "Pending", state: "pending" },
        { label: "Skipped", state: "skipped" },
        { label: "Blocked", state: "blocked" },
      ],
    },
    [],
  );
  expect(progressHtml).toContain('<li class="done" data-state="done">');
  expect(progressHtml).toContain('<li class="now" data-state="working">');
  expect(progressHtml).toContain('<li class="warn" data-state="waiting">');
  expect(progressHtml).toContain('<li class="todo" data-state="todo">');
  expect(progressHtml).toContain('<li class="todo" data-state="pending">');
  expect(progressHtml).toContain('<li class="muted" data-state="skipped">');
  expect(progressHtml).toContain('<li class="bad" data-state="blocked">');

  const pathHtml = renderPathBlock(
    {
      kind: "path",
      steps: [
        { label: "Step 1", state: "done" },
        { label: "Step 2", state: "waiting" },
        { label: "Step 3", state: "todo" },
        { label: "Step 4", state: "skipped" },
      ],
    },
    [],
  );
  expect(pathHtml).toContain('<li class="cc-howto-step tone-good" data-state="done">');
  expect(pathHtml).toContain('<li class="cc-howto-step tone-warn" data-state="waiting">');
  expect(pathHtml).toContain('<li class="cc-howto-step tone-todo" data-state="todo">');
  expect(pathHtml).toContain('<li class="cc-howto-step tone-plain inactive" data-state="skipped">');

  const statusHtml = renderStatusBlock({
    kind: "status",
    items: [
      { label: "A", state: "done", text: "Green" },
      { label: "B", state: "waiting", text: "Waiting" },
      { label: "C", state: "todo", text: "Not started" },
      { label: "D", state: "stopped", text: "Halted" },
    ],
  });
  expect(statusHtml).toContain('<li class="cc-status-item tone-good" data-state="done">');
  expect(statusHtml).toContain('<li class="cc-status-item tone-warn" data-state="waiting">');
  expect(statusHtml).toContain('<li class="cc-status-item tone-todo" data-state="todo">');
  expect(statusHtml).toContain('<li class="cc-status-item tone-plain inactive" data-state="stopped">');

  const tableHtml = renderTableBlock({
    kind: "table",
    columns: ["Service", "State"],
    rows: [
      ["billing", { text: "Rolling", tone: "info" }],
      ["reports", { text: "Not started", tone: "plain" }],
    ],
  });
  expect(tableHtml).toContain('<td class="cc-cell-tone tone-info">Rolling</td>');
  expect(tableHtml).toContain('<td class="cc-cell-tone tone-plain">Not started</td>');

  const timelineHtml = renderTimelineBlock(
    {
      kind: "timeline",
      events: [
        { at: "2026-12-15", tone: "info", text: "Started canary" },
        { at: "2026-12-14", tone: "plain", text: "Baseline recorded" },
      ],
    },
    [],
  );
  expect(timelineHtml).toContain('class="tone-info"');
  expect(timelineHtml).toContain('class="tone-plain"');

  const calloutHtml = renderCalloutBlock({ kind: "callout", tone: "info", text: "Read-only shadow replay." });
  expect(calloutHtml).toContain('class="cc-callout tone-info"');
});

test("story block renders clamped stepper states, seen/active nav, Back/Next controls, and narrative rulings", () => {
  const beats = [
    { label: "Problem", text: "First beat detail." },
    { label: "Tradeoff", text: "Second beat detail." },
    { label: "Outcome", text: "Third beat detail." },
  ];
  const step0 = renderStoryBlock({ kind: "story", id: "walk", beats }, "walk", -2);
  expect(step0).toContain('data-cc-story-key="walk" data-cc-story-len="3"');
  expect(step0).toContain('class="cc-step-btn on" data-cc-step="walk" data-index="0" aria-current="step"');
  expect(step0).toContain("First beat detail.");
  expect(step0).not.toContain("‹ Back");
  expect(step0).toContain('data-cc-step="walk" data-index="1">Next: Tradeoff ›</button>');

  const step1 = renderStoryBlock({ kind: "story", id: "walk", beats }, "walk", 1);
  expect(step1).toContain('class="cc-step-btn seen" data-cc-step="walk" data-index="0" aria-current="false"');
  expect(step1).toContain('class="cc-step-btn on" data-cc-step="walk" data-index="1" aria-current="step"');
  expect(step1).toContain("Second beat detail.");
  expect(step1).toContain('data-cc-step="walk" data-index="0">‹ Back</button>');
  expect(step1).toContain('data-cc-step="walk" data-index="2">Next: Outcome ›</button>');

  const stepLast = renderStoryBlock({ kind: "story", id: "walk", beats }, "walk", 99);
  expect(stepLast).toContain('class="cc-step-btn on" data-cc-step="walk" data-index="2" aria-current="step"');
  expect(stepLast).toContain("Third beat detail.");
  expect(stepLast).toContain('data-cc-step="walk" data-index="1">‹ Back</button>');
  expect(stepLast).not.toContain("Next:");

  const narrative = renderStoryBlock(
    {
      kind: "story",
      happened: "Latency climbed on replica reads.",
      matters: "Checkout waited on stale cache refreshes.",
      rulings: ["Keep reads under 50 ms.", "Avoid manual failover."],
    },
    "narr",
    0,
  );
  expect(narrative).toContain('<span class="cc-eyebrow">What happened</span><p>Latency climbed on replica reads.</p>');
  expect(narrative).toContain('<span class="cc-eyebrow">Why it matters</span><p>Checkout waited on stale cache refreshes.</p>');
  expect(narrative).toContain('data-key="rulings-narr"');
  expect(narrative).toContain('<span class="cc-pill">2</span>');
  expect(narrative).toContain('<blockquote class="cc-quote">Keep reads under 50 ms.</blockquote>');
  expect(narrative).toContain('<blockquote class="cc-quote">Avoid manual failover.</blockquote>');
});

test("chart block renders empty state, bar/line/area SVG geometry, multi-series legend, Vega-Lite spec, and caption", () => {
  expect(renderChartSvg({ kind: "chart", data: [] })).toBe('<div class="cc-empty">No chart data.</div>');

  const barSvg = renderChartSvg({
    kind: "chart",
    chartType: "bar",
    xLabel: "Stage",
    yLabel: "Minutes",
    data: [
      { x: "Build", y: 4, series: "Before" },
      { x: "Build", y: 2, series: "After" },
      { x: "Test", y: 8, series: "Before" },
      { x: "Test", y: 3, series: "After" },
    ],
  });
  expect(barSvg).toContain('<svg class="cc-svg-chart" viewBox="0 0 560 240" role="img" aria-label="Chart">');
  expect(barSvg).toContain("<title>Build: 4</title>");
  expect(barSvg).toContain("<title>Test: 3</title>");
  expect(barSvg).toContain(">Before</text>");
  expect(barSvg).toContain(">After</text>");
  expect(barSvg).toContain(">Stage</text>");
  expect(barSvg).toContain(">Minutes</text>");

  const lineSvg = renderChartSvg({
    kind: "chart",
    chartType: "line",
    data: [
      { x: "Mon", y: 12 },
      { x: "Tue", y: 18 },
    ],
  });
  expect(lineSvg).toContain('fill="none"');
  expect(lineSvg).not.toContain('fill-opacity="0.14"');
  expect(lineSvg).toContain("<title>Mon: 12</title>");
  expect(lineSvg).toContain("<title>Tue: 18</title>");
  expect(lineSvg).not.toContain(">value</text>");

  const areaFromSpec = renderChartSvg({
    kind: "chart",
    spec: {
      mark: { type: "area" },
      data: {
        values: [
          { day: "D1", ms: 20, lane: "Fast" },
          { day: "D2", ms: 10, lane: "Fast" },
          { day: "D1", ms: 35, lane: "Slow" },
          { day: "D2", ms: 25, lane: "Slow" },
        ],
      },
      encoding: {
        x: { field: "day", title: "Day" },
        y: { field: "ms", title: "p99 ms" },
        color: { field: "lane" },
      },
    },
  });
  expect(areaFromSpec).toContain('fill-opacity="0.14"');
  expect(areaFromSpec).toContain("<title>D1: 20</title>");
  expect(areaFromSpec).toContain(">Fast</text>");
  expect(areaFromSpec).toContain(">Slow</text>");
  expect(areaFromSpec).toContain(">Day</text>");
  expect(areaFromSpec).toContain(">p99 ms</text>");

  const pageHtml = renderPageHtml(
    {
      title: "Chart Page",
      blocks: [
        {
          kind: "chart",
          id: "lat",
          caption: "Replay latency by stage.",
          data: [{ x: "Canary", y: 38 }],
        },
      ],
    },
    {
      rows: {},
      now: 0,
      storySteps: new Map(),
      groupTabs: new Map(),
      archMounts: [],
      runSteps: new Map(),
      hasStepsLoader: false,
      hostedCards: null,
      headless: false,
    },
  );
  expect(pageHtml).toContain('data-cc-visual="chart" data-cc-visual-key="lat"');
  expect(pageHtml).toContain("<figcaption>Replay latency by stage.</figcaption>");
});

test("compare block renders recommended badge, consequence copy, highlighted code, and signed points", () => {
  const html = renderCompareBlock({
    kind: "compare",
    options: [
      {
        title: "Keep local cache",
        recommended: true,
        consequence: "Keeps p99 under `25 ms`.",
        code: "const ttl = 60;",
        language: "ts",
        points: ["+ Zero network hops", "- Bounded staleness", "Neutral note"],
      },
      {
        title: "Query origin directly",
        consequence: "Always fresh.",
        points: ["- Adds 45 ms per read"],
      },
    ],
  });
  expect(html).toContain('<div class="cc-compare-grid">');
  expect(html).toContain(
    '<article class="cc-compare-card recommended"><header><strong>Keep local cache</strong><span class="cc-rec">Recommended</span></header>',
  );
  expect(html).toContain('<p class="cc-compare-text">Keeps p99 under <code>25 ms</code>.</p>');
  expect(html).toContain('<span class="cc-code-lang">ts</span>');
  expect(html).toContain('<span class="tok-kw">const</span>');
  expect(html).toContain('<li class="plus">Zero network hops</li>');
  expect(html).toContain('<li class="minus">Bounded staleness</li>');
  expect(html).toContain('<li class="">Neutral note</li>');
  expect(html).toContain('<article class="cc-compare-card"><header><strong>Query origin directly</strong></header>');
  expect(html).toContain('<li class="minus">Adds 45 ms per read</li>');
});

test("live block filters items to the selected subset and returns the empty message when none match", () => {
  const items: SubjectRow[] = [
    { id: "item-1", title: "Replay staging traffic", status: "working", progress: "42% replayed" },
    { id: "item-2", title: "Cut over read replicas", status: "waiting", reason: "Waiting on checksum signoff" },
  ];

  const subsetHtml = renderLiveBlock({ kind: "live", items: ["item-2"] }, items);
  expect(subsetHtml).toContain("Cut over read replicas");
  expect(subsetHtml).toContain("Waiting on checksum signoff");
  expect(subsetHtml).not.toContain("Replay staging traffic");
  expect(subsetHtml).not.toContain("42% replayed");

  const emptyHtml = renderLiveBlock({ kind: "live", items: ["item-missing"] }, items);
  expect(emptyHtml).toBe('<p class="cc-empty">No live items in this scope.</p>');
});

test("code block renders its language, source, and caption together", () => {
  const doc: PageDoc = {
    title: "Code Sample",
    blocks: [
      {
        kind: "code",
        language: "ts",
        source: "const retries = 3;",
        caption: "Retry cap for replica reads.",
      },
    ],
  };
  const html = renderPageHtml(doc, {
    rows: {},
    now: 0,
    storySteps: new Map(),
    groupTabs: new Map(),
    archMounts: [],
    runSteps: new Map(),
    hasStepsLoader: false,
    hostedCards: null,
    headless: false,
  });

  const figure = html.match(/<figure class="cc-visual" data-cc-visual="code">([\s\S]*?)<\/figure>/)?.[1] ?? "";
  expect(figure).toContain('<span class="cc-code-lang">ts</span>');
  expect(figure.match(/<pre class="cc-code"><code>([\s\S]*?)<\/code><\/pre>/)?.[1]?.replace(/<[^>]+>/g, "")).toBe(
    "const retries = 3;",
  );
  expect(figure).toContain("<figcaption>Retry cap for replica reads.</figcaption>");
});

test("codeHighlighter hook renders safe escaped host spans and falls back to main defaults on unmatched, throwing, or mismatched output", () => {
  const quarrySource =
    "// <tag> & note\npipeline @in -> Stream {\n  emit {|<b>&</b>|} count(@id) true 42\n}";
  const hostHighlighter: CodeHighlighter = (source, language) => {
    const lang = language.toLowerCase();
    if (lang === "quarry" && source === quarrySource) {
      return [
        { text: "// <tag> & note", kind: "hljs-comment" },
        { text: "\n" },
        { text: "pipeline", kind: "keyword" },
        { text: " " },
        { text: "@in", kind: "variable.language" },
        { text: " " },
        { text: "->", kind: "operator" },
        { text: " " },
        { text: "Stream", kind: "title.class" },
        { text: " {\n  " },
        { text: "emit", kind: "kw" },
        { text: " " },
        { text: "{|<b>&</b>|}", kind: "string" },
        { text: " " },
        { text: "count", kind: "title.function.invoke" },
        { text: "(" },
        { text: "@id", kind: 'kw" onclick="alert(1)' },
        { text: ") " },
        { text: "true", kind: "literal" },
        { text: " " },
        { text: "42", kind: "number" },
        { text: "\n}", kind: "toString" },
      ];
    }
    if (lang === "quarry" && source === "emit @out") {
      return [
        { text: "emit", kind: "keyword" },
        { text: " " },
        { text: "@out", kind: "variable" },
      ];
    }
    if (lang === "bad-mismatch") return [{ text: "altered source", kind: "keyword" }];
    if (lang === "bad-throw") throw new Error("boom");
    return null;
  };

  const quarryHtml = renderCodeHtml(quarrySource, "quarry", hostHighlighter);
  expect(quarryHtml).toContain('<span class="cc-code-lang">quarry</span>');
  expect(quarryHtml).toContain('<span class="tok-com">// &lt;tag&gt; &amp; note</span>');
  expect(quarryHtml).toContain('<span class="tok-kw">pipeline</span>');
  expect(quarryHtml).toContain('<span class="tok-var">@in</span>');
  expect(quarryHtml).toContain('<span class="tok-op">-&gt;</span>');
  expect(quarryHtml).toContain('<span class="tok-type">Stream</span>');
  expect(quarryHtml).toContain('<span class="tok-kw">emit</span>');
  expect(quarryHtml).toContain('<span class="tok-str">{|&lt;b&gt;&amp;&lt;/b&gt;|}</span>');
  expect(quarryHtml).toContain('<span class="tok-fn">count</span>');
  expect(quarryHtml).toContain("(@id)");
  expect(quarryHtml).toContain('<span class="tok-lit">true</span>');
  expect(quarryHtml).toContain('<span class="tok-num">42</span>');
  expect(quarryHtml).not.toContain("onclick");
  expect(quarryHtml).not.toContain("<tag>");
  expect(quarryHtml).not.toContain("<b>");

  // Unmatched / unknown / mismatched / throwing languages preserve exact main default output
  expect(renderCodeHtml("const n = 7;", "unknown-dsl", hostHighlighter)).toBe(
    renderCodeHtml("const n = 7;", "unknown-dsl"),
  );
  expect(renderCodeHtml("const n = 7;", "unknown-dsl")).toContain('<span class="tok-kw">const</span>');
  expect(renderCodeHtml("const n = 7;", "bad-mismatch", hostHighlighter)).toBe(
    renderCodeHtml("const n = 7;", "bad-mismatch"),
  );
  expect(renderCodeHtml("const n = 7;", "bad-throw", hostHighlighter)).toBe(
    renderCodeHtml("const n = 7;", "bad-throw"),
  );

  // Prose fences keep <pre class="cc-pre"><code> (no badges) for both matched and unmatched fences
  const pageHtml = renderPageHtml(
    {
      title: "Host Highlighting",
      blocks: [
        { kind: "text", text: "```quarry\nemit @out\n```\n\n```sh\necho <ok>\n```\n\n```unknown-dsl\nconst x = 1;\n```" },
        { kind: "compare", options: [{ title: "Quarry", language: "quarry", code: "emit @out" }] },
      ],
    },
    {
      rows: {},
      now: 0,
      storySteps: new Map(),
      groupTabs: new Map(),
      archMounts: [],
      runSteps: new Map(),
      hasStepsLoader: false,
      hostedCards: null,
      headless: false,
      codeHighlighter: hostHighlighter,
    },
  );
  expect(pageHtml).toContain('<pre class="cc-pre"><code><span class="tok-kw">emit</span> <span class="tok-var">@out</span></code></pre>');
  expect(pageHtml).toContain('<pre class="cc-pre"><code>echo &lt;ok&gt;</code></pre>');
  expect(pageHtml).toContain('<pre class="cc-pre"><code>const x = 1;</code></pre>');
  expect(pageHtml).not.toContain('<span class="cc-code-lang">sh</span>');
  expect(pageHtml).not.toContain('<span class="cc-code-lang">unknown-dsl</span>');
  expect(pageHtml).toContain('<article class="cc-compare-card"><header><strong>Quarry</strong></header><div class="cc-code-wrap"><div class="cc-code-head"><span class="cc-code-lang">quarry</span></div><pre class="cc-code"><code><span class="tok-kw">emit</span> <span class="tok-var">@out</span></code></pre></div></article>');
});

test("buildFlowSvgMarkup renders Mermaid flowcharts and DOT graphs with invisible edges, forward subgraphs, wrapping, labels, fallbacks, and self-contained dist", () => {
  const rectOf = (markup: string, id: string) => {
    const m = markup.match(new RegExp(`data-node-id="${id}"><rect x="([\\d.]+)" y="([\\d.]+)" width="([\\d.]+)" height="([\\d.]+)"`));
    return m ? { x: +m[1]!, y: +m[2]!, w: +m[3]!, h: +m[4]! } : null;
  };

  const flowSrc = [
    "flowchart TD",
    "  %% Synthetic flowchart forms",
    '  client(["Browser (v2)<br/>client"]):::live;',
    '  subgraph backend["Backend cluster"]',
    '    gw["API [edge]"]:::live',
    '    dec{"Quota ok?"}',
    '    db[("Store (NVMe)")]',
    '    audit[["Audit log"]]',
    "  end",
    "  client -- HTTPS --> gw; gw --> dec",
    "  dec -->|Yes| db & audit",
    "  dec -. 1.5s retry .-> retry([Retry queue])",
    "  db ==>|flush| sink((Archive))",
    "  classDef live fill:#eef",
  ].join("\n");
  const svg = buildFlowSvgMarkup("mermaid", flowSrc) ?? "";
  expect(svg).toContain('data-group-id="backend"');
  expect(svg).toContain("Backend cluster");
  expect(svg).toContain("Browser (v2)");
  expect(svg).toContain("API [edge]");
  expect(svg).toContain("Quota ok?");
  expect(svg).toContain("1.5s retry");
  expect(svg).toContain("HTTPS");
  expect(svg).toContain("Archive");
  expect(svg).toContain("<polygon");
  expect(buildFlowSvgMarkup("mermaid", "flowchart TD\n  A --> --> [")).toBeNull();
  expect(buildFlowSvgMarkup("mermaid", "sequenceDiagram\n  Alice->>Bob: Hello")).toBeNull();

  const flat = buildFlowSvgMarkup("mermaid", "flowchart LR\n  first[Collect] ~~~ second[Sort] ~~~ third[Archive]") ?? "";
  expect(flat).toContain("cc-flow-svg");
  expect(flat).not.toContain('class="cc-flow-edge');
  const r1 = rectOf(flat, "first");
  const r2 = rectOf(flat, "second");
  const r3 = rectOf(flat, "third");
  expect(Boolean(r1 && r2 && r3 && r1.x + r1.w < r2.x && r2.x + r2.w < r3.x)).toBe(true);

  const grouped =
    buildFlowSvgMarkup(
      "mermaid",
      'flowchart TD\n  subgraph S1["Stage one"]\n    a[Draft] ~~~ b[Check]\n  end\n  subgraph S2["Stage two"]\n    c[Pack]\n  end\n  S1 ~~~ S2',
    ) ?? "";
  expect(grouped).toContain("cc-flow-group-title");
  expect(grouped).toContain("Stage one");
  expect(grouped).toContain("Stage two");
  expect(grouped).not.toContain('class="cc-flow-edge');
  const ra = rectOf(grouped, "a");
  const rb = rectOf(grouped, "b");
  expect(Boolean(ra && rb && ra.y + ra.h < rb.y)).toBe(true);

  const linkFirst =
    buildFlowSvgMarkup(
      "mermaid",
      'flowchart LR\n  Before ~~~ After\n  subgraph Before["Before (today)"]\n    b1[Ingest] --> b2[Check]\n  end\n  subgraph After["After (next)"]\n    a1[Ingest] --> a2[Fast check]\n  end',
    ) ?? "";
  expect(linkFirst.match(/cc-flow-group-title/g)?.length).toBe(2);
  expect(linkFirst).toContain("Before (today)");
  expect(linkFirst).toContain("After (next)");
  expect(linkFirst).not.toContain('data-node-id="Before"');
  expect(linkFirst).not.toContain('data-node-id="After"');

  const inline =
    buildFlowSvgMarkup(
      "mermaid",
      'flowchart LR\n  lead[Start]\n  subgraph G["Workers"]\n    w1[First] ~~~ w2[Second]\n  end\n  lead ~~~ G',
    ) ?? "";
  expect(inline).toContain('data-group-id="G"');
  expect(inline).not.toContain('class="cc-flow-edge');
  const rl = rectOf(inline, "lead");
  const rw1 = rectOf(inline, "w1");
  const rw2 = rectOf(inline, "w2");
  expect(Boolean(rl && rw1 && rw2 && rl.x + rl.w < rw1.x && rw1.x + rw1.w < rw2.x)).toBe(true);
  expect(buildFlowSvgMarkup("mermaid", "flowchart TD\n  A ~~~ ~~~ [")).toBeNull();

  const wrapped = buildFlowSvgMarkup("mermaid", "flowchart LR\n  a[Collect every blue ticket] --> b[Sort]") ?? "";
  expect(wrapped).toContain("Collect every blue");
  expect(wrapped).toContain(">ticket</tspan>");
  expect(wrapped).toContain(">Sort</tspan>");
  expect(wrapped).not.toContain("…");
  const wrA = rectOf(wrapped, "a");
  const wrB = rectOf(wrapped, "b");
  expect(Boolean(wrA && wrB && wrA.x + wrA.w < wrB.x && wrA.h >= 56)).toBe(true);

  const dotInline = buildFlowSvgMarkup("dot", "digraph { a -> b }") ?? "";
  expect(dotInline).toContain('data-node-id="a"');
  expect(dotInline).toContain('data-node-id="b"');
  expect(dotInline).toContain('data-from="a" data-to="b"');
  expect(dotInline).toContain('aria-label="dot diagram"');
  expect(buildFlowSvgMarkup("dot", "digraph { a -> b }", "Two steps")).toContain('aria-label="Two steps"');
  expect(
    buildFlowSvgMarkup(
      "mermaid",
      'flowchart LR\n  subgraph S1["Stage one"]\n    a --> b\n  end\n  subgraph S2["Stage two"]\n    c --> d\n  end',
      "Release phases",
    ),
  ).toContain('aria-label="Release phases"');
  const dotRich =
    buildFlowSvgMarkup(
      "dot",
      'digraph G {\n  rankdir=TB;\n  a [label="Ingest\\nAPI"];\n  b [label="Store", shape=cylinder];\n  a -> b [label="append", style=dashed];\n}',
    ) ?? "";
  expect(dotRich).toContain("Ingest");
  expect(dotRich).toContain("API");
  expect(dotRich).toContain("append");
  expect(dotRich).toContain('stroke-dasharray="5 4"');
  expect(dotRich).toContain("<ellipse");
  expect(buildFlowSvgMarkup("dot", "digraph { a -> }")).toBeNull();

  const bundle = readFileSync(resolve(import.meta.dir, "..", "dist", "cc-page.js"), "utf8");
  expect(bundle).not.toMatch(/\bimport\s*\(/);
  expect(bundle).not.toMatch(/https?:\/\/(cdn\.|unpkg\.com|esm\.sh|cdn\.jsdelivr\.net)/);
});

test("buildFlowSvgMarkup routes skip-row branches clear of intervening boxes and keeps two-way flows ordered with separate visible labels", () => {
  type Box = { x: number; y: number; w: number; h: number };
  const overlaps = (a: Box, b: Box) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  const viewBoxOf = (svg: string) => {
    const m = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
    return m ? { w: +m[1]!, h: +m[2]! } : null;
  };
  const shiftOf = (svg: string) => {
    const m = svg.match(/transform="translate\(([\d.-]+),([\d.-]+)\)"/);
    return m ? { dx: +m[1]!, dy: +m[2]! } : { dx: 0, dy: 0 };
  };
  const nodeBox = (svg: string, id: string): Box | null => {
    const { dx, dy } = shiftOf(svg);
    const rm = svg.match(new RegExp(`data-node-id="${id}"><rect x="([\\d.-]+)" y="([\\d.-]+)" width="([\\d.]+)" height="([\\d.]+)"`));
    if (rm) return { x: +rm[1]! + dx, y: +rm[2]! + dy, w: +rm[3]!, h: +rm[4]! };
    const pm = svg.match(new RegExp(`data-node-id="${id}"><polygon points="([^"]+)"`));
    if (!pm) return null;
    const pts = pm[1]!.trim().split(/\s+/).map((p) => p.split(",").map(Number));
    const xs = pts.map((p) => p[0]! + dx);
    const ys = pts.map((p) => p[1]! + dy);
    return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
  };
  const edgeInfo = (svg: string, from: string, to: string) => {
    const { dx, dy } = shiftOf(svg);
    const em = svg.match(new RegExp(`data-from="${from}" data-to="${to}"><path d="([^"]+)"[\\s\\S]*?</g>`));
    if (!em) return null;
    const dm = em[1]!.match(/^M ([\d.-]+) ([\d.-]+) C ([\d.-]+) ([\d.-]+), ([\d.-]+) ([\d.-]+), ([\d.-]+) ([\d.-]+)$/);
    const rm = em[0].match(/<rect x="([\d.-]+)" y="([\d.-]+)" width="([\d.]+)" height="([\d.]+)"/);
    const tm = em[0].match(/<text[^>]*>([^<]+)<\/text>/);
    return {
      d: em[1]!,
      start: dm ? { x: +dm[1]! + dx, y: +dm[2]! + dy } : null,
      c1: dm ? { x: +dm[3]! + dx, y: +dm[4]! + dy } : null,
      end: dm ? { x: +dm[7]! + dx, y: +dm[8]! + dy } : null,
      pill: rm ? { x: +rm[1]! + dx, y: +rm[2]! + dy, w: +rm[3]!, h: +rm[4]! } : null,
      label: tm?.[1] ?? "",
    };
  };

  const skipFlow = [
    "flowchart TD",
    "  start([Reading arrives from the outer harbour buoy]) --> ok{Within the seasonal range?}",
    "  ok -->|yes, file it| file[(Tide almanac)]",
    "  ok -->|no, hold it| hold[[Review tray for the harbour master]]",
    "  hold -. checked by hand .-> file",
    "  file ==> post((Posted))",
  ].join("\n");
  const skipSvg = buildFlowSvgMarkup("mermaid", skipFlow) ?? "";
  const skipVb = viewBoxOf(skipSvg)!;
  const startB = nodeBox(skipSvg, "start")!;
  const okB = nodeBox(skipSvg, "ok")!;
  const holdB = nodeBox(skipSvg, "hold")!;
  const fileB = nodeBox(skipSvg, "file")!;
  const postB = nodeBox(skipSvg, "post")!;
  expect(startB.y < okB.y && okB.y < holdB.y && holdB.y < fileB.y && fileB.y < postB.y).toBe(true);

  const yesEdge = edgeInfo(skipSvg, "ok", "file")!;
  const noEdge = edgeInfo(skipSvg, "ok", "hold")!;
  const handEdge = edgeInfo(skipSvg, "hold", "file")!;
  expect([yesEdge.label, noEdge.label, handEdge.label]).toEqual(["yes, file it", "no, hold it", "checked by hand"]);
  expect(yesEdge.c1!.x).toBeGreaterThan(holdB.x + holdB.w);
  expect(yesEdge.pill!.x).toBeGreaterThan(holdB.x + holdB.w);
  for (const pill of [yesEdge.pill!, noEdge.pill!, handEdge.pill!]) {
    expect(pill.x >= 0 && pill.y >= 0 && pill.x + pill.w <= skipVb.w && pill.y + pill.h <= skipVb.h).toBe(true);
    for (const box of [startB, okB, holdB, fileB, postB]) expect(overlaps(pill, box)).toBe(false);
  }
  expect(overlaps(yesEdge.pill!, noEdge.pill!)).toBe(false);
  expect(overlaps(yesEdge.pill!, handEdge.pill!)).toBe(false);

  const twoWayFlow = [
    "flowchart LR",
    "  buoy[Harbour buoy] -->|hourly| queue[Report queue] --> almanac[(Tide almanac)]",
    "  queue -.->|retry a missed hour| buoy",
  ].join("\n");
  const twoWaySvg = buildFlowSvgMarkup("mermaid", twoWayFlow) ?? "";
  const twoWayVb = viewBoxOf(twoWaySvg)!;
  const buoyB = nodeBox(twoWaySvg, "buoy")!;
  const queueB = nodeBox(twoWaySvg, "queue")!;
  const almanacB = nodeBox(twoWaySvg, "almanac")!;
  expect(buoyB.x + buoyB.w < queueB.x && queueB.x + queueB.w < almanacB.x).toBe(true);

  const fwdEdge = edgeInfo(twoWaySvg, "buoy", "queue")!;
  const revEdge = edgeInfo(twoWaySvg, "queue", "buoy")!;
  expect([fwdEdge.label, revEdge.label]).toEqual(["hourly", "retry a missed hour"]);
  expect(revEdge.d).not.toBe(fwdEdge.d);
  expect(fwdEdge.start!.x).toBeLessThan(fwdEdge.end!.x);
  expect(revEdge.start!.x).toBeGreaterThan(revEdge.end!.x);
  expect(revEdge.pill!.y).toBeGreaterThan(Math.max(buoyB.y + buoyB.h, queueB.y + queueB.h));
  expect(overlaps(fwdEdge.pill!, revEdge.pill!)).toBe(false);
  for (const pill of [fwdEdge.pill!, revEdge.pill!]) {
    expect(pill.x >= 0 && pill.y >= 0 && pill.x + pill.w <= twoWayVb.w && pill.y + pill.h <= twoWayVb.h).toBe(true);
    for (const box of [buoyB, queueB, almanacB]) expect(overlaps(pill, box)).toBe(false);
  }
});
