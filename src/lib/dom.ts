const ESC_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

const SLACK_HOST = /(^|\.)slack\.com$/i;
const SAFE_DATA_MEDIA =
  /^data:(?:image\/(?:png|jpeg|jpg|gif|webp|avif|svg\+xml)|video\/(?:webm|mp4|ogg|quicktime))(?:;[a-z0-9.+-]+=[a-z0-9.+-]+)*(?:;base64)?,/i;
const SCHEME_PREFIX = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;

export function esc(value: unknown): string {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ESC_MAP[c]!);
}

export function counted(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}

export function money(n: number | undefined | null): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n ?? 0);
}

export function toMs(at: number | string | undefined | null): number | null {
  if (at == null) return null;
  if (typeof at === "string") {
    const parsed = Date.parse(at);
    return Number.isNaN(parsed) ? null : parsed;
  }
  if (!Number.isFinite(at)) return null;
  return at < 1e12 ? at * 1000 : at;
}

export function clock(at: number | string | undefined | null): string {
  const ms = toMs(at);
  if (ms == null) return "";
  return new Date(ms).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function duration(ms: number): string {
  const s = Math.max(0, Math.round(ms / 1000));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const remS = s % 60;
  if (m < 60) return remS ? `${m}m ${remS}s` : `${m}m`;
  const h = Math.floor(m / 60);
  const remM = m % 60;
  return remM ? `${h}h ${remM}m` : `${h}h`;
}

export function safeHref(href: string | undefined | null): string | null {
  if (!href) return null;
  const trimmed = href.trim();
  if (!trimmed || /[\u0000-\u001f\u007f\\"'<>]/.test(trimmed) || /\s/.test(trimmed) || trimmed.startsWith("//")) {
    return null;
  }
  if (trimmed.startsWith("#/")) return trimmed;
  if (SCHEME_PREFIX.test(trimmed)) {
    try {
      const url = new URL(trimmed);
      if (url.protocol === "https:" && !SLACK_HOST.test(url.hostname)) return url.href;
    } catch {
      return null;
    }
    return null;
  }
  if (
    trimmed.startsWith("./") ||
    trimmed.startsWith("../") ||
    trimmed.startsWith("/") ||
    /^[A-Za-z0-9._-]+(?:\/[^\s"'<>?#]+)+$/.test(trimmed) ||
    /^[A-Za-z0-9._-]+\.[A-Za-z0-9]{1,8}$/.test(trimmed)
  ) {
    return trimmed;
  }
  return null;
}

export function safeMediaSrc(src: string | undefined | null): string | null {
  if (!src) return null;
  const trimmed = src.trim();
  if (!trimmed || /[\u0000-\u001f\u007f\\]/.test(trimmed) || trimmed.startsWith("//")) return null;
  if (SAFE_DATA_MEDIA.test(trimmed)) return trimmed;
  if (SCHEME_PREFIX.test(trimmed)) {
    try {
      const url = new URL(trimmed);
      if (url.protocol === "https:" || url.protocol === "http:" || url.protocol === "blob:") return url.href;
    } catch {
      return null;
    }
    return null;
  }
  return trimmed;
}

export function formatTimestamp(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const ss = String(s).padStart(2, "0");
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${ss}`;
  return `${m}:${ss}`;
}

export function hashKey(text: string): string {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  }
  return `k${(hash >>> 0).toString(36)}`;
}

export function statusTone(status: string): string {
  const s = status.toLowerCase();
  if (s === "done" || s === "merged" || s === "live" || s === "good" || s === "passed") return "good";
  if (s === "failed" || s === "bad" || s === "blocked" || s === "error") return "bad";
  if (s === "held" || s === "waiting" || s === "waiting on you" || s === "warn" || s.startsWith("looks again")) return "warn";
  if (s === "working" || s === "running") return "working";
  if (s === "info") return "info";
  if (s === "todo" || s === "pending") return "todo";
  return "plain";
}

function nodeKey(node: ChildNode): string | null {
  if (node.nodeType !== 1) return null;
  const el = node as Element;
  return el.getAttribute("data-key") || el.id || null;
}

function reconcile(parent: ParentNode, nextParent: ParentNode): void {
  const oldNodes = Array.from(parent.childNodes);
  const keyed = new Map<string, ChildNode>();
  for (const node of oldNodes) {
    const k = nodeKey(node);
    if (k) keyed.set(k, node);
  }
  const used = new Set<ChildNode>();
  let cursor = parent.firstChild;

  for (const next of Array.from(nextParent.childNodes)) {
    const k = nodeKey(next);
    const candidate: ChildNode | null = k ? (keyed.get(k) ?? null) : cursor;
    const reuse =
      candidate !== null &&
      !used.has(candidate) &&
      candidate.nodeType === next.nodeType &&
      candidate.nodeName === next.nodeName &&
      (Boolean(k) || !nodeKey(candidate));
    const current: ChildNode = reuse ? candidate : (next.cloneNode(true) as ChildNode);
    if (current !== cursor) {
      parent.insertBefore(current, cursor);
    }
    used.add(current);

    if (current.nodeType === 3) {
      if (current.textContent !== next.textContent) current.textContent = next.textContent;
    } else if (current.nodeType === 1) {
      const curEl = current as HTMLElement;
      const nextEl = next as HTMLElement;
      const isDetails = curEl.tagName === "DETAILS";
      const isInput = curEl.tagName === "INPUT" || curEl.tagName === "TEXTAREA";

      for (const attr of Array.from(curEl.attributes)) {
        if (isDetails && attr.name === "open") continue;
        if (isInput && (attr.name === "value" || attr.name === "checked")) continue;
        if (!nextEl.hasAttribute(attr.name)) curEl.removeAttribute(attr.name);
      }
      for (const attr of Array.from(nextEl.attributes)) {
        if (isDetails && attr.name === "open") continue;
        if (isInput && (attr.name === "value" || attr.name === "checked")) continue;
        if (curEl.getAttribute(attr.name) !== attr.value) curEl.setAttribute(attr.name, attr.value);
      }
      if (!curEl.hasAttribute("data-preserve") && !isInput) {
        reconcile(curEl, nextEl);
      }
    }
    cursor = current.nextSibling;
  }

  for (const node of oldNodes) {
    if (!used.has(node)) node.remove();
  }
}

export function patch(host: Element | ShadowRoot, html: string): void {
  const template = document.createElement("template");
  template.innerHTML = html;
  reconcile(host, template.content);
}
