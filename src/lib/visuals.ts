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

function estChartTextW(text: string, fontSize: number): number {
  let units = 0;
  for (const ch of text) {
    if ("ijlI1.,!|:' frt".includes(ch)) units += 0.38;
    else if ("mwMW@#%&".includes(ch)) units += 0.95;
    else if (ch === "_" || ch === "-") units += 0.52;
    else if (ch >= "A" && ch <= "Z") units += 0.72;
    else units += 0.63;
  }
  return Math.ceil(units * fontSize);
}

function fitChartText(text: string, maxW: number, fontSize: number): string {
  if (estChartTextW(text, fontSize) <= maxW) return text;
  let end = text.length - 1;
  while (end > 1 && estChartTextW(`${text.slice(0, end)}…`, fontSize) > maxW) end -= 1;
  return `${text.slice(0, Math.max(1, end))}…`;
}

function buildChartLegend(
  seriesNames: string[],
  startX: number,
  maxX: number,
  fontSize: number,
): { svg: string; rows: number } {
  if (seriesNames.length <= 1) return { svg: "", rows: 0 };
  const maxItemTextW = Math.max(40, maxX - startX - 14);
  let lx = startX;
  let ly = 8;
  let rows = 1;
  const parts: string[] = [];
  for (let i = 0; i < seriesNames.length; i++) {
    const label = fitChartText(seriesNames[i]!, maxItemTextW, fontSize);
    const itemW = 14 + estChartTextW(label, fontSize);
    if (lx > startX && lx + itemW > maxX) {
      lx = startX;
      ly += 18;
      rows += 1;
    }
    parts.push(
      `<rect x="${lx}" y="${ly}" width="10" height="10" rx="2" fill="${PALETTE[i % PALETTE.length]}"/><text class="cc-chart-legend" x="${lx + 14}" y="${ly + 5}" dominant-baseline="middle" font-size="${fontSize}" fill="var(--cc-ink-2)">${esc(label)}</text>`,
    );
    lx += itemW + 14;
  }
  return { svg: parts.join(""), rows };
}

const CHART_STEPS = [1, 2, 2.5, 5, 10] as const;

function buildChartYAxis(rawMax: number): { niceMax: number; yTicks: Array<{ val: number; label: string }> } {
  const maxVal = rawMax > 0 && Number.isFinite(rawMax) ? rawMax : 1;
  const rough = maxVal / 5;
  let exp = Math.floor(Math.log10(rough));
  const norm = rough / 10 ** exp;
  let mantissa = CHART_STEPS.find((m) => norm <= m * (1 + 1e-12)) ?? 10;
  if (mantissa === 10) {
    mantissa = 1;
    exp += 1;
  }
  const step = Number(`${mantissa}e${exp}`);
  const count = Math.max(1, Math.ceil(maxVal / step - 1e-11));
  const decimals = Math.max(0, (mantissa === 2.5 ? 1 : 0) - exp);
  const yTicks = Array.from({ length: count + 1 }, (_, i) => {
    const raw = i * step;
    const label =
      i === 0
        ? "0"
        : decimals > 0 && decimals <= 20 && raw < 1e21
          ? raw.toFixed(decimals).replace(/(\.\d*?[1-9])0+$|\.0+$/, "$1")
          : String(Number(raw.toPrecision(12)));
    return { val: Number(label), label };
  });
  return { niceMax: yTicks[yTicks.length - 1]!.val, yTicks };
}

export function renderChartSvg(input: ChartBlock, options?: { width?: number }): string {
  const { chartType, data, xLabel, yLabel } = normalizeChart(input);
  if (!data.length) return `<div class="cc-empty">No chart data.</div>`;

  const seriesNames = Array.from(new Set(data.map((d) => d.series ?? "value")));
  const xCats = Array.from(new Set(data.map((d) => String(d.x))));
  const { niceMax, yTicks } = buildChartYAxis(Math.max(0, ...data.map((d) => (Number.isFinite(d.y) ? d.y : 0))));

  const requestedW = options?.width;
  const w = requestedW && Number.isFinite(requestedW) && requestedW < 550 ? Math.max(220, Math.round(requestedW)) : 560;
  const isNarrow = w < 550;
  const tickFs = isNarrow ? 10.5 : 10;
  const titleFs = isNarrow ? 11 : 10.5;
  const legendFs = 10.5;

  const maxYTickW = Math.max(...yTicks.map((t) => estChartTextW(t.label, tickFs)));
  const vPadL = Math.max(isNarrow ? 46 : 48, (yLabel ? 24 : 8) + maxYTickW + 8);
  const vPadR = isNarrow ? 14 : 18;
  const vPlotW = w - vPadL - vPadR;
  const shortCats = xCats.map((cat) => (cat.length > 12 ? `${cat.slice(0, 11)}…` : cat));
  const shortCatWs = shortCats.map((cat) => estChartTextW(cat, tickFs));

  let useHorizontalBars = false;
  if (chartType === "bar") {
    const slotW = vPlotW / xCats.length;
    const fitsPairs = shortCatWs.every((cw, i) => i === 0 || shortCatWs[i - 1]! / 2 + cw / 2 + 8 <= slotW);
    const fitsEdges =
      vPadL + slotW / 2 - shortCatWs[0]! / 2 >= 4 &&
      vPadL + (xCats.length - 0.5) * slotW + shortCatWs[xCats.length - 1]! / 2 <= w - 4;
    useHorizontalBars = !fitsPairs || !fitsEdges;
  }

  if (useHorizontalBars) {
    const xTitleSpace = xLabel ? 24 : 8;
    const padR = 14;
    const maxCatBudget = Math.max(60, Math.floor(w * 0.46) - xTitleSpace - 8);
    const hCats = xCats.map((cat) => fitChartText(cat, maxCatBudget, tickFs));
    const maxCatW = Math.max(...hCats.map((cat) => estChartTextW(cat, tickFs)));
    const padL = xTitleSpace + maxCatW + 8;
    const plotW = Math.max(80, w - padL - padR);
    const legend = buildChartLegend(seriesNames, 12, w - padR, legendFs);
    const padT = legend.rows > 0 ? 12 + legend.rows * 18 : 14;
    const padB = yLabel ? 44 : 28;
    const barH = Math.max(8, Math.min(18, Math.floor(22 / seriesNames.length)));
    const groupH = seriesNames.length * barH + (seriesNames.length - 1) * 2;
    const rowH = Math.max(24, groupH + 10);
    const minPlotH = xLabel ? Math.max(100, estChartTextW(xLabel, titleFs) + 16) : 100;
    const plotH = Math.max(minPlotH, xCats.length * rowH);
    const h = padT + plotH + padB;
    const baseY = padT + plotH;
    const actualRowH = plotH / xCats.length;

    const lastTick = yTicks[yTicks.length - 1]!;
    const tickSets = [
      yTicks,
      ...((yTicks.length - 1) % 2 === 0 && yTicks.length > 3 ? [yTicks.filter((_, i) => i % 2 === 0)] : []),
      [yTicks[0]!, lastTick],
    ];
    const chosenTicks =
      tickSets.find((ticks) => {
        let prevRight = -Infinity;
        for (let i = 0; i < ticks.length; i++) {
          const tick = ticks[i]!;
          const x = padL + (tick.val / niceMax) * plotW;
          const tw = estChartTextW(tick.label, tickFs);
          const left = i === 0 ? x : i === ticks.length - 1 ? x - tw : x - tw / 2;
          const right = i === 0 ? x + tw : i === ticks.length - 1 ? x : x + tw / 2;
          if (left < prevRight + 8) return false;
          prevRight = right;
        }
        return true;
      }) ?? tickSets[tickSets.length - 1]!;

    const grid: string[] = [];
    for (let i = 0; i < chosenTicks.length; i++) {
      const tick = chosenTicks[i]!;
      const x = padL + (tick.val / niceMax) * plotW;
      const anchor = i === 0 ? "start" : i === chosenTicks.length - 1 ? "end" : "middle";
      grid.push(
        `<line x1="${x}" y1="${padT}" x2="${x}" y2="${baseY}" stroke="var(--cc-line)" stroke-opacity="0.55"/><text class="cc-chart-tick" x="${x}" y="${baseY + 15}" text-anchor="${anchor}" dominant-baseline="middle" font-size="${tickFs}" fill="var(--cc-muted)">${tick.label}</text>`,
      );
    }

    const shapes: string[] = [];
    const catLabels: string[] = [];
    xCats.forEach((cat, ci) => {
      const cy = padT + ci * actualRowH + actualRowH / 2;
      catLabels.push(
        `<text class="cc-chart-tick" x="${padL - 8}" y="${cy}" text-anchor="end" dominant-baseline="middle" font-size="${tickFs}" fill="var(--cc-muted)">${esc(hCats[ci]!)}</text>`,
      );
      seriesNames.forEach((ser, si) => {
        const datum = data.find((d) => String(d.x) === cat && (d.series ?? "value") === ser);
        if (!datum) return;
        const bw = (Math.max(0, datum.y) / niceMax) * plotW;
        const by = cy - groupH / 2 + si * (barH + 2);
        const color = PALETTE[si % PALETTE.length]!;
        shapes.push(
          `<rect x="${padL}" y="${by}" width="${bw}" height="${barH}" rx="3" fill="${color}"><title>${esc(`${cat}: ${datum.y}`)}</title></rect>`,
        );
      });
    });

    const bottomCenter = padL + plotW / 2;
    const bottomTitle = yLabel ? fitChartText(yLabel, w - 12, titleFs) : "";
    const bottomX =
      bottomTitle && estChartTextW(bottomTitle, titleFs) > 2 * Math.min(bottomCenter - 4, w - bottomCenter - 4)
        ? w / 2
        : bottomCenter;
    const axisTitles =
      (bottomTitle
        ? `<text class="cc-chart-axis" x="${bottomX}" y="${h - 10}" text-anchor="middle" dominant-baseline="middle" font-size="${titleFs}" fill="var(--cc-muted)">${esc(bottomTitle)}</text>`
        : "") +
      (xLabel
        ? `<text class="cc-chart-axis" x="11" y="${padT + plotH / 2}" text-anchor="middle" dominant-baseline="middle" font-size="${titleFs}" fill="var(--cc-muted)" transform="rotate(-90 11 ${padT + plotH / 2})">${esc(xLabel)}</text>`
        : "");

    return `<svg class="cc-svg-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Chart">${legend.svg}${grid.join("")}<line x1="${padL}" y1="${padT}" x2="${padL}" y2="${baseY}" stroke="var(--cc-line)"/><line x1="${padL}" y1="${baseY}" x2="${w - padR}" y2="${baseY}" stroke="var(--cc-line)"/>${shapes.join("")}${catLabels.join("")}${axisTitles}</svg>`;
  }

  const padL = vPadL;
  const padR = vPadR;
  const legend = buildChartLegend(seriesNames, padL, w - padR, legendFs);
  const padT = legend.rows > 0 ? 12 + legend.rows * 18 : 16;
  const padB = xLabel ? 44 : 30;
  const minPlotH = isNarrow ? Math.max(128, yLabel ? estChartTextW(yLabel, titleFs) + 16 : 0) : 128;
  const h = !isNarrow && legend.rows <= 1 ? 240 : Math.max(isNarrow ? 210 : 240, padT + minPlotH + padB);
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const baseY = padT + plotH;
  const xTickY = baseY + 15;

  const grid: string[] = [];
  for (const tick of yTicks) {
    const y = baseY - (tick.val / niceMax) * plotH;
    grid.push(
      `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="var(--cc-line)" stroke-opacity="0.55"/><text class="cc-chart-tick" x="${padL - 8}" y="${y}" text-anchor="end" dominant-baseline="middle" font-size="${tickFs}" fill="var(--cc-muted)">${tick.label}</text>`,
    );
  }

  const shapes: string[] = [];
  const xLabels: string[] = [];

  if (chartType === "bar") {
    const slotW = plotW / xCats.length;
    const groupW = Math.min(slotW * 0.72, 64 * seriesNames.length);
    const barW = Math.max(6, groupW / seriesNames.length - 2);
    xCats.forEach((cat, ci) => {
      const cx = padL + ci * slotW + slotW / 2;
      xLabels.push(
        `<text class="cc-chart-tick" x="${cx}" y="${xTickY}" text-anchor="middle" dominant-baseline="middle" font-size="${tickFs}" fill="var(--cc-muted)">${esc(shortCats[ci]!)}</text>`,
      );
      seriesNames.forEach((ser, si) => {
        const datum = data.find((d) => String(d.x) === cat && (d.series ?? "value") === ser);
        if (!datum) return;
        const bh = (Math.max(0, datum.y) / niceMax) * plotH;
        const bx = cx - groupW / 2 + si * (barW + 2);
        const by = baseY - bh;
        const color = PALETTE[si % PALETTE.length]!;
        shapes.push(`<rect x="${bx}" y="${by}" width="${barW}" height="${bh}" rx="3" fill="${color}"><title>${esc(`${cat}: ${datum.y}`)}</title></rect>`);
      });
    });
  } else {
    const xPos = (ci: number) => (xCats.length === 1 ? padL + plotW / 2 : padL + (ci / (xCats.length - 1)) * plotW);
    const stepW = xCats.length > 1 ? plotW / (xCats.length - 1) : plotW;
    const maxCatW = Math.max(1, ...shortCatWs);
    const labelStride = Math.max(1, Math.ceil(xCats.length / 8), xCats.length > 2 ? Math.ceil((maxCatW * 1.35 + 8) / stepW) : 1);
    const lastIdx = xCats.length - 1;
    const lastLeft = xCats.length > 1 ? xPos(lastIdx) - shortCatWs[lastIdx]! : Infinity;
    let prevRight = -Infinity;
    xCats.forEach((_, ci) => {
      const isLast = ci === lastIdx;
      const anchor = xCats.length === 1 ? "middle" : ci === 0 ? "start" : isLast ? "end" : "middle";
      const x = xPos(ci);
      const cw = shortCatWs[ci]!;
      if (ci === 0) {
        xLabels.push(
          `<text class="cc-chart-tick" x="${x}" y="${xTickY}" text-anchor="${anchor}" dominant-baseline="middle" font-size="${tickFs}" fill="var(--cc-muted)">${esc(shortCats[ci]!)}</text>`,
        );
        prevRight = anchor === "start" ? x + cw : x + cw / 2;
      } else if (isLast) {
        if (x - cw >= prevRight + 6) {
          xLabels.push(
            `<text class="cc-chart-tick" x="${x}" y="${xTickY}" text-anchor="${anchor}" dominant-baseline="middle" font-size="${tickFs}" fill="var(--cc-muted)">${esc(shortCats[ci]!)}</text>`,
          );
        }
      } else if (ci % labelStride === 0) {
        const left = x - cw / 2;
        const right = x + cw / 2;
        if (left >= prevRight + 8 && right <= lastLeft - 8) {
          xLabels.push(
            `<text class="cc-chart-tick" x="${x}" y="${xTickY}" text-anchor="${anchor}" dominant-baseline="middle" font-size="${tickFs}" fill="var(--cc-muted)">${esc(shortCats[ci]!)}</text>`,
          );
          prevRight = right;
        }
      }
    });
    seriesNames.forEach((ser, si) => {
      const color = PALETTE[si % PALETTE.length]!;
      const pts = xCats
        .map((cat, ci) => {
          const d = data.find((row) => String(row.x) === cat && (row.series ?? "value") === ser);
          return d ? { x: xPos(ci), y: baseY - (Math.max(0, d.y) / niceMax) * plotH, cat, val: d.y } : null;
        })
        .filter((p): p is { x: number; y: number; cat: string; val: number } => p !== null);
      if (!pts.length) return;
      const linePath = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
      if (chartType === "area") {
        const areaPath = `${linePath} L${pts[pts.length - 1]!.x},${baseY} L${pts[0]!.x},${baseY} Z`;
        shapes.push(`<path d="${areaPath}" fill="${color}" fill-opacity="0.14"/>`);
      }
      shapes.push(`<path d="${linePath}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`);
      for (const p of pts) {
        shapes.push(`<circle cx="${p.x}" cy="${p.y}" r="3.2" fill="${color}"><title>${esc(`${p.cat}: ${p.val}`)}</title></circle>`);
      }
    });
  }

  const axisTitles =
    (xLabel
      ? `<text class="cc-chart-axis" x="${padL + plotW / 2}" y="${h - 10}" text-anchor="middle" dominant-baseline="middle" font-size="${titleFs}" fill="var(--cc-muted)">${esc(xLabel)}</text>`
      : "") +
    (yLabel
      ? `<text class="cc-chart-axis" x="11" y="${padT + plotH / 2}" text-anchor="middle" dominant-baseline="middle" font-size="${titleFs}" fill="var(--cc-muted)" transform="rotate(-90 11 ${padT + plotH / 2})">${esc(yLabel)}</text>`
      : "");

  return `<svg class="cc-svg-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Chart">${legend.svg}${grid.join("")}<line x1="${padL}" y1="${baseY}" x2="${w - padR}" y2="${baseY}" stroke="var(--cc-line)"/>${shapes.join("")}${xLabels.join("")}${axisTitles}</svg>`;
}

type FlowDir = "LR" | "RL" | "TD" | "BT";
type FlowGroup = { id: string; label: string; parentId?: string };
type FlowNode = { id: string; label: string; shape?: "diamond" | "pill" | "cylinder"; group?: string };
type FlowEdge = { from: string; to: string; label: string; dashed: boolean; thick?: boolean; directed?: boolean; bidir?: boolean; invisible?: boolean };
type ParsedFlow = {
  direction: FlowDir;
  nodes: FlowNode[];
  edges: FlowEdge[];
  groups: Array<{ title: string; nodes: FlowNode[]; edges: FlowEdge[] }> | null;
  inlineGroups?: FlowGroup[];
};

const SVG_NS = "http://www.w3.org/2000/svg";
const NON_FLOW_RE = /^(?:sequenceDiagram|stateDiagram(?:-v2)?|classDiagram|erDiagram|gantt|pie|journey|gitGraph|mindmap|timeline|quadrantChart|requirementDiagram|C4\w+|sankey-beta|xychart-beta|block-beta|packet-beta)\b/i;
const FLOW_DIRECTIVE_RE = /^(?:flowchart|graph|direction|style|classDef|class|linkStyle|click|accTitle|accDescr)\b/i;
const FLOW_SHAPES: ReadonlyArray<[string, readonly string[], FlowNode["shape"]]> = [
  ["(((", [")))"], "pill"], ["((", ["))"], "pill"], ["([", ["])"], "pill"], ["[[", ["]]"], undefined],
  ["[(", [")]"], "cylinder"], ["{{", ["}}"], undefined], ["[/", ["/]", "\\]"], undefined], ["[\\", ["\\]", "/]"], undefined],
  ["[", ["]"], undefined], ["(", [")"], undefined], ["{", ["}"], "diamond"], [">", ["]"], undefined],
];

const truncFlow = (s: string, max: number) => (s.length > max ? `${s.slice(0, max - 1)}…` : s);

const cleanFlowLabel = (raw: string): string => {
  let t = raw.trim();
  if (t.length >= 2 && ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'")))) {
    t = t.slice(1, -1).replace(/\\(["'])/g, "$1");
  }
  if (t.length >= 2 && t.startsWith("`") && t.endsWith("`")) t = t.slice(1, -1);
  return t
    .replace(/<br\s*\/?>|\\n/gi, "\n")
    .replace(/#quot;/gi, '"')
    .replace(/#amp;/gi, "&")
    .replace(/#lt;/gi, "<")
    .replace(/#gt;/gi, ">")
    .replace(/#39;/gi, "'")
    .trim();
};

function splitFlowLine(line: string, comment = "%%"): string[] {
  let inQ = false;
  let depth = 0;
  let start = 0;
  const out: string[] = [];
  for (let i = 0; i < line.length; i += 1) {
    const c = line[i]!;
    if (c === '"' && line[i - 1] !== "\\") inQ = !inQ;
    else if (!inQ) {
      if (line.startsWith(comment, i)) { line = line.slice(0, i); break; }
      if (c === "[" || c === "(" || c === "{") depth += 1;
      else if ((c === "]" || c === ")" || c === "}") && depth > 0) depth -= 1;
      else if (c === ";" && depth === 0) {
        const p = line.slice(start, i).trim();
        if (p) out.push(p);
        start = i + 1;
      }
    }
  }
  const tail = line.slice(start).trim();
  if (tail) out.push(tail);
  return out;
}

function readFlowNode(s: string, at: number) {
  let i = at;
  while (i < s.length && /\s/.test(s[i]!)) i += 1;
  if (i >= s.length || !/[A-Za-z0-9_]/.test(s[i]!)) return null;
  const id0 = i;
  while (
    i < s.length &&
    (/[A-Za-z0-9_]/.test(s[i]!) ||
      (((s[i] === "-" && s[i - 1] !== "-") || s[i] === ".") && i + 1 < s.length && /[A-Za-z0-9_]/.test(s[i + 1]!)))
  ) {
    i += 1;
  }
  const id = s.slice(id0, i);
  let label = "";
  let shape: FlowNode["shape"];
  for (const [open, closes, sh] of FLOW_SHAPES) {
    if (!s.startsWith(open, i)) continue;
    let j = i + open.length;
    let inQ = false;
    let depth = 0;
    const nest = open.length === 1 && open !== ">" ? open : "";
    for (; j < s.length; j += 1) {
      if (s[j] === '"' && s[j - 1] !== "\\") { inQ = !inQ; continue; }
      if (inQ) continue;
      if (depth === 0) {
        const hit = closes.find((c) => s.startsWith(c, j));
        if (hit) { label = cleanFlowLabel(s.slice(i + open.length, j)); shape = sh; i = j + hit.length; break; }
      }
      if (nest && s[j] === nest) depth += 1;
      else if (nest && s[j] === closes[0] && depth > 0) depth -= 1;
    }
    break;
  }
  const cls = s.slice(i).match(/^:::[A-Za-z0-9_-]+/);
  if (cls) i += cls[0].length;
  return { id, label, shape, next: i };
}

function readFlowNodes(s: string, at: number) {
  const first = readFlowNode(s, at);
  if (!first) return null;
  const list = [first];
  let pos = first.next;
  for (let amp: RegExpMatchArray | null; (amp = s.slice(pos).match(/^\s*&\s*/)); ) {
    const nxt = readFlowNode(s, pos + amp[0].length);
    if (!nxt) break;
    list.push(nxt);
    pos = nxt.next;
  }
  return { list, next: pos };
}

function wrapFlowLines(raw: string, max = 22): string[] {
  const out: string[] = [];
  for (const part of raw.split("\n")) {
    const t = part.trim();
    if (!t) continue;
    let cur = "";
    for (const word of t.split(/\s+/)) {
      if (cur && cur.length + 1 + word.length <= max) { cur = `${cur} ${word}`; continue; }
      if (cur) { out.push(cur); cur = ""; }
      for (let i = 0; i < word.length; i += max) {
        const chunk = word.slice(i, i + max);
        if (i + max < word.length) out.push(chunk);
        else cur = chunk;
      }
    }
    if (cur) out.push(cur);
  }
  return out;
}

function readFlowArrow(s: string, at: number) {
  let i = at;
  while (i < s.length && /\s/.test(s[i]!)) i += 1;
  const t = s.slice(i);
  const dot = t.match(/^-\.\s+([\s\S]+?)\s+\.(->|-)/) ?? t.match(/^-\.([^.\n]+?)\.(->|-)/);
  if (dot) return { label: cleanFlowLabel(dot[1]!), dashed: true, thick: false, directed: dot[2] === "->", bidir: false, invisible: false, next: i + dot[0].length };
  const thick = t.match(/^==\s+([\s\S]+?)\s+==+(>|=)/);
  if (thick) return { label: cleanFlowLabel(thick[1]!), dashed: false, thick: true, directed: thick[2] === ">", bidir: false, invisible: false, next: i + thick[0].length };
  const solid = t.match(/^--\s+([\s\S]+?)\s+--+(>|-)/);
  if (solid) return { label: cleanFlowLabel(solid[1]!), dashed: false, thick: false, directed: solid[2] === ">", bidir: false, invisible: false, next: i + solid[0].length };
  const opM = t.match(/^(<--+>|<-+\.+->|<==+>|o--+o|x--+x|-\.+->|--+>|==+>|-\.-|--+[ox]|---+|===+|~~~+)/);
  if (!opM) return null;
  let next = i + opM[1]!.length;
  let label = "";
  let p = next;
  while (p < s.length && /\s/.test(s[p]!)) p += 1;
  if (s[p] === "|") {
    let j = p + 1;
    let inQ = false;
    while (j < s.length && (inQ || s[j] !== "|")) {
      if (s[j] === '"' && s[j - 1] !== "\\") inQ = !inQ;
      j += 1;
    }
    if (s[j] === "|") { label = cleanFlowLabel(s.slice(p + 1, j)); next = j + 1; }
  }
  const op = opM[1]!;
  const invisible = op.startsWith("~");
  const bidir = !invisible && /^[<ox]/.test(op);
  return {
    label: invisible ? "" : label,
    dashed: op.includes("."),
    thick: op.includes("="),
    directed: !invisible && (op.endsWith(">") || bidir),
    bidir,
    invisible,
    next,
  };
}

function parseFlowDiagram(format: "mermaid" | "dot", source: string): ParsedFlow | null {
  const nodes = new Map<string, FlowNode>();
  const edges: FlowEdge[] = [];
  let direction: FlowDir = "LR";
  const addNode = (t: Map<string, FlowNode>, id: string, lbl: string, shape?: FlowNode["shape"], group?: string) => {
    const cid = id.trim();
    const cl = lbl.trim();
    if (!cid) return;
    const prev = t.get(cid);
    if (!prev) t.set(cid, { id: cid, label: cl || cid, shape, group });
    else {
      if (cl && prev.label === cid) prev.label = cl;
      if (shape && !prev.shape) prev.shape = shape;
      if (group && !prev.group) prev.group = group;
    }
  };
  if (format === "dot") {
    const dotBody = String(source ?? "")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/^\s*(?:strict\s+)?(?:di)?graph\b[^{]*\{([\s\S]*)\}\s*$/i, "$1")
      .replace(/\r/g, "");
    for (const raw of dotBody.split("\n").flatMap((line) => splitFlowLine(line, "//"))) {
      const line = raw.trim();
      if (!line || line.startsWith("#") || /^(?:di)?graph\b|\{|\}/i.test(line)) continue;
      const rm = line.match(/^rankdir\s*=\s*"?(LR|RL|TD|TB|BT)"?$/i);
      if (rm) { const d = rm[1]!.toUpperCase(); direction = d === "TB" ? "TD" : (d as FlowDir); continue; }
      const em = line.match(/^([A-Za-z0-9_.-]+(?:\s*(?:->|--)\s*[A-Za-z0-9_.-]+)+)(?:\s*\[([^\]]*)\])?$/);
      if (em) {
        const at = em[2] ?? "";
        const label = cleanFlowLabel(at.match(/label\s*=\s*"([^"]*)"/)?.[1] ?? "");
        const dashed = /style\s*=\s*"?dashed"?/i.test(at);
        const parts = em[1]!.split(/\s*(->|--)\s*/);
        for (let i = 0; i + 2 < parts.length; i += 2) {
          addNode(nodes, parts[i]!, "");
          addNode(nodes, parts[i + 2]!, "");
          edges.push({ from: parts[i]!, to: parts[i + 2]!, label, dashed, directed: parts[i + 1] === "->" });
        }
        continue;
      }
      const nm = line.match(/^([A-Za-z0-9_.-]+)\s*\[([^\]]*)\]$/);
      if (nm && !/^(?:graph|node|edge)$/i.test(nm[1]!)) {
        const at = nm[2]!;
        const shM = at.match(/shape\s*=\s*"?([a-z0-9_-]+)"?/i)?.[1]?.toLowerCase();
        const shape: FlowNode["shape"] =
          shM === "diamond" ? "diamond" : shM === "cylinder" ? "cylinder" : shM === "ellipse" || shM === "oval" || shM === "circle" ? "pill" : undefined;
        addNode(nodes, nm[1]!, cleanFlowLabel(at.match(/label\s*=\s*"([^"]*)"/)?.[1] ?? ""), shape);
      }
    }
    return nodes.size && edges.length ? { direction, nodes: Array.from(nodes.values()), edges, groups: null } : null;
  }

  type Sub = { id: string; title: string; parentId?: string; nodes: Map<string, FlowNode>; edges: FlowEdge[]; depth: number };
  const stmts = String(source ?? "").replace(/\r/g, "").split("\n").flatMap((line) => splitFlowLine(line, "%%"));
  const declaredSubs = new Set<string>();
  for (const stmt of stmts) {
    const sm = stmt.match(/^subgraph\s+(.+)$/i);
    if (!sm) continue;
    const bm = sm[1]!.trim().match(/^([A-Za-z0-9_.-]+)\s*\[(.+)\]$/);
    const ref = bm ? bm[1]! : cleanFlowLabel(sm[1]!);
    if (bm || /^[A-Za-z0-9_.-]+$/.test(ref)) declaredSubs.add(ref);
  }
  const allSubs: Sub[] = [];
  const stack: Sub[] = [];
  const subByRef = new Map<string, Sub>();
  const subOrder: Array<{ from: string; to: string }> = [];
  let hasUngrouped = false;
  let sawHead = false;
  let hasNested = false;
  for (const stmt of stmts) {
    if (!sawHead) {
      if (NON_FLOW_RE.test(stmt)) return null;
      const hm = stmt.match(/^(?:flowchart|graph)(?:\s+(LR|RL|TD|TB|BT))?$/i);
      sawHead = true;
      if (hm) { const d = (hm[1] || "LR").toUpperCase(); direction = d === "TB" ? "TD" : (d as FlowDir); continue; }
    }
    const sm = stmt.match(/^subgraph\s+(.+)$/i);
    if (sm) {
      const bm = sm[1]!.trim().match(/^([A-Za-z0-9_.-]+)\s*\[(.+)\]$/);
      const parent = stack[stack.length - 1];
      if (parent) hasNested = true;
      const title = bm ? cleanFlowLabel(bm[2]!) : cleanFlowLabel(sm[1]!);
      const id = bm ? bm[1]! : `sub-${allSubs.length + 1}`;
      const rec: Sub = { id, title: title || id, parentId: parent?.id, nodes: new Map(), edges: [], depth: stack.length };
      allSubs.push(rec);
      stack.push(rec);
      subByRef.set(id, rec);
      if (!bm && /^[A-Za-z0-9_.-]+$/.test(title)) subByRef.set(title, rec);
      continue;
    }
    if (/^end$/i.test(stmt)) { if (stack.length) stack.pop(); continue; }
    if (FLOW_DIRECTIVE_RE.test(stmt)) continue;
    const cur = stack[stack.length - 1];
    const top = stack[0];
    const reg = (tok: { id: string; label: string; shape?: FlowNode["shape"] }) => {
      addNode(nodes, tok.id, tok.label, tok.shape, cur?.id);
      for (const s of stack) addNode(s.nodes, tok.id, tok.label, tok.shape, cur?.id);
      if (!top && !nodes.get(tok.id)?.group) hasUngrouped = true;
    };
    const lhs0 = readFlowNodes(stmt, 0);
    if (!lhs0) continue;
    let pos = lhs0.next;
    while (pos < stmt.length && /\s/.test(stmt[pos]!)) pos += 1;
    if (pos >= stmt.length) { lhs0.list.forEach(reg); continue; }
    let lhs = lhs0.list;
    let ok = true;
    const pNodes = [...lhs];
    const pEdges: FlowEdge[] = [];
    while (pos < stmt.length) {
      const arr = readFlowArrow(stmt, pos);
      const rhs = arr ? readFlowNodes(stmt, arr.next) : null;
      if (!arr || !rhs) { ok = false; break; }
      for (const a of lhs) {
        for (const b of rhs.list) {
          pEdges.push({ from: a.id, to: b.id, label: arr.label, dashed: arr.dashed, thick: arr.thick, directed: arr.directed, bidir: arr.bidir, invisible: arr.invisible });
        }
      }
      pNodes.push(...rhs.list);
      lhs = rhs.list;
      pos = rhs.next;
      while (pos < stmt.length && /\s/.test(stmt[pos]!)) pos += 1;
    }
    if (!ok || !pEdges.length) continue;
    const isSubRef = (tok: { id: string; label: string; shape?: FlowNode["shape"] }) => !tok.label && !tok.shape && !nodes.has(tok.id) && declaredSubs.has(tok.id);
    for (const tok of pNodes) if (!isSubRef(tok)) reg(tok);
    for (const e of pEdges) {
      if ((!nodes.has(e.from) && declaredSubs.has(e.from)) || (!nodes.has(e.to) && declaredSubs.has(e.to))) {
        if (e.invisible) subOrder.push({ from: e.from, to: e.to });
        continue;
      }
      edges.push(e);
      if (top) top.edges.push(e);
      else hasUngrouped = true;
    }
  }
  const hasSubOrder = subOrder.some(
    (o) => (nodes.has(o.from) || (subByRef.get(o.from)?.nodes.size ?? 0) > 0) && (nodes.has(o.to) || (subByRef.get(o.to)?.nodes.size ?? 0) > 0),
  );
  if (!nodes.size || (!edges.length && !hasSubOrder)) return null;
  const topSubs = allSubs.filter((g) => g.depth === 0);
  const cross = edges.some((e) => {
    const ga = nodes.get(e.from)?.group;
    const gb = nodes.get(e.to)?.group;
    return ga && gb && ga !== gb;
  });
  const validGroups =
    !hasUngrouped && !hasNested && !cross && topSubs.length >= 2 && topSubs.every((g) => g.title && g.nodes.size > 0 && (g.edges.length > 0 || hasSubOrder))
      ? topSubs.map((g) => ({ title: g.title, nodes: Array.from(g.nodes.values()), edges: g.edges }))
      : null;
  if (!validGroups && subOrder.length) {
    for (const o of subOrder) {
      const fromIds = nodes.has(o.from) ? [o.from] : Array.from(subByRef.get(o.from)?.nodes.keys() ?? []);
      const toSub = !nodes.has(o.to) ? subByRef.get(o.to) : undefined;
      let toIds = nodes.has(o.to) ? [o.to] : [];
      if (toSub) {
        const inner = new Set(toSub.nodes.keys());
        const entered = new Set(edges.filter((e) => inner.has(e.from) && inner.has(e.to)).map((e) => e.to));
        const roots = Array.from(inner).filter((id) => !entered.has(id));
        toIds = roots.length ? roots : Array.from(inner);
      }
      for (const f of fromIds) for (const t of toIds) if (f !== t) edges.push({ from: f, to: t, label: "", dashed: false, directed: false, invisible: true });
    }
  }
  const inlineGroups = !validGroups && allSubs.some((g) => g.nodes.size > 0) ? allSubs.map((g) => ({ id: g.id, label: g.title, parentId: g.parentId })) : undefined;
  return { direction, nodes: Array.from(nodes.values()), edges, groups: validGroups, inlineGroups };
}

let flowSvgSeq = 0;

function layoutFlowMarkup(
  nodes: FlowNode[],
  edges: FlowEdge[],
  direction: FlowDir,
  groups: readonly FlowGroup[] | undefined,
  markerId: string,
  startId: string,
) {
  const vertical = direction === "TD" || direction === "BT";
  const reverse = direction === "RL" || direction === "BT";
  const idSet = new Set(nodes.map((n) => n.id));
  const inDeg = new Map(nodes.map((n) => [n.id, 0]));
  const adj = new Map<string, string[]>(nodes.map((n) => [n.id, []]));
  for (const e of edges) {
    if (idSet.has(e.from) && idSet.has(e.to)) {
      adj.get(e.from)!.push(e.to);
      inDeg.set(e.to, (inDeg.get(e.to) || 0) + 1);
    }
  }
  const visiting = new Set<string>();
  const visited = new Set<string>();
  const dagAdj = new Map<string, string[]>(nodes.map((n) => [n.id, []]));
  const dagInDeg = new Map(nodes.map((n) => [n.id, 0]));
  const breakCycles = (u: string) => {
    visiting.add(u);
    for (const v of adj.get(u) || []) {
      if (v === u || visiting.has(v)) continue;
      dagAdj.get(u)!.push(v);
      dagInDeg.set(v, (dagInDeg.get(v) || 0) + 1);
      if (!visited.has(v)) breakCycles(v);
    }
    visiting.delete(u);
    visited.add(u);
  };
  for (const n of nodes) if (!inDeg.get(n.id) && !visited.has(n.id)) breakCycles(n.id);
  for (const n of nodes) if (!visited.has(n.id)) breakCycles(n.id);

  const layer = new Map<string, number>();
  const queue = nodes.filter((n) => !dagInDeg.get(n.id)).map((n) => n.id);
  queue.forEach((id) => layer.set(id, 0));
  const remIn = new Map(dagInDeg);
  while (queue.length) {
    const cur = queue.shift()!;
    const nxtL = (layer.get(cur) ?? 0) + 1;
    for (const nxt of dagAdj.get(cur) || []) {
      if ((layer.get(nxt) ?? 0) < nxtL) layer.set(nxt, nxtL);
      const left = (remIn.get(nxt) ?? 1) - 1;
      remIn.set(nxt, left);
      if (left === 0) queue.push(nxt);
    }
  }
  const gIdx = new Map((groups ?? []).map((g, i) => [g.id, i]));
  const buckets = new Map<number, FlowNode[]>();
  for (const n of nodes) {
    const c = layer.get(n.id) ?? 0;
    buckets.set(c, [...(buckets.get(c) ?? []), n]);
  }
  const keys = Array.from(buckets.keys()).sort((a, b) => (reverse ? b - a : a - b));
  for (const k of keys) buckets.get(k)!.sort((a, b) => (gIdx.get(a.group ?? "") ?? 999) - (gIdx.get(b.group ?? "") ?? 999));

  const meta = new Map<string, { w: number; h: number; lines: string[] }>();
  for (const n of nodes) {
    const ls = wrapFlowLines(String(n.label || n.id));
    const lines = ls.length ? ls : wrapFlowLines(n.id);
    if (!lines.length) lines.push(n.id);
    meta.set(n.id, {
      w: Math.max(152, Math.min(224, Math.ceil(Math.max(...lines.map((l) => l.length)) * 8 + 28))),
      h: Math.max(54, 24 + lines.length * 17 + (n.shape === "diamond" ? 12 : 0)),
      lines,
    });
  }
  const pillWidthOf = (raw: string) => {
    const lbl = truncFlow(raw.replace(/\n+/g, " "), 26);
    return lbl ? Math.max(32, lbl.length * 6.8 + 12) : 0;
  };
  const hasGroups = Boolean(groups?.length && nodes.some((n) => n.group && gIdx.has(n.group)));
  const gapMain = vertical ? 54 : 84;
  const gapCross = 26;
  const gGap = 22;
  const padX = hasGroups ? 34 : 18;
  const padTop = hasGroups ? 44 : 18;
  const pos = new Map<string, { x: number; y: number; w: number; h: number }>();
  const stepGap = (list: FlowNode[], i: number) =>
    gapCross + (list[i - 1]!.group !== list[i]!.group && (list[i - 1]!.group || list[i]!.group) ? gGap : 0);
  const crossSpans = keys.map((k) =>
    buckets.get(k)!.reduce((a, n, i) => a + (vertical ? meta.get(n.id)!.w : meta.get(n.id)!.h) + (i > 0 ? stepGap(buckets.get(k)!, i) : 0), 0),
  );
  const maxCross = Math.max(vertical ? 152 : 54, ...crossSpans);
  let mainPos = vertical ? padTop : padX;
  keys.forEach((k, li) => {
    const list = buckets.get(k)!;
    const mSize = Math.max(...list.map((n) => (vertical ? meta.get(n.id)!.h : meta.get(n.id)!.w)));
    let cPos = (vertical ? padX : padTop) + (maxCross - crossSpans[li]!) / 2;
    list.forEach((n, ci) => {
      if (ci > 0) cPos += stepGap(list, ci);
      const m = meta.get(n.id)!;
      pos.set(
        n.id,
        vertical
          ? { x: cPos, y: mainPos + (mSize - m.h) / 2, w: m.w, h: m.h }
          : { x: mainPos + (mSize - m.w) / 2, y: cPos, w: m.w, h: m.h },
      );
      cPos += vertical ? m.w : m.h;
    });
    let nextGap = gapMain;
    if (!vertical && li + 1 < keys.length) {
      const kNext = keys[li + 1]!;
      let maxLbl = 0;
      for (const e of edges) {
        if (e.invisible || !e.label) continue;
        const la = layer.get(e.from);
        const lb = layer.get(e.to);
        if (la != null && lb != null && la < lb && ((la === k && lb === kNext) || (la === kNext && lb === k))) {
          maxLbl = Math.max(maxLbl, pillWidthOf(e.label));
        }
      }
      if (maxLbl > 0) nextGap = Math.max(gapMain, Math.ceil(maxLbl + 24));
    }
    mainPos += mSize + nextGap;
  });

  const gBoxes: Array<{ g: FlowGroup; x: number; y: number; w: number; h: number }> = [];
  if (hasGroups && groups) {
    const byId = new Map<string, { x: number; y: number; w: number; h: number }>();
    for (const g of [...groups].reverse()) {
      let x0 = Infinity;
      let y0 = Infinity;
      let x1 = -Infinity;
      let y1 = -Infinity;
      for (const n of nodes) {
        if (n.group === g.id) {
          const p = pos.get(n.id)!;
          x0 = Math.min(x0, p.x);
          y0 = Math.min(y0, p.y);
          x1 = Math.max(x1, p.x + p.w);
          y1 = Math.max(y1, p.y + p.h);
        }
      }
      for (const cg of groups) {
        if (cg.parentId === g.id && byId.has(cg.id)) {
          const b = byId.get(cg.id)!;
          x0 = Math.min(x0, b.x);
          y0 = Math.min(y0, b.y);
          x1 = Math.max(x1, b.x + b.w);
          y1 = Math.max(y1, b.y + b.h);
        }
      }
      if (x0 < Infinity) {
        const b = { x: x0 - 14, y: y0 - 26, w: Math.max(x1 - x0 + 28, g.label.length * 7.4 + 24), h: y1 - y0 + 40 };
        byId.set(g.id, b);
        gBoxes.unshift({ g, ...b });
      }
    }
  }

  const pairCounts = new Map<string, number>();
  const pairSeen = new Map<string, number>();
  for (const e of edges) {
    if (e.invisible || !pos.has(e.from) || !pos.has(e.to)) continue;
    const pk = `${e.from}\0${e.to}`;
    pairCounts.set(pk, (pairCounts.get(pk) ?? 0) + 1);
  }

  const edgeParts: string[] = [];
  const extraRects: Array<{ x: number; y: number; w: number; h: number }> = [];
  let rightCursor = -Infinity;
  let leftCursor = Infinity;
  let bottomCursor = -Infinity;
  let topCursor = Infinity;
  const allPosEntries = Array.from(pos.entries());

  for (const e of edges) {
    if (e.invisible) continue;
    const a = pos.get(e.from);
    const b = pos.get(e.to);
    if (!a || !b) continue;
    const lbl = truncFlow(e.label.replace(/\n+/g, " "), 26);
    const pillW = lbl ? Math.max(32, lbl.length * 6.8 + 12) : 0;
    const halfPill = pillW / 2;
    const la = layer.get(e.from) ?? 0;
    const lb = layer.get(e.to) ?? 0;
    const pk = `${e.from}\0${e.to}`;
    const pIdx = pairSeen.get(pk) ?? 0;
    pairSeen.set(pk, pIdx + 1);
    const pCount = pairCounts.get(pk) ?? 1;
    const pOff = pCount > 1 ? (pIdx - (pCount - 1) / 2) * 20 : 0;

    let d: string;
    let lx: number;
    let ly: number;
    if (e.from === e.to) {
      d = `M ${a.x + a.w / 2} ${a.y} C ${a.x + a.w / 2 - 22} ${a.y - 26}, ${a.x + a.w / 2 + 22} ${a.y - 26}, ${a.x + a.w / 2 + 6} ${a.y}`;
      lx = a.x + a.w / 2;
      ly = a.y - 18;
      extraRects.push({ x: lx - 22, y: a.y - 26, w: 44, h: 26 });
    } else if (la > lb) {
      if (!vertical) {
        const x1 = a.x + a.w / 2;
        const y1 = a.y + a.h;
        const x2 = b.x + b.w / 2;
        const y2 = b.y + b.h;
        const spanX0 = Math.min(a.x, b.x) - 8;
        const spanX1 = Math.max(a.x + a.w, b.x + b.w) + 8;
        let maxY = Math.max(y1, y2);
        for (const [, o] of allPosEntries) {
          if (o.x + o.w > spanX0 && o.x < spanX1) maxY = Math.max(maxY, o.y + o.h);
        }
        const targetY = Math.max(maxY + 34, bottomCursor + 26);
        bottomCursor = targetY;
        const cy = (targetY - (y1 + y2) / 8) / 0.75;
        d = `M ${x1} ${y1} C ${x1} ${cy}, ${x2} ${cy}, ${x2} ${y2}`;
        lx = (x1 + x2) / 2;
        ly = targetY;
        extraRects.push({ x: Math.min(x1, x2), y: targetY - 6, w: Math.abs(x2 - x1), h: 14 });
      } else {
        const x1 = a.x;
        const y1 = a.y + a.h / 2;
        const x2 = b.x;
        const y2 = b.y + b.h / 2;
        const spanY0 = Math.min(a.y, b.y) - 8;
        const spanY1 = Math.max(a.y + a.h, b.y + b.h) + 8;
        let minX = Math.min(x1, x2);
        for (const [, o] of allPosEntries) {
          if (o.y + o.h > spanY0 && o.y < spanY1) minX = Math.min(minX, o.x);
        }
        const pad = Math.max(18, halfPill);
        const targetX = Math.min(minX - 16 - pad, leftCursor - 14 - pad);
        leftCursor = targetX - pad;
        const cx = (targetX - (x1 + x2) / 8) / 0.75;
        d = `M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`;
        lx = targetX;
        ly = (y1 + y2) / 2;
        extraRects.push({ x: targetX - 6, y: Math.min(y1, y2), w: 12, h: Math.abs(y2 - y1) });
      }
    } else if (la === lb) {
      if (!vertical) {
        const down = b.y >= a.y;
        const x1 = a.x + a.w / 2 + pOff;
        const y1 = down ? a.y + a.h : a.y;
        const x2 = b.x + b.w / 2 + pOff;
        const y2 = down ? b.y : b.y + b.h;
        const my = (y1 + y2) / 2;
        d = `M ${x1} ${y1} C ${x1} ${my}, ${x2} ${my}, ${x2} ${y2}`;
        lx = (x1 + x2) / 2;
        ly = my - 4;
      } else {
        const fwd = b.x >= a.x;
        const x1 = fwd ? a.x + a.w : a.x;
        const y1 = a.y + a.h / 2 + pOff;
        const x2 = fwd ? b.x : b.x + b.w;
        const y2 = b.y + b.h / 2 + pOff;
        const mx = (x1 + x2) / 2;
        d = `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
        lx = mx;
        ly = (y1 + y2) / 2 - 6;
      }
    } else if (!vertical) {
      const fwd = b.x >= a.x;
      const x1 = fwd ? a.x + a.w : a.x;
      const y1 = a.y + a.h / 2 + pOff;
      const x2 = fwd ? b.x : b.x + b.w;
      const y2 = b.y + b.h / 2 + pOff;
      const blocked =
        lb - la > 1 &&
        allPosEntries.some(
          ([oid, o]) =>
            oid !== e.from &&
            oid !== e.to &&
            o.x + o.w > Math.min(x1, x2) - 4 &&
            o.x < Math.max(x1, x2) + 4 &&
            o.y - 16 < Math.max(y1, y2) &&
            o.y + o.h + 16 > Math.min(y1, y2),
        );
      if (blocked) {
        const sx = a.x + a.w / 2;
        const sy = a.y;
        const ex = b.x + b.w / 2;
        const ey = b.y;
        const spanX0 = Math.min(a.x, b.x) - 8;
        const spanX1 = Math.max(a.x + a.w, b.x + b.w) + 8;
        let minY = Math.min(sy, ey);
        for (const [, o] of allPosEntries) {
          if (o.x + o.w > spanX0 && o.x < spanX1) minY = Math.min(minY, o.y);
        }
        const targetY = Math.min(minY - 30, topCursor - 26);
        topCursor = targetY;
        const cy = (targetY - (sy + ey) / 8) / 0.75;
        d = `M ${sx} ${sy} C ${sx} ${cy}, ${ex} ${cy}, ${ex} ${ey}`;
        lx = (sx + ex) / 2;
        ly = targetY;
        extraRects.push({ x: Math.min(sx, ex), y: targetY - 6, w: Math.abs(ex - sx), h: 14 });
      } else {
        const mx = (x1 + x2) / 2;
        d = `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
        lx = mx;
        ly = (y1 + y2) / 2 - 6;
      }
    } else {
      const down = b.y >= a.y;
      const x1 = a.x + a.w / 2 + pOff;
      const y1 = down ? a.y + a.h : a.y;
      const x2 = b.x + b.w / 2 + pOff;
      const y2 = down ? b.y : b.y + b.h;
      const clearX = Math.max(16, halfPill);
      const blocked =
        lb - la > 1 &&
        allPosEntries.some(
          ([oid, o]) =>
            oid !== e.from &&
            oid !== e.to &&
            o.y + o.h > Math.min(y1, y2) - 4 &&
            o.y < Math.max(y1, y2) + 4 &&
            o.x - clearX < Math.max(x1, x2) &&
            o.x + o.w + clearX > Math.min(x1, x2),
        );
      if (blocked) {
        const sx = a.x + a.w;
        const sy = a.y + a.h / 2;
        const ex = b.x + b.w;
        const ey = b.y + b.h / 2;
        const spanY0 = Math.min(a.y, b.y) - 8;
        const spanY1 = Math.max(a.y + a.h, b.y + b.h) + 8;
        let maxX = Math.max(sx, ex);
        for (const [, o] of allPosEntries) {
          if (o.y + o.h > spanY0 && o.y < spanY1) maxX = Math.max(maxX, o.x + o.w);
        }
        const pad = Math.max(18, halfPill);
        const targetX = Math.max(maxX + 16 + pad, rightCursor + 14 + pad);
        rightCursor = targetX + pad;
        const cx = (targetX - (sx + ex) / 8) / 0.75;
        d = `M ${sx} ${sy} C ${cx} ${sy}, ${cx} ${ey}, ${ex} ${ey}`;
        lx = targetX;
        ly = (sy + ey) / 2;
        extraRects.push({ x: targetX - 6, y: Math.min(sy, ey), w: 12, h: Math.abs(ey - sy) });
      } else {
        const my = (y1 + y2) / 2;
        d = `M ${x1} ${y1} C ${x1} ${my}, ${x2} ${my}, ${x2} ${y2}`;
        lx = (x1 + x2) / 2;
        ly = my - 4;
      }
    }
    if (lbl) extraRects.push({ x: lx - halfPill, y: ly - 10, w: pillW, h: 16 });
    edgeParts.push(
      `<g class="cc-flow-edge" data-from="${esc(e.from)}" data-to="${esc(e.to)}"><path d="${d}" fill="none" stroke="var(--cc-muted,#66706a)" stroke-width="${e.thick ? 2.5 : 1.6}"${e.dashed ? ' stroke-dasharray="5 4"' : ""}${e.directed !== false ? ` marker-end="url(#${markerId})"` : ""}${e.bidir ? ` marker-start="url(#${startId})"` : ""}/>${lbl ? `<rect x="${lx - halfPill}" y="${ly - 10}" width="${pillW}" height="16" rx="4" fill="var(--cc-paper,#fff)"/><text x="${lx}" y="${ly + 2}" text-anchor="middle" font-size="11" fill="var(--cc-muted,#66706a)">${esc(lbl)}</text>` : ""}</g>`,
    );
  }

  const allRects = [...pos.values(), ...gBoxes, ...extraRects];
  const shiftX = Math.max(0, 18 - Math.min(18, ...allRects.map((r) => r.x)));
  const shiftY = Math.max(0, 18 - Math.min(18, ...allRects.map((r) => r.y)));
  const width = Math.max(200, Math.ceil(Math.max(0, ...allRects.map((r) => r.x + r.w)) + shiftX + 18));
  const height = Math.max(90, Math.ceil(Math.max(0, ...allRects.map((r) => r.y + r.h)) + shiftY + 18));

  const parts: string[] = gBoxes.map(
    ({ g, x, y, w, h }) =>
      `<g data-group-id="${esc(g.id)}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="var(--cc-panel,#f3f5f1)" fill-opacity="0.7" stroke="var(--cc-line,#dfe4de)" stroke-width="1.3"/><text x="${x + 12}" y="${y + 17}" font-size="12" font-weight="600" fill="var(--cc-muted,#66706a)">${esc(g.label)}</text></g>`,
  );
  for (const n of nodes) {
    const p = pos.get(n.id);
    const m = meta.get(n.id);
    if (!p || !m) continue;
    const cx = p.x + p.w / 2;
    const y0 = p.y + (p.h - m.lines.length * 17) / 2 + 13;
    const shape =
      n.shape === "diamond"
        ? `<polygon points="${cx},${p.y} ${p.x + p.w},${p.y + p.h / 2} ${cx},${p.y + p.h} ${p.x},${p.y + p.h / 2}" fill="var(--cc-paper,#fff)" stroke="var(--cc-line,#dfe4de)" stroke-width="1.5"/>`
        : `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="${n.shape === "pill" ? p.h / 2 : 10}" fill="var(--cc-paper,#fff)" stroke="var(--cc-line,#dfe4de)" stroke-width="1.5"/>${n.shape === "cylinder" ? `<ellipse cx="${cx}" cy="${p.y + 7}" rx="${p.w / 2 - 2}" ry="5" fill="var(--cc-panel,#f3f5f1)" stroke="var(--cc-line,#dfe4de)" stroke-width="1.2"/>` : ""}`;
    parts.push(
      `<g data-node-id="${esc(n.id)}">${shape}<text x="${cx}" y="${y0}" text-anchor="middle" font-size="13.5" font-weight="600" fill="var(--cc-ink,#1d2420)">${m.lines.map((ln, li) => `<tspan x="${cx}" dy="${li === 0 ? 0 : 17}">${esc(ln)}</tspan>`).join("")}</text></g>`,
    );
  }
  parts.push(...edgeParts);
  return { width, height, inner: `<g${shiftX || shiftY ? ` transform="translate(${shiftX},${shiftY})"` : ""}>${parts.join("")}</g>` };
}

export function buildFlowSvgMarkup(format: "mermaid" | "dot", source: string, label?: string): string | null {
  const parsed = parseFlowDiagram(format, source);
  if (!parsed) return null;
  const uid = ++flowSvgSeq;
  const markerId = `cc-arr-${uid}`;
  const startId = `cc-arrs-${uid}`;
  const authoredLabel = label?.replace(/\s+/g, " ").trim();
  const defs = `<defs><marker id="${markerId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="var(--cc-muted,#66706a)"/></marker><marker id="${startId}" viewBox="0 0 10 10" refX="2" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 10 1 L 0 5 L 10 9 z" fill="var(--cc-muted,#66706a)"/></marker></defs>`;
  if (parsed.groups) {
    const panels = parsed.groups.map((g) => ({ title: g.title, ...layoutFlowMarkup(g.nodes, g.edges, parsed.direction, undefined, markerId, startId) }));
    const width = Math.max(...panels.map((p) => p.width));
    let y = 0;
    const rows = panels.map((p) => {
      const box = `<g class="cc-flow-group" transform="translate(0,${y})"><text class="cc-flow-group-title" x="14" y="18" font-size="13" font-weight="600" fill="var(--cc-ink,#1d2420)">${esc(p.title)}</text><g transform="translate(0,24)">${p.inner}</g></g>`;
      y += p.height + 34;
      return box;
    });
    const height = Math.max(100, y - 10);
    const ariaLabel = authoredLabel || panels.map((p) => p.title).join(" / ");
    return `<svg xmlns="${SVG_NS}" class="cc-flow-svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(ariaLabel)}">${defs}${rows.join("")}</svg>`;
  }
  const laid = layoutFlowMarkup(parsed.nodes, parsed.edges, parsed.direction, parsed.inlineGroups, markerId, startId);
  const ariaLabel = authoredLabel || `${format} diagram`;
  return `<svg xmlns="${SVG_NS}" class="cc-flow-svg" width="${laid.width}" height="${laid.height}" viewBox="0 0 ${laid.width} ${laid.height}" role="img" aria-label="${esc(ariaLabel)}">${defs}${laid.inner}</svg>`;
}

export function renderFlowVisual(host: HTMLElement, kind: string, source: string, label?: string): boolean {
  if (kind !== "mermaid" && kind !== "dot") return false;
  const caption = host.querySelector(":scope > figcaption");
  const accessibleName = label?.replace(/\s+/g, " ").trim() || caption?.textContent?.replace(/\s+/g, " ").trim() || undefined;
  const markup = buildFlowSvgMarkup(kind, source, accessibleName);
  if (!markup || typeof DOMParser === "undefined") return false;
  const svg = new DOMParser().parseFromString(markup, "image/svg+xml").documentElement;
  if (!svg || svg.tagName.toLowerCase() !== "svg" || Boolean(svg.querySelector("parsererror"))) return false;
  for (const child of Array.from(host.childNodes)) if (child !== caption) child.remove();
  const imported = host.ownerDocument.importNode(svg, true);
  if (caption) host.insertBefore(imported, caption);
  else host.appendChild(imported);
  return true;
}
