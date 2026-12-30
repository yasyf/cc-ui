import type {
  CodeHighlighter,
  DiffBlock,
  DiffComment,
  DiffFile,
  DiffRow,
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

const ISO_DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

function timelineDateOnlyMs(raw: number | string): number | null {
  if (typeof raw !== "string") return null;
  const m = raw.trim().match(ISO_DATE_ONLY);
  if (!m) return null;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

function formatTimelineAt(raw: number | string, multiDay: boolean, multiYear: boolean): string {
  const dateOnly = timelineDateOnlyMs(raw);
  if (dateOnly != null) {
    return new Date(dateOnly).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      ...(multiYear ? { year: "numeric" } : {}),
      timeZone: "UTC",
    });
  }
  const ms = toMs(raw);
  if (ms == null) return String(raw);
  if (multiDay) {
    const d = new Date(ms);
    return `${d.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      ...(multiYear ? { year: "numeric" } : {}),
    })}, ${clock(ms)}`;
  }
  return clock(ms);
}

export function renderTimelineBlock(block: TimelineBlock, moments: MomentRow[]): string {
  const entries =
    !moments.length && block.events?.length
      ? block.events.map((e, i) => ({
          id: `ev-${i}`,
          at: e.at,
          kind: e.kind ?? "",
          text: e.text,
          detail: e.detail,
          tone: e.tone,
          url: e.url,
          href: e.href,
        }))
      : moments.map((m) => ({
          id: m.id,
          at: m.at,
          kind: m.kind,
          text: m.text,
          detail: m.detail,
          tone: undefined,
          url: m.url,
          href: m.href,
        }));
  const shown = entries.slice(0, block.limit ?? 12);
  if (!shown.length) return `<p class="cc-empty">No recent activity in this scope.</p>`;
  const days = new Set<string>();
  const years = new Set<number>();
  for (const e of shown) {
    const dateOnly = timelineDateOnlyMs(e.at);
    if (dateOnly != null) {
      const d = new Date(dateOnly);
      days.add(`${d.getUTCFullYear()}-${d.getUTCMonth()}-${d.getUTCDate()}`);
      years.add(d.getUTCFullYear());
      continue;
    }
    const ms = toMs(e.at);
    if (ms != null) {
      const d = new Date(ms);
      days.add(`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`);
      years.add(d.getFullYear());
    }
  }
  const multiDay = days.size > 1;
  const multiYear = years.size > 1;
  const rows = shown
    .map((m, i) => {
      const key = m.id ?? `${m.at}:${m.kind}:${i}`;
      const verb = m.kind ? (MOMENT_LABELS[m.kind] ?? m.kind) : "";
      const href = safeHref(m.href ?? m.url);
      const body = href ? renderLink(href, m.text) : inline(m.text);
      const toneCls = m.tone ? ` class="tone-${esc(m.tone)}"` : "";
      const lead = verb ? `<strong>${esc(verb)}</strong> ` : "";
      const detail = m.detail ? `<span class="cc-muted">${inline(m.detail)}</span> ` : "";
      return `<li data-key="mom-${esc(key)}"${toneCls}><time>${esc(formatTimelineAt(m.at, multiDay, multiYear))}</time><p>${lead}${detail}${body}</p></li>`;
    })
    .join("");
  return `<ol class="cc-timeline">${rows}</ol>`;
}

function renderDiffNotes(notes: DiffComment[], replies: Map<string, DiffComment[]>): string {
  return notes
    .map((c) => {
      const who = c.mine ? "You" : c.bot ? `${c.author.replace(/\[bot\]$/, "")} (bot)` : c.author;
      const cls = c.mine ? " mine" : c.bot ? " bot" : "";
      const linkHtml = c.url ? ` ${renderLink(c.url, "on GitHub", "cc-subtle-link")}` : "";
      const kids = renderDiffNotes(replies.get(c.id) ?? [], replies);
      return `<div class="cc-df-note${cls}"><strong>${esc(who)}</strong>${linkHtml}<div class="cc-prose">${prose(c.body)}</div>${kids}</div>`;
    })
    .join("");
}

function renderDiffFile(file: DiffFile, comments: DiffComment[], replies: Map<string, DiffComment[]>, defaultOpen: boolean): string {
  const notes = comments.filter((c) => c.path === file.path && !c.reply_to);
  const placed = new Map<string, DiffComment[]>();
  for (const c of notes) {
    if (c.line != null) {
      const k = `${c.side ?? "RIGHT"}:${c.line}`;
      const list = placed.get(k) ?? [];
      list.push(c);
      placed.set(k, list);
    }
  }
  const stale = notes.filter((c) => c.line == null);
  const flagged = notes.some((c) => c.bot || c.mine);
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
      <span class="cc-df-count"><b class="add">+${esc(file.added)}</b> <b class="del">−${esc(file.removed)}</b>${notes.length ? ` <span class="cc-pill${flagged ? " warn" : ""}">${counted(notes.length, "comment")}</span>` : ""}</span>
    </summary>
    ${stale.length ? `<div class="cc-df-stale">${renderDiffNotes(stale, replies)}</div>` : ""}
    ${hunks || '<p class="cc-muted">Binary or truncated file.</p>'}
  </details>`;
}

export function renderDiffBlock(block: DiffBlock, diffs: DiffRow[]): string {
  const bundles: DiffRow[] = block.files?.length
    ? [{ id: block.id ?? "inline-diff", files: block.files, comments: block.comments }]
    : diffs;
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

const TOOL_VERBS: Record<string, [string, string]> = {
  read: ["Read", "Read file"],
  "read file": ["Read", "Read file"],
  "code read": ["Read", "Read file"],
  "file read": ["Read", "Read file"],
  view: ["Read", "Read file"],
  edit: ["Edited", "Edited file"],
  "edit file": ["Edited", "Edited file"],
  "str replace": ["Edited", "Edited file"],
  "code edit": ["Edited", "Edited file"],
  "code replace": ["Edited", "Edited file"],
  patch: ["Edited", "Edited file"],
  "apply patch": ["Edited", "Edited file"],
  "multi edit": ["Edited", "Edited file"],
  write: ["Wrote", "Wrote file"],
  "write file": ["Wrote", "Wrote file"],
  "create file": ["Wrote", "Wrote file"],
  delete: ["Deleted", "Deleted file"],
  "delete file": ["Deleted", "Deleted file"],
  remove: ["Deleted", "Deleted file"],
  shell: ["Ran", "Ran command"],
  bash: ["Ran", "Ran command"],
  exec: ["Ran", "Ran command"],
  execute: ["Ran", "Ran command"],
  run: ["Ran", "Ran command"],
  "run command": ["Ran", "Ran command"],
  terminal: ["Ran", "Ran command"],
  grep: ["Searched", "Searched code"],
  search: ["Searched", "Searched code"],
  "code grep": ["Searched", "Searched code"],
  "code search": ["Searched", "Searched code"],
  "text search": ["Searched", "Searched code"],
  "search files": ["Searched", "Searched code"],
  glob: ["Listed", "Listed files"],
  find: ["Listed", "Listed files"],
  "find files": ["Listed", "Listed files"],
  "repo find": ["Listed", "Listed files"],
  "list files": ["Listed", "Listed files"],
  "web search": ["Searched the web for", "Searched the web"],
  "web fetch": ["Fetched", "Fetched page"],
  "web read": ["Fetched", "Fetched page"],
  fetch: ["Fetched", "Fetched page"],
  agent: ["Delegated", "Delegated task"],
  task: ["Delegated", "Delegated task"],
  "todo write": ["Updated tasks", "Updated tasks"],
  "task create": ["Created task", "Created task"],
  "task update": ["Updated task", "Updated task"],
};

const STEP_ARG_KEYS = ["path", "file_path", "command", "pattern", "query", "url", "prompt", "title"] as const;

function clampStepArg(text: string): string {
  const oneLine = text.replace(/\s+/g, " ").trim();
  if (oneLine.length <= STEP_ARG_MAX) return oneLine;
  return `${oneLine.slice(0, STEP_ARG_MAX - 1)}…`;
}

function parseStepInput(input: string | undefined): Record<string, unknown> | null {
  if (!input || !input.trimStart().startsWith("{")) return null;
  try {
    const parsed: unknown = JSON.parse(input);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

function normalizeToolName(tool: string): string {
  const stripped = tool
    .replace(/^mcp__[^_]+(?:_[^_]+)*__/, "")
    .replace(/^ccx[_-]/i, "");
  return stripped
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[._/-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function stepNarration(step: RunStep): string {
  if (step.description?.trim()) return clampStepArg(step.description);
  const parsed = parseStepInput(step.input);
  const inputDesc = typeof parsed?.description === "string" ? parsed.description.trim() : "";
  if (inputDesc) return clampStepArg(inputDesc);

  let arg = step.arg?.trim() ?? "";
  if (arg && /^[\[{]/.test(arg)) arg = "";
  if (!arg && parsed) {
    for (const k of STEP_ARG_KEYS) {
      const val = parsed[k];
      if (typeof val === "string" && val.trim()) {
        arg = val.trim();
        break;
      }
    }
  }
  const normalized = normalizeToolName(step.tool);
  const mapped = TOOL_VERBS[normalized];
  const shortArg = arg ? clampStepArg(arg) : "";
  if (mapped) {
    return shortArg ? `${mapped[0]} ${shortArg}` : mapped[1];
  }
  const plain = normalized ? `${normalized[0]!.toUpperCase()}${normalized.slice(1)}` : step.tool;
  return shortArg ? `${plain}: ${shortArg}` : plain;
}

function jobVerdict(run: RunRow): string {
  const lines = (run.result ?? "")
    .replace(/\r/g, "")
    .split("\n")
    .map((line) => line.replace(/^[=\-\s]+|[=\-\s]+$/g, "").trim())
    .filter(Boolean);
  const last = lines[lines.length - 1];
  if (last) return clampStepArg(last);
  return run.reason ? clampStepArg(run.reason) : "";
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
  codeHighlighter?: CodeHighlighter | null,
): string {
  const run = resolveRun(block, runs);
  if (!run) return `<p class="cc-empty">Run details are not in the live rows.</p>`;

  const proseOpts = codeHighlighter ? { codeHighlighter } : undefined;
  const tone = statusTone(run.status);
  const startMs = toMs(run.started);
  const endMs = toMs(run.finished);
  const isLive = tone === "working";
  const durStr =
    startMs != null && (endMs != null || isLive) ? duration((endMs ?? now) - startMs) : null;

  const isJob = run.role.toLowerCase() === "job";
  let answerHtml: string;
  if (run.result && isJob) {
    const verdict = jobVerdict(run);
    const lineCount = run.result.replace(/\r/g, "").replace(/\n$/, "").split("\n").length;
    const verdictSpan =
      verdict && verdict.toLowerCase() !== run.status.toLowerCase() ? `<span>${esc(verdict)}</span>` : "";
    answerHtml = `<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Result</span><p class="cc-status-line tone-${tone}"><span class="cc-dot tone-${tone}" aria-hidden="true"></span><strong>${esc(run.status)}</strong>${verdictSpan}</p><details class="cc-fold-inline cc-run-output" data-key="output-${esc(run.id)}"><summary>Output <span class="cc-pill">${counted(lineCount, "line")}</span></summary><pre class="cc-pre"><code>${esc(run.result)}</code></pre></details></section>`;
  } else if (run.result) {
    answerHtml = `<section class="cc-run-section" data-run-section="answer"><details class="cc-run-answer" data-key="answer-${esc(run.id)}" open><summary class="cc-eyebrow">Answer</summary><div class="cc-prose">${prose(run.result, proseOpts)}</div></details></section>`;
  } else {
    answerHtml = `<section class="cc-run-section" data-run-section="answer"><span class="cc-eyebrow">Status</span><p class="cc-status-line tone-${tone}"><span class="cc-dot tone-${tone}" aria-hidden="true"></span><strong>${esc(run.status)}</strong>${run.progress || run.reason ? `<span>${esc(run.progress ?? run.reason)}</span>` : ""}</p></section>`;
  }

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
            ? `<details class="cc-fold-inline" data-key="prod-${esc(run.id)}-${i}"><summary>Read record</summary><div class="cc-prose">${prose(rec.body, proseOpts)}</div></details>`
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
        stepBody = isLive ? '<p class="cc-muted">No tool calls yet.</p>' : '<p class="cc-muted">No tool calls recorded.</p>';
      } else {
        const itemsHtml = steps
          .map((s, i) => {
            const ok = s.ok !== false;
            const narration = stepNarration(s);
            const timeText = formatStepTime(s);
            const statusBadge = ok ? "" : '<span class="cc-step-status tone-bad">failed</span>';
            const summary = `<span class="cc-dot tone-${ok ? "good" : "bad"}" aria-hidden="true"></span><span class="cc-step-text">${esc(narration)}</span>${statusBadge}${timeText ? `<span class="cc-step-meta">${esc(timeText)}</span>` : ""}`;
            const key = `rstep-${esc(run.id)}-${esc(s.id ?? String(i))}`;
            if (s.input || s.output) {
              const inputHtml = s.input
                ? `<div class="cc-step-block"><span class="cc-eyebrow">Input</span><pre class="cc-pre"><code>${esc(s.input)}</code></pre></div>`
                : "";
              const outputHtml = s.output
                ? `<div class="cc-step-block"><span class="cc-eyebrow">Result</span><pre class="cc-pre"><code>${esc(truncateStepResult(s.output))}</code></pre></div>`
                : "";
              return `<li data-key="${key}"><details><summary>${summary}</summary><div class="cc-step-io"><div class="cc-step-tool-meta"><code class="cc-step-tool">${esc(s.tool)}</code></div>${inputHtml}${outputHtml}</div></details></li>`;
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
        ? ` <span class="cc-pill">${loaded?.next != null ? `First ${counted(stepCount, "call")}` : counted(stepCount, "call")}</span>`
        : "";
    stepsHtml = `<section class="cc-run-section" data-run-section="steps"><details class="cc-fold-inline cc-run-transcript" data-key="steps-${esc(run.id)}" data-cc-steps-run="${esc(run.id)}" data-cc-steps-loaded="${stepsLoadedAttr}"${isLive ? ' data-cc-steps-live="1"' : ""}><summary>What it did${countPill}</summary>${stepBody}</details></section>`;
  }

  const factPairs: Array<[string, string]> = [];
  if (run.dollars != null) factPairs.push(["Spend", money(run.dollars)]);
  if (run.model) factPairs.push(["Model", run.model]);
  if (durStr) factPairs.push(["Duration", durStr]);
  if (run.host) factPairs.push(["Host", run.host]);
  if (run.about) factPairs.push(["For", run.about]);

  const tokenEntries = run.tokens ? Object.entries(run.tokens) : [];
  const detailParts: string[] = [];
  if (run.attach) {
    detailParts.push(`<div class="cc-step-block"><span class="cc-eyebrow">Attach</span><pre class="cc-pre"><code>${esc(run.attach)}</code></pre></div>`);
  }
  if (tokenEntries.length) {
    detailParts.push(
      `<dl class="cc-facts-grid">${tokenEntries
        .map(([k, n]) => `<div class="cc-fact-box"><dt>${esc(`${k} tokens`)}</dt><dd>${esc(Number(n).toLocaleString("en-US"))}</dd></div>`)
        .join("")}</dl>`,
    );
  }
  const detailsHtml = detailParts.length
    ? `<details class="cc-fold-inline cc-run-details" data-key="details-${esc(run.id)}"><summary>Details</summary><div class="cc-run-details-body">${detailParts.join("")}</div></details>`
    : "";

  const factsHtml =
    factPairs.length || detailsHtml
      ? `<section class="cc-run-section" data-run-section="facts">${
          factPairs.length
            ? `<span class="cc-eyebrow">Facts</span><dl class="cc-facts-grid">${factPairs
                .map(([k, v]) => `<div class="cc-fact-box"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`)
                .join("")}</dl>`
            : ""
        }${detailsHtml}</section>`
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
