import type {
  CardsBlock,
  ChangeBlock,
  DecisionRow,
  DocOption,
  HostCard,
  LiveBlock,
  PathBlock,
  PrCard,
  PrRow,
  ProgressBlock,
  SubjectRow,
} from "../types.ts";
import { clock, counted, esc, hashKey, safeHref, statusTone } from "../lib/dom.ts";
import { inline, prose, renderLink } from "../lib/prose.ts";

export interface HostedCardSlot {
  slotName: string;
  card: HostCard;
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

function prFacts(pr: PrRow): string {
  const chips: string[] = [];
  if (typeof pr.checks === "string") {
    const map: Record<string, [string, string]> = {
      pass: ["Tests pass", "good"],
      fail: ["Tests fail", "bad"],
      pending: ["Tests running", "warn"],
      none: ["No CI", "plain"],
    };
    const [lbl, tone] = map[pr.checks] ?? ["No CI", "plain"];
    chips.push(`<span class="cc-fact tone-${tone}">${esc(lbl)}</span>`);
  } else if (pr.checks && typeof pr.checks === "object") {
    const vals = Object.values(pr.checks);
    const passed = vals.filter((v) => ["success", "passed", "green", "skipped", "neutral"].includes(v)).length;
    const tone = passed === vals.length ? "good" : vals.some((v) => v === "failure" || v === "failed") ? "bad" : "warn";
    chips.push(`<span class="cc-fact tone-${tone}">${passed}/${vals.length} checks</span>`);
  }
  if (pr.review) {
    const map: Record<string, [string, string]> = {
      approved: ["Review approved", "good"],
      changes: ["Changes requested", "bad"],
      stale: ["Approved on older head", "warn"],
      none: ["No review yet", "plain"],
    };
    const [lbl, tone] = map[pr.review] ?? ["No review yet", "plain"];
    chips.push(`<span class="cc-fact tone-${tone}">${esc(lbl)}</span>`);
  }
  return chips.length ? `<div class="cc-facts">${chips.join("")}</div>` : "";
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

export function renderPrCard(pr: PrRow): string {
  const cardId = pr.card ?? pr.id;
  const opts = pr.options ?? [];
  const lead = pr.lead
    ? `<div class="cc-story-doc compact">${pr.lead.why ? `<div class="cc-story-beat"><span class="cc-eyebrow">Why this exists</span><p>${inline(pr.lead.why)}</p></div>` : ""}${pr.lead.what ? `<div class="cc-story-beat"><span class="cc-eyebrow">What changes</span><p>${inline(pr.lead.what)}</p></div>` : ""}${pr.lead.downstream ? `<div class="cc-story-beat matters"><span class="cc-eyebrow">What happens next</span><p>${inline(pr.lead.downstream)}</p></div>` : ""}</div>`
    : "";
  const disabled = Boolean(pr.answered && !pr.answered.error);
  const buttons = opts.length
    ? `<div class="cc-pr-picks">${opts
        .map(
          (label) =>
            `<button type="button" class="cc-btn" data-cc-answer="${esc(cardId)}" data-cc-label="${esc(label)}"${pr.head ? ` data-cc-head="${esc(pr.head)}"` : ""}${disabled ? " disabled" : ""}><span>${esc(label)}</span></button>`,
        )
        .join("")}</div>`
    : "";
  const answered = pr.answered
    ? pr.answered.error
      ? `<p class="cc-error">${esc(pr.answered.error)}</p>`
      : `<p class="cc-answered">✓ You tapped <strong>${esc(pr.answered.label)}</strong></p>`
    : "";
  const label = pr.key ?? pr.id;
  const linkUrl = pr.url ?? pr.href;
  return `<article class="cc-focus-card" data-key="pr-${esc(pr.id)}">
    <div class="cc-card-top"><span class="cc-type-label">Pull request · ${linkUrl ? renderLink(linkUrl, label) : esc(label)}</span>${pr.head ? `<code class="cc-head">${esc(pr.head.slice(0, 7))}</code>` : ""}</div>
    <h3 class="cc-card-title">${esc(pr.headline ?? pr.title)}</h3>
    ${lead}
    ${prFacts(pr)}
    ${pr.refused ? `<p class="cc-error">${esc(pr.refused)}</p>` : ""}
    ${buttons}
    ${answered}
    ${renderAskForm(cardId)}
  </article>`;
}

export function renderSubjectRow(item: SubjectRow): string {
  const tone = statusTone(item.status);
  const note =
    tone === "bad" || tone === "warn" ? item.reason : tone === "working" ? item.progress : item.answer ? `Answered: ${item.answer}` : "";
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
    : prList.map(renderPrCard);
  const used = new Set([...decisions.map((d) => d.id), ...prs.map((p) => p.id)]);
  const rest = items
    .filter((i) => !used.has(i.id) && (!filterIds || filterIds.has(i.id)))
    .map(renderSubjectRow);
  const all = [...decCards, ...prCards, ...rest];
  if (!all.length) return `<p class="cc-empty">No cards in this scope.</p>`;
  return `<div class="cc-cards-gallery">${all.join("")}</div>`;
}

export function renderChangeBlock(
  block: ChangeBlock,
  blockKey: string,
  prs: PrRow[],
  hostedCards: HostedCardSlot[] | null = null,
): string {
  const pr = prs.find((p) => p.id === block.change || p.key === block.change);
  if (hostedCards) {
    const card: PrCard = pr
      ? { ...pr, kind: "pr", card: pr.card ?? pr.id, blockKind: "change" }
      : {
          kind: "pr",
          id: block.change,
          key: block.change,
          card: block.change,
          title: block.title ?? block.change,
          blockKind: "change",
        };
    return hostCardSlot(hostedCards, `${blockKey}:change:${card.id}`, card);
  }
  if (!pr) return `<p class="cc-empty">Change ${esc(block.change)} is not in the live rows.</p>`;
  return renderPrCard(pr);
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
      const members = ids.map((id) => byId.get(id)).filter((x): x is SubjectRow => Boolean(x));
      const done = members.filter((m) => statusTone(m.status) === "good").length;
      const bad = members.some((m) => statusTone(m.status) === "bad");
      return { label: step.label, total: members.length || ids.length, done, bad };
    });
    const activeIdx = resolved.findIndex((s) => s.done < s.total);
    return `<ol class="cc-progress-steps">${resolved
      .map((s, i) => {
        const pct = s.total ? Math.round((s.done / s.total) * 100) : 0;
        const cls = s.done === s.total && s.total > 0 ? "done" : s.bad ? "bad" : i === activeIdx ? "now" : "";
        return `<li class="${cls}"><i style="--done:${pct}%"></i><strong>${esc(s.label)}</strong><small>${s.done} of ${s.total}</small></li>`;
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

export function renderPathBlock(block: PathBlock, items: SubjectRow[]): string {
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
