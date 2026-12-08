import type { ArchDoc, Block, DecisionCard, DecisionRow, Glance, PageDoc, PrRow, RowsMap, RunStep, ScopeRows } from "../types.ts";
import { esc, hashKey } from "../lib/dom.ts";
import { inline } from "../lib/prose.ts";
import {
  renderChartSvg,
  renderCodeHtml,
  renderCompareVisualHtml,
  renderDotSvg,
  renderMermaidSvg,
} from "../lib/visuals.ts";
import {
  renderBeforeAfterBlock,
  renderCalloutBlock,
  renderCompareBlock,
  renderOptionsBlock,
  renderRiskBlock,
  renderStatusBlock,
  renderStoryBlock,
  renderTableBlock,
  renderTextBlock,
} from "./narrative.ts";
import { renderTasksBlock } from "./tasks.ts";
import {
  hostCardSlot,
  renderApproveBlock,
  renderCardsBlock,
  renderChangeBlock,
  renderLiveBlock,
  renderPathBlock,
  renderProgressBlock,
  renderStackBlock,
  renderStagingBlock,
  renderWaitsBlock,
  type HostedCardSlot,
} from "./queue.ts";
import {
  renderCostBlock,
  renderDiffBlock,
  renderMetricsBlock,
  renderRunBlock,
  renderTimelineBlock,
} from "./activity.ts";

export type { HostedCardSlot };

export interface LoadedRunSteps {
  status: "loading" | "loaded" | "error";
  steps: RunStep[];
  next?: number;
  error?: string;
}

export interface ArchMountSlot {
  key: string;
  doc: ArchDoc;
}

export interface RenderState {
  rows: RowsMap;
  now: number;
  storySteps: Map<string, number>;
  groupTabs: Map<string, number>;
  waitsIndex: Map<string, number>;
  approvePicks: Map<string, Set<string>>;
  archMounts: ArchMountSlot[];
  runSteps: Map<string, LoadedRunSteps>;
  hasStepsLoader: boolean;
  hostedCards: HostedCardSlot[] | null;
  headless: boolean;
}

export function blockKeyOf(block: Block, index: number): string {
  return block.id ?? `${block.kind}-${index}-${hashKey(block.title ?? block.kind)}`;
}

export function resolveRows(rows: RowsMap, scope?: string, blockId?: string): ScopeRows {
  const fromBlock = blockId ? rows[blockId] : undefined;
  const fromScope = scope ? rows[scope] : undefined;
  const fallbackAll = rows.all;
  const merged: ScopeRows = {};
  for (const src of [fallbackAll, fromScope, fromBlock]) {
    if (!src) continue;
    if (src.tasks) merged.tasks = src.tasks;
    if (src.decisions) merged.decisions = src.decisions;
    if (src.prs) merged.prs = src.prs;
    if (src.items) merged.items = src.items;
    if (src.moments) merged.moments = src.moments;
    if (src.metrics) merged.metrics = src.metrics;
    if (src.cost) merged.cost = src.cost;
    if (src.diffs) merged.diffs = src.diffs;
    if (src.runs) merged.runs = src.runs;
    if (src.at != null) merged.at = src.at;
  }
  return merged;
}

export function renderGlance(glance: Glance): string {
  return `<section class="cc-glance tone-${esc(glance.tone)}" aria-label="At a glance">
    <div class="cc-glance-status"><span class="cc-dot-lg tone-${esc(glance.tone)}" aria-hidden="true"></span><strong>${esc(glance.status)}</strong></div>
    <dl class="cc-glance-dl">
      ${glance.changed ? `<div><dt>What changed</dt><dd>${inline(glance.changed)}</dd></div>` : ""}
      <div class="next"><dt>Next</dt><dd><strong>${inline(glance.next)}</strong>${glance.why ? ` <span>${inline(glance.why)}</span>` : ""}</dd></div>
    </dl>
  </section>`;
}

function mountArchSlot(state: RenderState, key: string, doc: ArchDoc): string {
  state.archMounts.push({ key, doc });
  return `<div class="cc-arch-host" data-key="arch-host-${esc(key)}" data-preserve data-cc-arch-key="${esc(key)}"></div>`;
}

function renderVisualInner(kind: string, source: string, key: string): string {
  const [base, lang = ""] = kind.split(":");
  switch (base) {
    case "mermaid":
      return renderMermaidSvg(source);
    case "dot":
      return renderDotSvg(source);
    case "chart":
      return renderChartSvg(JSON.parse(source));
    case "compare":
      return renderCompareVisualHtml(source);
    case "code":
      return renderCodeHtml(source, lang);
    default:
      return `<p class="cc-error">Unknown visual kind: ${esc(kind)} (${esc(key)})</p>`;
  }
}

function findDecision(rows: RowsMap, scoped: ScopeRows, cardId: string): DecisionRow | undefined {
  const direct = (scoped.decisions ?? []).find((d) => d.card === cardId || d.id === cardId);
  if (direct) return direct;
  for (const slice of Object.values(rows)) {
    const hit = slice.decisions?.find((d) => d.card === cardId || d.id === cardId);
    if (hit) return hit;
  }
  return undefined;
}

function findPr(rows: RowsMap, changeId: string): PrRow | undefined {
  for (const slice of Object.values(rows)) {
    const hit = slice.prs?.find((p) => p.id === changeId || p.key === changeId);
    if (hit) return hit;
  }
  return undefined;
}

function renderInner(block: Block, key: string, index: number, state: RenderState): string {
  const scope = "scope" in block ? block.scope : undefined;
  const scoped = resolveRows(state.rows, scope, block.id);

  switch (block.kind) {
    case "text":
      return renderTextBlock(block);
    case "story":
      return renderStoryBlock(block, key, state.storySteps.get(key) ?? 0);
    case "callout":
      return renderCalloutBlock(block);
    case "risk":
      return renderRiskBlock(block);
    case "compare":
      return renderCompareBlock(block);
    case "before_after":
      return renderBeforeAfterBlock(block);
    case "table":
      return renderTableBlock(block);
    case "options": {
      if (state.hostedCards) {
        const matched = block.card ? findDecision(state.rows, scoped, block.card) : undefined;
        const card: DecisionCard = matched
          ? {
              ...matched,
              kind: "decision",
              card: matched.card ?? block.card ?? matched.id,
              title: matched.title || block.title || "",
              why: matched.why ?? block.text,
              options: matched.options.length ? matched.options : block.options,
              recommended: matched.recommended ?? block.recommended,
              blockKind: "options",
            }
          : {
              kind: "decision",
              id: block.card ?? block.id ?? key,
              ...(block.card ? { card: block.card } : {}),
              title: block.title ?? "",
              ...(block.text ? { why: block.text } : {}),
              options: block.options,
              ...(block.recommended ? { recommended: block.recommended } : {}),
              blockKind: "options",
            };
        return hostCardSlot(state.hostedCards, `${key}:options:${card.id}:${index}`, card);
      }
      return renderOptionsBlock(block);
    }
    case "status":
      return renderStatusBlock(block);
    case "change": {
      const prs = scoped.prs ?? [];
      const fallbackPr =
        state.hostedCards && !prs.some((p) => p.id === block.change || p.key === block.change)
          ? findPr(state.rows, block.change)
          : undefined;
      return renderChangeBlock(block, `${key}:${index}`, fallbackPr ? [...prs, fallbackPr] : prs, state.hostedCards);
    }
    case "visual": {
      const cap = block.caption ? `<figcaption>${inline(block.caption)}</figcaption>` : "";
      const body =
        block.visual === "arch"
          ? mountArchSlot(state, `${key}:${index}`, JSON.parse(block.source) as ArchDoc)
          : renderVisualInner(block.visual, block.source, key);
      return `<figure class="cc-visual" data-cc-visual="${esc(block.visual)}" data-cc-visual-key="${esc(key)}">${body}${cap}</figure>`;
    }
    case "diagram": {
      const cap = block.caption ? `<figcaption>${inline(block.caption)}</figcaption>` : "";
      let body: string;
      if (block.arch) {
        body = mountArchSlot(state, `${key}:${index}`, block.arch);
      } else {
        const src = block.diagram ?? block.source ?? "";
        const fmt = block.format ?? (src.trim().startsWith("{") ? "arch" : src.trim().startsWith("digraph") || src.trim().startsWith("graph {") ? "dot" : "mermaid");
        body = fmt === "arch" ? mountArchSlot(state, `${key}:${index}`, JSON.parse(src) as ArchDoc) : renderVisualInner(fmt, src, key);
      }
      return `<figure class="cc-visual" data-cc-visual-key="${esc(key)}">${body}${cap}</figure>`;
    }
    case "graph": {
      const fmt = block.format ?? (block.source.trim().startsWith("digraph") || block.source.trim().startsWith("graph {") ? "dot" : "mermaid");
      const cap = block.caption ? `<figcaption>${inline(block.caption)}</figcaption>` : "";
      return `<figure class="cc-visual" data-cc-visual="${esc(fmt)}" data-cc-visual-key="${esc(key)}">${renderVisualInner(fmt, block.source, key)}${cap}</figure>`;
    }
    case "chart": {
      const cap = block.caption ? `<figcaption>${inline(block.caption)}</figcaption>` : "";
      return `<figure class="cc-visual" data-cc-visual="chart" data-cc-visual-key="${esc(key)}">${renderChartSvg(block)}${cap}</figure>`;
    }
    case "code": {
      const cap = block.caption ? `<figcaption>${inline(block.caption)}</figcaption>` : "";
      return `<figure class="cc-visual" data-cc-visual="code">${renderCodeHtml(block.source, block.language ?? "")}${cap}</figure>`;
    }
    case "diff":
      return renderDiffBlock(block, scoped.diffs ?? []);
    case "tasks": {
      const list = block.items?.length ? (scoped.tasks ?? []).filter((t) => block.items!.includes(t.id)) : (scoped.tasks ?? []);
      return renderTasksBlock(block, list, state.now);
    }
    case "waits":
      return renderWaitsBlock(block, key, scoped.decisions ?? [], scoped.prs ?? [], state.waitsIndex.get(key) ?? 0, state.hostedCards, index);
    case "approve":
      return renderApproveBlock(block, key, scoped.prs ?? [], state.approvePicks.get(key));
    case "cards":
      return renderCardsBlock(block, `${key}:${index}`, scoped.decisions ?? [], scoped.prs ?? [], scoped.items ?? [], state.hostedCards);
    case "live":
      return renderLiveBlock(block, scoped.items ?? []);
    case "progress":
      return renderProgressBlock(block, scoped.items ?? []);
    case "stack":
      return renderStackBlock(block, scoped.prs ?? []);
    case "staging":
      return renderStagingBlock(block, scoped.prs ?? []);
    case "path":
      return renderPathBlock(block, scoped.items ?? []);
    case "timeline":
      return renderTimelineBlock(block, scoped.moments ?? []);
    case "metrics":
      return renderMetricsBlock(scoped.metrics);
    case "cost":
      return renderCostBlock(scoped.cost);
    case "run":
      return renderRunBlock(block, scoped.runs ?? [], state.now, state.runSteps, state.hasStepsLoader);
    case "custom": {
      const h = Number(block.height) || 260;
      return `<div class="cc-custom-host" data-key="custom-host-${esc(key)}" data-preserve data-cc-custom-key="${esc(key)}"><iframe class="cc-custom-frame" sandbox="allow-scripts" referrerpolicy="no-referrer" title="${esc(block.title || "Custom interactive view")}" style="height:${h}px" data-cc-frame="${esc(key)}"></iframe></div>`;
    }
    default:
      return "";
  }
}

function renderCard(block: Block, key: string, index: number, state: RenderState, bare = false): string {
  const inner = renderInner(block, key, index, state);
  const kind = esc(block.kind);
  if (block.kind === "callout" || block.kind === "risk") {
    return `<section class="cc-block kind-${kind}" data-key="${esc(key)}" data-cc-block="${kind}">${inner}</section>`;
  }
  if (state.hostedCards && (block.kind === "options" || block.kind === "change")) {
    if (bare) return `<div class="cc-tab-inner cc-hosted-card" data-key="${esc(key)}" data-cc-block="${kind}">${inner}</div>`;
    return `<section class="cc-block kind-${kind} cc-hosted-card" data-key="${esc(key)}" data-cc-block="${kind}">${inner}</section>`;
  }
  const hasIntro = block.text && block.kind !== "text" && block.kind !== "status" && !block.fold;
  const heading = !bare && block.title ? `<h2 class="cc-block-title">${esc(block.title)}</h2>` : "";
  const intro = !bare && hasIntro ? `<p class="cc-block-intro">${inline(block.text!)}</p>` : "";
  const content = `${heading}${intro}${inner}`;
  if (bare) return `<div class="cc-tab-inner" data-key="${esc(key)}" data-cc-block="${kind}">${content}</div>`;
  return `<section class="cc-block kind-${kind}" data-key="${esc(key)}" data-cc-block="${kind}">${content}</section>`;
}

export function renderPageHtml(doc: PageDoc, state: RenderState): string {
  const sections: string[] = [];
  const seenGroups = new Set<string>();

  for (let i = 0; i < doc.blocks.length; i++) {
    const block = doc.blocks[i]!;
    const key = blockKeyOf(block, i);

    if (block.group) {
      if (seenGroups.has(block.group)) continue;
      seenGroups.add(block.group);
      const groupName = block.group;
      const members = doc.blocks
        .map((b, idx) => ({ b, idx, key: blockKeyOf(b, idx) }))
        .filter((x) => x.b.group === groupName);
      const tabKey = `grp-${hashKey(groupName)}`;
      const at = Math.min(state.groupTabs.get(tabKey) ?? 0, members.length - 1);
      const active = members[at]!;
      const tabs = members
        .map((m, ti) => {
          const lbl = m.b.title || m.b.kind.replace(/_/g, " ");
          return `<button type="button" role="tab" aria-selected="${ti === at}" class="cc-tab${ti === at ? " on" : ""}" data-cc-tab="${esc(tabKey)}" data-index="${ti}">${esc(lbl)}</button>`;
        })
        .join("");
      sections.push(
        `<section class="cc-block cc-tabs" data-key="${esc(tabKey)}" data-cc-group-key="${esc(tabKey)}" data-cc-group-len="${members.length}"><div class="cc-tabs-head"><h2 class="cc-block-title">${esc(groupName)}</h2><div class="cc-tablist" role="tablist">${tabs}</div></div><div class="cc-tabpanel" role="tabpanel">${renderCard(active.b, active.key, active.idx, state, true)}</div></section>`,
      );
      continue;
    }

    if (block.fold) {
      const label = block.title || block.kind.replace(/_/g, " ");
      const summaryLine = block.text && block.kind !== "text" && block.kind !== "callout" && block.kind !== "risk" && block.kind !== "status" ? `<span>${esc(block.text)}</span>` : "";
      sections.push(
        `<details class="cc-block cc-fold" data-key="fold-${esc(key)}"><summary><strong>${esc(label)}</strong>${summaryLine}</summary><div class="cc-fold-body">${renderCard(block, key, i, state, true)}</div></details>`,
      );
      continue;
    }

    sections.push(renderCard(block, key, i, state));
  }

  return `<article class="cc-page" data-key="cc-page-root">
    <header class="cc-page-head">
      ${state.headless ? "" : `<h1 class="cc-page-title">${esc(doc.title)}</h1>`}
      ${doc.summary ? `<p class="cc-page-summary">${inline(doc.summary)}</p>` : ""}
    </header>
    ${doc.glance ? renderGlance(doc.glance) : ""}
    <div class="cc-blocks">${sections.join("")}</div>
  </article>`;
}
