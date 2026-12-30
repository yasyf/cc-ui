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
      id: "two-col",
      title: "Gate hours",
      columns: ["Gate", "Opens"],
      rows: [
        ["East", "1:00 PM"],
        ["West", "1:30 PM"],
      ],
    },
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

function labelOf(content: string): string {
  return content.replace(/\s*\/\s*""$/, "");
}

async function inspectTable(page: Page, blockKey: string) {
  return page.evaluate((key) => {
    const root = document.querySelector("cc-page")?.shadowRoot;
    const section = root?.querySelector<HTMLElement>(`[data-key="${key}"]`);
    const box = section?.querySelector<HTMLElement>("[data-cc-scroll-box]");
    const track = box?.querySelector<HTMLElement>("[data-cc-scroll-track]");
    const hint = box?.querySelector<HTMLElement>(".cc-scroll-hint");
    const table = track?.querySelector<HTMLTableElement>("table");
    const thead = table?.querySelector<HTMLElement>("thead");
    const tbody = table?.querySelector<HTMLElement>("tbody");
    const headRow = thead?.querySelector<HTMLTableRowElement>("tr");
    const ths = Array.from(table?.querySelectorAll<HTMLTableCellElement>("thead th") ?? []);
    const rows = Array.from(table?.querySelectorAll<HTMLTableRowElement>("tbody tr") ?? []);
    if (!box || !track || !table || !thead || !tbody) return null;

    const boxRect = box.getBoundingClientRect();
    const theadRect = thead.getBoundingClientRect();
    const firstRowCells = Array.from(rows[0]?.querySelectorAll<HTMLTableCellElement>("td, th") ?? []);
    const cells = firstRowCells.map((cell) => {
      const rect = cell.getBoundingClientRect();
      const before = getComputedStyle(cell, "::before");
      return {
        text: (cell.textContent ?? "").trim(),
        role: cell.getAttribute("role"),
        headers: cell.getAttribute("headers"),
        beforeContent: before.content,
        beforeDisplay: before.display,
        left: rect.left,
        top: rect.top,
        bottom: rect.bottom,
        inBox: rect.width > 0 && rect.height > 0 && rect.left >= boxRect.left - 1 && rect.right <= boxRect.right + 1,
        inViewport: rect.width > 0 && rect.left >= 0 && rect.right <= window.innerWidth + 1,
      };
    });

    const warnRowCell = rows[1]?.querySelectorAll<HTMLTableCellElement>("td")[1] ?? null;
    const goodCell = rows[2]?.querySelectorAll<HTMLTableCellElement>("td")[3] ?? null;
    const plainCell = rows[0]?.querySelectorAll<HTMLTableCellElement>("td")[1] ?? null;

    return {
      stackAttr: box.dataset.ccTableStack ?? "",
      hintDisplay: hint ? getComputedStyle(hint).display : "",
      theadDisplay: getComputedStyle(thead).display,
      theadHeight: theadRect.height,
      theadRole: thead.getAttribute("role"),
      headRowRole: headRow?.getAttribute("role") ?? null,
      tbodyRole: tbody.getAttribute("role"),
      firstRowRole: rows[0]?.getAttribute("role") ?? null,
      headers: ths.map((th) => ({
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

describe("cc-page CSS-only phone table stacking", () => {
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

  async function withDoc(width: number, height: number, run: (page: Page) => Promise<void>): Promise<void> {
    const context = await browser.newContext({ viewport: { width, height } });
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
      await run(page);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  }

  test("stacks every 3+ column table (wide and fitting) at <=640px with first cell heading row and Cost labeled", async () => {
    await withDoc(390, 844, async (page) => {
      const fit = await inspectTable(page, "fit-table");
      expect(fit).not.toBeNull();
      expect(fit!.stackAttr).toBe("1");
      expect(fit!.hintDisplay).toBe("none");
      expect(fit!.cells).toHaveLength(3);
      expect(fit!.cells[0]!.beforeContent).toBe("none");
      expect(fit!.cells[0]!.bottom).toBeLessThanOrEqual(fit!.cells[1]!.top + 1);
      expect(labelOf(fit!.cells[1]!.beforeContent)).toBe('"Seats"');
      expect(labelOf(fit!.cells[2]!.beforeContent)).toBe('"Open"');

      const wide = await inspectTable(page, "wide-table");
      expect(wide).not.toBeNull();
      expect(wide!.docOverflow).toBe(false);
      expect(wide!.trackScrollWidth).toBeLessThanOrEqual(wide!.trackClientWidth + 1);
      expect(wide!.cells).toHaveLength(4);
      const [act, crowd, ladder, cost] = wide!.cells;
      expect(act!.beforeContent).toBe("none");
      expect(act!.bottom).toBeLessThanOrEqual(crowd!.top + 1);
      expect(labelOf(crowd!.beforeContent)).toBe('"Crowd reaction"');
      expect(labelOf(ladder!.beforeContent)).toBe('"Who carries the spare ladder"');
      expect(cost!.text).toBe("Two buckets of herring and a fresh umbrella");
      expect(labelOf(cost!.beforeContent)).toBe('"Cost"');
      expect(cost!.beforeDisplay).toBe("block");
      for (const cell of wide!.cells) {
        expect(cell.inBox).toBe(true);
        expect(cell.inViewport).toBe(true);
      }
    });
  }, 45_000);

  test("keeps 2-column tables tabular at <=640px", async () => {
    await withDoc(390, 844, async (page) => {
      const twoCol = await inspectTable(page, "two-col");
      expect(twoCol).not.toBeNull();
      expect(twoCol!.stackAttr).toBe("");
      expect(twoCol!.theadHeight).toBeGreaterThan(15);
      expect(twoCol!.cells).toHaveLength(2);
      expect(twoCol!.cells[0]!.left).toBeLessThan(twoCol!.cells[1]!.left);
      expect(twoCol!.cells[0]!.beforeContent).toBe("none");
      expect(twoCol!.cells[1]!.beforeContent).toBe("none");
    });
  }, 45_000);

  test("leaves 3+ column tables tabular above 640px", async () => {
    await withDoc(1280, 900, async (page) => {
      const wide = await inspectTable(page, "wide-table");
      expect(wide).not.toBeNull();
      expect(wide!.theadHeight).toBeGreaterThan(15);
      expect(wide!.cells).toHaveLength(4);
      expect(wide!.cells[0]!.left).toBeLessThan(wide!.cells[1]!.left);
      expect(wide!.cells[1]!.left).toBeLessThan(wide!.cells[2]!.left);
      expect(wide!.cells[2]!.left).toBeLessThan(wide!.cells[3]!.left);
      for (const cell of wide!.cells) {
        expect(cell.beforeContent).toBe("none");
      }
    });
  }, 45_000);

  test("preserves tone colors, interactive links, and accessible column associations when stacked", async () => {
    await withDoc(390, 844, async (page) => {
      const fit = await inspectTable(page, "fit-table");
      const wide = await inspectTable(page, "wide-table");
      expect(fit).not.toBeNull();
      expect(wide).not.toBeNull();

      expect(wide!.theadDisplay).not.toBe("none");
      expect(wide!.theadRole).toBe("rowgroup");
      expect(wide!.headRowRole).toBe("row");
      expect(wide!.tbodyRole).toBe("rowgroup");
      expect(wide!.firstRowRole).toBe("row");
      expect(wide!.headers[0]!.id).not.toBe(fit!.headers[0]!.id);
      for (const h of wide!.headers) {
        expect(h.scope).toBe("col");
        expect(h.role).toBe("columnheader");
        expect(h.id.length).toBeGreaterThan(0);
      }
      expect(wide!.cells[0]!.role).toBe("rowheader");
      expect(wide!.cells[0]!.headers).toBe(wide!.headers[0]!.id);
      for (let i = 1; i < wide!.cells.length; i++) {
        expect(wide!.cells[i]!.role).toBe("cell");
        expect(wide!.cells[i]!.headers).toBe(wide!.headers[i]!.id);
      }

      expect(wide!.warnRowBg).not.toBe(wide!.plainCellBg);
      expect(wide!.goodCellBg).not.toBe(wide!.plainCellBg);
      expect(wide!.goodCellColor).not.toBe(wide!.plainCellColor);

      const opened = await page.evaluate(() => {
        const btn = document
          .querySelector("cc-page")
          ?.shadowRoot?.querySelector<HTMLButtonElement>('[data-key="wide-table"] button.cc-link');
        btn?.click();
        return (window as unknown as { __openedRoutes: string[] }).__openedRoutes;
      });
      expect(opened).toEqual(["#/item/ticket-tent"]);
    });
  }, 45_000);
});
