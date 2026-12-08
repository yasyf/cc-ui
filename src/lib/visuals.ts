import type { ArchDoc, ArchNode, ChartBlock, ChartDatum } from "../types.ts";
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

interface LayoutNode {
  id: string;
  label: string;
  sub?: string;
  badge?: string;
  tone?: string;
  group?: string;
  shape?: "rect" | "round" | "diamond" | "store";
}

interface LayoutEdge {
  from: string;
  to: string;
  label?: string;
  kind?: "sync" | "async" | "copy" | "control";
}

interface LayoutGroup {
  id: string;
  name: string;
  kind?: string;
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    if (!line) {
      line = w.length > maxChars ? `${w.slice(0, maxChars - 1)}…` : w;
    } else if (line.length + 1 + w.length <= maxChars) {
      line = `${line} ${w}`;
    } else {
      lines.push(line);
      line = w.length > maxChars ? `${w.slice(0, maxChars - 1)}…` : w;
      if (lines.length === 2) break;
    }
  }
  if (line && lines.length < 2) lines.push(line);
  return lines.length ? lines : [""];
}

function layoutGraphSvg(
  nodes: LayoutNode[],
  edges: LayoutEdge[],
  groups: LayoutGroup[] = [],
  direction: "LR" | "TB" = "LR",
  interactive = false,
): string {
  if (!nodes.length) {
    return `<div class="cc-empty">No nodes to draw.</div>`;
  }

  const byId = new Map<string, LayoutNode>();
  for (const n of nodes) byId.set(n.id, n);
  const validEdges = edges.filter((e) => byId.has(e.from) && byId.has(e.to));

  const adj = new Map<string, string[]>();
  const indeg = new Map<string, number>();
  for (const n of nodes) {
    adj.set(n.id, []);
    indeg.set(n.id, 0);
  }
  for (const e of validEdges) {
    if (e.from === e.to) continue;
    adj.get(e.from)!.push(e.to);
    indeg.set(e.to, (indeg.get(e.to) ?? 0) + 1);
  }

  const rank = new Map<string, number>();
  const queue: string[] = [];
  for (const n of nodes) {
    if ((indeg.get(n.id) ?? 0) === 0) {
      rank.set(n.id, 0);
      queue.push(n.id);
    }
  }
  if (!queue.length) {
    rank.set(nodes[0]!.id, 0);
    queue.push(nodes[0]!.id);
  }

  const visited = new Set<string>();
  while (queue.length) {
    const u = queue.shift()!;
    if (visited.has(u)) continue;
    visited.add(u);
    const ru = rank.get(u) ?? 0;
    for (const v of adj.get(u) ?? []) {
      const nextR = Math.min(nodes.length, Math.max(rank.get(v) ?? 0, ru + 1));
      rank.set(v, nextR);
      indeg.set(v, (indeg.get(v) ?? 1) - 1);
      if ((indeg.get(v) ?? 0) <= 0 && !visited.has(v)) queue.push(v);
    }
  }
  for (const n of nodes) {
    if (!rank.has(n.id)) rank.set(n.id, 0);
  }

  const layers = new Map<number, LayoutNode[]>();
  for (const n of nodes) {
    const r = rank.get(n.id) ?? 0;
    const list = layers.get(r) ?? [];
    list.push(n);
    layers.set(r, list);
  }
  const layerKeys = Array.from(layers.keys()).sort((a, b) => a - b);
  for (const k of layerKeys) {
    layers.get(k)!.sort((a, b) => (a.group ?? "").localeCompare(b.group ?? ""));
  }

  const nodeW = 192;
  const nodeH = 76;
  const gapX = direction === "LR" ? 72 : 34;
  const gapY = direction === "LR" ? 28 : 60;
  const pad = 34;

  const maxPerLayer = Math.max(...layerKeys.map((k) => layers.get(k)!.length));
  const pos = new Map<string, { x: number; y: number; w: number; h: number }>();

  let width = 0;
  let height = 0;

  if (direction === "LR") {
    const totalCross = maxPerLayer * nodeH + Math.max(0, maxPerLayer - 1) * gapY;
    width = pad * 2 + layerKeys.length * nodeW + Math.max(0, layerKeys.length - 1) * gapX;
    height = pad * 2 + totalCross + (groups.length ? 26 : 0);
    layerKeys.forEach((lk, li) => {
      const list = layers.get(lk)!;
      const colH = list.length * nodeH + Math.max(0, list.length - 1) * gapY;
      const startY = pad + (groups.length ? 18 : 0) + (totalCross - colH) / 2;
      const x = pad + li * (nodeW + gapX);
      list.forEach((n, ni) => {
        pos.set(n.id, { x, y: startY + ni * (nodeH + gapY), w: nodeW, h: nodeH });
      });
    });
  } else {
    const totalCross = maxPerLayer * nodeW + Math.max(0, maxPerLayer - 1) * gapX;
    width = pad * 2 + totalCross;
    height = pad * 2 + layerKeys.length * nodeH + Math.max(0, layerKeys.length - 1) * gapY + (groups.length ? 26 : 0);
    layerKeys.forEach((lk, li) => {
      const list = layers.get(lk)!;
      const rowW = list.length * nodeW + Math.max(0, list.length - 1) * gapX;
      const startX = pad + (totalCross - rowW) / 2;
      const y = pad + (groups.length ? 18 : 0) + li * (nodeH + gapY);
      list.forEach((n, ni) => {
        pos.set(n.id, { x: startX + ni * (nodeW + gapX), y, w: nodeW, h: nodeH });
      });
    });
  }

  const groupBoxes: string[] = [];
  for (const g of groups) {
    const members = nodes.filter((n) => n.group === g.id).map((n) => pos.get(n.id)!).filter(Boolean);
    if (!members.length) continue;
    const minX = Math.min(...members.map((m) => m.x)) - 14;
    const minY = Math.min(...members.map((m) => m.y)) - 24;
    const maxX = Math.max(...members.map((m) => m.x + m.w)) + 14;
    const maxY = Math.max(...members.map((m) => m.y + m.h)) + 14;
    groupBoxes.push(
      `<g class="cc-svg-group"><rect x="${minX}" y="${minY}" width="${maxX - minX}" height="${maxY - minY}" rx="12" fill="#f3f5f1" stroke="#cfd8d1" stroke-dasharray="5 4"/><text x="${minX + 10}" y="${minY + 15}" font-size="10" font-weight="600" fill="#66706a">${esc((g.kind ? `${g.kind} · ` : "") + g.name)}</text></g>`,
    );
  }

  const edgeSvg: string[] = [];
  for (const e of validEdges) {
    const a = pos.get(e.from)!;
    const b = pos.get(e.to)!;
    const stroke = e.kind === "copy" ? "#2a78d6" : e.kind === "control" ? "#a66a1d" : "#6c7a72";
    const dash = e.kind === "async" ? ' stroke-dasharray="5 4"' : e.kind === "control" ? ' stroke-dasharray="2 3"' : "";

    let pathD: string;
    let lx: number;
    let ly: number;

    if (direction === "LR") {
      const forward = b.x >= a.x;
      const x1 = forward ? a.x + a.w : a.x;
      const y1 = a.y + a.h / 2;
      const x2 = forward ? b.x : b.x + b.w;
      const y2 = b.y + b.h / 2;
      const dx = Math.max(28, Math.abs(x2 - x1) * 0.45);
      const c1x = forward ? x1 + dx : x1 - dx;
      const c2x = forward ? x2 - dx : x2 + dx;
      pathD = `M${x1},${y1} C${c1x},${y1} ${c2x},${y2} ${x2},${y2}`;
      lx = (x1 + x2) / 2;
      ly = (y1 + y2) / 2 - 6;
    } else {
      const forward = b.y >= a.y;
      const x1 = a.x + a.w / 2;
      const y1 = forward ? a.y + a.h : a.y;
      const x2 = b.x + b.w / 2;
      const y2 = forward ? b.y : b.y + b.h;
      const dy = Math.max(24, Math.abs(y2 - y1) * 0.45);
      const c1y = forward ? y1 + dy : y1 - dy;
      const c2y = forward ? y2 - dy : y2 + dy;
      pathD = `M${x1},${y1} C${x1},${c1y} ${x2},${c2y} ${x2},${y2}`;
      lx = (x1 + x2) / 2;
      ly = (y1 + y2) / 2 - 4;
    }

    const marker = e.kind === "copy" ? "url(#cc-arr-blue)" : e.kind === "control" ? "url(#cc-arr-warn)" : "url(#cc-arr)";
    edgeSvg.push(`<path d="${pathD}" fill="none" stroke="${stroke}" stroke-width="1.6"${dash} marker-end="${marker}"/>`);
    if (e.label) {
      const tw = Math.min(132, e.label.length * 6.2 + 12);
      edgeSvg.push(
        `<rect x="${lx - tw / 2}" y="${ly - 10}" width="${tw}" height="16" rx="4" fill="#ffffff" stroke="#e5e9e5"/><text x="${lx}" y="${ly + 1}" text-anchor="middle" font-size="10" fill="#424e46">${esc(e.label.length > 20 ? `${e.label.slice(0, 19)}…` : e.label)}</text>`,
      );
    }
  }

  const toneStyle: Record<string, { fill: string; stroke: string; badge: string }> = {
    good: { fill: "#ffffff", stroke: "#266b5c", badge: "#eaf3ee" },
    warn: { fill: "#fffdf9", stroke: "#c48428", badge: "#fcf4e6" },
    bad: { fill: "#fffafa", stroke: "#b23f2c", badge: "#fdf0ec" },
    store: { fill: "#f7fafc", stroke: "#2a78d6", badge: "#e8f1fb" },
    plain: { fill: "#ffffff", stroke: "#cfd8d1", badge: "#f0f3ef" },
  };

  const nodeSvg: string[] = [];
  for (const n of nodes) {
    const p = pos.get(n.id)!;
    const style = toneStyle[n.tone ?? "plain"] ?? toneStyle.plain!;
    const rx = n.shape === "round" ? 28 : n.shape === "store" ? 14 : 10;
    const titleLines = wrapText(n.label, 22);
    const subLines = n.sub ? wrapText(n.sub, 27) : [];
    const attrs = interactive ? ` class="cc-arch-node" data-arch-node="${esc(n.id)}" tabindex="0" role="button"` : "";
    const badgeW = n.badge ? Math.min(82, n.badge.length * 5.6 + 12) : 0;
    const badgeSvg = n.badge
      ? `<rect x="${p.x + p.w - badgeW - 8}" y="${p.y + 7}" width="${badgeW}" height="15" rx="4" fill="${style.badge}"/><text x="${p.x + p.w - badgeW / 2 - 8}" y="${p.y + 18}" text-anchor="middle" font-size="9" font-weight="600" fill="#424e46">${esc(n.badge)}</text>`
      : "";
    const titleY = n.badge ? p.y + 31 : p.y + (subLines.length ? 26 : 41);
    const titleTspans = titleLines
      .map((l, i) => `<tspan x="${p.x + 12}" dy="${i === 0 ? 0 : 14}">${esc(l)}</tspan>`)
      .join("");
    const subY = titleY + titleLines.length * 14 + 3;
    const subSvg = subLines.length
      ? `<text x="${p.x + 12}" y="${subY}" font-size="10.5" fill="#66706a">${subLines
          .map((l, i) => `<tspan x="${p.x + 12}" dy="${i === 0 ? 0 : 13}">${esc(l)}</tspan>`)
          .join("")}</text>`
      : "";

    nodeSvg.push(
      `<g${attrs}><rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="${rx}" fill="${style.fill}" stroke="${style.stroke}" stroke-width="1.5"/>${badgeSvg}<text x="${p.x + 12}" y="${titleY}" font-size="12" font-weight="600" fill="#1d2420">${titleTspans}</text>${subSvg}</g>`,
    );
  }

  return `<svg class="cc-svg-graph" viewBox="0 0 ${Math.ceil(width)} ${Math.ceil(height)}" role="img" aria-label="Diagram"><defs><marker id="cc-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1L10 5L0 9z" fill="#6c7a72"/></marker><marker id="cc-arr-blue" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1L10 5L0 9z" fill="#2a78d6"/></marker><marker id="cc-arr-warn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1L10 5L0 9z" fill="#a66a1d"/></marker></defs>${groupBoxes.join("")}${edgeSvg.join("")}${nodeSvg.join("")}</svg>`;
}

function flattenArchNodes(list: ArchNode[], parentGroup?: string): ArchNode[] {
  const out: ArchNode[] = [];
  for (const n of list) {
    out.push({ ...n, group: n.group ?? parentGroup });
    if (n.nodes?.length) out.push(...flattenArchNodes(n.nodes, n.group ?? parentGroup));
  }
  return out;
}

export function renderArchSvg(doc: ArchDoc, selectedId?: string | null): string {
  const flat = flattenArchNodes(doc.nodes ?? []);
  const nodes: LayoutNode[] = flat.map((n) => ({
    id: n.id,
    label: n.name,
    sub: n.role,
    badge: n.status && n.status !== "live" ? n.status : n.medium ? `${n.kind}·${n.medium}` : n.kind,
    tone: n.status === "retired" ? "bad" : n.status === "planned" ? "warn" : n.kind === "store" || n.kind === "log" ? "store" : "good",
    group: n.group,
    shape: n.kind === "actor" ? "round" : n.kind === "store" || n.kind === "log" ? "store" : "rect",
  }));
  const edges: LayoutEdge[] = (doc.edges ?? []).map((e) => ({
    from: e.from,
    to: e.to,
    label: e.label,
    kind: e.kind,
  }));
  const svg = layoutGraphSvg(nodes, edges, doc.groups ?? [], "LR", true);
  const picked = selectedId ? flat.find((n) => n.id === selectedId) : null;
  const readout = picked
    ? `<div class="cc-arch-readout"><strong>${esc(picked.name)}</strong><span class="cc-pill">${esc(picked.kind)}</span><span>${esc(picked.role)}</span></div>`
    : `<div class="cc-arch-readout muted">Click any node to inspect its role and connections.</div>`;
  return `<div class="cc-arch-wrap">${svg}${readout}</div>`;
}

function parseMermaidSequence(lines: string[]): string {
  const participants: string[] = [];
  const labels = new Map<string, string>();
  const ensure = (id: string, label?: string) => {
    if (!participants.includes(id)) participants.push(id);
    if (label) labels.set(id, label);
  };
  const messages: Array<{ from: string; to: string; text: string; dashed: boolean }> = [];
  for (const raw of lines.slice(1)) {
    const line = raw.trim();
    if (!line || line.startsWith("%%")) continue;
    const part = line.match(/^(?:participant|actor)\s+([A-Za-z0-9_-]+)(?:\s+as\s+(.+))?$/i);
    if (part) {
      ensure(part[1]!, part[2]?.trim());
      continue;
    }
    const msg = line.match(/^([A-Za-z0-9_-]+)\s*(--?>>?|-x|--x)\s*([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
    if (msg) {
      ensure(msg[1]!);
      ensure(msg[3]!);
      messages.push({ from: msg[1]!, to: msg[3]!, text: msg[4]!.trim(), dashed: msg[2]!.startsWith("--") });
    }
  }
  if (!participants.length) return `<div class="cc-empty">Empty sequence diagram.</div>`;
  const colW = 160;
  const pad = 32;
  const topH = 44;
  const rowH = 46;
  const w = pad * 2 + participants.length * colW;
  const h = topH + 34 + messages.length * rowH + 30;
  const cx = (id: string) => pad + participants.indexOf(id) * colW + colW / 2;

  const lifelines = participants
    .map((id) => {
      const x = cx(id);
      const lbl = labels.get(id) ?? id;
      return `<rect x="${x - 62}" y="14" width="124" height="32" rx="8" fill="#ffffff" stroke="#266b5c" stroke-width="1.5"/><text x="${x}" y="34" text-anchor="middle" font-size="12" font-weight="600" fill="#1d2420">${esc(lbl)}</text><line x1="${x}" y1="46" x2="${x}" y2="${h - 14}" stroke="#cfd8d1" stroke-dasharray="4 4"/>`;
    })
    .join("");

  const arrows = messages
    .map((m, i) => {
      const y = topH + 34 + i * rowH;
      const x1 = cx(m.from);
      const x2 = cx(m.to);
      const dash = m.dashed ? ' stroke-dasharray="5 4"' : "";
      const mid = (x1 + x2) / 2;
      return `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#424e46" stroke-width="1.5"${dash} marker-end="url(#cc-seq-arr)"/><text x="${mid}" y="${y - 7}" text-anchor="middle" font-size="11" fill="#1d2420">${esc(m.text)}</text>`;
    })
    .join("");

  return `<svg class="cc-svg-graph" viewBox="0 0 ${w} ${h}" role="img" aria-label="Sequence diagram"><defs><marker id="cc-seq-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1L10 5L0 9z" fill="#424e46"/></marker></defs>${lifelines}${arrows}</svg>`;
}

function parseMermaidToken(raw: string): { id: string; label?: string; shape?: LayoutNode["shape"] } {
  const s = raw.trim();
  const patterns: Array<[RegExp, LayoutNode["shape"]]> = [
    [/^([A-Za-z0-9_-]+)\(\((.+)\)\)$/, "round"],
    [/^([A-Za-z0-9_-]+)\[\[(.+)\]\]$/, "rect"],
    [/^([A-Za-z0-9_-]+)\[\((.+)\)\]$/, "store"],
    [/^([A-Za-z0-9_-]+)\((.+)\)$/, "round"],
    [/^([A-Za-z0-9_-]+)\{(.+)\}$/, "diamond"],
    [/^([A-Za-z0-9_-]+)\[(.+)\]$/, "rect"],
  ];
  for (const [re, shape] of patterns) {
    const m = s.match(re);
    if (m) return { id: m[1]!, label: m[2]!.replace(/^["']|["']$/g, ""), shape };
  }
  return { id: s.replace(/[^A-Za-z0-9_-]/g, "") };
}

export function renderMermaidSvg(source: string): string {
  const lines = source.replace(/\r/g, "").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("%%"));
  if (!lines.length) return `<div class="cc-empty">Empty diagram.</div>`;
  if (/^sequenceDiagram\b/i.test(lines[0]!)) return parseMermaidSequence(lines);

  const dirMatch = lines[0]!.match(/^(?:flowchart|graph)\s+(LR|RL|TB|TD)\b/i);
  const direction: "LR" | "TB" = dirMatch && (dirMatch[1]!.toUpperCase() === "TB" || dirMatch[1]!.toUpperCase() === "TD") ? "TB" : "LR";

  const nodesMap = new Map<string, LayoutNode>();
  const edges: LayoutEdge[] = [];
  const groups: LayoutGroup[] = [];
  let currentGroup: string | undefined;

  const upsert = (tok: ReturnType<typeof parseMermaidToken>) => {
    if (!tok.id) return;
    const prev = nodesMap.get(tok.id);
    if (!prev) {
      nodesMap.set(tok.id, {
        id: tok.id,
        label: tok.label ?? tok.id,
        shape: tok.shape ?? "rect",
        tone: "good",
        group: currentGroup,
      });
    } else if (tok.label) {
      prev.label = tok.label;
      if (tok.shape) prev.shape = tok.shape;
    }
  };

  for (const line of lines.slice(dirMatch ? 1 : 0)) {
    const sub = line.match(/^subgraph\s+([A-Za-z0-9_-]+)?\s*(?:\[(.+)\]|(.+))?$/i);
    if (sub) {
      const gid = sub[1] || `g${groups.length}`;
      const gname = (sub[2] || sub[3] || gid).replace(/^["']|["']$/g, "").trim();
      groups.push({ id: gid, name: gname });
      currentGroup = gid;
      continue;
    }
    if (/^end$/i.test(line)) {
      currentGroup = undefined;
      continue;
    }
    if (/^(?:style|classDef|class|linkStyle|click)\b/i.test(line)) continue;

    const edgeRe = /^(.+?)\s*(-->\|([^|]+)\||-\.->\|([^|]+)\||==>\|([^|]+)\||--\s+([^->]+?)\s+-->|-->|-\.->|==>)\s*(.+)$/;
    const em = line.match(edgeRe);
    if (em) {
      const a = parseMermaidToken(em[1]!);
      const b = parseMermaidToken(em[7]!);
      upsert(a);
      upsert(b);
      const op = em[2]!;
      const label = (em[3] ?? em[4] ?? em[5] ?? em[6] ?? "").trim() || undefined;
      edges.push({
        from: a.id,
        to: b.id,
        label,
        kind: op.startsWith("-.") ? "async" : op.startsWith("==") ? "control" : "sync",
      });
      continue;
    }
    const single = parseMermaidToken(line);
    if (single.id && single.label) upsert(single);
  }

  return layoutGraphSvg(Array.from(nodesMap.values()), edges, groups, direction);
}

export function renderDotSvg(source: string): string {
  const nodesMap = new Map<string, LayoutNode>();
  const edges: LayoutEdge[] = [];
  const direction: "LR" | "TB" = /rankdir\s*=\s*["']?LR/i.test(source) ? "LR" : "TB";

  const upsert = (id: string, label?: string) => {
    const clean = id.replace(/^["']|["']$/g, "");
    const prev = nodesMap.get(clean);
    if (!prev) nodesMap.set(clean, { id: clean, label: label ?? clean, tone: "good" });
    else if (label) prev.label = label;
  };

  for (const raw of source.split(/[;\n]/)) {
    const line = raw.trim();
    if (!line || /^(?:di)?graph\b|^\{|^\}|^rankdir|^node\s*\[|^edge\s*\[|^graph\s*\[/i.test(line)) continue;
    const edge = line.match(/^("[^"]+"|[A-Za-z0-9_.-]+)\s*(?:->|--)\s*("[^"]+"|[A-Za-z0-9_.-]+)(?:\s*\[([^\]]*)\])?/);
    if (edge) {
      upsert(edge[1]!);
      upsert(edge[2]!);
      const lbl = edge[3]?.match(/label\s*=\s*"([^"]+)"/)?.[1];
      edges.push({
        from: edge[1]!.replace(/^["']|["']$/g, ""),
        to: edge[2]!.replace(/^["']|["']$/g, ""),
        label: lbl,
        kind: "sync",
      });
      continue;
    }
    const node = line.match(/^("[^"]+"|[A-Za-z0-9_.-]+)\s*\[([^\]]*)\]/);
    if (node) {
      const lbl = node[2]!.match(/label\s*=\s*"([^"]+)"/)?.[1];
      upsert(node[1]!, lbl);
    }
  }

  return layoutGraphSvg(Array.from(nodesMap.values()), edges, [], direction);
}

function normalizeChart(block: ChartBlock | Record<string, unknown>): {
  chartType: "bar" | "line" | "area";
  data: ChartDatum[];
  xLabel?: string;
  yLabel?: string;
} {
  if ("data" in block && Array.isArray(block.data)) {
    const b = block as ChartBlock;
    return {
      chartType: b.chartType ?? "bar",
      data: (b.data ?? []).map((d) => ({ x: d.x, y: Number(d.y) || 0, series: d.series })),
      xLabel: b.xLabel,
      yLabel: b.yLabel,
    };
  }
  const spec = ("spec" in block && block.spec ? block.spec : block) as Record<string, unknown>;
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

export function renderChartSvg(input: ChartBlock | Record<string, unknown>): string {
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
      `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="#ecefe9"/><text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="10" fill="#66706a">${Number.isInteger(val) ? val : val.toFixed(1)}</text>`,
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
        xLabels.push(`<text x="${cx}" y="${h - (xLabel ? 22 : 10)}" text-anchor="middle" font-size="10" fill="#66706a">${esc(shortCat)}</text>`);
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
        xLabels.push(`<text x="${xPos(ci)}" y="${h - (xLabel ? 22 : 10)}" text-anchor="middle" font-size="10" fill="#66706a">${esc(shortCat)}</text>`);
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
              `<rect x="${padL + i * 110}" y="8" width="10" height="10" rx="2" fill="${PALETTE[i % PALETTE.length]}"/><text x="${padL + i * 110 + 14}" y="17" font-size="10.5" fill="#424e46">${esc(ser)}</text>`,
          )
          .join("")
      : "";
  const axisTitles =
    (xLabel ? `<text x="${padL + plotW / 2}" y="${h - 4}" text-anchor="middle" font-size="10.5" fill="#66706a">${esc(xLabel)}</text>` : "") +
    (yLabel ? `<text x="12" y="${padT + plotH / 2}" text-anchor="middle" font-size="10.5" fill="#66706a" transform="rotate(-90 12 ${padT + plotH / 2})">${esc(yLabel)}</text>` : "");

  return `<svg class="cc-svg-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Chart">${legend}${grid.join("")}<line x1="${padL}" y1="${padT + plotH}" x2="${w - padR}" y2="${padT + plotH}" stroke="#cfd8d1"/>${shapes.join("")}${xLabels.join("")}${axisTitles}</svg>`;
}

export function renderCompareVisualHtml(source: string): string {
  const parsed = JSON.parse(source) as {
    options: Array<{ name: string; recommended?: boolean; code?: string; language?: string; points?: string[] }>;
  };
  const cards = parsed.options
    .map((opt) => {
      const code = opt.code ? renderCodeHtml(opt.code, opt.language ?? "") : "";
      const pts = opt.points?.length
        ? `<ul class="cc-compare-pts">${opt.points
            .map((p) => {
              const m = p.match(/^([+-])\s+/);
              const cls = m ? (m[1] === "+" ? "plus" : "minus") : "";
              return `<li class="${cls}">${esc(m ? p.slice(m[0].length) : p)}</li>`;
            })
            .join("")}</ul>`
        : "";
      return `<section class="cc-compare-card${opt.recommended ? " recommended" : ""}"><header><strong>${esc(opt.name)}</strong>${opt.recommended ? '<span class="cc-rec">Recommended</span>' : ""}</header>${code}${pts}</section>`;
    })
    .join("");
  return `<div class="cc-compare-grid">${cards}</div>`;
}
