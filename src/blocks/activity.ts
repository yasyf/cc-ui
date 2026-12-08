import type {
  CostRow,
  DiffBlock,
  DiffComment,
  DiffFile,
  DiffRow,
  MetricsRow,
  MomentRow,
  RunBlock,
  RunRow,
  TimelineBlock,
} from "../types.ts";
import { clock, counted, duration, esc, money, safeHref, statusTone, toMs } from "../lib/dom.ts";
import { inline, prose, renderLink } from "../lib/prose.ts";

const MOMENT_LABELS: Record<string, string> = {
  order: "Asked",
  answer: "Answered",
  answered: "Picked",
  tap: "Tapped",
  merged: "Merged",
  live: "Live",
  failed: "Failed",
  said: "Sent",
};

const DIFF_STATUS: Record<string, string> = {
  added: "New",
  removed: "Deleted",
  renamed: "Moved",
  modified: "",
  changed: "",
  copied: "Copied",
};

const CEILING_LABELS: Record<string, string> = {
  incident: "Incident",
  priority: "Priority",
  other: "Other",
  meta: "System improvements",
};

export function renderTimelineBlock(block: TimelineBlock, moments: MomentRow[]): string {
  const shown = moments.slice(0, block.limit ?? 12);
  if (!shown.length) return `<p class="cc-empty">No recent activity in this scope.</p>`;
  const rows = shown
    .map((m, i) => {
      const key = m.id ?? `${m.at}:${m.kind}:${i}`;
      const verb = MOMENT_LABELS[m.kind] ?? m.kind;
      const href = safeHref(m.href ?? m.url);
      const body = href ? renderLink(href, m.text) : inline(m.text);
      return `<li data-key="mom-${esc(key)}"><time>${esc(clock(m.at))}</time><p><strong>${esc(verb)}</strong>${m.detail ? ` <span class="cc-muted">${esc(m.detail)}</span>` : ""} ${body}</p></li>`;
    })
    .join("");
  return `<ol class="cc-timeline">${rows}</ol>`;
}

export function renderMetricsBlock(metrics: MetricsRow | undefined): string {
  if (!metrics) return `<p class="cc-empty">No metrics in this scope yet.</p>`;
  const landed = metrics.landed_14d ?? [];
  const totalLanded = landed.reduce((a, b) => a + b, 0);
  const top = Math.max(1, ...landed);
  const points =
    landed.length > 1
      ? landed.map((n, i) => `${(i * (140 / (landed.length - 1))).toFixed(1)},${(34 - (n / top) * 30).toFixed(1)}`).join(" ")
      : "0,34 140,34";
  const pct = metrics.total > 0 ? Math.round((metrics.done / metrics.total) * 100) : 0;

  return `<div class="cc-metrics">
    <div class="cc-metric-tile cc-spark">
      <svg viewBox="0 0 140 36" preserveAspectRatio="none" aria-hidden="true"><polyline points="${points}"/></svg>
      <span>${totalLanded} landed in 14 days</span>
    </div>
    <div class="cc-metric-tile${metrics.decisions ? " warn" : ""}"><strong>${metrics.decisions}</strong><span>decisions waiting</span></div>
    <div class="cc-metric-tile${metrics.approvals ? " warn" : ""}"><strong>${metrics.approvals}</strong><span>PRs awaiting approval</span></div>
    <div class="cc-metric-tile${metrics.ready ? " good" : ""}"><strong>${metrics.ready}</strong><span>ready to land</span></div>
    <div class="cc-metric-tile cc-metric-done"><strong>${metrics.done}<small>/${metrics.total}</small></strong><span>done</span><i style="--done:${pct}%"></i></div>
  </div>`;
}

export function renderCostBlock(cost: CostRow | undefined): string {
  if (!cost) return `<p class="cc-empty">No spend data in this scope yet.</p>`;
  const facts = [
    ["Spent today", money(cost.dollars)],
    ["Upkeep share", cost.meta_share == null ? "—" : `${Math.round(cost.meta_share * 100)}%`],
    ["Per merged PR", cost.per_merged_change == null ? "—" : money(cost.per_merged_change)],
    ["Per answered ask", cost.per_answered_ask == null ? "—" : money(cost.per_answered_ask)],
  ];
  const factCards = facts
    .map(([label, val]) => `<div class="cc-fact-box"><dt>${esc(label)}</dt><dd>${esc(val)}</dd></div>`)
    .join("");

  const renderGroup = (title: string, map: Record<string, number> | undefined) => {
    const entries = Object.entries(map ?? {})
      .filter(([, v]) => v > 0)
      .sort(([, a], [, b]) => b - a);
    const body = entries.length
      ? entries.map(([k, v]) => `<div class="cc-cost-row"><span>${esc(k)}</span><strong>${esc(money(v))}</strong></div>`).join("")
      : '<p class="cc-muted">None yet.</p>';
    return `<section class="cc-cost-col"><span class="cc-eyebrow">${esc(title)}</span>${body}</section>`;
  };

  const ceilings = Object.entries(cost.ceilings ?? {})
    .map(
      ([rank, [used, cap]]) =>
        `<div class="cc-cost-row"><span>${esc(CEILING_LABELS[rank] ?? rank)}</span><strong>${esc(money(used))} of ${esc(money(cap))}</strong></div>`,
    )
    .join("");

  return `<div class="cc-cost">
    <dl class="cc-facts-grid">${factCards}</dl>
    <div class="cc-cost-grid">
      ${renderGroup("By workstream", cost.by?.lane)}
      ${renderGroup("By role", cost.by?.role)}
      ${renderGroup("By model", cost.by?.model)}
      ${ceilings ? `<section class="cc-cost-col"><span class="cc-eyebrow">Ceilings today</span>${ceilings}</section>` : ""}
    </div>
  </div>`;
}

function renderDiffNotes(notes: DiffComment[], replies: Map<string, DiffComment[]>): string {
  return notes
    .map((c) => {
      const who = c.his ? "You" : c.bot ? `${c.author.replace(/\[bot\]$/, "")} (bot)` : c.author;
      const cls = c.his ? " his" : c.bot ? " bot" : "";
      const linkHtml = c.url ? ` ${renderLink(c.url, "on GitHub", "cc-subtle-link")}` : "";
      const kids = renderDiffNotes(replies.get(c.id) ?? [], replies);
      return `<div class="cc-df-note${cls}"><strong>${esc(who)}</strong>${linkHtml}<div class="cc-prose">${prose(c.body)}</div>${kids}</div>`;
    })
    .join("");
}

function renderDiffFile(file: DiffFile, comments: DiffComment[], replies: Map<string, DiffComment[]>, defaultOpen: boolean): string {
  const mine = comments.filter((c) => c.path === file.path && !c.reply_to);
  const placed = new Map<string, DiffComment[]>();
  for (const c of mine) {
    if (c.line != null) {
      const k = `${c.side ?? "RIGHT"}:${c.line}`;
      const list = placed.get(k) ?? [];
      list.push(c);
      placed.set(k, list);
    }
  }
  const stale = mine.filter((c) => c.line == null);
  const flagged = mine.some((c) => c.bot || c.his);
  const word = DIFF_STATUS[file.status ?? "modified"] ?? file.status ?? "";

  const hunks = (file.hunks ?? [])
    .map((hunk) => {
      const rows = hunk.lines
        .map((line) => {
          const lineNotes = [
            ...(line.new != null ? (placed.get(`RIGHT:${line.new}`) ?? []) : []),
            ...(line.old != null ? (placed.get(`LEFT:${line.old}`) ?? []) : []),
          ];
          const sign = line.kind === "add" ? "+" : line.kind === "del" ? "−" : " ";
          const noteRow = lineNotes.length
            ? `<tr class="cc-df-notes"><td colspan="3">${renderDiffNotes(lineNotes, replies)}</td></tr>`
            : "";
          return `<tr class="cc-df-${line.kind}"><td class="cc-df-n">${line.old ?? ""}</td><td class="cc-df-n">${line.new ?? ""}</td><td class="cc-df-t"><span aria-hidden="true">${sign}</span>${esc(line.text)}</td></tr>${noteRow}`;
        })
        .join("");
      return `<div class="cc-df-hunk">${hunk.why ? `<p class="cc-df-why"><strong>Why:</strong> ${inline(hunk.why)}</p>` : ""}<div class="cc-df-sec">Line ${hunk.new}${hunk.section ? ` · ${esc(hunk.section)}` : ""}</div><div class="cc-df-scroll"><table class="cc-df-lines"><tbody>${rows}</tbody></table></div></div>`;
    })
    .join("");

  return `<details class="cc-df-file" data-key="df-${esc(file.path)}"${defaultOpen ? " open" : ""}>
    <summary>
      <span class="cc-df-path">${word ? `<em>${esc(word)}</em> ` : ""}${esc(file.path)}${file.was ? ` <small>from ${esc(file.was)}</small>` : ""}</span>
      <span class="cc-df-count"><b class="add">+${file.added}</b> <b class="del">−${file.removed}</b>${mine.length ? ` <span class="cc-pill${flagged ? " warn" : ""}">${counted(mine.length, "comment")}</span>` : ""}</span>
    </summary>
    ${stale.length ? `<div class="cc-df-stale">${renderDiffNotes(stale, replies)}</div>` : ""}
    ${hunks || '<p class="cc-muted">Binary or truncated file.</p>'}
  </details>`;
}

export function renderDiffBlock(block: DiffBlock, diffs: DiffRow[]): string {
  const bundles: DiffRow[] = block.files?.length
    ? [{ id: block.id ?? "inline-diff", files: block.files, comments: block.comments }]
    : diffs.slice(0, 3);
  if (!bundles.length) return `<p class="cc-empty">No diffs available in this scope.</p>`;

  return bundles
    .map((diff) => {
      const comments = diff.comments ?? [];
      const replies = new Map<string, DiffComment[]>();
      for (const c of comments) {
        if (!c.reply_to) continue;
        const list = replies.get(c.reply_to) ?? [];
        list.push(c);
        replies.set(c.reply_to, list);
      }
      const added = diff.files.reduce((s, f) => s + f.added, 0);
      const removed = diff.files.reduce((s, f) => s + f.removed, 0);
      const firstFlagged = diff.files.findIndex((f) => comments.some((c) => c.path === f.path));
      const openIdx = firstFlagged >= 0 ? firstFlagged : 0;
      const head = `<div class="cc-df-head">${diff.title ? `<strong>${esc(diff.title)}</strong>` : ""}<span>${counted(diff.files.length + (diff.more ?? 0), "file")} changed</span><span class="cc-df-count"><b class="add">+${added}</b> <b class="del">−${removed}</b></span></div>`;
      const filesHtml = diff.files.map((f, i) => renderDiffFile(f, comments, replies, i === openIdx)).join("");
      return `<div class="cc-df" data-key="diff-${esc(diff.id)}">${head}${filesHtml}${diff.more ? `<p class="cc-muted">${counted(diff.more, "more file")} not shown.</p>` : ""}</div>`;
    })
    .join("");
}

export function renderRunBlock(block: RunBlock, runs: RunRow[]): string {
  const run = block.run ? runs.find((r) => r.id === block.run) : runs[0];
  if (!run) return `<p class="cc-empty">Run details are not in the live rows.</p>`;

  const tone = statusTone(run.status);
  const startMs = toMs(run.started);
  const endMs = toMs(run.finished);
  const durStr = startMs != null && endMs != null ? duration(endMs - startMs) : null;

  const answerHtml = run.result
    ? `<section class="cc-run-section"><span class="cc-eyebrow">Answer</span><div class="cc-prose">${prose(run.result)}</div></section>`
    : `<section class="cc-run-section"><span class="cc-eyebrow">Status</span><p class="cc-status-line tone-${tone}"><span class="cc-dot tone-${tone}"></span><strong>${esc(run.status)}</strong>${run.reason ? `<span>${esc(run.reason)}</span>` : ""}</p></section>`;

  const producedHtml = run.produced?.length
    ? `<section class="cc-run-section"><span class="cc-eyebrow">Produced</span><div class="cc-produced-list">${run.produced
        .map((rec, i) => {
          const href = safeHref(rec.url ?? rec.href);
          const title = href ? renderLink(href, rec.title) : `<strong>${esc(rec.title)}</strong>`;
          const body = rec.body
            ? `<details class="cc-fold-inline" data-key="prod-${esc(run.id)}-${i}"><summary>Read record</summary><div class="cc-prose">${prose(rec.body)}</div></details>`
            : "";
          return `<div class="cc-produced-row" data-key="pr-item-${esc(run.id)}-${i}"><div class="cc-produced-head">${rec.kind ? `<span class="cc-pill">${esc(rec.kind)}</span>` : ""}${title}${rec.path ? `<code class="cc-path-code">${esc(rec.path)}</code>` : ""}</div>${body}</div>`;
        })
        .join("")}</div></section>`
    : "";

  const hasSteps = Boolean(run.steps?.length || run.has_steps);
  let stepsHtml = "";
  if (hasSteps) {
    const stepList = run.steps?.length
      ? `<ol class="cc-run-steps">${run.steps
          .map((s, i) => {
            const ok = s.ok !== false;
            const summary = `<span class="cc-dot tone-${ok ? "good" : "bad"}"></span><code class="cc-step-tool">${esc(s.tool)}</code><span class="cc-step-arg">${esc(s.arg ?? "")}</span><span class="cc-step-meta">${s.duration_ms != null ? `${s.duration_ms}ms` : s.at != null ? clock(s.at) : ""}</span>`;
            if (s.input || s.output) {
              return `<li data-key="rstep-${esc(run.id)}-${esc(s.id ?? String(i))}"><details><summary>${summary}</summary><div class="cc-step-io">${s.input ? `<pre class="cc-pre"><code>${esc(s.input)}</code></pre>` : ""}${s.output ? `<pre class="cc-pre"><code>${esc(s.output)}</code></pre>` : ""}</div></details></li>`;
            }
            return `<li class="cc-step-plain" data-key="rstep-${esc(run.id)}-${esc(s.id ?? String(i))}">${summary}</li>`;
          })
          .join("")}</ol>`
      : '<p class="cc-muted">Loading tool activity…</p>';
    stepsHtml = `<section class="cc-run-section"><details class="cc-fold-inline" data-key="steps-${esc(run.id)}" data-cc-steps-run="${esc(run.id)}" data-cc-steps-loaded="${run.steps?.length ? "1" : "0"}"><summary>What it did${run.steps?.length ? ` <span class="cc-pill">${counted(run.steps.length, "step")}</span>` : ""}</summary>${stepList}</details></section>`;
  }

  const factPairs: Array<[string, string]> = [];
  if (run.dollars != null) factPairs.push(["Spend", money(run.dollars)]);
  if (run.model) factPairs.push(["Model", run.model]);
  if (run.host) factPairs.push(["Host", run.host]);
  if (durStr) factPairs.push(["Duration", durStr]);
  if (run.tokens) {
    for (const [k, n] of Object.entries(run.tokens)) {
      factPairs.push([`${k} tokens`, Number(n).toLocaleString("en-US")]);
    }
  }
  const factsHtml = factPairs.length
    ? `<section class="cc-run-section"><span class="cc-eyebrow">Facts</span><dl class="cc-facts-grid">${factPairs
        .map(([k, v]) => `<div class="cc-fact-box"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`)
        .join("")}</dl></section>`
    : "";

  return `<div class="cc-run" data-key="run-${esc(run.id)}">
    <div class="cc-run-top"><span class="cc-state-pill tone-${tone}">${esc(run.status)}</span><strong>${esc(run.role)}</strong>${run.title ? `<span class="cc-muted">${esc(run.title)}</span>` : ""}</div>
    ${answerHtml}
    ${producedHtml}
    ${stepsHtml}
    ${factsHtml}
  </div>`;
}
