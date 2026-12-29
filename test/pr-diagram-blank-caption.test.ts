import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { resolve } from "node:path";
import type { Browser } from "playwright-core";
import { renderPageHtml, type VisualMountSlot } from "../src/blocks/index.ts";
import { startAssetServer } from "../src/shot.ts";
import type { PageDoc } from "../src/types.ts";
import { getBrowser } from "./browser.ts";

const BUOY_FLOW = [
  "flowchart LR",
  "  buoy[Harbour buoy] -->|hourly| queue[Report queue] --> almanac[(Tide almanac)]",
  "  queue -.->|retry a missed hour| buoy",
].join("\n");

const PR_BODY = [
  "Hourly buoy readings queue missed packets before writing the tide almanac.",
  "",
  "| Stage | Cadence | Retry |",
  "| --- | --- | --- |",
  "| Harbour buoy | Hourly | Queue missed hour |",
  "| Report queue | Immediate | Retry buoy |",
  "",
  "1. Collect each hourly reading at the harbour buoy.",
  "2. Queue reports before saving to the tide almanac.",
  "",
  "```mermaid",
  BUOY_FLOW,
  "```",
  "",
  "```mermaid",
  "sequenceDiagram",
  "  Buoy->>Queue: Ping",
  "```",
].join("\n");

const PR_DOC: PageDoc = {
  title: "Buoy report queue",
  blocks: [
    {
      kind: "change",
      id: "pr-buoy",
      key: "harbour#12",
      title: "Queue missed buoy readings",
      head: "a1b2c3d",
      options: ["Approve", "Hold"],
      sections: { body: PR_BODY },
    },
  ],
};

const BLANK_DOC: PageDoc = {
  title: "Blank source caption",
  blocks: [
    {
      kind: "diagram",
      id: "blank-diag",
      format: "mermaid",
      source: " ",
      caption: "Blank source keeps its caption",
    },
    {
      kind: "diagram",
      id: "blank-no-caption",
      format: "mermaid",
      source: "   ",
    },
    {
      kind: "text",
      id: "after-blank",
      text: "Later block stays intact.",
    },
  ],
};

describe("PR fenced diagrams and blank-source diagram captions", () => {
  test("renderPageHtml mounts PR fenced mermaid via shared visual slots and renders blank diagram caption only", () => {
    const prVisuals: VisualMountSlot[] = [];
    const prHtml = renderPageHtml(PR_DOC, {
      rows: {},
      now: 0,
      storySteps: new Map(),
      groupTabs: new Map(),
      archMounts: [],
      visualMounts: prVisuals,
      runSteps: new Map(),
      hasStepsLoader: false,
      hostedCards: null,
      headless: false,
    });

    expect(prVisuals.map((v) => ({ format: v.format, source: v.source }))).toEqual([
      { format: "mermaid", source: BUOY_FLOW },
      { format: "mermaid", source: "sequenceDiagram\n  Buoy->>Queue: Ping" },
    ]);
    expect(prHtml).toContain("Hourly buoy readings queue missed packets");
    expect(prHtml).toContain("<table>");
    expect(prHtml).toContain('<ol class="cc-list">');
    expect(prHtml).toContain('data-cc-visual="mermaid"');
    expect(prHtml).toContain('data-cc-label="Approve"');
    expect(prHtml).toContain('data-cc-label="Hold"');

    const blankVisuals: VisualMountSlot[] = [];
    const blankHtml = renderPageHtml(BLANK_DOC, {
      rows: {},
      now: 0,
      storySteps: new Map(),
      groupTabs: new Map(),
      archMounts: [],
      visualMounts: blankVisuals,
      runSteps: new Map(),
      hasStepsLoader: false,
      hostedCards: null,
      headless: false,
    });

    expect(blankVisuals).toEqual([]);
    expect(blankHtml.match(/Blank source keeps its caption/g)?.length).toBe(1);
    expect(blankHtml).toContain("<figcaption>Blank source keeps its caption</figcaption>");
    expect(blankHtml).not.toContain("data-cc-visual-key");
    expect(blankHtml).not.toContain("cc-code-wrap");
    expect(blankHtml).not.toContain("cc-error");
    expect(blankHtml).not.toContain("cc-empty");
    expect(blankHtml).not.toContain('data-key="blank-no-caption"');
    expect(blankHtml).toContain("Later block stays intact.");
  });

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
    "cc-page draws PR fenced mermaid via shared visual path, preserves fallback/controls, and keeps blank-source caption at 390px and 1280px",
    async () => {
      for (const width of [390, 1280]) {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        try {
          const page = await context.newPage();
          await page.goto(server.url, { waitUntil: "load" });
          await page.waitForFunction(() => Boolean(customElements.get("cc-page")));

          const prRes = await page.evaluate(async (doc) => {
            const el = document.querySelector("cc-page") as HTMLElement & { doc: unknown };
            el.doc = doc;
            await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
            const root = el.shadowRoot!;
            const figs = Array.from(root.querySelectorAll<HTMLElement>(".cc-pr-section figure[data-cc-visual-key]"));
            const flowFig = figs[0] ?? null;
            const seqFig = figs[1] ?? null;
            const svg = flowFig?.querySelector<SVGSVGElement>("svg.cc-flow-svg") ?? null;
            return {
              figureCount: figs.length,
              hasProse: (root.querySelector(".cc-pr-section .cc-prose p")?.textContent ?? "").includes("Hourly buoy readings"),
              hasTable: Boolean(root.querySelector(".cc-pr-section .cc-prose table")),
              orderedItems: root.querySelectorAll(".cc-pr-section .cc-prose ol.cc-list > li").length,
              flowState: flowFig?.dataset.ccVisualState ?? "",
              hasScrollStage: Boolean(flowFig?.querySelector("[data-cc-scroll-box] .cc-visual-stage")),
              svgText: svg?.textContent ?? "",
              seqFallbackLang: seqFig?.querySelector(".cc-code-lang")?.textContent ?? "",
              seqHasSvg: Boolean(seqFig?.querySelector("svg")),
              picks: Array.from(root.querySelectorAll<HTMLButtonElement>(".cc-pr-picks button")).map((b) =>
                (b.textContent ?? "").trim(),
              ),
              overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          }, PR_DOC);

          expect(prRes.figureCount).toBe(2);
          expect(prRes.hasProse).toBe(true);
          expect(prRes.hasTable).toBe(true);
          expect(prRes.orderedItems).toBe(2);
          expect(prRes.flowState).toBe("ready");
          expect(prRes.hasScrollStage).toBe(true);
          expect(prRes.svgText).toContain("Harbour buoy");
          expect(prRes.svgText).toContain("Report queue");
          expect(prRes.svgText).toContain("Tide almanac");
          expect(prRes.svgText).toContain("hourly");
          expect(prRes.svgText).toContain("retry a missed hour");
          expect(prRes.seqFallbackLang).toBe("mermaid");
          expect(prRes.seqHasSvg).toBe(false);
          expect(prRes.picks).toEqual(["Approve", "Hold"]);
          expect(prRes.overflow).toBe(false);

          const blankRes = await page.evaluate(async (doc) => {
            const el = document.querySelector("cc-page") as HTMLElement & { doc: unknown };
            el.doc = doc;
            await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
            const root = el.shadowRoot!;
            const sec = root.querySelector<HTMLElement>('[data-key="blank-diag"]');
            const later = root.querySelector<HTMLElement>('[data-key="after-blank"]');
            const fullText = root.querySelector(".cc-page")?.textContent ?? "";
            return {
              captionCount: fullText.match(/Blank source keeps its caption/g)?.length ?? 0,
              figcaptionText: (sec?.querySelector("figcaption")?.textContent ?? "").trim(),
              hasMediaOrError: Boolean(
                sec?.querySelector("svg, img, pre, .cc-code-wrap, .cc-error, .cc-empty, [data-cc-visual-key]"),
              ),
              hasNoCaptionSection: Boolean(root.querySelector('[data-key="blank-no-caption"]')),
              laterText: (later?.textContent ?? "").trim(),
              overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          }, BLANK_DOC);

          expect(blankRes).toEqual({
            captionCount: 1,
            figcaptionText: "Blank source keeps its caption",
            hasMediaOrError: false,
            hasNoCaptionSection: false,
            laterText: "Later block stays intact.",
            overflow: false,
          });
        } finally {
          await context.close();
        }
      }
    },
    30_000,
  );
});
