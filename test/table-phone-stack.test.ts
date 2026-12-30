import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { resolve } from "node:path";
import type { Browser, Page } from "playwright-core";
import { startAssetServer } from "../src/shot.ts";
import type { PageDoc } from "../src/types.ts";
import { getBrowser } from "./browser.ts";

const CIRCUS_DOC: PageDoc = {
  title: "Tent schedule",
  blocks: [
    {
      kind: "table",
      id: "fit-table",
      title: "Tents open today",
      columns: ["Tent", "Seats", "Open"],
      rows: [
        ["North", "40", "Yes"],
        ["South", "25", "No"],
      ],
    },
    {
      kind: "table",
      id: "wide-table",
      title: "Afternoon lineup",
      columns: ["Act", "Crowd reaction", "Who carries the spare ladder", "Cost"],
      rows: [
        [
          "Juggling otters",
          "Loud cheering near the lemonade stand",
          "The tallest clown, unless the trombone needs polishing first",
          "Two buckets of herring and a fresh umbrella",
        ],
        {
          tone: "warn",
          cells: [
            "Unicycle geese",
            "Gasps near [the ticket tent](#/item/ticket-tent)",
            "The juggler who also tunes the brass horn",
            "Three boxes of sidewalk chalk",
          ],
        },
        [
          "Balloon seals",
          "Clapping along the wooden fence",
          "Two apprentices holding a velvet stool",
          { text: "One crate of apples", tone: "good" },
        ],
      ],
    },
  ],
};

const SHRUNK_DOC: PageDoc = {
  title: "Tent schedule",
  blocks: [
    CIRCUS_DOC.blocks[0]!,
    {
      kind: "table",
      id: "wide-table",
      title: "Afternoon lineup",
      columns: ["Act", "Cost"],
      rows: [["Juggling otters", "Two buckets"]],
    },
  ],
};

async function waitFrames(page: Page, count = 4): Promise<void> {
  await page.evaluate(async (n) => {
    for (let i = 0; i < n; i++) {
      await new Promise((r) => requestAnimationFrame(r));
    }
  }, count);
}

async function inspectTable(page: Page, blockKey: string) {
  return page.evaluate((key) => {
    const root = document.querySelector("cc-page")?.shadowRoot;
    const section = root?.querySelector<HTMLElement>(`[data-key="${key}"]`);
    const box = section?.querySelector<HTMLElement>("[data-cc-table-box]");
    const track = box?.querySelector<HTMLElement>("[data-cc-scroll-track]");
    const table = track?.querySelector<HTMLTableElement>("table");
    const thead = table?.querySelector<HTMLElement>("thead");
    const tbody = table?.querySelector<HTMLElement>("tbody");
    const ths = Array.from(table?.querySelectorAll<HTMLTableCellElement>("thead th") ?? []);
    const rows = Array.from(table?.querySelectorAll<HTMLTableRowElement>("tbody tr") ?? []);
    if (!box || !track || !table || !thead || !tbody) return null;

    const boxRect = box.getBoundingClientRect();
    const firstRowCells = Array.from(rows[0]?.querySelectorAll<HTMLTableCellElement>("td, th") ?? []);
    const cells = firstRowCells.map((cell) => {
      const rect = cell.getBoundingClientRect();
      const before = getComputedStyle(cell, "::before");
      return {
        text: (cell.textContent ?? "").trim(),
        role: cell.getAttribute("role"),
        headers: cell.getAttribute("headers"),
        labelAttr: cell.dataset.ccLabel ?? "",
        beforeContent: before.content,
        beforeDisplay: before.display,
        left: rect.left,
        right: rect.right,
        top: rect.top,
        bottom: rect.bottom,
        width: rect.width,
        height: rect.height,
        inBox: rect.width > 0 && rect.height > 0 && rect.left >= boxRect.left - 1 && rect.right <= boxRect.right + 1,
        inViewport: rect.width > 0 && rect.left >= 0 && rect.right <= window.innerWidth + 1,
      };
    });

    const warnRowCell = rows[1]?.querySelectorAll<HTMLTableCellElement>("td")[1] ?? null;
    const goodCell = rows[2]?.querySelectorAll<HTMLTableCellElement>("td")[3] ?? null;
    const plainCell = rows[0]?.querySelectorAll<HTMLTableCellElement>("td")[1] ?? null;

    return {
      stacked: box.dataset.tableStacked ?? "",
      tableDisplay: getComputedStyle(table).display,
      tableRole: table.getAttribute("role"),
      theadDisplay: getComputedStyle(thead).display,
      theadRole: thead.getAttribute("role"),
      tbodyRole: tbody.getAttribute("role"),
      firstRowRole: rows[0]?.getAttribute("role") ?? null,
      headers: ths.map((th) => ({
        text: (th.textContent ?? "").trim(),
        id: th.id,
        role: th.getAttribute("role"),
        scope: th.getAttribute("scope"),
      })),
      trackScrollWidth: track.scrollWidth,
      trackClientWidth: track.clientWidth,
      docOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      cells,
      warnRowBg: warnRowCell ? getComputedStyle(warnRowCell).backgroundColor : "",
      goodCellBg: goodCell ? getComputedStyle(goodCell).backgroundColor : "",
      goodCellColor: goodCell ? getComputedStyle(goodCell).color : "",
      plainCellBg: plainCell ? getComputedStyle(plainCell).backgroundColor : "",
      plainCellColor: plainCell ? getComputedStyle(plainCell).color : "",
    };
  }, blockKey);
}

describe("cc-page responsive phone table stacking", () => {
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

  test("stacks only overflowing phone tables, preserves fitting tables and semantics, and adapts to resize and content changes", async () => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const errors: string[] = [];
    try {
      const page = await context.newPage();
      page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
      page.on("console", (msg) => {
        if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
      });

      await page.goto(server.url, { waitUntil: "load" });
      await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
      await page.evaluate(async (doc) => {
        const el = document.querySelector("cc-page") as HTMLElement & { doc: unknown };
        (window as unknown as { __openedRoutes: string[] }).__openedRoutes = [];
        el.addEventListener("cc-open", (ev) => {
          const detail = (ev as CustomEvent<{ route?: string }>).detail;
          if (detail?.route) (window as unknown as { __openedRoutes: string[] }).__openedRoutes.push(detail.route);
        });
        el.doc = doc;
        await document.fonts.ready;
      }, CIRCUS_DOC);
      await waitFrames(page, 4);

      // Fitting 3-column table stays a regular table on phone.
      const fitPhone = await inspectTable(page, "fit-table");
      expect(fitPhone).not.toBeNull();
      expect(fitPhone!.stacked).toBe("");
      expect(fitPhone!.tableDisplay).toBe("table");
      expect(fitPhone!.trackScrollWidth).toBeLessThanOrEqual(fitPhone!.trackClientWidth + 1);
      expect(fitPhone!.cells[0]!.left).toBeLessThan(fitPhone!.cells[1]!.left);
      expect(fitPhone!.cells[1]!.left).toBeLessThan(fitPhone!.cells[2]!.left);

      // Overflowing 4-column table stacks so Cost is fully visible without a horizontal swipe.
      const widePhone = await inspectTable(page, "wide-table");
      expect(widePhone).not.toBeNull();
      expect(widePhone!.stacked).toBe("1");
      expect(widePhone!.docOverflow).toBe(false);
      expect(widePhone!.trackScrollWidth).toBeLessThanOrEqual(widePhone!.trackClientWidth + 1);

      // First cell heads the row; remaining cells carry explicit column labels and full visibility.
      expect(widePhone!.cells).toHaveLength(4);
      const [actCell, crowdCell, ladderCell, costCell] = widePhone!.cells;
      expect(actCell!.text).toBe("Juggling otters");
      expect(actCell!.labelAttr).toBe("");
      expect(actCell!.beforeContent).toBe("none");
      expect(actCell!.bottom).toBeLessThanOrEqual(crowdCell!.top + 1);

      expect(crowdCell!.labelAttr).toBe("Crowd reaction");
      expect(crowdCell!.beforeContent.replace(/\s*\/\s*""$/, "")).toBe('"Crowd reaction"');
      expect(crowdCell!.beforeDisplay).toBe("block");

      expect(ladderCell!.labelAttr).toBe("Who carries the spare ladder");
      expect(ladderCell!.beforeContent.replace(/\s*\/\s*""$/, "")).toBe('"Who carries the spare ladder"');
      expect(ladderCell!.beforeDisplay).toBe("block");

      expect(costCell!.text).toBe("Two buckets of herring and a fresh umbrella");
      expect(costCell!.labelAttr).toBe("Cost");
      expect(costCell!.beforeContent.replace(/\s*\/\s*""$/, "")).toBe('"Cost"');
      expect(costCell!.beforeDisplay).toBe("block");
      for (const cell of widePhone!.cells) {
        expect(cell.inBox).toBe(true);
        expect(cell.inViewport).toBe(true);
      }

      // Screen reader table and column associations stay intact when stacked.
      expect(widePhone!.tableRole).toBe("table");
      expect(widePhone!.theadRole).toBe("rowgroup");
      expect(widePhone!.theadDisplay).not.toBe("none");
      expect(widePhone!.tbodyRole).toBe("rowgroup");
      expect(widePhone!.firstRowRole).toBe("row");
      expect(widePhone!.headers.map((h) => h.text)).toEqual([
        "Act",
        "Crowd reaction",
        "Who carries the spare ladder",
        "Cost",
      ]);
      for (const h of widePhone!.headers) {
        expect(h.scope).toBe("col");
        expect(h.role).toBe("columnheader");
        expect(h.id.length).toBeGreaterThan(0);
      }
      expect(actCell!.role).toBe("rowheader");
      expect(actCell!.headers).toBe(widePhone!.headers[0]!.id);
      expect(crowdCell!.role).toBe("cell");
      expect(crowdCell!.headers).toBe(widePhone!.headers[1]!.id);
      expect(ladderCell!.role).toBe("cell");
      expect(ladderCell!.headers).toBe(widePhone!.headers[2]!.id);
      expect(costCell!.role).toBe("cell");
      expect(costCell!.headers).toBe(widePhone!.headers[3]!.id);

      // Row and cell tone colors stay intact when stacked.
      expect(widePhone!.warnRowBg).not.toBe(widePhone!.plainCellBg);
      expect(widePhone!.goodCellBg).not.toBe(widePhone!.plainCellBg);
      expect(widePhone!.goodCellColor).not.toBe(widePhone!.plainCellColor);

      // button.cc-link remains interactive while stacked.
      const opened = await page.evaluate(() => {
        const root = document.querySelector("cc-page")?.shadowRoot;
        const btn = root?.querySelector<HTMLButtonElement>('[data-key="wide-table"] button.cc-link');
        btn?.click();
        return (window as unknown as { __openedRoutes: string[] }).__openedRoutes;
      });
      expect(opened).toEqual(["#/item/ticket-tent"]);

      // Stability check: no oscillation across animation frames.
      const flips = await page.evaluate(async () => {
        const box = document.querySelector("cc-page")?.shadowRoot?.querySelector<HTMLElement>(
          '[data-key="wide-table"] [data-cc-table-box]',
        );
        if (!box) return -1;
        let last = box.dataset.tableStacked ?? "";
        let count = 0;
        for (let i = 0; i < 10; i++) {
          await new Promise((r) => requestAnimationFrame(r));
          const cur = box.dataset.tableStacked ?? "";
          if (cur !== last) {
            count += 1;
            last = cur;
          }
        }
        return count;
      });
      expect(flips).toBe(0);

      // Resize back to desktop (1280px): overflowing table unstacks and restores side-by-side layout.
      await page.setViewportSize({ width: 1280, height: 900 });
      await waitFrames(page, 4);
      const wideDesktop = await inspectTable(page, "wide-table");
      expect(wideDesktop!.stacked).toBe("");
      expect(wideDesktop!.tableDisplay).toBe("table");
      expect(wideDesktop!.tableRole).toBeNull();
      expect(wideDesktop!.cells[3]!.labelAttr).toBe("");
      expect(wideDesktop!.cells[0]!.left).toBeLessThan(wideDesktop!.cells[1]!.left);
      expect(wideDesktop!.cells[1]!.left).toBeLessThan(wideDesktop!.cells[2]!.left);
      expect(wideDesktop!.cells[2]!.left).toBeLessThan(wideDesktop!.cells[3]!.left);

      // Resize back down to phone (390px): re-stacks overflowing table while fitting table stays a table.
      await page.setViewportSize({ width: 390, height: 844 });
      await waitFrames(page, 4);
      expect((await inspectTable(page, "wide-table"))!.stacked).toBe("1");
      expect((await inspectTable(page, "fit-table"))!.stacked).toBe("");

      // Content change at phone width: shrinking to a fitting 2-column table unstacks cleanly.
      await page.evaluate((doc) => {
        const el = document.querySelector("cc-page") as HTMLElement & { doc: unknown };
        el.doc = doc;
      }, SHRUNK_DOC);
      await waitFrames(page, 4);
      const shrunkPhone = await inspectTable(page, "wide-table");
      expect(shrunkPhone!.stacked).toBe("");
      expect(shrunkPhone!.tableDisplay).toBe("table");
      expect(shrunkPhone!.cells[0]!.left).toBeLessThan(shrunkPhone!.cells[1]!.left);

      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  }, 45_000);
});
