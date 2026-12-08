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
  RunStep,
  TimelineBlock,
} from "../types.ts";
import { clock, counted, duration, esc, money, safeHref, statusTone, toMs } from "../lib/dom.ts";
import { inline, prose, renderLink, urlLabel } from "../lib/prose.ts";
import type { LoadedRunSteps } from "./index.ts";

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
  const landed = (metrics.landed_14d ?? []).map((n) => Number(n) || 0);
  const totalLanded = landed.reduce((a, b) => a + b, 0);
  const top = Math.max(1, ...landed);
  const points =
    landed.length > 1
      ? landed.map((n, i) => `${(i * (140 / (landed.length - 1))).toFixed(1)},${(34 - (n / top) * 30).toFixed(1)}`).join(" ")
      : "0,34 140,34";
  const done = Number(metrics.done) || 0;
  const total = Number(metrics.total) || 0;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  return `<div class="cc-metrics">
    <div class="cc-metric-tile cc-spark">
      <svg viewBox="0 0 140 36" preserveAspectRatio="none" aria-hidden="true"><polyline points="${points}"/></svg>
      <span>${totalLanded} landed in 14 days</span>
    </div>
    <div class="cc-metric-tile${metrics.decisions ? " warn" : ""}"><strong>${esc(metrics.decisions)}</strong><span>decisions waiting</span></div>
    <div class="cc-metric-tile${metrics.approvals ? " warn" : ""}"><strong>${esc(metrics.approvals)}</strong><span>PRs awaiting approval</span></div>
    <div class="cc-metric-tile${metrics.ready ? " good" : ""}"><strong>${esc(metrics.ready)}</strong><span>ready to land</span></div>
    <div class="cc-metric-tile cc-metric-done"><strong>${esc(metrics.done)}<small>/${esc(metrics.total)}</small></strong><span>done</span><i style="--done:${pct}%"></i></div>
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
          return `<tr class="cc-df-${esc(line.kind)}"><td class="cc-df-n">${esc(line.old ?? "")}</td><td class="cc-df-n">${esc(line.new ?? "")}</td><td class="cc-df-t"><span aria-hidden="true">${sign}</span>${esc(line.text)}</td></tr>${noteRow}`;
        })
        .join("");
      return `<div class="cc-df-hunk">${hunk.why ? `<p class="cc-df-why"><strong>Why:</strong> ${inline(hunk.why)}</p>` : ""}<div class="cc-df-sec">Line ${esc(hunk.new)}${hunk.section ? ` · ${esc(hunk.section)}` : ""}</div><div class="cc-df-scroll"><table class="cc-df-lines"><tbody>${rows}</tbody></table></div></div>`;
    })
    .join("");

  return `<details class="cc-df-file" data-key="df-${esc(file.path)}"${defaultOpen ? " open" : ""}>
    <summary>
      <span class="cc-df-path">${word ? `<em>${esc(word)}</em> ` : ""}${esc(file.path)}${file.was ? ` <small>from ${esc(file.was)}</small>` : ""}</span>
      <span class="cc-df-count"><b class="add">+${esc(file.added)}</b> <b class="del">−${esc(file.removed)}</b>${mine.length ? ` <span class="cc-pill${flagged ? " warn" : ""}">${counted(mine.length, "comment")}</span>` : ""}</span>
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
      const added = diff.files.reduce((s, f) => s + (Number(f.added) || 0), 0);
      const removed = diff.files.reduce((s, f) => s + (Number(f.removed) || 0), 0);
      const more = Number(diff.more) || 0;
      const firstFlagged = diff.files.findIndex((f) => comments.some((c) => c.path === f.path));
      const openIdx = firstFlagged >= 0 ? firstFlagged : 0;
      const head = `<div class="cc-df-head">${diff.title ? `<strong>${esc(diff.title)}</strong>` : ""}<span>${counted(diff.files.length + more, "file")} changed</span><span class="cc-df-count"><b class="add">+${added}</b> <b class="del">−${removed}</b></span></div>`;
      const filesHtml = diff.files.map((f, i) => renderDiffFile(f, comments, replies, i === openIdx)).join("");
      return `<div class="cc-df" data-key="diff-${esc(diff.id)}">${head}${filesHtml}${more ? `<p class="cc-muted">${counted(more, "more file")} not shown.</p>` : ""}</div>`;
    })
    .join("");
}

const STEP_ARG_MAX = 96;
const STEP_RESULT_MAX = 1200;

function clampStepArg(text: string): string {
  const oneLine = text.replace(/\s+/g, " ").trim();
  if (oneLine.length <= STEP_ARG_MAX) return oneLine;
  return `${oneLine.slice(0, STEP_ARG_MAX - 1)}…`;
}

function truncateStepResult(text: string): string {
  if (text.length <= STEP_RESULT_MAX) return text;
  return `${text.slice(0, STEP_RESULT_MAX)}\n… (${text.length - STEP_RESULT_MAX} more chars truncated)`;
}

function formatStepDuration(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  if (ms < 60_000) return `${(ms / 1000).toFixed(1)}s`;
  return duration(ms);
}

function formatStepTime(step: RunStep): string {
  const atStr = step.at != null ? clock(step.at) : "";
  const durStr = step.duration_ms != null ? formatStepDuration(step.duration_ms) : "";
  if (atStr && durStr) return `${atStr} · ${durStr}`;
  return atStr || durStr;
}

function resolveRun(block: RunBlock, runs: RunRow[]): RunRow | null {
  const bound = block.run ? runs.find((r) => r.id === block.run) : runs[0];
  const hasInline =
    block.result != null ||
    block.produced != null ||
    block.steps != null ||
    block.has_steps != null ||
    block.step_count != null ||
    block.dollars != null ||
    block.model != null ||
    block.tokens != null ||
    block.status != null ||
    block.role != null;
  if (!bound && !hasInline) return null;
  return {
    id: bound?.id ?? block.run ?? block.id ?? "run",
    role: bound?.role ?? block.role ?? "Run",
    title: bound?.title,
    model: bound?.model ?? block.model,
    host: bound?.host ?? block.host,
    about: bound?.about ?? block.about,
    attach: bound?.attach ?? block.attach,
    status: bound?.status ?? block.status ?? (block.result ? "done" : "working"),
    reason: bound?.reason ?? block.reason,
    progress: bound?.progress ?? block.progress,
    started: bound?.started ?? block.started,
    finished: bound?.finished ?? block.finished,
    dollars: bound?.dollars ?? block.dollars,
    tokens: bound?.tokens ?? block.tokens,
    result: bound?.result ?? block.result,
    produced: bound?.produced ?? block.produced,
    steps: bound?.steps ?? block.steps,
    has_steps: bound?.has_steps ?? block.has_steps,
    step_count: bound?.step_count ?? block.step_count,
    href: bound?.href,
  };
}

export function renderRunBlock(
  block: RunBlock,
  runs: RunRow[],
  now: number,
  runSteps: Map<string, LoadedRunSteps>,
  hasStepsLoader: boolean,
): string {
  const run = resolveRun(block, runs);
  if (!run) return `<p class="cc-empty">Run details are not in the live rows.</p>`;

  const tone = statusTone(run.status);
  const startMs = toMs(run.started);
  const endMs = toMs(run.finished);
  const isLive = tone === "working";
  const durStr =
    startMs != null && (endMs != null || isLive) ? duration((endMs ?? now) - startMs) : null;

  const answerHtml = run.result
    ? `<section class="cc-run-section" data-run-section="answer"><details class="cc-run-answer" data-key="answer-${esc(run.id)}" open><summary class="cc-eyebrow">Answer</summary><div class="cc-prose">${prose(run.result)}</div></details></section>`
    : `<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Status</span><p class="cc-status-line tone-${tone}"><span class="cc-dot tone-${tone}"></span><strong>${esc(run.status)}</strong>${run.progress || run.reason ? `<span>${esc(run.progress ?? run.reason)}</span>` : ""}</p></section>`;

  const producedHtml = run.produced?.length
    ? `<section class="cc-run-section" data-run-section="produced"><span class="cc-eyebrow">Produced</span><div class="cc-produced-list">${run.produced
        .map((rec, i) => {
          const internalHref = safeHref(rec.href);
          const externalHref = safeHref(rec.url);
          const primaryHref = internalHref ?? externalHref;
          const title = primaryHref ? renderLink(primaryHref, rec.title) : `<strong>${esc(rec.title)}</strong>`;
          const externalLabel = externalHref ? urlLabel(externalHref) : "";
          const prLink =
            externalHref && (internalHref || (externalLabel && externalLabel !== rec.title))
              ? renderLink(externalHref, externalLabel, "cc-subtle-link")
              : "";
          const body = rec.body
            ? `<details class="cc-fold-inline" data-key="prod-${esc(run.id)}-${i}"><summary>Read record</summary><div class="cc-prose">${prose(rec.body)}</div></details>`
            : "";
          return `<div class="cc-produced-row" data-key="pr-item-${esc(run.id)}-${i}"><div class="cc-produced-head">${rec.kind ? `<span class="cc-pill">${esc(rec.kind)}</span>` : ""}${title}${prLink}${rec.path ? `<code class="cc-path-code">${esc(rec.path)}</code>` : ""}</div>${body}</div>`;
        })
        .join("")}</div></section>`
    : "";

  const loaded = runSteps.get(run.id);
  const steps = loaded && (loaded.status === "loaded" || loaded.steps.length > 0) ? loaded.steps : run.steps;
  const hasSteps = Boolean(
    steps?.length ||
      loaded ||
      run.has_steps === true ||
      (run.step_count != null && run.step_count > 0) ||
      (hasStepsLoader && run.has_steps !== false),
  );
  let stepsHtml = "";
  if (hasSteps) {
    const stepsLoadedAttr =
      loaded?.status === "loaded" || Boolean(run.steps?.length)
        ? "1"
        : loaded?.status === "loading"
          ? "loading"
          : "0";
    const stepCount = steps?.length ?? (run.step_count != null ? Number(run.step_count) || 0 : undefined);
    let stepBody: string;
    if (loaded?.status === "error" && !loaded.steps.length) {
      stepBody = `<p class="cc-error">${esc(loaded.error ?? "Failed to load tool calls.")}</p>`;
    } else if (loaded?.status === "loading" && !loaded.steps.length) {
      stepBody = '<p class="cc-muted">Loading tool calls…</p>';
    } else if (steps != null) {
      if (!steps.length) {
        stepBody = '<p class="cc-muted">No tool calls recorded.</p>';
      } else {
        const itemsHtml = steps
          .map((s, i) => {
            const ok = s.ok !== false;
            const statusText = ok ? "ok" : "error";
            const argText = clampStepArg(s.arg ?? "");
            const timeText = formatStepTime(s);
            const summary = `<span class="cc-dot tone-${ok ? "good" : "bad"}" aria-hidden="true"></span><code class="cc-step-tool">${esc(s.tool)}</code><span class="cc-step-arg">${esc(argText)}</span><span class="cc-step-status tone-${ok ? "good" : "bad"}">${statusText}</span>${timeText ? `<span class="cc-step-meta">${esc(timeText)}</span>` : ""}`;
            const key = `rstep-${esc(run.id)}-${esc(s.id ?? String(i))}`;
            if (s.input || s.output) {
              const inputHtml = s.input
                ? `<div class="cc-step-block"><span class="cc-eyebrow">Input</span><pre class="cc-pre"><code>${esc(s.input)}</code></pre></div>`
                : "";
              const outputHtml = s.output
                ? `<div class="cc-step-block"><span class="cc-eyebrow">Result</span><pre class="cc-pre"><code>${esc(truncateStepResult(s.output))}</code></pre></div>`
                : "";
              return `<li data-key="${key}"><details><summary>${summary}</summary><div class="cc-step-io">${inputHtml}${outputHtml}</div></details></li>`;
            }
            return `<li class="cc-step-plain" data-key="${key}">${summary}</li>`;
          })
          .join("");
        const moreBtn =
          loaded?.status === "loading"
            ? '<div class="cc-steps-more"><button type="button" class="cc-btn" disabled>Loading more calls…</button></div>'
            : loaded?.next != null
              ? `<div class="cc-steps-more"><button type="button" class="cc-btn" data-cc-more-steps="${esc(run.id)}" data-after="${esc(loaded.next)}">Load more calls</button></div>`
              : "";
        const errHtml =
          loaded?.status === "error"
            ? `<p class="cc-error">${esc(loaded.error ?? "Failed to load more tool calls.")}</p>`
            : "";
        stepBody = `<ol class="cc-run-steps">${itemsHtml}</ol>${moreBtn}${errHtml}`;
      }
    } else {
      stepBody = '<p class="cc-muted">Open to load tool calls.</p>';
    }
    const countPill =
      stepCount != null && (steps != null || stepCount > 0)
        ? ` <span class="cc-pill">${counted(stepCount, "call")}</span>`
        : "";
    stepsHtml = `<section class="cc-run-section" data-run-section="steps"><details class="cc-fold-inline cc-run-transcript" data-key="steps-${esc(run.id)}" data-cc-steps-run="${esc(run.id)}" data-cc-steps-loaded="${stepsLoadedAttr}"><summary>What it did${countPill}</summary>${stepBody}</details></section>`;
  }

  const factPairs: Array<[string, string]> = [];
  if (run.dollars != null) factPairs.push(["Spend", money(run.dollars)]);
  if (run.model) factPairs.push(["Model", run.model]);
  if (durStr) factPairs.push(["Duration", durStr]);
  if (run.host) factPairs.push(["Host", run.host]);
  if (run.about) factPairs.push(["For", run.about]);
  if (run.attach) factPairs.push(["Attach", run.attach]);
  if (run.tokens) {
    for (const [k, n] of Object.entries(run.tokens)) {
      factPairs.push([`${k} tokens`, Number(n).toLocaleString("en-US")]);
    }
  }
  const factsHtml = factPairs.length
    ? `<section class="cc-run-section" data-run-section="facts"><span class="cc-eyebrow">Facts</span><dl class="cc-facts-grid">${factPairs
        .map(([k, v]) => `<div class="cc-fact-box"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`)
        .join("")}</dl></section>`
    : "";

  const topTitle = run.title && run.title !== block.title ? run.title : "";

  return `<div class="cc-run" data-key="run-${esc(run.id)}">
    <div class="cc-run-top"><span class="cc-state-pill tone-${tone}">${esc(run.status)}</span><strong>${esc(run.role)}</strong>${topTitle ? `<span class="cc-muted">${esc(topTitle)}</span>` : ""}</div>
    ${answerHtml}
    ${producedHtml}
    ${stepsHtml}
    ${factsHtml}
  </div>`;
}
