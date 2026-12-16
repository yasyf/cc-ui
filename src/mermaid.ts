import { fileURLToPath } from "node:url";

export function resolveMermaidBundlePath(): string {
  return fileURLToPath(import.meta.resolve("mermaid/dist/mermaid.min.js"));
}

export function buildMermaidRendererScript(scriptUrl: string): string {
  return `
let __ccMermaidLoad = null;
let __ccMermaidReady = false;
let __ccMermaidSeq = 0;
let __ccMermaidQueue = Promise.resolve();

function __ccLoadMermaid() {
  if (window.mermaid) return Promise.resolve(window.mermaid);
  if (!__ccMermaidLoad) {
    __ccMermaidLoad = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = ${JSON.stringify(scriptUrl)};
      s.onload = () => resolve(window.mermaid);
      s.onerror = () => reject(new Error("failed to load mermaid"));
      document.head.appendChild(s);
    });
  }
  return __ccMermaidLoad;
}

function __ccInitMermaid(mermaid) {
  if (__ccMermaidReady) return;
  __ccMermaidReady = true;
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: "strict",
    theme: "base",
    themeVariables: {
      fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", system-ui, sans-serif',
      fontSize: "13px",
      primaryColor: "#eef2f7",
      primaryBorderColor: "#a8c0dc",
      primaryTextColor: "#14191f",
      secondaryColor: "#f7f8f6",
      secondaryBorderColor: "#d6ddd5",
      secondaryTextColor: "#2e363f",
      tertiaryColor: "#fff8ec",
      lineColor: "#63707d",
      textColor: "#14191f",
    },
  });
}

window.__ccVisualRenderer = (host, kind, source) => {
  if (kind !== "mermaid") return false;
  const run = __ccMermaidQueue.then(async () => {
    const mermaid = await __ccLoadMermaid();
    if (!mermaid) return false;
    __ccInitMermaid(mermaid);
    const id = "cc-mmd-" + (++__ccMermaidSeq);
    try {
      const { svg } = await mermaid.render(id, source);
      const parsed = new DOMParser().parseFromString(svg, "image/svg+xml");
      const svgEl = parsed.documentElement;
      if (!svgEl || svgEl.tagName.toLowerCase() !== "svg") return false;
      const caption = host.querySelector(":scope > figcaption");
      const keep = caption ? [caption] : [];
      for (const child of Array.from(host.childNodes)) {
        if (!keep.includes(child)) child.remove();
      }
      const imported = document.importNode(svgEl, true);
      if (caption) host.insertBefore(imported, caption);
      else host.appendChild(imported);
      return true;
    } finally {
      document.getElementById("d" + id)?.remove();
    }
  });
  __ccMermaidQueue = run.catch(() => {});
  return run;
};
`.trim();
}
