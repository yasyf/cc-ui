import type { InlineTask, TaskRow, TasksBlock } from "../types.ts";
import { clock, counted, duration, esc, money, safeHref, statusTone, toMs } from "../lib/dom.ts";
import { inline, renderLink } from "../lib/prose.ts";

const FOLD_THRESHOLD = 8;
const VISIBLE_FINISHED = 3;

function isStopped(state: string): boolean {
  const s = state.toLowerCase();
  return s === "stopped" || s === "cancelled" || s === "canceled";
}

function isSkipped(state: string): boolean {
  return state.toLowerCase() === "skipped";
}

function isInactive(state: string): boolean {
  return isStopped(state) || isSkipped(state);
}

function isFinished(state: string): boolean {
  return statusTone(state) === "good" || isInactive(state);
}

function finishedAt(task: TaskRow): number | null {
  return toMs(task.finished) ?? toMs(task.started) ?? toMs(task.queued);
}

function dayKey(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function clockWithDay(ms: number): string {
  const date = new Date(ms).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
  return `${date}, ${clock(ms)}`;
}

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
  multiDay: boolean,
): string {
  const tone = statusTone(task.state);
  const queuedMs = toMs(task.queued);
  const startedMs = toMs(task.started);
  const finishedMs = toMs(task.finished);
  const isWorking = tone === "working";
  const finishedRow = isFinished(task.state);
  const barStart = startedMs ?? (finishedRow ? (finishedMs ?? queuedMs ?? axisStart) : (queuedMs ?? axisStart));
  const barEnd = finishedMs ?? (isWorking ? nowMs : startedMs ?? barStart);
  const clampedStart = Math.max(axisStart, Math.min(axisStart + axisSpan, barStart));
  const clampedEnd = Math.max(clampedStart, Math.min(axisStart + axisSpan, barEnd));

  const leftPct = ((clampedStart - axisStart) / axisSpan) * 100;
  const widthPct = Math.max(2, ((clampedEnd - clampedStart) / axisSpan) * 100);
  const durMs = Math.max(0, barEnd - barStart);
  const durLabel = finishedRow
    ? startedMs != null && finishedMs != null
      ? duration(Math.max(0, finishedMs - startedMs))
      : ""
    : startedMs != null
      ? duration(durMs)
      : "queued";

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
  const costHtml = task.dollars != null && task.dollars > 0 ? money(task.dollars) : "";
  const mobileMeta = [durLabel, costHtml].filter(Boolean).join(" · ");
  const mobileMetaHtml = mobileMeta ? `<span class="cc-task-mobile-meta">${esc(mobileMeta)}</span>` : "";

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

  const fmt = (ms: number) => (multiDay ? clockWithDay(ms) : clock(ms));
  const timeRange =
    startedMs != null
      ? finishedMs != null
        ? multiDay && dayKey(startedMs) === dayKey(finishedMs)
          ? `${clockWithDay(startedMs)}–${clock(finishedMs)}`
          : `${fmt(startedMs)}–${fmt(finishedMs)}`
        : finishedRow
          ? fmt(startedMs)
          : `${fmt(startedMs)}–now`
      : !finishedRow && queuedMs != null
        ? `queued ${fmt(queuedMs)}`
        : "";
  const barTitle = timeRange && durLabel ? `${timeRange} (${durLabel})` : timeRange || durLabel;

  return `<div class="cc-task-row" data-key="task-${esc(task.id)}" data-state="${esc(task.state)}">
    <div class="cc-task-main">
      <div class="cc-task-head">
        <span class="cc-dot tone-${tone}" aria-hidden="true"></span>
        ${titleHtml}
      </div>
      <div class="cc-task-sub">
        ${roleHtml}
        <span class="cc-state-pill tone-${tone}">${esc(task.state)}</span>
        ${mobileMetaHtml}
      </div>
      ${noteHtml}
      ${attemptsHtml}
    </div>
    <div class="cc-task-bar-col"${barTitle ? ` title="${esc(barTitle)}"` : ""}>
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

function renderInlineTasks(list: InlineTask[]): string {
  const done = list.filter((t) => statusTone(t.state) === "good").length;
  const working = list.filter((t) => statusTone(t.state) === "working").length;
  const todo = list.filter((t) => statusTone(t.state) === "todo").length;
  const waiting = list.filter((t) => statusTone(t.state) === "warn").length;
  const blocked = list.filter((t) => t.state === "blocked").length;
  const failed = list.filter((t) => t.state === "failed").length;
  const skipped = list.filter((t) => isSkipped(t.state)).length;
  const stopped = list.filter((t) => isStopped(t.state)).length;
  const ringTotal = list.length - stopped - skipped;
  const summaryBits: string[] = [];
  if (working) summaryBits.push(`<span class="cc-stat tone-working"><strong>${working}</strong><small>working</small></span>`);
  if (todo) summaryBits.push(`<span class="cc-stat tone-todo"><strong>${todo}</strong><small>todo</small></span>`);
  if (waiting) summaryBits.push(`<span class="cc-stat tone-warn"><strong>${waiting}</strong><small>waiting</small></span>`);
  if (blocked) summaryBits.push(`<span class="cc-stat tone-bad"><strong>${blocked}</strong><small>blocked</small></span>`);
  if (failed) summaryBits.push(`<span class="cc-stat tone-bad"><strong>${failed}</strong><small>failed</small></span>`);
  if (skipped) summaryBits.push(`<span class="cc-stat tone-plain"><strong>${skipped}</strong><small>skipped</small></span>`);
  if (stopped) summaryBits.push(`<span class="cc-stat tone-plain"><strong>${stopped}</strong><small>stopped</small></span>`);
  const rows = list
    .map((t) => {
      const tone = statusTone(t.state);
      const inactiveCls = isInactive(t.state) ? " inactive" : "";
      const href = safeHref(t.href);
      const titleHtml = href ? renderLink(href, t.title, "cc-link") : `<span class="cc-checklist-title">${inline(t.title)}</span>`;
      const roleHtml = t.role ? `<span class="cc-role">${esc(t.role)}</span>` : "";
      const detailHtml = t.detail ? `<p class="cc-checklist-detail">${inline(t.detail)}</p>` : "";
      return `<li class="cc-checklist-row tone-${tone}${inactiveCls}" data-state="${esc(t.state)}"><span class="cc-dot tone-${tone}" aria-hidden="true"></span><div class="cc-checklist-main"><div class="cc-checklist-top">${titleHtml}${roleHtml}</div>${detailHtml}</div><span class="cc-state-pill tone-${tone}">${esc(t.state)}</span></li>`;
    })
    .join("");
  return `<div class="cc-tasks cc-tasks-inline">
    <div class="cc-tasks-summary">
      ${renderRing(done, ringTotal)}
      <div class="cc-tasks-stats">
        <span class="cc-stat"><strong>${done} / ${ringTotal}</strong><small>tasks done</small></span>
        ${summaryBits.join("")}
      </div>
    </div>
    <ul class="cc-checklist">${rows}</ul>
  </div>`;
}

export function renderTasksBlock(block: TasksBlock, tasks: TaskRow[], nowMs: number): string {
  if (!tasks.length && block.tasks?.length) {
    return renderInlineTasks(block.tasks);
  }
  if (!tasks.length) {
    return `<p class="cc-empty">No tasks in this scope yet.</p>`;
  }

  const done = tasks.filter((t) => statusTone(t.state) === "good").length;
  const working = tasks.filter((t) => statusTone(t.state) === "working").length;
  const held = tasks.filter((t) => statusTone(t.state) === "warn").length;
  const failed = tasks.filter((t) => statusTone(t.state) === "bad").length;
  const stopped = tasks.filter((t) => isStopped(t.state)).length;
  const ringTotal = tasks.length - stopped;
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

  const multiDay = dayKey(axisStart) !== dayKey(axisEnd);
  let lastTickDay: string | null = null;
  let lastTickLabel: string | null = null;
  const ticks = [0, 0.333, 0.666, 1].map((frac, i) => {
    const at = axisStart + axisSpan * frac;
    let label: string;
    if (i === 3 && working > 0 && Math.abs(axisEnd - nowMs) < 5_000) {
      label = "now";
    } else if (multiDay) {
      const day = dayKey(at);
      if (day !== lastTickDay) {
        lastTickDay = day;
        label = clockWithDay(at);
      } else {
        label = clock(at);
      }
    } else {
      label = clock(at);
    }
    const shown = label === lastTickLabel ? "" : label;
    lastTickLabel = label;
    return `<span>${esc(shown)}</span>`;
  });

  const summaryBits = [
    `<span class="cc-stat"><strong>${esc(money(totalDollars))}</strong><small>total spend</small></span>`,
    `<span class="cc-stat"><strong>${esc(duration(axisEnd - axisStart))}</strong><small>elapsed</small></span>`,
    working ? `<span class="cc-stat tone-working"><strong>${working}</strong><small>working</small></span>` : "",
    held ? `<span class="cc-stat tone-warn"><strong>${held}</strong><small>held</small></span>` : "",
    failed ? `<span class="cc-stat tone-bad"><strong>${failed}</strong><small>failed</small></span>` : "",
    stopped ? `<span class="cc-stat tone-plain"><strong>${stopped}</strong><small>stopped</small></span>` : "",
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
  if (tasks.length <= FOLD_THRESHOLD) {
    if (useLanes) {
      body = roles
        .map((role) => {
          const members = tasks.filter((t) => t.role === role);
          const laneDone = members.filter((t) => statusTone(t.state) === "good").length;
          const laneTotal = members.filter((t) => !isStopped(t.state)).length;
          const rows = members.map((t) => renderTaskRow(t, axisStart, axisSpan, nowMs, false, multiDay)).join("");
          return `<div class="cc-swimlane" data-key="lane-${esc(role)}"><div class="cc-swimlane-head"><strong>${esc(role)}</strong><span>${laneDone}/${laneTotal} done</span></div>${rows}</div>`;
        })
        .join("");
    } else {
      body = tasks.map((t) => renderTaskRow(t, axisStart, axisSpan, nowMs, true, multiDay)).join("");
    }
  } else {
    const liveTasks: TaskRow[] = [];
    const finishedTasks: TaskRow[] = [];
    for (const t of tasks) {
      if (isFinished(t.state)) finishedTasks.push(t);
      else liveTasks.push(t);
    }

    let liveHtml = "";
    if (liveTasks.length) {
      if (useLanes) {
        liveHtml = roles
          .filter((role) => liveTasks.some((t) => t.role === role))
          .map((role) => {
            const members = tasks.filter((t) => t.role === role);
            const laneDone = members.filter((t) => statusTone(t.state) === "good").length;
            const laneTotal = members.filter((t) => !isStopped(t.state)).length;
            const rows = liveTasks
              .filter((t) => t.role === role)
              .map((t) => renderTaskRow(t, axisStart, axisSpan, nowMs, false, multiDay))
              .join("");
            return `<div class="cc-swimlane" data-key="lane-${esc(role)}"><div class="cc-swimlane-head"><strong>${esc(role)}</strong><span>${laneDone}/${laneTotal} done</span></div>${rows}</div>`;
          })
          .join("");
      } else {
        liveHtml = liveTasks.map((t) => renderTaskRow(t, axisStart, axisSpan, nowMs, true, multiDay)).join("");
      }
    }

    let finishedHtml = "";
    if (finishedTasks.length) {
      const sortedFinished = finishedTasks
        .map((task, idx) => ({ task, idx, at: finishedAt(task) }))
        .sort((a, b) => {
          if (a.at != null && b.at != null) {
            if (a.at !== b.at) return b.at - a.at;
          } else if (a.at != null) {
            return -1;
          } else if (b.at != null) {
            return 1;
          }
          return a.idx - b.idx;
        })
        .map((x) => x.task);
      const recentRows = sortedFinished
        .slice(0, VISIBLE_FINISHED)
        .map((t) => renderTaskRow(t, axisStart, axisSpan, nowMs, true, multiDay))
        .join("");
      const folded = sortedFinished.slice(VISIBLE_FINISHED);
      const foldedHtml = folded.length
        ? `<details class="cc-tasks-more" data-key="tasks-finished"><summary>${folded.length} more finished</summary><div class="cc-tasks-more-rows">${folded
            .map((t) => renderTaskRow(t, axisStart, axisSpan, nowMs, true, multiDay))
            .join("")}</div></details>`
        : "";
      const finishedHead = liveTasks.length
        ? `<div class="cc-tasks-finished-head" data-key="tasks-finished-head"><strong>Finished</strong><span>${[
            done ? `${done} done` : "",
            stopped ? `${stopped} stopped` : "",
          ]
            .filter(Boolean)
            .join(" · ")}</span></div>`
        : "";
      finishedHtml = `<div class="cc-tasks-finished" data-key="tasks-finished-section">${finishedHead}${recentRows}${foldedHtml}</div>`;
    }

    body = `${liveHtml}${finishedHtml}`;
  }

  return `<div class="cc-tasks">
    <div class="cc-tasks-summary">${renderRing(done, ringTotal)}<div class="cc-tasks-stats">${summaryBits}</div></div>
    ${axisHeader}
    <div class="cc-tasks-body">${body}</div>
  </div>`;
}
