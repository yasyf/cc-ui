import type {
  BeforeAfterBlock,
  BeforeAfterImage,
  CalloutBlock,
  CodeHighlighter,
  CompareBlock,
  OptionsBlock,
  RiskBlock,
  StatusBlock,
  StoryBlock,
  TableBlock,
  TextBlock,
} from "../types.ts";
import { esc, statusTone } from "../lib/dom.ts";
import { inline, prose, renderTable } from "../lib/prose.ts";
import type { ProseVisuals } from "../lib/prose.ts";
import { renderCodeHtml } from "../lib/visuals.ts";
import { renderImageFigure } from "./media.ts";

export function renderTextBlock(block: TextBlock, visuals?: ProseVisuals): string {
  return `<div class="cc-prose">${prose(block.text, visuals)}</div>`;
}

export function renderStoryBlock(
  block: StoryBlock,
  blockKey: string,
  activeStep: number,
  codeHighlighter?: CodeHighlighter | null,
): string {
  if ("beats" in block) {
    if (!block.beats.length) return "";
    const at = Math.min(Math.max(0, activeStep), block.beats.length - 1);
    const beat = block.beats[at]!;
    const nav = block.beats
      .map(
        (b, i) =>
          `<button type="button" class="cc-step-btn${i === at ? " on" : i < at ? " seen" : ""}" data-cc-step="${esc(blockKey)}" data-index="${i}" aria-current="${i === at ? "step" : "false"}"><span class="cc-step-n">${i + 1}</span><span>${esc(b.label)}</span></button>`,
      )
      .join("");
    const prev = at > 0 ? `<button type="button" class="cc-btn ghost" data-cc-step="${esc(blockKey)}" data-index="${at - 1}">‹ Back</button>` : "<span></span>";
    const next =
      at < block.beats.length - 1
        ? `<button type="button" class="cc-btn" data-cc-step="${esc(blockKey)}" data-index="${at + 1}">Next: ${esc(block.beats[at + 1]!.label)} ›</button>`
        : "";
    const proseOpts = codeHighlighter ? { codeHighlighter } : undefined;
    return `<div class="cc-story-stepper" data-cc-story-key="${esc(blockKey)}" data-cc-story-len="${block.beats.length}"><nav class="cc-step-nav" aria-label="Story steps">${nav}</nav><div class="cc-step-body"><div class="cc-prose">${prose(beat.text, proseOpts)}</div></div><div class="cc-step-foot">${prev}${next}</div></div>`;
  }

  const rulings = block.rulings?.length
    ? `<details class="cc-fold-inline" data-key="rulings-${esc(blockKey)}"><summary>Your standing words <span class="cc-pill">${block.rulings.length}</span></summary>${block.rulings.map((r) => `<blockquote class="cc-quote">${inline(r)}</blockquote>`).join("")}</details>`
    : "";
  return `<div class="cc-story-doc"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${inline(block.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${inline(block.matters)}</p></div>${rulings}</div>`;
}

export function renderCalloutBlock(block: CalloutBlock, codeHighlighter?: CodeHighlighter | null): string {
  const tone = esc(block.tone ?? "plain");
  const lead = block.title && !block.text.toLowerCase().startsWith(block.title.toLowerCase()) ? `<strong>${esc(block.title)}</strong>` : "";
  return `<div class="cc-callout tone-${tone}">${lead}<div class="cc-prose">${prose(block.text, codeHighlighter ? { codeHighlighter } : undefined)}</div></div>`;
}

export function renderRiskBlock(block: RiskBlock, codeHighlighter?: CodeHighlighter | null): string {
  const tone = block.tone === "bad" ? "bad" : "warn";
  return `<div class="cc-risk tone-${tone}"><span class="cc-risk-mark" aria-hidden="true">!</span><div class="cc-risk-body"><strong>${esc(block.title || "Risk to weigh")}</strong><div class="cc-prose">${prose(block.text, codeHighlighter ? { codeHighlighter } : undefined)}</div></div></div>`;
}

export function renderCompareBlock(block: CompareBlock, codeHighlighter?: CodeHighlighter | null): string {
  const cards = block.options
    .map((opt) => {
      const code = opt.code ? renderCodeHtml(opt.code, opt.language ?? "", codeHighlighter) : "";
      const pts = opt.points?.length
        ? `<ul class="cc-compare-pts">${opt.points
            .map((p) => {
              const m = p.match(/^([+-])\s+/);
              const cls = m ? (m[1] === "+" ? "plus" : "minus") : "";
              return `<li class="${cls}">${inline(m ? p.slice(m[0].length) : p)}</li>`;
            })
            .join("")}</ul>`
        : "";
      const consequence = opt.consequence ? `<p class="cc-compare-text">${inline(opt.consequence)}</p>` : "";
      return `<article class="cc-compare-card${opt.recommended ? " recommended" : ""}"><header><strong>${esc(opt.title)}</strong>${opt.recommended ? '<span class="cc-rec">Recommended</span>' : ""}</header>${consequence}${code}${pts}</article>`;
    })
    .join("");
  return `<div class="cc-compare-grid">${cards}</div>`;
}

function renderBeforeAfterSide(
  side: string | BeforeAfterImage,
  defaultLabel: string,
  sideKey: string,
  isAfter: boolean,
  codeHighlighter?: CodeHighlighter | null,
): string {
  const afterCls = isAfter ? " after" : "";
  if (typeof side === "string") {
    return `<div class="cc-ba-side${afterCls}"><span class="cc-eyebrow">${esc(defaultLabel)}</span><div class="cc-prose">${prose(side, codeHighlighter ? { codeHighlighter } : undefined)}</div></div>`;
  }
  return `<div class="cc-ba-side cc-ba-media${afterCls}"><span class="cc-eyebrow">${esc(side.label ?? defaultLabel)}</span>${renderImageFigure(side, sideKey)}</div>`;
}

export function renderBeforeAfterBlock(
  block: BeforeAfterBlock,
  key = "ba",
  codeHighlighter?: CodeHighlighter | null,
): string {
  const pair = `<div class="cc-ba">${renderBeforeAfterSide(block.before, "Before", `${key}-before`, false, codeHighlighter)}<span class="cc-ba-arrow" aria-hidden="true">→</span>${renderBeforeAfterSide(block.after, "After", `${key}-after`, true, codeHighlighter)}</div>`;
  if (!block.caption) return pair;
  return `<figure class="cc-visual">${pair}<figcaption>${inline(block.caption)}</figcaption></figure>`;
}

export function renderTableBlock(block: TableBlock): string {
  return renderTable(block.columns, block.rows);
}

export function renderOptionsBlock(block: OptionsBlock): string {
  const interactive = Boolean(block.card);
  const items = block.options
    .map((opt, i) => {
      const rec = opt.label === block.recommended;
      const badge = rec ? '<span class="cc-rec">Recommended</span>' : "";
      const detail = opt.detail ? `<span class="cc-opt-detail">${inline(opt.detail)}</span>` : "";
      const cost = opt.cost ? `<span class="cc-opt-cost">${inline(opt.cost)}</span>` : "";
      if (interactive) {
        return `<button type="button" class="cc-choice${rec ? " recommended" : ""}" data-cc-answer="${esc(block.card!)}" data-cc-label="${esc(opt.label)}" data-key-idx="${i + 1}"><span class="cc-choice-top"><strong>${esc(opt.label)}</strong><kbd>${i + 1}</kbd></span>${badge}${detail}${cost}</button>`;
      }
      return `<div class="cc-choice static${rec ? " recommended" : ""}"><span class="cc-choice-top"><strong>${esc(opt.label)}</strong></span>${badge}${detail}${cost}</div>`;
    })
    .join("");
  return `<div class="cc-choices">${items}</div>`;
}

export function renderStatusBlock(block: StatusBlock): string {
  if (block.items?.length) {
    const rows = block.items
      .map((item) => {
        const tone = statusTone(item.state);
        const inactiveCls = item.state === "skipped" || item.state === "stopped" ? " inactive" : "";
        const label = item.label ? `<strong class="cc-status-item-label">${inline(item.label)}</strong>` : "";
        return `<li class="cc-status-item tone-${tone}${inactiveCls}" data-state="${esc(item.state)}"><span class="cc-dot tone-${tone}" aria-hidden="true"></span><span class="cc-state-pill tone-${tone}">${esc(item.state)}</span><div class="cc-status-item-body">${label}<span>${inline(item.text)}</span></div></li>`;
      })
      .join("");
    return `<ul class="cc-status-list">${rows}</ul>`;
  }
  const state = block.state ?? "waiting";
  const tone = statusTone(state);
  const inactiveCls = state === "skipped" || state === "stopped" ? " inactive" : "";
  return `<p class="cc-status-line tone-${tone}${inactiveCls}" data-state="${esc(state)}"><span class="cc-dot tone-${tone}" aria-hidden="true"></span><strong>${esc(state)}</strong><span>${inline(block.text ?? "")}</span></p>`;
}
