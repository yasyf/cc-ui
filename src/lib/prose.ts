import type { TableCell, TableRow } from "../types.ts";
import { esc, hashKey, safeHref } from "./dom.ts";
import { renderCodeHtml } from "./visuals.ts";

export interface VisualMountSlot {
  key: string;
  format: string;
  source: string;
  title?: string;
}

export interface ProseVisuals {
  mounts?: VisualMountSlot[];
  keyPrefix: string;
}

const URL_TEXT = /https?:\/\/[^\s<>|]*[^\s<>|.,;:!?)\]'"`]/g;

export function urlLabel(raw: string): string {
  const pr = raw.match(/^https:\/\/github\.com\/[\w.-]+\/([\w.-]+)\/pull\/(\d+)/);
  if (pr) return `${pr[1]}#${pr[2]}`;
  const commit = raw.match(/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/commit\/(\w{7})/);
  if (commit) return `commit ${commit[1]}`;
  try {
    return new URL(raw).hostname;
  } catch {
    return raw;
  }
}

export function renderLink(href: string | undefined | null, label: string, cls = ""): string {
  const safe = safeHref(href);
  if (!safe) return `<span${cls ? ` class="${esc(cls)}"` : ""}>${esc(label)}</span>`;
  return `<button type="button" class="cc-link${cls ? ` ${esc(cls)}` : ""}" data-cc-open="${esc(safe)}">${esc(label)}</button>`;
}

export function inline(text: string): string {
  const tokens: string[] = [];
  const hold = (html: string) => {
    tokens.push(html);
    return `\u0000${tokens.length - 1}\u0000`;
  };

  let out = String(text ?? "")
    .replace(/`([^`\n]+)`/g, (_, code: string) => hold(`<code>${esc(code)}</code>`))
    .replace(/\{([^{}|\s]+)\|([^{}]+)\}/g, (_, target: string, words: string) => {
      const route = target.startsWith("https://") || target.startsWith("#/") ? target : `#/item/${encodeURIComponent(target)}`;
      return hold(renderLink(route, words));
    })
    .replace(/<(https?:\/\/[^|>\s]+)\|([^>]+)>/g, (_, url: string, label: string) => hold(renderLink(url, label)))
    .replace(/<(https?:\/\/[^|>\s]+)>/g, (_, url: string) => hold(renderLink(url, urlLabel(url))))
    .replace(/\[([^\]]+)\]\(([^\s)]+)\)/g, (_, label: string, href: string) => hold(renderLink(href, label)))
    .replace(URL_TEXT, (url: string) => hold(renderLink(url, urlLabel(url))));

  out = esc(out)
    .replace(/&lt;br\s*\/?&gt;/gi, "<br>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/__([^_]+)__/g, "<strong>$1</strong>")
    .replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g, "$1<strong>$2</strong>")
    .replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,;:!?]|$)/g, "$1<em>$2</em>")
    .replace(/~~([^~]+)~~/g, "<s>$1</s>");

  return out.replace(/\u0000(\d+)\u0000/g, (_, n: string) => tokens[Number(n)] ?? "");
}

function parseCells(line: string): string[] {
  return line
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((c) => c.trim());
}

function tableLabel(html: string): string {
  return html.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

export function renderTable(columns: string[], rows: TableRow[]): string {
  const stackable = columns.length >= 3 && rows.length > 0;
  const colHtml = columns.map((c) => inline(c));
  const labels = stackable ? colHtml.map(tableLabel) : [];
  const tid = stackable
    ? `cc-${hashKey(`${columns.join("\0")}\n${rows.map((r) => (Array.isArray(r) ? r : r.cells).map((c) => (typeof c === "string" ? c : c.text)).join("\0")).join("\n")}`)}`
    : "";
  const head = colHtml
    .map((html, i) => (stackable ? `<th scope="col" role="columnheader" id="${tid}-c${i}">${html}</th>` : `<th scope="col">${html}</th>`))
    .join("");
  const body = rows
    .map((row) => {
      const cells: TableCell[] = Array.isArray(row) ? row : row.cells;
      const rowTone = !Array.isArray(row) && row.tone ? ` class="cc-row-tone tone-${esc(row.tone)}"` : "";
      const tds = cells
        .map((cell, i) => {
          const text = typeof cell === "string" ? cell : cell.text;
          const cls = typeof cell !== "string" && cell.tone ? ` class="cc-cell-tone tone-${esc(cell.tone)}"` : "";
          if (!stackable) return `<td${cls}>${inline(text)}</td>`;
          const role = i === 0 ? ' role="rowheader"' : ' role="cell"';
          const headers = i < columns.length ? ` headers="${tid}-c${i}"` : "";
          const label = i > 0 && labels[i] ? ` data-cc-label="${labels[i]}"` : "";
          return `<td${cls}${role}${headers}${label}>${inline(text)}</td>`;
        })
        .join("");
      return `<tr${rowTone}${stackable ? ' role="row"' : ""}>${tds}</tr>`;
    })
    .join("");
  const boxAttr = stackable ? ' data-cc-table-stack="1"' : "";
  const groupRole = stackable ? ' role="rowgroup"' : "";
  const headRowRole = stackable ? ' role="row"' : "";
  return `<div class="cc-scroll-box" data-cc-scroll-box${boxAttr}><div class="cc-table-scroll cc-scroll-track" data-cc-scroll-track tabindex="0" role="region" aria-label="Data table"><table><thead${groupRole}><tr${headRowRole}>${head}</tr></thead><tbody${groupRole}>${body}</tbody></table></div><span class="cc-scroll-hint" aria-hidden="true">Scroll →</span></div>`;
}

export function prose(text: string, visuals?: ProseVisuals): string {
  const lines = String(text ?? "").replace(/\r/g, "").split("\n");
  const out: string[] = [];
  let visualIdx = 0;
  for (let i = 0; i < lines.length; ) {
    const line = lines[i]!;
    if (!line.trim()) {
      i++;
      continue;
    }
    const fence = line.match(/^\s*```\s*([^\s]*)/);
    if (fence) {
      const lang = (fence[1] ?? "").trim().toLowerCase();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !/^\s*```/.test(lines[i]!)) {
        codeLines.push(lines[i]!);
        i++;
      }
      i++;
      const code = codeLines.join("\n");
      if (visuals?.mounts && (lang === "mermaid" || lang === "dot") && code.trim()) {
        const key = `${visuals.keyPrefix}-v${visualIdx++}`;
        visuals.mounts.push({ key, format: lang, source: code });
        out.push(
          `<figure class="cc-visual" data-cc-visual="${esc(lang)}" data-cc-visual-key="${esc(key)}">${renderCodeHtml(code, lang)}</figure>`,
        );
      } else {
        out.push(`<pre class="cc-pre"><code>${esc(code)}</code></pre>`);
      }
      continue;
    }
    const heading = line.match(/^(#{1,4})\s+(.+)/);
    if (heading) {
      const level = Math.min(6, heading[1]!.length + 2);
      out.push(`<h${level} class="cc-md-h">${inline(heading[2]!)}</h${level}>`);
      i++;
      continue;
    }
    if (/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(line)) {
      out.push("<hr>");
      i++;
      continue;
    }
    if (line.includes("|") && /^\s*\|?\s*:?-{3}/.test(lines[i + 1] ?? "")) {
      const cols = parseCells(line);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i]!.includes("|") && lines[i]!.trim()) {
        rows.push(parseCells(lines[i]!));
        i++;
      }
      out.push(renderTable(cols, rows));
      continue;
    }
    if (/^\s*(?:[-*+]\s|\d+\.\s)/.test(line)) {
      const ordered = /^\s*\d+\./.test(line);
      const items: string[] = [];
      while (i < lines.length && (ordered ? /^\s*\d+\.\s/ : /^\s*[-*+]\s/).test(lines[i]!)) {
        const cleaned = lines[i]!
          .replace(/^\s*(?:[-*+]|\d+\.)\s+/, "")
          .replace(/^\[([ x])\]\s/i, (_, mark: string) => (mark.toLowerCase() === "x" ? "✓ " : "○ "));
        items.push(`<li>${inline(cleaned)}</li>`);
        i++;
      }
      out.push(`<${ordered ? "ol" : "ul"} class="cc-list">${items.join("")}</${ordered ? "ol" : "ul"}>`);
      continue;
    }
    if (/^\s*>\s?/.test(line)) {
      const quote: string[] = [];
      while (i < lines.length && /^\s*>/.test(lines[i]!)) {
        quote.push(lines[i]!.replace(/^\s*>\s?/, ""));
        i++;
      }
      out.push(`<blockquote class="cc-quote">${inline(quote.join("\n")).replace(/\n/g, "<br>")}</blockquote>`);
      continue;
    }
    const para: string[] = [line];
    i++;
    while (
      i < lines.length &&
      lines[i]!.trim() &&
      !/^(?:#{1,4}\s|\s*```|\s*>\s?|\s*[-*+]\s|\s*\d+\.\s)/.test(lines[i]!) &&
      !(lines[i]!.includes("|") && /^\s*\|?\s*:?-{3}/.test(lines[i + 1] ?? ""))
    ) {
      para.push(lines[i]!);
      i++;
    }
    out.push(`<p>${inline(para.join("\n")).replace(/\n/g, "<br>")}</p>`);
  }
  return out.join("");
}
