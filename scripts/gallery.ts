import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { BLOCK_EXAMPLES, COMPOSITE_EXAMPLE, DEMO_NOW, DEMO_RUN_STEPS } from "../src/examples.ts";
import { buildMermaidRendererScript, resolveMermaidBundlePath } from "../src/mermaid.ts";

const DIST_FILES = [
  "cc-page.js",
  "arch-map.js",
  "system-map.js",
  "page.schema.json",
  "arch-map.schema.json",
] as const;

function galleryHtml(version: string, kindCount: number, exampleCount: number): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>cc-ui Gallery · v${version}</title>
<link rel="icon" href="data:,">
<style>
:root {
  --bg: #f7f8f6;
  --paper: #ffffff;
  --panel: #f3f5f1;
  --ink: #1d2420;
  --ink-2: #424e46;
  --muted: #66706a;
  --line: #dfe4de;
  --accent: #266b5c;
  --accent-soft: #eaf3ee;
  --font: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
  --mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}
*, *::before, *::after { box-sizing: border-box; }
html, body {
  margin: 0;
  padding: 0;
  max-width: 100%;
  overflow-x: clip;
  background: var(--bg);
  color: var(--ink);
  font: 14px/1.55 var(--font);
  -webkit-font-smoothing: antialiased;
}
a { color: var(--accent); text-decoration: none; }
a:hover { text-decoration: underline; }
.shell {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px 20px 64px;
  display: grid;
  gap: 20px;
  min-width: 0;
}
.hero {
  display: grid;
  gap: 12px;
  padding: 20px 22px;
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: 16px;
  min-width: 0;
}
.hero-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 16px;
}
.hero-title {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 10px;
}
.hero h1 {
  margin: 0;
  font-size: clamp(22px, 2.4vw, 30px);
  letter-spacing: -0.02em;
  line-height: 1.2;
}
.pill {
  display: inline-flex;
  align-items: center;
  padding: 2px 9px;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent);
  font: 600 12px/1.4 var(--mono);
}
.hero-links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 14px;
  font-size: 13px;
}
.hero-sub {
  margin: 0;
  color: var(--ink-2);
  max-width: 72ch;
}
.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}
.filter {
  flex: 1 1 220px;
  width: 100%;
  max-width: min(340px, 100%);
  min-width: 0;
  padding: 8px 12px;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: var(--paper);
  font: inherit;
  color: var(--ink);
}
.nav {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  min-width: 0;
}
.nav a {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--paper);
  color: var(--ink-2);
  font: 550 12px/1.3 var(--mono);
}
.nav a:hover {
  border-color: var(--accent);
  background: var(--accent-soft);
  color: var(--accent);
  text-decoration: none;
}
.grid {
  display: grid;
  gap: 22px;
  min-width: 0;
}
.ex-card {
  display: grid;
  gap: 14px;
  padding: 18px 20px;
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: 16px;
  min-width: 0;
}
.ex-card[hidden] { display: none; }
.ex-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 6px 12px;
  min-width: 0;
}
.ex-head-left {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.ex-kind {
  display: inline-flex;
  padding: 2px 8px;
  border-radius: 6px;
  background: var(--accent);
  color: #ffffff;
  font: 600 11.5px/1.4 var(--mono);
}
.ex-id {
  font: 600 13px/1.3 var(--mono);
  color: var(--ink);
}
.ex-desc {
  margin: 0;
  color: var(--ink-2);
  font-size: 13px;
}
.ex-stage {
  padding: 18px;
  background: var(--bg);
  border: 1px solid var(--line);
  border-radius: 14px;
  min-width: 0;
}
.ex-event {
  margin: 0;
  padding: 7px 11px;
  border-radius: 8px;
  background: var(--accent-soft);
  color: var(--accent);
  font: 12px/1.45 var(--mono);
  overflow-wrap: anywhere;
}
.ex-event[hidden] { display: none; }
.ex-json {
  font-size: 12.5px;
  color: var(--muted);
  min-width: 0;
}
.ex-json summary {
  cursor: pointer;
  font-weight: 550;
}
.ex-json pre {
  margin: 8px 0 0;
  padding: 12px;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: var(--paper);
  color: var(--ink);
  font: 11.5px/1.5 var(--mono);
  max-height: 360px;
  overflow: auto;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
@media (max-width: 640px) {
  .shell { padding: 14px 12px 48px; gap: 14px; }
  .hero { padding: 15px 14px; }
  .ex-card { padding: 12px; gap: 10px; }
  .ex-stage { padding: 10px; }
}
</style>
</head>
<body>
<div class="shell">
  <header class="hero">
    <div class="hero-top">
      <div class="hero-title">
        <h1>cc-ui Gallery</h1>
        <span class="pill">v${version}</span>
        <span class="pill">${kindCount} kinds · ${exampleCount} examples</span>
      </div>
      <div class="hero-links">
        <a href="./page.schema.json">page.schema.json</a>
        <a href="./arch-map.schema.json">arch-map.schema.json</a>
        <a href="https://github.com/yasyf/cc-ui">GitHub</a>
      </div>
    </div>
    <p class="hero-sub">Live Shadow DOM gallery of every <code>cc-ui</code> block kind rendered with <code>&lt;cc-page&gt;</code>, plus the full composite page example. Every example validates against <code>page.schema.json</code>.</p>
    <div class="toolbar">
      <input id="filter" class="filter" type="search" placeholder="Filter by kind, id, or description..." aria-label="Filter gallery examples">
    </div>
    <nav id="nav" class="nav" aria-label="Block kinds"></nav>
  </header>
  <main id="gallery" class="grid"></main>
</div>
<script>${buildMermaidRendererScript("./mermaid.min.js")}</script>
<script type="module">
import "./cc-page.js";

function summarizeDataUris(value) {
  if (typeof value === "string" && value.startsWith("data:") && value.length > 160) {
    return value.slice(0, 80) + "... (" + value.length + " chars)";
  }
  if (Array.isArray(value)) return value.map(summarizeDataUris);
  if (value && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = summarizeDataUris(v);
    return out;
  }
  return value;
}

function mountExampleCard(item, demoNow, demoRunSteps) {
  const section = document.createElement("section");
  section.className = "ex-card";
  section.id = "ex-" + item.id;
  section.dataset.galleryKind = item.kind;
  section.dataset.galleryId = item.id;
  section.dataset.search = (item.kind + " " + item.id + " " + item.description).toLowerCase();

  const head = document.createElement("div");
  head.className = "ex-head";
  const left = document.createElement("div");
  left.className = "ex-head-left";
  const kindPill = document.createElement("span");
  kindPill.className = "ex-kind";
  kindPill.textContent = item.kind;
  const idLabel = document.createElement("span");
  idLabel.className = "ex-id";
  idLabel.textContent = item.id;
  left.append(kindPill, idLabel);

  const anchor = document.createElement("a");
  anchor.href = "#ex-" + item.id;
  anchor.textContent = "#" + item.id;
  head.append(left, anchor);

  const desc = document.createElement("p");
  desc.className = "ex-desc";
  desc.textContent = item.description;

  const stage = document.createElement("div");
  stage.className = "ex-stage";
  const el = document.createElement("cc-page");
  el.now = demoNow;
  el.loadSteps = async () => demoRunSteps;
  if (window.__ccVisualRenderer) el.visualRenderer = window.__ccVisualRenderer;
  if (item.codeLanguages) el.codeLanguages = item.codeLanguages;
  el.rows = item.rows || {};
  el.doc = item.doc;
  stage.append(el);

  const eventLog = document.createElement("p");
  eventLog.className = "ex-event";
  eventLog.hidden = true;
  for (const name of ["cc-answer", "cc-answers", "cc-ask", "cc-open"]) {
    el.addEventListener(name, (ev) => {
      eventLog.hidden = false;
      eventLog.textContent = name + " " + JSON.stringify(ev.detail);
    });
  }

  const details = document.createElement("details");
  details.className = "ex-json";
  const summary = document.createElement("summary");
  summary.textContent = "Document JSON";
  const pre = document.createElement("pre");
  pre.textContent = JSON.stringify(summarizeDataUris(item.doc), null, 2);
  details.append(summary, pre);

  section.append(head, desc, stage, eventLog, details);
  return section;
}

const res = await fetch("./gallery-data.json");
const data = await res.json();
const nav = document.getElementById("nav");
const gallery = document.getElementById("gallery");
const filter = document.getElementById("filter");

const allItems = [
  ...data.examples,
  {
    id: "composite",
    kind: "composite",
    description: "Full multi-block page combining glance, cards, tasks, story, grouped change/diff tabs, arch-map diagram, and folded timeline.",
    doc: data.composite.doc,
    rows: data.composite.rows,
  },
];

const cards = [];
for (const item of allItems) {
  const link = document.createElement("a");
  link.href = "#ex-" + item.id;
  link.textContent = item.id;
  nav.append(link);

  const card = mountExampleCard(item, data.demoNow, data.demoRunSteps);
  cards.push(card);
  gallery.append(card);
}

filter.addEventListener("input", () => {
  const q = filter.value.trim().toLowerCase();
  for (const card of cards) {
    card.hidden = Boolean(q && !card.dataset.search.includes(q));
  }
});

document.documentElement.dataset.galleryState = "ready";
</script>
</body>
</html>
`;
}

export function buildGallery(outDir = resolve(import.meta.dir, "..", "site")): {
  outDir: string;
  exampleCount: number;
  kinds: string[];
} {
  const root = resolve(import.meta.dir, "..");
  const distDir = resolve(root, "dist");
  const pkg = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8")) as { version: string };

  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });

  for (const file of DIST_FILES) {
    copyFileSync(resolve(distDir, file), resolve(outDir, file));
  }
  copyFileSync(resolveMermaidBundlePath(), resolve(outDir, "mermaid.min.js"));

  writeFileSync(resolve(outDir, ".nojekyll"), "");

  const kinds = Array.from(new Set(BLOCK_EXAMPLES.map((e) => e.kind)));
  const payload = {
    version: pkg.version,
    demoNow: DEMO_NOW,
    demoRunSteps: DEMO_RUN_STEPS,
    composite: COMPOSITE_EXAMPLE,
    examples: BLOCK_EXAMPLES,
  };
  writeFileSync(resolve(outDir, "gallery-data.json"), `${JSON.stringify(payload)}\n`);
  writeFileSync(resolve(outDir, "index.html"), galleryHtml(pkg.version, kinds.length, BLOCK_EXAMPLES.length));

  return { outDir, exampleCount: BLOCK_EXAMPLES.length, kinds };
}

if (import.meta.main) {
  const idx = process.argv.indexOf("--out");
  const arg = idx >= 0 ? process.argv[idx + 1] : undefined;
  const out = arg ? resolve(arg) : resolve(import.meta.dir, "..", "site");
  const res = buildGallery(out);
  console.log(`gallery: ${res.exampleCount} examples across ${res.kinds.length} kinds -> ${res.outDir}`);
}
