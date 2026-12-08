import type { TaskRow, TasksBlock } from "../types.ts";
import { clock, counted, duration, esc, money, safeHref, statusTone, toMs } from "../lib/dom.ts";

function renderRing(done: number, total: number): string {
  const r = 20;
  const c = 2 * Math.PI * r;
  const filled = total > 0 ? (done / total) * c : 0;
  return `<figure class="cc-ring" role="img" aria-label="${esc(`${done} of ${total} tasks done`)}"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="${r}"/><circle class="done" cx="26" cy="26" r="${r}" stroke-dasharray="${filled.toFixed(1)} ${c.toFixed(1)}"/></svg><figcaption><strong>${done}</strong><span>/${total}</span></figcaption></figure>`;
}

function renderTaskRow(
  task: TaskRow,
  axisStart: number,
  axisSpan: number,
  nowMs: number,
  showRole: boolean,
): string {
  const tone = statusTone(task.state);
  const queuedMs = toMs(task.queued);
  const startedMs = toMs(task.started);
  const finishedMs = toMs(task.finished);
  const isWorking = task.state.toLowerCase() === "working" || task.state.toLowerCase() === "running";
  const barStart = startedMs ?? queuedMs ?? axisStart;
  const barEnd = finishedMs ?? (isWorking ? nowMs : startedMs ?? barStart);
  const clampedStart = Math.max(axisStart, Math.min(axisStart + axisSpan, barStart));
  const clampedEnd = Math.max(clampedStart, Math.min(axisStart + axisSpan, barEnd));

  const leftPct = ((clampedStart - axisStart) / axisSpan) * 100;
  const widthPct = Math.max(2, ((clampedEnd - clampedStart) / axisSpan) * 100);
  const durMs = Math.max(0, barEnd - barStart);
  const durLabel = startedMs != null ? duration(durMs) : "queued";

  let queueSeg = "";
  if (queuedMs != null && startedMs != null && startedMs > queuedMs) {
    const qStart = Math.max(axisStart, queuedMs);
    const qLeft = ((qStart - axisStart) / axisSpan) * 100;
    const qWidth = Math.max(1, ((clampedStart - qStart) / axisSpan) * 100);
    queueSeg = `<span class="cc-task-qbar" style="left:${qLeft.toFixed(2)}%;width:${qWidth.toFixed(2)}%" title="Queued ${esc(duration(startedMs - queuedMs))}"></span>`;
  }

  const href = safeHref(task.href);
  const titleHtml = href
    ? `<button type="button" class="cc-link cc-task-title" data-cc-open="${esc(href)}">${esc(task.title)}</button>`
    : `<span class="cc-task-title">${esc(task.title)}</span>`;

  const roleHtml = showRole ? `<span class="cc-task-role">${esc(task.role)}</span>` : "";
  const costHtml = task.dollars != null ? money(task.dollars) : "—";

  let recordHtml = '<span class="cc-muted">—</span>';
  if (task.record) {
    const recHref = safeHref(task.record.url ?? task.record.href);
    const kindPrefix = task.record.kind ? `<em class="cc-rec-kind">${esc(task.record.kind)}</em>` : "";
    recordHtml = recHref
      ? `<button type="button" class="cc-link cc-task-rec" data-cc-open="${esc(recHref)}">${kindPrefix}<span>${esc(task.record.title)}</span></button>`
      : `<span class="cc-task-rec">${kindPrefix}<span>${esc(task.record.title)}</span></span>`;
  }

  const note = task.reason || task.progress;
  const noteHtml = note ? `<div class="cc-task-note tone-${tone}">${esc(note)}</div>` : "";
  const attemptsHtml = task.attempts?.length
    ? `<details class="cc-task-attempts" data-key="attempts-${esc(task.id)}"><summary>${counted(task.attempts.length, "earlier attempt")}</summary><ul>${task.attempts
        .map(
          (a) =>
            `<li><span class="cc-dot tone-bad" aria-hidden="true"></span><strong>${esc(a.role)}</strong><span>${esc(a.reason ?? a.status)}</span></li>`,
        )
        .join("")}</ul></details>`
    : "";

  const timeRange =
    startedMs != null
      ? `${clock(startedMs)}–${finishedMs != null ? clock(finishedMs) : "now"}`
      : queuedMs != null
        ? `queued ${clock(queuedMs)}`
        : "";

  return `<div class="cc-task-row" data-key="task-${esc(task.id)}" data-state="${esc(task.state)}">
    <div class="cc-task-main">
      <div class="cc-task-head">
        <span class="cc-dot tone-${tone}" aria-hidden="true"></span>
        ${titleHtml}
      </div>
      <div class="cc-task-sub">
        ${roleHtml}
        <span class="cc-state-pill tone-${tone}">${esc(task.state)}</span>
        <span class="cc-task-mobile-meta">${esc(durLabel)} · ${esc(costHtml)}</span>
      </div>
      ${noteHtml}
      ${attemptsHtml}
    </div>
    <div class="cc-task-bar-col" title="${esc(`${timeRange} (${durLabel})`)}">
      <div class="cc-task-track">
        ${queueSeg}
        <span class="cc-task-bar tone-${tone}${isWorking ? " live" : ""}" style="left:${leftPct.toFixed(2)}%;width:${widthPct.toFixed(2)}%"></span>
      </div>
      <span class="cc-task-dur">${esc(durLabel)}</span>
    </div>
    <div class="cc-task-cost">${esc(costHtml)}</div>
    <div class="cc-task-record${task.record ? "" : " empty"}">${recordHtml}</div>
  </div>`;
}

export function renderTasksBlock(block: TasksBlock, tasks: TaskRow[], nowMs: number): string {
  if (!tasks.length) {
    return `<p class="cc-empty">No tasks in this scope yet.</p>`;
  }

  const done = tasks.filter((t) => statusTone(t.state) === "good").length;
  const working = tasks.filter((t) => statusTone(t.state) === "working").length;
  const held = tasks.filter((t) => statusTone(t.state) === "warn").length;
  const failed = tasks.filter((t) => statusTone(t.state) === "bad").length;
  const totalDollars = tasks.reduce((sum, t) => sum + (t.dollars ?? 0), 0);

  const starts: number[] = [];
  const ends: number[] = [];
  for (const t of tasks) {
    const q = toMs(t.queued);
    const s = toMs(t.started);
    const f = toMs(t.finished);
    if (q != null) starts.push(q);
    if (s != null) starts.push(s);
    if (f != null) ends.push(f);
    else if (statusTone(t.state) === "working") ends.push(nowMs);
    else if (s != null) ends.push(s);
  }
  const axisStart = starts.length ? Math.min(...starts) : nowMs - 60_000;
  const rawEnd = ends.length ? Math.max(...ends) : nowMs;
  const axisSpan = Math.max(60_000, rawEnd - axisStart);
  const axisEnd = axisStart + axisSpan;

  const ticks = [0, 0.333, 0.666, 1].map((frac, i) => {
    const at = axisStart + axisSpan * frac;
    const label = i === 3 && working > 0 && Math.abs(axisEnd - nowMs) < 5_000 ? "now" : clock(at);
    return `<span>${esc(label)}</span>`;
  });

  const summaryBits = [
    `<span class="cc-stat"><strong>${esc(money(totalDollars))}</strong><small>total spend</small></span>`,
    `<span class="cc-stat"><strong>${esc(duration(axisEnd - axisStart))}</strong><small>elapsed</small></span>`,
    working ? `<span class="cc-stat tone-working"><strong>${working}</strong><small>working</small></span>` : "",
    held ? `<span class="cc-stat tone-warn"><strong>${held}</strong><small>held</small></span>` : "",
    failed ? `<span class="cc-stat tone-bad"><strong>${failed}</strong><small>failed</small></span>` : "",
  ]
    .filter(Boolean)
    .join("");

  const roles = Array.from(new Set(tasks.map((t) => t.role)));
  const useLanes = (block.groupByRole ?? true) && roles.length > 1;

  const axisHeader = `<div class="cc-tasks-axis-head">
    <span>Task</span>
    <div class="cc-axis-ticks">${ticks.join("")}</div>
    <span class="cc-col-right">Spend</span>
    <span>Produced</span>
  </div>`;

  let body: string;
  if (useLanes) {
    body = roles
      .map((role) => {
        const members = tasks.filter((t) => t.role === role);
        const laneDone = members.filter((t) => statusTone(t.state) === "good").length;
        const rows = members.map((t) => renderTaskRow(t, axisStart, axisSpan, nowMs, false)).join("");
        return `<div class="cc-swimlane" data-key="lane-${esc(role)}"><div class="cc-swimlane-head"><strong>${esc(role)}</strong><span>${laneDone}/${members.length} done</span></div>${rows}</div>`;
      })
      .join("");
  } else {
    body = tasks.map((t) => renderTaskRow(t, axisStart, axisSpan, nowMs, true)).join("");
  }

  return `<div class="cc-tasks">
    <div class="cc-tasks-summary">${renderRing(done, tasks.length)}<div class="cc-tasks-stats">${summaryBits}</div></div>
    ${axisHeader}
    <div class="cc-tasks-body">${body}</div>
  </div>`;
}
