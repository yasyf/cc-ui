import type {
  ArchDoc,
  CardsBlock,
  ChangeBlock,
  CodeHighlighter,
  DecisionRow,
  DocOption,
  HostCard,
  LiveBlock,
  PathBlock,
  PrCard,
  PrCheckItem,
  PrChecks,
  PrChecksSummary,
  PrImageMedia,
  PrReview,
  PrRow,
  PrSections,
  PrStack,
  PrVideoMedia,
  ProgressBlock,
  SubjectRow,
} from "../types.ts";
import { clock, counted, esc, hashKey, safeHref, statusTone } from "../lib/dom.ts";
import { inline, prose, renderLink } from "../lib/prose.ts";
import type { VisualMountSlot } from "../lib/prose.ts";
import { renderCodeHtml } from "../lib/visuals.ts";
import { renderImageFigure, renderVideoFigure } from "./media.ts";

export type { VisualMountSlot };

export interface HostedCardSlot {
  slotName: string;
  card: HostCard;
}

export interface ArchMountSlot {
  key: string;
  doc: ArchDoc;
}

export interface PrMountTargets {
  archMounts: ArchMountSlot[];
  visualMounts?: VisualMountSlot[];
  codeHighlighter?: CodeHighlighter | null;
}

export function hostCardSlot(hostedCards: HostedCardSlot[], slotKey: string, card: HostCard): string {
  const slotName = `cc-card-${hashKey(slotKey)}`;
  hostedCards.push({ slotName, card });
  return `<slot class="cc-card-slot" name="${slotName}" data-key="${slotName}"></slot>`;
}

function normalizeOption(opt: string | DocOption): DocOption {
  if (typeof opt !== "string") return opt;
  const cut = opt.search(/:\s|\.\s/);
  if (cut < 0) return { label: opt };
  return {
    label: opt.slice(0, opt[cut] === "." ? cut + 1 : cut),
    detail: opt.slice(cut + 1).trim(),
  };
}

function safeTone(tone: string | undefined, fallback = "plain"): string {
  if (
    tone === "plain" ||
    tone === "info" ||
    tone === "good" ||
    tone === "warn" ||
    tone === "bad" ||
    tone === "working" ||
    tone === "todo"
  ) {
    return tone;
  }
  return fallback;
}

function checkStateTone(state: string): string {
  const s = state.toLowerCase();
  if (["success", "pass", "passed", "green", "ok"].includes(s)) return "good";
  if (["failure", "fail", "failed", "error", "timed_out", "action_required", "cancelled", "bad"].includes(s)) return "bad";
  if (["pending", "queued", "in_progress", "running", "working", "waiting", "expected"].includes(s)) return "warn";
  return "plain";
}

function checkSortOrder(state: string): number {
  const tone = checkStateTone(state);
  if (tone === "bad") return 0;
  if (tone === "warn") return 1;
  if (tone === "good") return 2;
  return 3;
}

function reviewStateTone(state: string): string {
  const s = state.toLowerCase();
  if (["approved", "approve"].includes(s)) return "good";
  if (["changes_requested", "changes", "rejected"].includes(s)) return "bad";
  if (["stale", "pending", "commented", "review_required"].includes(s)) return "warn";
  return "plain";
}

function isChecksSummary(checks: Record<string, string> | PrChecksSummary): checks is PrChecksSummary {
  const c = checks as PrChecksSummary;
  return (
    typeof c.total === "number" ||
    typeof c.passed === "number" ||
    typeof c.failed === "number" ||
    typeof c.pending === "number" ||
    typeof c.skipped === "number" ||
    Array.isArray(c.failing) ||
    Array.isArray(c.items) ||
    (typeof c.state === "string" && Object.keys(checks).length === 1)
  );
}

function renderChecksList(id: string, items: PrCheckItem[]): string {
  if (!items.length) return "";
  const sorted = [...items].sort((a, b) => checkSortOrder(a.state) - checkSortOrder(b.state));
  const rows = sorted
    .map((item) => {
      const tone = checkStateTone(item.state);
      const nameHtml = item.url ? renderLink(item.url, item.name) : `<span>${esc(item.name)}</span>`;
      return `<li class="cc-pr-check-row"><span class="cc-dot tone-${tone}" aria-hidden="true"></span><span class="cc-pr-check-name">${nameHtml}</span><span class="cc-state-pill tone-${tone}">${esc(item.state)}</span></li>`;
    })
    .join("");
  const anyFail = sorted.some((item) => checkStateTone(item.state) === "bad");
  return `<details class="cc-fold-inline cc-pr-checks-fold" data-key="pr-checks-${esc(id)}"${anyFail ? " open" : ""}><summary>Checks <span class="cc-pill">${items.length}</span></summary><ul class="cc-pr-check-list">${rows}</ul></details>`;
}

function renderChecksSignal(id: string, checks: PrChecks | undefined, chips: string[]): string {
  if (!checks) return "";
  if (typeof checks === "string") {
    const map: Record<string, [string, string]> = {
      pass: ["Tests pass", "good"],
      fail: ["Tests fail", "bad"],
      pending: ["Tests running", "warn"],
      none: ["No CI", "plain"],
    };
    const [lbl, tone] = map[checks] ?? ["No CI", "plain"];
    chips.push(`<span class="cc-fact tone-${tone}">${esc(lbl)}</span>`);
    return "";
  }
  if (isChecksSummary(checks)) {
    const items = checks.items ?? [];
    const total = checks.total ?? items.length;
    const passed =
      checks.passed ??
      items.filter((i) => checkStateTone(i.state) === "good" || ["skipped", "neutral"].includes(i.state.toLowerCase())).length;
    const failed = checks.failed ?? items.filter((i) => checkStateTone(i.state) === "bad").length;
    const pending = checks.pending ?? items.filter((i) => checkStateTone(i.state) === "warn").length;
    const tone =
      failed > 0 || checks.state === "fail"
        ? "bad"
        : pending > 0 || checks.state === "pending"
          ? "warn"
          : total > 0 || checks.state === "pass"
            ? "good"
            : "plain";
    let label: string;
    if (total > 0) {
      const extra = failed > 0 ? ` · ${failed} failed` : pending > 0 ? ` · ${pending} running` : "";
      label = `${passed}/${total} checks${extra}`;
    } else {
      const stateLabels: Record<string, string> = {
        pass: "Tests pass",
        fail: "Tests fail",
        pending: "Tests running",
        none: "No CI",
      };
      label = (checks.state && stateLabels[checks.state]) || "No CI";
    }
    chips.push(`<span class="cc-fact tone-${tone}">${esc(label)}</span>`);
    if (checks.failing?.length) {
      chips.push(`<span class="cc-fact tone-bad">Failing: ${esc(checks.failing.join(", "))}</span>`);
    }
    return renderChecksList(id, items);
  }
  const entries = Object.entries(checks);
  if (!entries.length) return "";
  const items: PrCheckItem[] = entries.map(([name, state]) => ({ name, state: String(state) }));
  const passed = items.filter(
    (i) => checkStateTone(i.state) === "good" || ["skipped", "neutral"].includes(i.state.toLowerCase()),
  ).length;
  const anyFail = items.some((i) => checkStateTone(i.state) === "bad");
  const tone = anyFail ? "bad" : passed === items.length ? "good" : "warn";
  chips.push(`<span class="cc-fact tone-${tone}">${passed}/${items.length} checks</span>`);
  return renderChecksList(id, items);
}

function renderReviewSignal(review: PrReview | undefined, chips: string[]): void {
  if (!review) return;
  const decisionMap: Record<string, [string, string]> = {
    approved: ["Review approved", "good"],
    changes: ["Changes requested", "bad"],
    stale: ["Approved on older head", "warn"],
    pending: ["Review pending", "warn"],
    none: ["No review yet", "plain"],
  };
  if (typeof review === "string") {
    const [lbl, tone] = decisionMap[review] ?? ["No review yet", "plain"];
    chips.push(`<span class="cc-fact tone-${tone}">${esc(lbl)}</span>`);
    return;
  }
  if (review.decision) {
    const [lbl, tone] = decisionMap[review.decision] ?? ["No review yet", "plain"];
    chips.push(`<span class="cc-fact tone-${tone}">${esc(lbl)}</span>`);
  }
  if (review.summary) {
    chips.push(`<span class="cc-fact">${inline(review.summary)}</span>`);
  }
  if (review.reviewers?.length) {
    for (const r of review.reviewers) {
      const tone = reviewStateTone(r.state);
      const stateText = r.state.replace(/_/g, " ").toLowerCase();
      chips.push(`<span class="cc-fact tone-${tone}">${esc(r.author)} · ${esc(stateText)}</span>`);
    }
  }
}

function prKeyFromRepo(repo?: string, num?: number): string | undefined {
  if (!repo || num == null) return undefined;
  const short = repo.includes("/") ? repo.split("/").pop()! : repo;
  return `${short}#${num}`;
}

function prUrlFromRepo(repo?: string, num?: number): string | undefined {
  if (!repo || num == null || !repo.includes("/")) return undefined;
  return `https://github.com/${repo}/pull/${num}`;
}

function stackBadgeText(stack: PrStack | undefined): string {
  if (!stack) return "";
  if (stack.position != null && stack.total != null) {
    return `Stack ${stack.position} of ${stack.total}`;
  }
  if (stack.items?.length) {
    const currentIdx = stack.items.findIndex((item) => item.current);
    return currentIdx >= 0
      ? `Stack ${currentIdx + 1} of ${stack.items.length}`
      : `Stack of ${stack.items.length}`;
  }
  return stack.label ?? "";
}

function renderPrMedia(pr: PrRow, keyPrefix: string): string {
  if (!pr.media?.length) return "";
  const videos = pr.media.filter((m): m is PrVideoMedia => m.kind === "video");
  const images = pr.media.filter((m): m is PrImageMedia => m.kind === "image");
  const parts: string[] = [];
  if (videos.length) {
    const vids = videos.map((v, i) => renderVideoFigure(v, `${keyPrefix}-vid-${i}`)).join("");
    parts.push(`<div class="cc-pr-videos">${vids}</div>`);
  }
  if (images.length) {
    const imgs = images.map((img, i) => renderImageFigure(img, `${keyPrefix}-img-${i}`)).join("");
    parts.push(`<div class="cc-pr-images${images.length > 1 ? " multi" : ""}">${imgs}</div>`);
  }
  if (!parts.length) return "";
  return `<section class="cc-pr-media" data-pr-section="media">${parts.join("")}</section>`;
}

function renderPrDiagrams(pr: PrRow, mounts: PrMountTargets | undefined, keyPrefix: string): string {
  if (!pr.diagrams?.length) return "";
  const items = pr.diagrams
    .map((d, i) => {
      const diagKey = `${keyPrefix}-diag-${i}`;
      const head = d.title ? `<span class="cc-eyebrow">${esc(d.title)}</span>` : "";
      const capText = d.caption?.trim() ?? "";
      const cap = capText ? `<figcaption>${inline(capText)}</figcaption>` : "";
      if (d.arch) {
        mounts?.archMounts.push({ key: diagKey, doc: d.arch });
        return `<div class="cc-pr-diagram">${head}<figure class="cc-visual"><div class="cc-arch-host" data-key="arch-host-${esc(diagKey)}" data-preserve data-cc-arch-key="${esc(diagKey)}"></div>${cap}</figure></div>`;
      }
      const source = d.source ?? "";
      if (!source.trim()) {
        return head || cap ? `<div class="cc-pr-diagram">${head}${cap ? `<figure class="cc-visual">${cap}</figure>` : ""}</div>` : "";
      }
      const format = d.format ?? "mermaid";
      mounts?.visualMounts?.push({ key: diagKey, format, source, ...(d.title ? { title: d.title } : {}) });
      return `<div class="cc-pr-diagram">${head}<figure class="cc-visual" data-cc-visual="${esc(format)}" data-cc-visual-key="${esc(diagKey)}">${renderCodeHtml(source, format, mounts?.codeHighlighter)}${cap}</figure></div>`;
    })
    .filter(Boolean)
    .join("");
  if (!items) return "";
  return `<section class="cc-pr-diagrams" data-pr-section="diagrams">${items}</section>`;
}

const PR_SECTION_ORDER: ReadonlyArray<readonly [keyof Omit<PrSections, "body">, string]> = [
  ["summary", "Summary"],
  ["refresher", "Refresher"],
  ["stored_data", "Stored data"],
  ["surprise", "Biggest surprise"],
  ["hate_most", "What you'll hate most"],
  ["show_me", "Show me"],
  ["plan", "Against the plan"],
  ["port", "Port"],
  ["staging", "Staging"],
];

function renderPrSections(pr: PrRow, mounts?: PrMountTargets, keyPrefix = "pr"): string {
  const s = pr.sections;
  if (!s) return "";
  const visualMounts = mounts?.visualMounts;
  const codeHighlighter = mounts?.codeHighlighter;
  const proseOptsFor = (key: string) =>
    visualMounts || codeHighlighter
      ? { ...(visualMounts ? { mounts: visualMounts, keyPrefix: key } : {}), ...(codeHighlighter ? { codeHighlighter } : {}) }
      : undefined;
  const blocks: string[] = [];
  for (const [field, label] of PR_SECTION_ORDER) {
    const val = s[field];
    if (!val || !val.trim()) continue;
    const toneCls = field === "stored_data" ? " highlight-warn" : field === "staging" ? " highlight-good" : "";
    const proseHtml = prose(val, proseOptsFor(`${keyPrefix}-sec-${field}`));
    blocks.push(
      `<div class="cc-pr-section${toneCls}" data-pr-body="${esc(field)}"><span class="cc-eyebrow">${esc(label)}</span><div class="cc-prose">${proseHtml}</div></div>`,
    );
  }
  const rawBody = s.body?.trim();
  if (rawBody) {
    const bodyHtml = prose(rawBody, proseOptsFor(`${keyPrefix}-sec-body`));
    if (blocks.length) {
      blocks.push(
        `<details class="cc-fold-inline cc-pr-raw-body" data-key="pr-body-${esc(pr.id)}"><summary>Full description</summary><div class="cc-prose">${bodyHtml}</div></details>`,
      );
    } else {
      blocks.push(
        `<div class="cc-pr-section" data-pr-body="body"><span class="cc-eyebrow">Description</span><div class="cc-prose">${bodyHtml}</div></div>`,
      );
    }
  }
  if (!blocks.length) return "";
  return `<section class="cc-pr-sections" data-pr-section="body">${blocks.join("")}</section>`;
}

function renderPrStack(pr: PrRow): string {
  const stack = pr.stack;
  if (!stack || (!stack.items?.length && !stack.label)) return "";
  const badge = stackBadgeText(stack);
  const items = stack.items ?? [];
  const listHtml = items.length
    ? `<ol class="cc-stack-list">${items
        .map((item, idx) => {
          const itemLabel = item.key ?? (item.number != null ? `#${item.number}` : "");
          const itemLink = item.url ?? item.href;
          const labelHtml = itemLabel
            ? itemLink
              ? renderLink(itemLink, itemLabel)
              : `<strong>${esc(itemLabel)}</strong>`
            : "";
          const titleHtml = item.title ? `<span class="cc-stack-title">${esc(item.title)}</span>` : "";
          const headHtml = item.head ? `<code class="cc-head">${esc(item.head.slice(0, 7))}</code>` : "";
          const statusHtml = item.status
            ? `<span class="cc-state-pill tone-${statusTone(item.status)}">${esc(item.status)}</span>`
            : "";
          return `<li class="cc-stack-item${item.current ? " current" : ""}"${item.current ? ' aria-current="step"' : ""}><span class="cc-stack-idx">${idx + 1}</span><span class="cc-stack-main">${labelHtml}${titleHtml}</span><span class="cc-stack-meta">${headHtml}${statusHtml}</span></li>`;
        })
        .join("")}</ol>`
    : "";
  let decidesHtml = "";
  if (stack.decides && items.length) {
    const others = items.filter((item) => !item.current);
    if (others.length) {
      const text = others
        .map((item) => {
          const lbl = item.key ?? (item.number != null ? `#${item.number}` : item.title ?? "");
          return item.head ? `${lbl} at ${item.head.slice(0, 7)}` : lbl;
        })
        .join(", ");
      decidesHtml = `<p class="cc-stack-decides">One tap also decides ${esc(text)}.</p>`;
    }
  }
  const labelLine = stack.label && stack.label !== badge ? `<p class="cc-muted">${esc(stack.label)}</p>` : "";
  return `<section class="cc-pr-stack" data-pr-section="stack"><div class="cc-pr-stack-head"><span class="cc-eyebrow">${esc(badge || "Stack")}</span></div>${labelLine}${listHtml}${decidesHtml}</section>`;
}

function renderAskForm(about: string): string {
  return `<details class="cc-fold-inline" data-key="ask-${esc(about)}"><summary>Ask a follow-up</summary><form class="cc-ask-form" data-cc-ask="${esc(about)}"><textarea name="question" rows="2" placeholder="What would help you decide?" required></textarea><div class="cc-ask-foot"><button type="submit" class="cc-btn">Send ↗</button></div></form></details>`;
}

export function renderDecisionCard(d: DecisionRow): string {
  const cardId = d.card ?? d.id;
  const opts = d.options.map(normalizeOption);
  const story =
    d.happened && d.matters
      ? `<div class="cc-story-doc compact"><div class="cc-story-beat"><span class="cc-eyebrow">What happened</span><p>${inline(d.happened)}</p></div><div class="cc-story-beat matters"><span class="cc-eyebrow">Why it matters</span><p>${inline(d.matters)}</p></div></div>`
      : d.body
        ? `<div class="cc-prose">${prose(d.body)}</div>`
        : "";
  const facts = d.facts?.length
    ? `<div class="cc-facts">${d.facts.map((f) => `<span class="cc-fact">${esc(f.label)}: ${inline(f.value)}</span>`).join("")}</div>`
    : "";
  const answered = d.answered
    ? d.answered.error
      ? `<p class="cc-error">${esc(d.answered.error)}</p>`
      : `<p class="cc-answered">✓ Answered: <strong>${esc(d.answered.label)}</strong>${d.answered.at ? ` · ${esc(clock(d.answered.at))}` : ""}</p>`
    : "";
  const disabled = Boolean(d.answered && !d.answered.error);
  const buttons = `<div class="cc-choices">${opts
    .map((o, i) => {
      const rec = o.label === d.recommended;
      return `<button type="button" class="cc-choice${rec ? " recommended" : ""}" data-cc-answer="${esc(cardId)}" data-cc-label="${esc(o.label)}" data-key-idx="${i + 1}"${disabled ? " disabled" : ""}><span class="cc-choice-top"><strong>${esc(o.label)}</strong><kbd>${i + 1}</kbd></span>${rec ? '<span class="cc-rec">Recommended</span>' : ""}${o.detail ? `<span class="cc-opt-detail">${inline(o.detail)}</span>` : ""}${o.cost ? `<span class="cc-opt-cost">${inline(o.cost)}</span>` : ""}</button>`;
    })
    .join("")}</div>`;
  const openBtn = d.href ? renderLink(d.href, "Open in queue ›", "cc-subtle-link") : "";
  return `<article class="cc-focus-card" data-key="dec-${esc(d.id)}">
    <div class="cc-card-top"><span class="cc-type-label">${d.rank === 0 ? '<span class="cc-dot tone-bad"></span>Incident · ' : ""}Decision</span>${openBtn}</div>
    <h3 class="cc-card-title">${esc(d.title)}</h3>
    ${d.why ? `<p class="cc-card-why">${inline(d.why)}</p>` : ""}
    ${story}
    ${facts}
    ${buttons}
    ${answered}
    ${renderAskForm(cardId)}
  </article>`;
}

function isRedundantPrTitle(pr: PrRow, label: string): boolean {
  const t = pr.title.trim().toLowerCase();
  if (!t) return true;
  const refs = [label, pr.key, pr.id];
  if (pr.number != null) {
    refs.push(`#${pr.number}`, String(pr.number));
    if (pr.repo) refs.push(`${pr.repo}#${pr.number}`);
  }
  return refs.some((r) => Boolean(r && r.trim().toLowerCase() === t));
}

export function renderPrCard(pr: PrRow, mounts?: PrMountTargets, keyPrefix = "pr"): string {
  const cardId = pr.card ?? pr.id;
  const opts = pr.options ?? [];
  const label = pr.key ?? prKeyFromRepo(pr.repo, pr.number) ?? pr.id;
  const linkUrl = pr.url ?? prUrlFromRepo(pr.repo, pr.number) ?? pr.href;

  const statusPill = pr.status
    ? `<span class="cc-state-pill tone-${safeTone(pr.tone, statusTone(pr.status))}">${esc(pr.status)}</span>`
    : "";
  const stackPillText = stackBadgeText(pr.stack);
  const stackPill = stackPillText ? `<span class="cc-pill">${esc(stackPillText)}</span>` : "";

  const rightMeta: string[] = [];
  if (pr.branch && pr.base) {
    rightMeta.push(`<code class="cc-pr-ref">${esc(pr.branch)} → ${esc(pr.base)}</code>`);
  } else if (pr.base) {
    rightMeta.push(`<code class="cc-pr-ref">→ ${esc(pr.base)}</code>`);
  }
  if (pr.additions != null || pr.deletions != null) {
    rightMeta.push(
      `<span class="cc-df-count"><b class="add">+${esc(pr.additions ?? 0)}</b> <b class="del">−${esc(pr.deletions ?? 0)}</b></span>`,
    );
  }
  if (pr.head) {
    rightMeta.push(`<code class="cc-head">${esc(pr.head.slice(0, 7))}</code>`);
  }

  const subMetaParts: string[] = [];
  if (pr.author) subMetaParts.push(`<span class="cc-muted">by ${esc(pr.author)}</span>`);
  if (pr.labels?.length) {
    for (const lbl of pr.labels) {
      subMetaParts.push(`<span class="cc-pill">${esc(lbl)}</span>`);
    }
  }
  const subMeta = subMetaParts.length ? `<div class="cc-pr-meta">${subMetaParts.join("")}</div>` : "";

  const primaryTitle = pr.headline ?? pr.title;
  const subTitle =
    pr.headline && pr.title && pr.headline !== pr.title && !isRedundantPrTitle(pr, label)
      ? `<p class="cc-card-why">${esc(pr.title)}</p>`
      : "";

  const lead =
    pr.lead && (pr.lead.why || pr.lead.what || pr.lead.downstream)
      ? `<div class="cc-story-doc compact" data-pr-section="lead">${pr.lead.why ? `<div class="cc-story-beat"><span class="cc-eyebrow">Why this exists</span><p>${inline(pr.lead.why)}</p></div>` : ""}${pr.lead.what ? `<div class="cc-story-beat"><span class="cc-eyebrow">What changes</span><p>${inline(pr.lead.what)}</p></div>` : ""}${pr.lead.downstream ? `<div class="cc-story-beat matters"><span class="cc-eyebrow">What happens next</span><p>${inline(pr.lead.downstream)}</p></div>` : ""}</div>`
      : "";

  const alerts: string[] = [];
  if (pr.risk) {
    alerts.push(`<div class="cc-pr-alert tone-warn"><span class="cc-eyebrow">Risk</span><div class="cc-prose">${prose(pr.risk)}</div></div>`);
  }
  if (pr.blocker) {
    alerts.push(`<div class="cc-pr-alert tone-bad"><span class="cc-eyebrow">Blocks landing</span><div class="cc-prose">${prose(pr.blocker)}</div></div>`);
  }
  const alertsHtml = alerts.length ? `<div class="cc-pr-alerts">${alerts.join("")}</div>` : "";

  const chips: string[] = [];
  const checksFold = renderChecksSignal(pr.id, pr.checks, chips);
  renderReviewSignal(pr.review, chips);
  const fileCount =
    pr.changedFiles ?? (typeof pr.files === "number" ? pr.files : Array.isArray(pr.files) ? pr.files.length : undefined);
  if (fileCount != null) {
    chips.push(`<span class="cc-fact">${esc(counted(fileCount, "file"))}</span>`);
  }
  const factsHtml = chips.length ? `<div class="cc-facts">${chips.join("")}</div>` : "";

  const mediaHtml = renderPrMedia(pr, `${keyPrefix}-${pr.id}`);
  const diagramsHtml = renderPrDiagrams(pr, mounts, `${keyPrefix}-${pr.id}`);
  const sectionsHtml = renderPrSections(pr, mounts, `${keyPrefix}-${pr.id}`);
  const stackHtml = renderPrStack(pr);

  const filesFold =
    Array.isArray(pr.files) && pr.files.length
      ? `<details class="cc-fold-inline cc-pr-files-fold" data-key="pr-files-${esc(pr.id)}"><summary>Changed files <span class="cc-pill">${pr.files.length}</span></summary><ul class="cc-pr-files">${pr.files.map((f) => `<li><code>${esc(f)}</code></li>`).join("")}</ul></details>`
      : "";

  const carried = new Set(pr.carried ?? []);
  const askedStale = Boolean(pr.askedHead && pr.head && pr.askedHead !== pr.head && !carried.has(pr.askedHead));
  const answeredHead = pr.answered?.head;
  const answeredStale = Boolean(
    pr.answered && !pr.answered.error && answeredHead && pr.head && answeredHead !== pr.head && !carried.has(answeredHead),
  );
  const staleNotice = askedStale
    ? `<p class="cc-pr-stale">Asked at <code>${esc(pr.askedHead!.slice(0, 7))}</code>; head is now <code>${esc(pr.head!.slice(0, 7))}</code>.</p>`
    : answeredStale
      ? `<p class="cc-pr-stale">Decided at <code>${esc(answeredHead!.slice(0, 7))}</code>; head is now <code>${esc(pr.head!.slice(0, 7))}</code>.</p>`
      : "";

  const disabled = Boolean(pr.answered && !pr.answered.error && !answeredStale);
  const buttons = opts.length
    ? `<div class="cc-pr-picks">${opts
        .map((optLabel) => {
          const primary = /^(approve|merge|land)\b/i.test(optLabel) ? " primary" : "";
          return `<button type="button" class="cc-btn${primary}" data-cc-answer="${esc(cardId)}" data-cc-label="${esc(optLabel)}"${pr.head ? ` data-cc-head="${esc(pr.head)}"` : ""}${disabled ? " disabled" : ""}><span>${esc(optLabel)}</span></button>`;
        })
        .join("")}</div>`
    : "";
  const answered = pr.answered
    ? pr.answered.error
      ? `<p class="cc-error">${esc(pr.answered.error)}</p>`
      : `<p class="cc-answered">✓ You tapped <strong>${esc(pr.answered.label)}</strong>${answeredHead ? ` · <code>${esc(answeredHead.slice(0, 7))}</code>` : ""}</p>`
    : "";

  return `<article class="cc-focus-card cc-pr-card" data-key="pr-${esc(pr.id)}">
    <div class="cc-card-top">
      <div class="cc-pr-top-left"><span class="cc-type-label">Pull request · ${linkUrl ? renderLink(linkUrl, label) : esc(label)}</span>${statusPill}${stackPill}</div>
      ${rightMeta.length ? `<div class="cc-pr-top-right">${rightMeta.join("")}</div>` : ""}
    </div>
    ${subMeta}
    <div class="cc-pr-heading"><h3 class="cc-card-title">${esc(primaryTitle)}</h3>${subTitle}</div>
    ${lead}
    ${alertsHtml}
    ${factsHtml}
    ${checksFold}
    ${mediaHtml}
    ${diagramsHtml}
    ${sectionsHtml}
    ${stackHtml}
    ${filesFold}
    ${staleNotice}
    ${pr.refused ? `<p class="cc-error">${esc(pr.refused)}</p>` : ""}
    ${buttons}
    ${answered}
    ${pr.card || opts.length ? renderAskForm(cardId) : ""}
  </article>`;
}

export function renderSubjectRow(item: SubjectRow): string {
  const tone = statusTone(item.status);
  const note =
    item.reason || (tone === "working" ? item.progress : item.answer ? `Answered: ${item.answer}` : "");
  const href = safeHref(item.href ?? `#/item/${encodeURIComponent(item.id)}`);
  const titleHtml = href
    ? `<button type="button" class="cc-link cc-work-title" data-cc-open="${esc(href)}"><span class="cc-dot tone-${tone}"></span><span>${inline(item.title)}</span></button>`
    : `<span class="cc-work-title"><span class="cc-dot tone-${tone}"></span><span>${inline(item.title)}</span></span>`;
  const attempts = item.attempts?.length
    ? `<details class="cc-task-attempts" data-key="sub-att-${esc(item.id)}"><summary>${counted(item.attempts.length, "earlier attempt")}</summary><ul>${item.attempts
        .map((a) => `<li><span class="cc-dot tone-bad"></span><strong>${esc(a.role)}</strong><span>${esc(a.reason ?? a.status)}</span></li>`)
        .join("")}</ul></details>`
    : "";
  const brief =
    item.brief && item.brief !== item.title
      ? `<details class="cc-fold-inline" data-key="brief-${esc(item.id)}"><summary>Full brief</summary><div class="cc-prose">${prose(item.brief)}</div></details>`
      : "";
  return `<div class="cc-work-row" data-key="row-${esc(item.id)}">
    <div class="cc-work-row-head">${titleHtml}<span class="cc-state-pill tone-${tone}">${esc(item.status)}</span></div>
    ${note ? `<p class="cc-work-note tone-${tone}">${esc(note)}</p>` : ""}
    ${attempts}
    ${brief}
  </div>`;
}

export function renderCardsBlock(
  block: CardsBlock,
  blockKey: string,
  decisions: DecisionRow[],
  prs: PrRow[],
  items: SubjectRow[],
  hostedCards: HostedCardSlot[] | null = null,
  mounts?: PrMountTargets,
): string {
  const filterIds = block.items?.length ? new Set(block.items) : null;
  const decList = decisions.filter(
    (d) => !filterIds || filterIds.has(d.id) || Boolean(hostedCards && d.card && filterIds.has(d.card)),
  );
  const prList = prs.filter(
    (p) =>
      !filterIds ||
      filterIds.has(p.id) ||
      filterIds.has(p.key ?? "") ||
      Boolean(hostedCards && p.card && filterIds.has(p.card)),
  );
  const decCards = hostedCards
    ? decList.map((d, i) =>
        hostCardSlot(hostedCards, `${blockKey}:cards:decision:${d.id}:${i}`, {
          ...d,
          kind: "decision",
          card: d.card ?? d.id,
          blockKind: "cards",
        }),
      )
    : decList.map(renderDecisionCard);
  const prCards = hostedCards
    ? prList.map((p, i) =>
        hostCardSlot(hostedCards, `${blockKey}:cards:pr:${p.id}:${i}`, {
          ...p,
          kind: "pr",
          card: p.card ?? p.id,
          blockKind: "cards",
        }),
      )
    : prList.map((p, i) => renderPrCard(p, mounts, `${blockKey}:pr:${i}`));
  const used = new Set([...decisions.map((d) => d.id), ...prs.map((p) => p.id)]);
  const rest = items
    .filter((i) => !used.has(i.id) && (!filterIds || filterIds.has(i.id)))
    .map(renderSubjectRow);
  const all = [...decCards, ...prCards, ...rest];
  if (!all.length) return `<p class="cc-empty">No cards in this scope.</p>`;
  return `<div class="cc-cards-gallery">${all.join("")}</div>`;
}

export function hasInlinePrFields(block: ChangeBlock): boolean {
  return (
    block.key != null ||
    block.repo != null ||
    block.number != null ||
    block.card != null ||
    block.headline != null ||
    block.url != null ||
    block.href != null ||
    block.author != null ||
    block.base != null ||
    block.branch != null ||
    block.head != null ||
    block.askedHead != null ||
    block.carried != null ||
    block.status != null ||
    block.tone != null ||
    block.checks != null ||
    block.review != null ||
    block.options != null ||
    block.answered != null ||
    block.lead != null ||
    block.risk != null ||
    block.blocker != null ||
    block.sections != null ||
    block.media != null ||
    block.diagrams != null ||
    block.stack != null ||
    block.files != null ||
    block.labels != null ||
    block.additions != null ||
    block.deletions != null ||
    block.changedFiles != null ||
    block.refused != null ||
    block.since != null
  );
}

function resolvePr(block: ChangeBlock, prs: PrRow[]): PrRow | null {
  const ref = block.change ?? block.key ?? prKeyFromRepo(block.repo, block.number);
  const bound = prs.find(
    (p) =>
      (ref != null && (p.id === ref || p.key === ref)) ||
      (block.repo != null && block.number != null && p.repo === block.repo && p.number === block.number),
  );
  if (!bound && !hasInlinePrFields(block)) return null;
  const repo = bound?.repo ?? block.repo;
  const number = bound?.number ?? block.number;
  const key = bound?.key ?? block.key ?? prKeyFromRepo(repo, number) ?? block.change;
  const id = bound?.id ?? block.id ?? key ?? "pr";
  const lead = bound?.lead || block.lead ? { ...block.lead, ...bound?.lead } : undefined;
  const sections = bound?.sections || block.sections ? { ...block.sections, ...bound?.sections } : undefined;
  return {
    id,
    key,
    repo,
    number,
    card: bound?.card ?? block.card,
    title: bound?.title ?? block.title ?? block.headline ?? key ?? id,
    headline: bound?.headline ?? block.headline,
    url: bound?.url ?? block.url ?? prUrlFromRepo(repo, number),
    href: bound?.href ?? block.href,
    author: bound?.author ?? block.author,
    base: bound?.base ?? block.base,
    branch: bound?.branch ?? block.branch,
    head: bound?.head ?? block.head,
    askedHead: bound?.askedHead ?? block.askedHead,
    carried: bound?.carried ?? block.carried,
    status: bound?.status ?? block.status,
    tone: bound?.tone ?? block.tone,
    checks: bound?.checks ?? block.checks,
    review: bound?.review ?? block.review,
    options: bound?.options ?? block.options,
    answered: bound?.answered ?? block.answered,
    lead,
    risk: bound?.risk ?? block.risk,
    blocker: bound?.blocker ?? block.blocker,
    sections,
    media: bound?.media ?? block.media,
    diagrams: bound?.diagrams ?? block.diagrams,
    stack: bound?.stack ?? block.stack,
    files: bound?.files ?? block.files,
    labels: bound?.labels ?? block.labels,
    additions: bound?.additions ?? block.additions,
    deletions: bound?.deletions ?? block.deletions,
    changedFiles: bound?.changedFiles ?? block.changedFiles,
    refused: bound?.refused ?? block.refused,
    since: bound?.since ?? block.since,
    group: bound?.group ?? block.group,
  };
}

export function renderChangeBlock(
  block: ChangeBlock,
  blockKey: string,
  prs: PrRow[],
  hostedCards: HostedCardSlot[] | null = null,
  mounts?: PrMountTargets,
): string {
  const pr = resolvePr(block, prs);
  const fallbackRef = block.change ?? block.key ?? prKeyFromRepo(block.repo, block.number) ?? "change";
  if (hostedCards) {
    const card: PrCard = pr
      ? { ...pr, kind: "pr", card: pr.card ?? pr.id, blockKind: "change" }
      : {
          kind: "pr",
          id: fallbackRef,
          key: fallbackRef,
          card: fallbackRef,
          title: block.title ?? fallbackRef,
          blockKind: "change",
        };
    return hostCardSlot(hostedCards, `${blockKey}:change:${card.id}`, card);
  }
  if (!pr) return `<p class="cc-empty">Change ${esc(fallbackRef)} is not in the live rows.</p>`;
  return renderPrCard(pr, mounts, blockKey);
}

export function renderLiveBlock(block: LiveBlock, items: SubjectRow[]): string {
  const shown = block.items?.length ? items.filter((i) => block.items!.includes(i.id)) : items;
  if (!shown.length) return `<p class="cc-empty">No live items in this scope.</p>`;
  return `<div class="cc-work-list">${shown.map(renderSubjectRow).join("")}</div>`;
}

export function renderProgressBlock(block: ProgressBlock, items: SubjectRow[]): string {
  if (block.steps?.length) {
    const byId = new Map(items.map((i) => [i.id, i]));
    const resolved = block.steps.map((step) => {
      const ids = step.items ?? step.orders ?? [];
      if (ids.length) {
        const members = ids.map((id) => byId.get(id)).filter((x): x is SubjectRow => Boolean(x));
        const done = members.filter((m) => statusTone(m.status) === "good").length;
        const total = members.length || ids.length;
        const bad = members.some((m) => statusTone(m.status) === "bad");
        return {
          label: step.label,
          total,
          done,
          bad,
          pct: total ? Math.round((done / total) * 100) : 0,
          sub: `${done} of ${total}`,
          state: undefined as string | undefined,
        };
      }
      if (step.total != null && step.total > 0) {
        const done =
          step.done != null
            ? Math.min(step.done, step.total)
            : step.state && statusTone(step.state) === "good"
              ? step.total
              : 0;
        const bad = step.state ? statusTone(step.state) === "bad" : false;
        return {
          label: step.label,
          total: step.total,
          done,
          bad,
          pct: Math.round((done / step.total) * 100),
          sub: step.text ?? `${done} of ${step.total}`,
          state: step.state,
        };
      }
      const state = step.state ?? "todo";
      const tone = statusTone(state);
      const done = tone === "good" ? 1 : 0;
      const pct = tone === "good" || tone === "bad" ? 100 : tone === "working" ? 50 : 0;
      return {
        label: step.label,
        total: 1,
        done,
        bad: tone === "bad",
        pct,
        sub: step.text ?? state,
        state,
      };
    });
    const activeIdx = resolved.findIndex((s) => s.done < s.total);
    return `<ol class="cc-progress-steps">${resolved
      .map((s, i) => {
        const tone = s.state ? statusTone(s.state) : null;
        const cls =
          tone === "good" || (s.done === s.total && s.total > 0 && !s.bad)
            ? "done"
            : s.bad
              ? "bad"
              : tone === "working"
                ? "now"
                : tone === "warn"
                  ? "warn"
                  : tone === "todo"
                    ? "todo"
                    : tone === "plain"
                      ? "muted"
                      : !s.state && i === activeIdx
                        ? "now"
                        : "";
        const stateAttr = s.state ? ` data-state="${esc(s.state)}"` : "";
        return `<li class="${cls}"${stateAttr}><i style="--done:${s.pct}%"></i><strong>${inline(s.label)}</strong><small>${inline(s.sub)}</small></li>`;
      })
      .join("")}</ol>`;
  }

  const shown = block.items?.length ? items.filter((i) => block.items!.includes(i.id)) : items;
  const done = shown.filter((i) => statusTone(i.status) === "good").length;
  const pct = shown.length ? (done / shown.length) * 100 : 0;
  return `<div class="cc-progress-flat">
    <div class="cc-progress-bar" role="img" aria-label="${done} of ${shown.length} done"><span style="width:${pct.toFixed(1)}%"></span></div>
    <p class="cc-muted">${done} of ${shown.length} done</p>
    <div class="cc-work-list">${shown.map(renderSubjectRow).join("")}</div>
  </div>`;
}

export function renderPathBlock(block: PathBlock, items: SubjectRow[], key = "path"): string {
  const hasItemRefs = block.steps.some((step) => (step.items?.length ?? 0) > 0 || (step.orders?.length ?? 0) > 0);
  if (!hasItemRefs) {
    const rows = block.steps
      .map((step, idx) => {
        const tone = step.state ? statusTone(step.state) : "plain";
        const inactiveCls = step.state === "skipped" || step.state === "stopped" ? " inactive" : "";
        const stateAttr = step.state ? ` data-state="${esc(step.state)}"` : "";
        const stateHtml = step.state ? `<span class="cc-state-pill tone-${tone}">${esc(step.state)}</span>` : "";
        const textHtml = step.text ? `<div class="cc-prose">${prose(step.text)}</div>` : "";
        const imgHtml = step.image
          ? `<div class="cc-howto-media">${renderImageFigure(step.image, `${key}-step-${idx}`)}</div>`
          : "";
        return `<li class="cc-howto-step tone-${tone}${inactiveCls}"${stateAttr}><span class="cc-howto-num tone-${tone}" aria-hidden="true">${idx + 1}</span><div class="cc-howto-body"><div class="cc-howto-head"><strong>${inline(step.label)}</strong>${stateHtml}</div>${textHtml}${imgHtml}</div></li>`;
      })
      .join("");
    return `<ol class="cc-howto">${rows}</ol>`;
  }

  const byId = new Map(items.map((i) => [i.id, i]));
  const cols = block.steps
    .map((step) => {
      const ids = step.items ?? step.orders ?? [];
      const members = ids.map((id) => byId.get(id) ?? { id, title: id, status: "working" });
      const done = members.filter((m) => statusTone(m.status) === "good").length;
      const pct = members.length ? Math.round((done / members.length) * 100) : 0;
      const tone = done === members.length && members.length > 0 ? "good" : members.some((m) => statusTone(m.status) === "bad") ? "bad" : done > 0 ? "warn" : "plain";
      const rows = members
        .map((m) => {
          const mt = statusTone(m.status);
          const href = m.href ?? `#/item/${encodeURIComponent(m.id)}`;
          return `<li>${renderLink(href, m.title)}<span class="cc-state-pill tone-${mt}">${esc(m.status)}</span></li>`;
        })
        .join("");
      return `<li class="cc-path-col tone-${tone}"><div class="cc-path-head"><strong>${esc(step.label)}</strong><span>${done} of ${members.length} done</span><i style="--done:${pct}%"></i></div><ul>${rows}</ul></li>`;
    })
    .join("");
  return `<ol class="cc-path">${cols}</ol>`;
}
