import type { ChartBlock, ChartDatum } from "../types.ts";
import { esc } from "./dom.ts";

const PALETTE = ["#266b5c", "#2a78d6", "#eb6834", "#d99200", "#6250d6", "#d94645", "#1baf7a", "#c85b8e"];

const KEYWORDS = new Set([
  "async", "await", "break", "case", "catch", "class", "const", "continue", "def", "default", "defer",
  "elif", "else", "enum", "export", "extends", "false", "finally", "fn", "for", "from", "func",
  "function", "go", "if", "impl", "import", "in", "interface", "let", "loop", "match", "mod",
  "module", "new", "nil", "none", "null", "package", "pass", "pfor", "pub", "raise", "return",
  "select", "self", "struct", "switch", "table", "test", "throw", "true", "try", "type", "typeof",
  "undefined", "use", "var", "where", "while", "with", "yield", "SELECT", "FROM", "WHERE", "JOIN",
  "INSERT", "INTO", "VALUES", "UPDATE", "SET", "DELETE", "CREATE", "TABLE", "INDEX", "GROUP", "BY",
  "ORDER", "LIMIT", "AND", "OR", "NOT", "AS", "ON",
]);

const TOKEN_RE = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\/\/[^\n]*|#[^\n]*|--[^\n]*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g;

export function renderCodeHtml(source: string, language = ""): string {
  const clean = String(source ?? "").replace(/\n+$/, "");
  const lang = language.toLowerCase();
  const isJson = lang === "json" || lang === "jsonc";
  let highlighted = "";
  let last = 0;
  for (const m of clean.matchAll(TOKEN_RE)) {
    const idx = m.index ?? 0;
    if (idx > last) highlighted += esc(clean.slice(last, idx));
    const tok = m[0];
    if (tok.startsWith("//") || tok.startsWith("#") || tok.startsWith("--")) {
      highlighted += `<span class="tok-com">${esc(tok)}</span>`;
    } else if (tok[0] === '"' || tok[0] === "'" || tok[0] === "`") {
      highlighted += `<span class="tok-str">${esc(tok)}</span>`;
    } else if (/^\d/.test(tok)) {
      highlighted += `<span class="tok-num">${esc(tok)}</span>`;
    } else if (!isJson && (KEYWORDS.has(tok) || (KEYWORDS.has(tok.toUpperCase()) && lang === "sql"))) {
      highlighted += `<span class="tok-kw">${esc(tok)}</span>`;
    } else if (/^[A-Z][A-Za-z0-9_]*$/.test(tok) && !isJson) {
      highlighted += `<span class="tok-type">${esc(tok)}</span>`;
    } else {
      highlighted += esc(tok);
    }
    last = idx + tok.length;
  }
  if (last < clean.length) highlighted += esc(clean.slice(last));
  const badge = language ? `<div class="cc-code-head"><span class="cc-code-lang">${esc(language)}</span></div>` : "";
  return `<div class="cc-code-wrap">${badge}<pre class="cc-code"><code>${highlighted}</code></pre></div>`;
}

function normalizeChart(block: ChartBlock): {
  chartType: "bar" | "line" | "area";
  data: ChartDatum[];
  xLabel?: string;
  yLabel?: string;
} {
  if (block.data) {
    return {
      chartType: block.chartType ?? "bar",
      data: block.data.map((d) => ({ x: d.x, y: Number(d.y) || 0, series: d.series })),
      xLabel: block.xLabel,
      yLabel: block.yLabel,
    };
  }
  const spec = block.spec ?? {};
  const markRaw = spec.mark;
  const markStr = typeof markRaw === "string" ? markRaw : typeof markRaw === "object" && markRaw ? String((markRaw as Record<string, unknown>).type ?? "bar") : "bar";
  const chartType: "bar" | "line" | "area" = markStr === "area" ? "area" : markStr === "line" ? "line" : "bar";
  const enc = (spec.encoding ?? {}) as Record<string, Record<string, unknown>>;
  const xField = String(enc.x?.field ?? "x");
  const yField = String(enc.y?.field ?? "y");
  const colorField = enc.color?.field ? String(enc.color.field) : undefined;
  const rawValues = ((spec.data as Record<string, unknown> | undefined)?.values ?? []) as Array<Record<string, unknown>>;
  const data: ChartDatum[] = rawValues.map((row) => ({
    x: typeof row[xField] === "number" ? (row[xField] as number) : String(row[xField] ?? ""),
    y: Number(row[yField]) || 0,
    series: colorField ? String(row[colorField] ?? "") : undefined,
  }));
  return {
    chartType,
    data,
    xLabel: typeof enc.x?.title === "string" ? enc.x.title : undefined,
    yLabel: typeof enc.y?.title === "string" ? enc.y.title : undefined,
  };
}

export function renderChartSvg(input: ChartBlock): string {
  const { chartType, data, xLabel, yLabel } = normalizeChart(input);
  if (!data.length) return `<div class="cc-empty">No chart data.</div>`;

  const seriesNames = Array.from(new Set(data.map((d) => d.series ?? "value")));
  const xCats = Array.from(new Set(data.map((d) => String(d.x))));
  const maxVal = Math.max(1, ...data.map((d) => d.y));
  const step = Math.pow(10, Math.floor(Math.log10(maxVal))) / 2;
  const niceMax = Math.ceil(maxVal / step) * step;

  const w = 560;
  const h = 240;
  const padL = 48;
  const padR = 18;
  const padT = seriesNames.length > 1 ? 30 : 16;
  const padB = xLabel ? 44 : 30;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const grid: string[] = [];
  for (let i = 0; i <= 4; i++) {
    const val = (niceMax * i) / 4;
    const y = padT + plotH - (val / niceMax) * plotH;
    grid.push(
      `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="var(--cc-line)" stroke-opacity="0.55"/><text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="10" fill="var(--cc-muted)">${Number.isInteger(val) ? val : val.toFixed(1)}</text>`,
    );
  }

  const shapes: string[] = [];
  const xLabels: string[] = [];
  const labelStride = Math.max(1, Math.ceil(xCats.length / 8));

  if (chartType === "bar") {
    const slotW = plotW / xCats.length;
    const groupW = Math.min(slotW * 0.72, 64 * seriesNames.length);
    const barW = Math.max(6, groupW / seriesNames.length - 2);
    xCats.forEach((cat, ci) => {
      const cx = padL + ci * slotW + slotW / 2;
      if (ci % labelStride === 0) {
        const shortCat = cat.length > 12 ? `${cat.slice(0, 11)}…` : cat;
        xLabels.push(`<text x="${cx}" y="${h - (xLabel ? 22 : 10)}" text-anchor="middle" font-size="10" fill="var(--cc-muted)">${esc(shortCat)}</text>`);
      }
      seriesNames.forEach((ser, si) => {
        const datum = data.find((d) => String(d.x) === cat && (d.series ?? "value") === ser);
        if (!datum) return;
        const bh = (Math.max(0, datum.y) / niceMax) * plotH;
        const bx = cx - groupW / 2 + si * (barW + 2);
        const by = padT + plotH - bh;
        const color = PALETTE[si % PALETTE.length]!;
        shapes.push(`<rect x="${bx}" y="${by}" width="${barW}" height="${bh}" rx="3" fill="${color}"><title>${esc(`${cat}: ${datum.y}`)}</title></rect>`);
      });
    });
  } else {
    const xPos = (ci: number) => (xCats.length === 1 ? padL + plotW / 2 : padL + (ci / (xCats.length - 1)) * plotW);
    xCats.forEach((cat, ci) => {
      if (ci % labelStride === 0 || ci === xCats.length - 1) {
        const shortCat = cat.length > 12 ? `${cat.slice(0, 11)}…` : cat;
        xLabels.push(`<text x="${xPos(ci)}" y="${h - (xLabel ? 22 : 10)}" text-anchor="middle" font-size="10" fill="var(--cc-muted)">${esc(shortCat)}</text>`);
      }
    });
    seriesNames.forEach((ser, si) => {
      const color = PALETTE[si % PALETTE.length]!;
      const pts = xCats
        .map((cat, ci) => {
          const d = data.find((row) => String(row.x) === cat && (row.series ?? "value") === ser);
          return d ? { x: xPos(ci), y: padT + plotH - (Math.max(0, d.y) / niceMax) * plotH, cat, val: d.y } : null;
        })
        .filter((p): p is { x: number; y: number; cat: string; val: number } => p !== null);
      if (!pts.length) return;
      const linePath = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
      if (chartType === "area") {
        const baseY = padT + plotH;
        const areaPath = `${linePath} L${pts[pts.length - 1]!.x},${baseY} L${pts[0]!.x},${baseY} Z`;
        shapes.push(`<path d="${areaPath}" fill="${color}" fill-opacity="0.14"/>`);
      }
      shapes.push(`<path d="${linePath}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`);
      for (const p of pts) {
        shapes.push(`<circle cx="${p.x}" cy="${p.y}" r="3.2" fill="${color}"><title>${esc(`${p.cat}: ${p.val}`)}</title></circle>`);
      }
    });
  }

  const legend =
    seriesNames.length > 1
      ? seriesNames
          .map(
            (ser, i) =>
              `<rect x="${padL + i * 110}" y="8" width="10" height="10" rx="2" fill="${PALETTE[i % PALETTE.length]}"/><text x="${padL + i * 110 + 14}" y="17" font-size="10.5" fill="var(--cc-ink-2)">${esc(ser)}</text>`,
          )
          .join("")
      : "";
  const axisTitles =
    (xLabel ? `<text x="${padL + plotW / 2}" y="${h - 4}" text-anchor="middle" font-size="10.5" fill="var(--cc-muted)">${esc(xLabel)}</text>` : "") +
    (yLabel ? `<text x="12" y="${padT + plotH / 2}" text-anchor="middle" font-size="10.5" fill="var(--cc-muted)" transform="rotate(-90 12 ${padT + plotH / 2})">${esc(yLabel)}</text>` : "");

  return `<svg class="cc-svg-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Chart">${legend}${grid.join("")}<line x1="${padL}" y1="${padT + plotH}" x2="${w - padR}" y2="${padT + plotH}" stroke="var(--cc-line)"/>${shapes.join("")}${xLabels.join("")}${axisTitles}</svg>`;
}
