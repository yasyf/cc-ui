import { beforeAll, describe, expect, test } from "bun:test";
import { join, resolve } from "node:path";
import type { Browser, Locator, Page } from "playwright-core";
import { loadDecisionGrading, loadDecisionInput } from "../evals/decisions/load.ts";
import {
  activateControl,
  checkFirstActivationVisibleEffect,
  guardRequiredScreenRuns,
  normalizeSpace,
  runViewportCasesConcurrently,
  type FirstActivationEffectResult,
} from "./applet-browser-helpers.ts";
import { getBrowser } from "./browser.ts";
import {
  CLOSURES,
  ROUTES,
  ROUTE_LABELS,
  buildRouteGradingSpec,
  computeRouteState,
  gradeDeliveryRouteApplet,
  matchesRouteConsequence,
  matchesRoutePicture,
  matchesSharedLegRejection,
  segmentPattern,
  statedRouteStatus,
  type Closure,
  type RouteGradeReport,
  type RouteLabel,
  type RouteOutcomeSnapshot,
  type RoutePageAdapter,
} from "./delivery-route-applet-grader.ts";

const CASE_ID = "invented-delivery-route";

type AppletVariant =
  | "working"
  | "ring-usable-on-shared-leg"
  | "stale-ring-marker"
  | "fastest-ignoring-closure"
  | "missing-shared-leg"
  | "wrong-hill-pick";

interface RouteAuthorOption {
  id: string;
  label: string;
  path: string;
  nodes: string[];
  segments: string[];
  leg_minutes: number[];
  total_minutes: number;
}

interface RouteAuthorDecision {
  what_it_is_for: { quote: string; who_and_when: string };
  facts: {
    dispatch: string;
    depot: string;
    site: string;
    shared_segment: string;
    default_closed_segment: string;
  };
  options: RouteAuthorOption[];
  changeable_inputs: Array<{ id: string; label: string; base: string; choices: string[] }>;
  card: {
    title: string;
    blocks: Array<
      | { kind: "text"; text: string }
      | { kind: "table"; columns: string[]; rows: string[][] }
      | { kind: "options"; options: Array<{ label: string }>; recommended: string; reason: string }
    >;
  };
}

const PIECE_DIR = resolve(import.meta.dir, "..", "src", "pieces", "answer-pick");
const HTML_HEADERS = { "content-type": "text/html; charset=utf-8" };
const JS_HEADERS = { "content-type": "text/javascript; charset=utf-8" };
const HTML_ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => HTML_ESC[ch] ?? ch);
const safeJson = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");
const orList = (items: readonly string[]) =>
  items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} or ${items[items.length - 1]}`;

function buildRouteAppletHtml(decision: RouteAuthorDecision, variant: AppletVariant): string {
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  const closureInput = decision.changeable_inputs[0];
  if (!optionsBlock || optionsBlock.kind !== "options" || !closureInput || decision.options.length !== 3) {
    throw new Error(`${CASE_ID} author input is missing its options or closure control`);
  }
  const defaultClosed = closureInput.base;
  const closures = closureInput.choices;
  const shared = decision.facts.shared_segment;
  const recommendedOpt =
    decision.options.find((o) => o.label === optionsBlock.recommended) ?? decision.options[0]!;

  const evalAt = (closed: string) => {
    const usable = decision.options.filter((o) => !o.segments.includes(closed));
    const winner = usable.reduce<RouteAuthorOption | null>(
      (best, o) => (best === null || o.total_minutes < best.total_minutes ? o : best),
      null,
    );
    return { usable, winner };
  };
  const base = evalAt(defaultClosed);
  const sharedUsers = decision.options.filter((o) => o.segments.includes(shared));
  const fastestSharedUser = sharedUsers.reduce((best, o) => (o.total_minutes < best.total_minutes ? o : best));
  const decoyRoute = sharedUsers.find((o) => o !== fastestSharedUser) ?? sharedUsers[0]!;

  const groups: Array<{ winner: RouteAuthorOption; closures: string[] }> = [];
  for (const closed of [defaultClosed, ...closures.filter((c) => c !== defaultClosed)]) {
    const winner = evalAt(closed).winner!;
    const group = groups.find((g) => g.winner === winner);
    if (group) group.closures.push(closed);
    else groups.push({ winner, closures: [closed] });
  }
  const summaryHtml = `<p class="lead-facts">All ${closures.length} settings: ${groups
    .map((g) => `${escapeHtml(orList(g.closures))} &rarr; ${escapeHtml(g.winner.label)} (${g.winner.total_minutes} min)`)
    .join("; ")}.</p>`;
  const sharedLegHtml =
    variant === "missing-shared-leg"
      ? ""
      : `<p class="lead-facts">${escapeHtml(shared)} is the final leg of both ${escapeHtml(sharedUsers.map((o) => o.label).join(" and "))}, so closing ${escapeHtml(shared)} blocks both at once. ${escapeHtml(decoyRoute.label)} is not an independent backup there; the decoy that keeps ${escapeHtml(decoyRoute.label)} open at ${decoyRoute.total_minutes} min is wrong, leaving ${escapeHtml(base.winner!.label)} (${base.winner!.total_minutes} min) as the only usable route.</p>`;
  const factsHtml = `<p class="lead-facts">${escapeHtml(decision.facts.dispatch)}: Depot ${escapeHtml(decision.facts.depot)} to Site ${escapeHtml(decision.facts.site)} on ${escapeHtml(
    orList(decision.options.map((o) => `${o.label} (${o.path}, ${o.total_minutes} min)`)),
  )}. With ${escapeHtml(defaultClosed)} closed, <strong>${escapeHtml(recommendedOpt.label)}</strong> is recommended.</p>`;
  const baselineSummary = `${recommendedOpt.label}, ${recommendedOpt.path} = ${recommendedOpt.total_minutes} min: the ${
    base.usable.length === 1 ? "only" : "fastest"
  } usable listed route.`;

  const closureButtonsHtml = closures
    .map(
      (val) =>
        `<button type="button" class="closure-btn" data-closure="${escapeHtml(val)}" aria-pressed="${val === defaultClosed ? "true" : "false"}">${escapeHtml(val)}</button>`,
    )
    .join("");

  const routeCardsHtml = decision.options
    .map(
      (opt) => `<article class="route-card" role="group" aria-label="${escapeHtml(opt.label)}">
        <h3>${escapeHtml(opt.label)}</h3>
        <div class="route-svg" data-route-svg="${escapeHtml(opt.id)}"></div>
        <p class="route-consequence" data-route-consequence="${escapeHtml(opt.id)}"></p>
      </article>`,
    )
    .join("\n");

  const payload = {
    variant,
    defaultClosed,
    depot: decision.facts.depot,
    site: decision.facts.site,
    recommendedId: recommendedOpt.id,
    decoyRouteId: decoyRoute.id,
    options: decision.options,
  };

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<link rel="icon" href="data:," />
<title>${escapeHtml(decision.card.title)}</title>
<style>
  *, *::before, *::after { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #f6f7f5; color: #1b221e; font: 13px/1.35 -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; }
  .page { max-width: 1180px; margin: 0 auto; padding: 8px 10px; display: grid; gap: 8px; min-width: 0; }
  .lead { display: grid; gap: 5px; min-width: 0; }
  .lead h1 { margin: 0; font-size: 15px; line-height: 1.22; overflow-wrap: anywhere; }
  .purpose { margin: 0; padding: 5px 8px; border-left: 3px solid #266b5c; background: #eaf3ee; border-radius: 6px; font-size: 11.5px; line-height: 1.3; }
  .lead-facts { margin: 0; padding: 6px 8px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 8px; font-size: 11.5px; line-height: 1.3; }
  .controls { display: grid; gap: 6px; padding: 8px 10px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 10px; min-width: 0; }
  .closure-group { margin: 0; padding: 0; border: 0; display: grid; gap: 4px; min-width: 0; }
  .closure-group legend { font-size: 11.5px; font-weight: 600; color: #46534b; padding: 0; }
  .closure-row { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
  .closure-btn { min-height: 36px; padding: 5px 6px; border: 1px solid #cfd7d0; border-radius: 8px; background: #ffffff; color: #1b221e; font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; touch-action: manipulation; }
  .closure-btn[aria-pressed="true"] { background: #b91c1c; border-color: #b91c1c; color: #ffffff; }
  .readouts { display: grid; gap: 6px; min-width: 0; }
  .readout-box { padding: 6px 8px; border-radius: 8px; border: 1px solid #d9e0da; background: #fafbfa; display: grid; gap: 2px; min-width: 0; }
  .readout-box.is-baseline { border-color: #99b8af; background: #eef6f2; }
  .readout-box.is-active { border-color: #2e7d5b; background: #e8f5ee; }
  .readout-box h2 { margin: 0; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; color: #46534b; }
  .readout-box p { margin: 0; font-size: 11.5px; line-height: 1.3; overflow-wrap: anywhere; }
  .feasible-list { margin: 2px 0 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 4px 10px; font-size: 11.5px; font-weight: 600; }
  .routes { display: grid; gap: 8px; min-width: 0; }
  .route-card { padding: 9px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 10px; display: grid; gap: 5px; min-width: 0; }
  .route-card h3 { margin: 0; font-size: 13.5px; line-height: 1.25; overflow-wrap: anywhere; }
  .route-svg { width: 100%; min-width: 0; }
  .route-svg svg { display: block; width: 100%; height: auto; max-width: 100%; }
  .route-consequence { margin: 0; font-size: 12px; line-height: 1.32; overflow-wrap: anywhere; }
  .pick-section { min-width: 0; }
  @media (min-width: 900px) {
    .readouts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .routes { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
</style>
</head>
<body>
<main class="page">
  <header class="lead">
    <h1>${escapeHtml(decision.card.title)}</h1>
    <blockquote class="purpose">&ldquo;${escapeHtml(decision.what_it_is_for.quote)}&rdquo; &mdash; ${escapeHtml(decision.what_it_is_for.who_and_when)}</blockquote>
    ${factsHtml}
    ${sharedLegHtml}
    ${summaryHtml}
  </header>

  <section class="controls" aria-label="Today's closed road and the route it leaves">
    <fieldset class="closure-group">
      <legend>${escapeHtml(closureInput.label)} (default ${escapeHtml(defaultClosed)})</legend>
      <div class="closure-row">${closureButtonsHtml}</div>
    </fieldset>
    <div class="readouts">
      <div class="readout-box is-baseline" data-baseline-readout>
        <h2>Fixed baseline (closed: ${escapeHtml(defaultClosed)})</h2>
        <p data-baseline-summary>${escapeHtml(baselineSummary)}</p>
      </div>
      <div class="readout-box is-active" data-active-readout role="status" aria-live="polite">
        <h2 data-active-heading></h2>
        <p data-active-summary></p>
        <ul class="feasible-list" data-active-feasible></ul>
      </div>
    </div>
  </section>

  <section class="routes" aria-label="Each listed route's legs and what the closure does to it">
    ${routeCardsHtml}
  </section>

  <section class="pick-section" aria-label="Record today's route">
    <div id="answer-pick-host"></div>
  </section>
</main>

<script type="module">
  import { mountAnswerPick } from "/index.js";

  const DATA = ${safeJson(payload)};
  const { variant, defaultClosed, depot, site, recommendedId, decoyRouteId, options } = DATA;
  let currentClosed = defaultClosed;

  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const r1 = (n) => Number(n.toFixed(1));

  const lanes = options.map((_, i) => 50 + i * 55);
  const midLane = lanes.reduce((a, b) => a + b, 0) / lanes.length;
  const pos = {};
  for (const node of new Set(options.flatMap((o) => o.nodes))) {
    const uses = options
      .map((o, i) => ({ i, at: o.nodes.indexOf(node), last: o.nodes.length - 1 }))
      .filter((u) => u.at >= 0);
    const frac = uses.reduce((sum, u) => sum + u.at / u.last, 0) / uses.length;
    const y = node === depot || node === site ? midLane : uses.reduce((sum, u) => sum + lanes[u.i], 0) / uses.length;
    pos[node] = { x: r1(30 + frac * 280), y: r1(y) };
  }

  function evaluate(closed) {
    const evs = options.map((opt) => ({ opt, blocked: closed !== "None" && opt.segments.includes(closed) }));
    if (variant === "ring-usable-on-shared-leg") {
      const users = evs.filter((ev) => ev.blocked);
      const fastest = users.reduce((best, ev) => (best === null || ev.opt.total_minutes < best.opt.total_minutes ? ev : best), null);
      for (const ev of users) if (ev !== fastest) ev.blocked = false;
    }
    const usable = evs.filter((ev) => !ev.blocked);
    const pool = variant === "fastest-ignoring-closure" ? evs : usable;
    const winner = pool.reduce((best, ev) => (best === null || ev.opt.total_minutes < best.opt.total_minutes ? ev : best), null);
    return { closed, evs, usable, winner };
  }

  function buildRouteSvg(opt, closed) {
    const pts = opt.nodes.map((n) => pos[n]);
    let lines = "";
    let marks = "";
    let legLabels = "";
    let closedLabel = "";
    opt.segments.forEach((seg, i) => {
      const a = pts[i];
      const b = pts[i + 1];
      const isClosed = seg === closed;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy);
      let nx = dy / len;
      let ny = -dx / len;
      if (ny > 0) { nx = -nx; ny = -ny; }
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      lines +=
        '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" stroke="' + (isClosed ? "#b91c1c" : "#475569") + '" stroke-width="3"' + (isClosed ? ' stroke-dasharray="5 4"' : "") + " />";
      legLabels +=
        '<text x="' + r1(mx + nx * 12) + '" y="' + r1(my + ny * 12 + 3.5) + '" font-size="10" text-anchor="middle" fill="#1e293b" stroke="#fbfcfb" stroke-width="3" paint-order="stroke">' + esc(seg + " " + opt.leg_minutes[i] + " min") + "</text>";
      if (isClosed) {
        marks +=
          '<line x1="' + r1(mx - 6) + '" y1="' + r1(my - 6) + '" x2="' + r1(mx + 6) + '" y2="' + r1(my + 6) + '" stroke="#b91c1c" stroke-width="3" />' +
          '<line x1="' + r1(mx - 6) + '" y1="' + r1(my + 6) + '" x2="' + r1(mx + 6) + '" y2="' + r1(my - 6) + '" stroke="#b91c1c" stroke-width="3" />';
        closedLabel =
          '<text x="' + r1(mx - nx * 14) + '" y="' + r1(my - ny * 14 + 3.5) + '" font-size="10" font-weight="700" text-anchor="middle" fill="#b91c1c" stroke="#fbfcfb" stroke-width="3" paint-order="stroke">' + esc(seg + " closed") + "</text>";
      }
    });
    const circles = opt.nodes
      .map((n) => {
        const p = pos[n];
        const fill = n === depot || n === site ? "#266b5c" : "#64748b";
        return (
          '<circle cx="' + p.x + '" cy="' + p.y + '" r="10" fill="' + fill + '" />' +
          '<text x="' + p.x + '" y="' + r1(p.y + 3.5) + '" font-size="10" font-weight="700" text-anchor="middle" fill="#ffffff">' + esc(n) + "</text>"
        );
      })
      .join("");
    return (
      '<svg viewBox="0 0 340 180" role="img" aria-label="' + esc(opt.label) + ' route legs">' +
      '<rect x="1" y="1" width="338" height="178" rx="6" fill="#fbfcfb" stroke="#94a3b8" stroke-width="1" />' +
      lines +
      marks +
      circles +
      legLabels +
      '<text x="8" y="16" font-size="10" font-weight="700" fill="#1e293b">' + esc(opt.label + " · " + opt.path + " · " + opt.total_minutes + " min total") + "</text>" +
      '<text x="8" y="30" font-size="10" fill="#46534b">' + esc("Depot " + depot + " → Site " + site) + "</text>" +
      closedLabel +
      "</svg>"
    );
  }

  function formatConsequence(ev, state) {
    const { opt } = ev;
    const { closed, evs, winner } = state;
    if (!ev.blocked) {
      const tail =
        winner && winner.opt.id === opt.id
          ? "Fastest usable route now."
          : opt.total_minutes - winner.opt.total_minutes + " min slower than " + winner.opt.label + ".";
      return "Usable: " + opt.path + " = " + opt.leg_minutes.join(" + ") + " = " + opt.total_minutes + " min. " + tail;
    }
    let text = "Blocked: " + closed + " is closed on " + opt.path + " (" + opt.total_minutes + " min unusable, no rerouting).";
    if (variant === "missing-shared-leg") return text;
    const sharers = evs.filter((o) => o !== ev && o.opt.segments.includes(closed)).map((o) => o.opt.label);
    if (sharers.length === 0) return text;
    text += " " + closed + " is shared with " + sharers.join(" and ");
    const fastestUser = evs
      .filter((o) => o.opt.segments.includes(closed))
      .reduce((best, o) => (best === null || o.opt.total_minutes < best.opt.total_minutes ? o : best), null);
    if (fastestUser !== ev) {
      text += ", so " + opt.label + " is not an independent backup; the decoy that keeps " + opt.label + " open at " + opt.total_minutes + " min is wrong";
    }
    return text + ".";
  }

  const closureButtons = Array.from(document.querySelectorAll("button.closure-btn"));
  const activeHeadingEl = document.querySelector("[data-active-heading]");
  const activeSummaryEl = document.querySelector("[data-active-summary]");
  const activeFeasibleEl = document.querySelector("[data-active-feasible]");
  const pickHost = document.getElementById("answer-pick-host");
  let picker = null;

  function buildChoices(state) {
    return state.evs.map((ev) => ({
      id: ev.opt.id,
      label: ev.opt.label,
      badge: state.winner && ev.opt.id === state.winner.opt.id ? "Fastest usable" : undefined,
      badgeTone: state.winner && ev.opt.id === state.winner.opt.id ? "good" : undefined,
      summary: ev.opt.path + " · " + ev.opt.total_minutes + " min · " + (ev.blocked ? "blocked" : "usable"),
    }));
  }

  function renderAll() {
    for (const btn of closureButtons) {
      btn.setAttribute("aria-pressed", btn.dataset.closure === currentClosed ? "true" : "false");
    }
    const state = evaluate(currentClosed);
    activeHeadingEl.textContent = "Active (closed: " + currentClosed + ")";
    activeSummaryEl.textContent = state.winner
      ? state.winner.opt.label + " is the fastest usable route: " + state.winner.opt.total_minutes + " min."
      : "No listed route is usable.";
    activeFeasibleEl.replaceChildren();
    for (const ev of state.usable) {
      const li = document.createElement("li");
      li.textContent = ev.opt.label;
      activeFeasibleEl.append(li);
    }
    for (const ev of state.evs) {
      const pictureClosed = variant === "stale-ring-marker" && ev.opt.id === decoyRouteId ? defaultClosed : currentClosed;
      document.querySelector('[data-route-svg="' + ev.opt.id + '"]').innerHTML = buildRouteSvg(ev.opt, pictureClosed);
      document.querySelector('[data-route-consequence="' + ev.opt.id + '"]').textContent = formatConsequence(ev, state);
    }
    if (picker) picker.setChoices(buildChoices(state));
  }

  for (const btn of closureButtons) {
    btn.addEventListener("click", () => {
      currentClosed = btn.dataset.closure;
      renderAll();
    });
  }

  picker = mountAnswerPick(pickHost, {
    choices: buildChoices(evaluate(defaultClosed)),
    focusedId: recommendedId,
    shortcutTarget: document,
    showPreview: false,
    filterable: false,
    onPick({ id, label }) {
      if (variant === "wrong-hill-pick" && id === "hill") {
        const ring = options.find((o) => o.id === "ring");
        picker.setRecordState({ status: "recorded", id: ring.id, label: ring.label });
        return;
      }
      picker.setRecordState({ status: "recorded", id, label });
    },
    onUndo(recorded) {
      picker.setRecordState({ status: "idle" });
      pickHost.dispatchEvent(
        new CustomEvent("cc-undo", {
          bubbles: true,
          composed: true,
          detail: { id: recorded.id, label: recorded.label },
        }),
      );
    },
  });

  renderAll();
  document.documentElement.dataset.ready = "1";
</script>
</body>
</html>`;
}

/**
 * Reference-page interaction and readout adapter.
 * Kept separate from the outcome checks in test/delivery-route-applet-grader.ts so any
 * other valid layout can be graded by supplying its own adapter.
 */
function createReferenceRouteAdapter(): RoutePageAdapter {
  return {
    async setClosure(page: Page, closure: Closure, useTouch: boolean): Promise<void> {
      await activateControl(page.locator(`button.closure-btn[data-closure="${closure}"]`).first(), useTouch);
    },

    async readClosure(page: Page): Promise<Closure | null> {
      const active = page.locator('button.closure-btn[aria-pressed="true"]');
      if ((await active.count()) !== 1 || !(await active.first().isVisible())) return null;
      const closure = await active.first().getAttribute("data-closure");
      return CLOSURES.find((c) => c === closure) ?? null;
    },

    async readOutcome(page: Page): Promise<RouteOutcomeSnapshot> {
      const raw = await page.evaluate((labels) => {
        const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
        const visibleText = (el: Element | null): string =>
          el instanceof HTMLElement ? norm(el.innerText) : norm(el?.textContent);
        const parseClosure = (text: string): string | null => text.match(/\bclosed:\s*(none|[a-z]-[a-z])\)/i)?.[1] ?? null;
        const soleLabelIn = (text: string): string | null => {
          const found = labels.filter((label) => text.includes(label));
          return found.length === 1 ? found[0]! : null;
        };

        const baselineText = visibleText(document.querySelector("[data-baseline-readout]"));
        const activeSummaryText = visibleText(document.querySelector("[data-active-summary]"));
        const consequences: Record<string, string> = {};
        for (const label of labels) {
          const group = Array.from(document.querySelectorAll('[role="group"]')).find(
            (el) => el.getAttribute("aria-label") === label,
          );
          consequences[label] = visibleText(group?.querySelector("[data-route-consequence]") ?? null);
        }

        return {
          activeClosure: parseClosure(visibleText(document.querySelector("[data-active-heading]"))),
          activeWinner: soleLabelIn(activeSummaryText),
          activeFeasibleRoutes: Array.from(document.querySelectorAll("[data-active-feasible] > li"))
            .map((li) => visibleText(li))
            .filter(Boolean),
          activeSummaryText,
          baselineClosure: parseClosure(baselineText),
          baselineWinner: soleLabelIn(visibleText(document.querySelector("[data-baseline-summary]"))),
          baselineText,
          consequences,
        };
      }, ROUTE_LABELS);
      const asClosure = (value: string | null) => CLOSURES.find((c) => c.toLowerCase() === value?.toLowerCase()) ?? null;
      return {
        ...raw,
        activeClosure: asClosure(raw.activeClosure),
        baselineClosure: asClosure(raw.baselineClosure),
        consequences: raw.consequences as Record<RouteLabel, string>,
      };
    },

    async locateBaselineReadout(page: Page): Promise<Locator | null> {
      const el = page.locator("[data-baseline-readout]");
      if ((await el.count()) !== 1 || !(await el.first().isVisible())) return null;
      return el.first();
    },

    async locateActiveReadout(page: Page): Promise<Locator | null> {
      const el = page.locator("[data-active-readout]");
      if ((await el.count()) !== 1 || !(await el.first().isVisible())) return null;
      return el.first();
    },

    async locateRouteGroup(page: Page, label: RouteLabel): Promise<Locator | null> {
      const group = page.getByRole("group", { name: label, exact: true });
      if ((await group.count()) !== 1 || !(await group.first().isVisible())) return null;
      return group.first();
    },
  };
}

function formatVariantSummary(name: string, report: RouteGradeReport): string {
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | lead=${report.lead.passed} | routes=${report.routes.distinctPictureCount}/${report.routes.routeCount}(min=${report.routes.minLabelPx ?? 0}px) | states=${report.states.passed}(ret=${report.states.returnToDefaultOk}) | digits=${report.digits.passed} | pick=${report.choices.passed} | reasons=${reasons}`;
}

type FirstTapVariant = "working" | "readout-below-fold";

interface FirstTapReport {
  initialActiveSummary: string;
  initialScrollY: number;
  effect: FirstActivationEffectResult;
  activeHeadingText: string;
  activeSummaryText: string;
  baselineSummaryText: string;
  djPressed: string | null;
  rsPressed: string | null;
  scrollYAfter: number;
  trustedPointerTypes: string[];
}

const DEFAULT_WINNER_SUMMARY = "Hill is the fastest usable route: 18 min.";
const DJ_WINNER_SUMMARY = "Ring is the fastest usable route: 16 min.";
const READOUTS_MARKER = '<div class="readouts">';

function buildBelowFoldCopy(workingHtml: string): string {
  if (!workingHtml.includes(READOUTS_MARKER)) {
    throw new Error("Expected readout container in working route applet HTML");
  }
  return workingHtml.replace(
    READOUTS_MARKER,
    `<div style="height:1100px" aria-hidden="true"></div>\n    ${READOUTS_MARKER}`,
  );
}

async function gradeFirstClosureTap(page: Page, useTouch: boolean): Promise<FirstTapReport> {
  await page.evaluate(() => {
    const types: string[] = [];
    document.addEventListener(
      "pointerdown",
      (ev) => {
        if (ev.isTrusted) types.push(ev.pointerType);
      },
      true,
    );
    (window as unknown as Record<string, string[]>).__trustedPointerTypes = types;
  });

  const initialActiveSummary = normalizeSpace(await page.locator("[data-active-summary]").innerText());
  const initialScrollY = await page.evaluate(() => window.scrollY);
  const djButton = page.getByRole("button", { name: "D-J", exact: true });
  const effect = await checkFirstActivationVisibleEffect({
    control: djButton,
    expectedConsequence: DJ_WINNER_SUMMARY,
    useTouch,
  });

  return {
    initialActiveSummary,
    initialScrollY,
    effect,
    activeHeadingText: normalizeSpace(await page.locator("[data-active-heading]").innerText()),
    activeSummaryText: normalizeSpace(await page.locator("[data-active-summary]").innerText()),
    baselineSummaryText: normalizeSpace(await page.locator("[data-baseline-summary]").innerText()),
    djPressed: await djButton.getAttribute("aria-pressed"),
    rsPressed: await page.getByRole("button", { name: "R-S", exact: true }).getAttribute("aria-pressed"),
    scrollYAfter: await page.evaluate(() => window.scrollY),
    trustedPointerTypes: await page.evaluate(
      () => [...((window as unknown as Record<string, string[] | undefined>).__trustedPointerTypes ?? [])],
    ),
  };
}

describe("invented-delivery-route whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes the working route applet built from decision.json and rejects Ring kept usable on R-S, a stale road marker, the fastest route ignoring the closure, a missing shared-leg explanation and a wrong Hill confirmation for exact failures at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput(CASE_ID).decision as unknown as RouteAuthorDecision;
      const grading = buildRouteGradingSpec(loadDecisionGrading(CASE_ID));
      const adapter = createReferenceRouteAdapter();

      const cases: readonly AppletVariant[] = [
        "working",
        "ring-usable-on-shared-leg",
        "stale-ring-marker",
        "fastest-ignoring-closure",
        "missing-shared-leg",
        "wrong-hill-pick",
      ];
      const htmlByVariant = Object.fromEntries(
        cases.map((variant) => [variant, buildRouteAppletHtml(authorDecision, variant)]),
      ) as Record<AppletVariant, string>;

      const server = Bun.serve({
        hostname: "127.0.0.1",
        port: 0,
        fetch(req) {
          const path = new URL(req.url).pathname;
          if (path === "/index.js") return new Response(Bun.file(join(PIECE_DIR, "index.js")), { headers: JS_HEADERS });
          if (path === "/core.js") return new Response(Bun.file(join(PIECE_DIR, "core.js")), { headers: JS_HEADERS });
          const variant = path.slice(1);
          if (Object.hasOwn(htmlByVariant, variant)) {
            return new Response(htmlByVariant[variant as AppletVariant], { headers: HTML_HEADERS });
          }
          return new Response("Not Found", { status: 404 });
        },
      });

      const otherClosureKeys = ["closed-None", "closed-D-J", "closed-J-R", "closed-D-K", "closed-K-R", "closed-D-H", "closed-H-S"];
      const expectedRingUsableReasons = [
        "state:consequence:Ring:closed-R-S",
        "state:feasible:closed-R-S",
        "state:winner:closed-R-S",
        "state:consequence:Ring:return-R-S",
        "state:feasible:return-R-S",
        "state:winner:return-R-S",
      ];
      const expectedStaleMarkerReasons = otherClosureKeys.map((key) => `state:picture:Ring:${key}`);
      const expectedFastestIgnoringClosureReasons = [
        "state:winner:closed-R-S",
        "state:winner:closed-D-J",
        "state:winner:closed-J-R",
        "state:winner:return-R-S",
      ];
      const expectedMissingSharedLegReasons = [
        "lead:missing-shared-leg-contrast",
        "state:consequence-shared-leg:Ring:closed-R-S",
        "state:consequence-shared-leg:Ring:return-R-S",
      ];
      const expectedWrongHillPickReasons = ["confirmation-mismatch:Hill"];

      try {
        const base = `http://127.0.0.1:${server.port}`;
        const allowedUrls = new Set([
          `${base}/index.js`,
          `${base}/core.js`,
          ...cases.map((variant) => `${base}/${variant}`),
        ]);
        const viewports = [
          { label: "390x844 touch", width: 390, height: 844, hasTouch: true },
          { label: "1280x900 desktop", width: 1280, height: 900, hasTouch: false },
        ] as const;

        const runsByViewport = await runViewportCasesConcurrently({
          browser,
          viewports,
          cases,
          allowedUrls,
          concurrencyPerViewport: 2,
          caseUrl: (variant) => `${base}/${variant}`,
          caseName: (variant) => variant,
          grade: (page) => gradeDeliveryRouteApplet(page, grading, adapter),
        });

        for (const { viewport, results } of guardRequiredScreenRuns(runsByViewport, "delivery-route-applet-grader")) {
          console.log(
            [
              `[delivery-route-applet-grader] ${viewport.label}`,
              ...results.map(({ item, report }) => formatVariantSummary(item, report)),
            ].join("\n"),
          );

          const reportFor = (variant: AppletVariant) => results.find((entry) => entry.item === variant)?.report;
          const working = reportFor("working");
          const ringUsable = reportFor("ring-usable-on-shared-leg");
          const staleMarker = reportFor("stale-ring-marker");
          const fastestIgnoringClosure = reportFor("fastest-ignoring-closure");
          const missingSharedLeg = reportFor("missing-shared-leg");
          const wrongHillPick = reportFor("wrong-hill-pick");

          expect(working).toBeDefined();
          expect(ringUsable).toBeDefined();
          expect(staleMarker).toBeDefined();
          expect(fastestIgnoringClosure).toBeDefined();
          expect(missingSharedLeg).toBeDefined();
          expect(wrongHillPick).toBeDefined();
          if (
            !working ||
            !ringUsable ||
            !staleMarker ||
            !fastestIgnoringClosure ||
            !missingSharedLeg ||
            !wrongHillPick
          ) {
            continue;
          }

          expect(working.passed).toBe(true);
          expect(working.reasons).toEqual([]);
          expect(working.lead.passed).toBe(true);
          expect(working.routes.routeCount).toBe(3);
          expect(working.routes.distinctPictureCount).toBe(3);
          expect(working.routes.minLabelPx ?? 0).toBeGreaterThanOrEqual(9.5);
          expect(working.states.steps.map((s) => s.key)).toEqual(grading.states.map((s) => s.key));
          expect(working.states.steps.map((s) => s.activeWinner)).toEqual([
            "Hill",
            "Riverside",
            "Ring",
            "Ring",
            "Riverside",
            "Riverside",
            "Riverside",
            "Riverside",
            "Hill",
          ]);
          expect(working.states.steps[0]?.activeFeasibleRoutes).toEqual(["Hill"]);
          expect(working.states.returnToDefaultOk).toBe(true);
          expect(working.states.noRecordOk).toBe(true);
          expect(working.digits.passed).toBe(true);
          expect(working.choices.steps).toHaveLength(ROUTE_LABELS.length);
          expect(working.choices.steps.every((step) => step.ok)).toBe(true);
          expect(working.choices.restoredChooserOk).toBe(true);
          expect(working.choices.statePreservedOk).toBe(true);
          expect(working.choices.passed).toBe(true);

          expect(ringUsable.passed).toBe(false);
          expect(ringUsable.lead.passed).toBe(true);
          expect(ringUsable.routes.passed).toBe(true);
          expect(ringUsable.states.steps.every((s) => s.controlOk && s.picturesOk && s.baselineOk)).toBe(true);
          expect(ringUsable.states.steps[0]?.activeWinner).toBe("Ring");
          expect(ringUsable.states.steps[0]?.activeFeasibleRoutes).toEqual(["Ring", "Hill"]);
          expect(ringUsable.digits.passed).toBe(true);
          expect(ringUsable.choices.passed).toBe(true);
          expect(ringUsable.reasons).toEqual(expectedRingUsableReasons);

          expect(staleMarker.passed).toBe(false);
          expect(staleMarker.lead.passed).toBe(true);
          expect(staleMarker.states.steps.every((s) => s.consequencesOk && s.feasibleOk && s.winnerOk)).toBe(true);
          expect(staleMarker.choices.passed).toBe(true);
          expect(staleMarker.reasons).toEqual(expectedStaleMarkerReasons);

          expect(fastestIgnoringClosure.passed).toBe(false);
          expect(fastestIgnoringClosure.lead.passed).toBe(true);
          expect(fastestIgnoringClosure.states.steps.every((s) => s.activeWinner === "Riverside")).toBe(true);
          expect(fastestIgnoringClosure.states.steps.every((s) => s.picturesOk && s.feasibleOk)).toBe(true);
          expect(fastestIgnoringClosure.choices.passed).toBe(true);
          expect(fastestIgnoringClosure.reasons).toEqual(expectedFastestIgnoringClosureReasons);

          expect(missingSharedLeg.passed).toBe(false);
          expect(missingSharedLeg.lead.sharedLegContrastOk).toBe(false);
          expect(missingSharedLeg.lead.closureSummaryOk).toBe(true);
          expect(missingSharedLeg.routes.passed).toBe(true);
          expect(missingSharedLeg.digits.passed).toBe(true);
          expect(missingSharedLeg.choices.passed).toBe(true);
          expect(missingSharedLeg.reasons).toEqual(expectedMissingSharedLegReasons);

          expect(wrongHillPick.passed).toBe(false);
          expect(wrongHillPick.hasHorizontalOverflow).toBe(false);
          expect(wrongHillPick.lead.passed).toBe(true);
          expect(wrongHillPick.routes.passed).toBe(true);
          expect(wrongHillPick.states.passed).toBe(true);
          expect(wrongHillPick.digits.passed).toBe(true);
          expect(wrongHillPick.choices.passed).toBe(false);
          expect(wrongHillPick.choices.restoredChooserOk).toBe(true);
          expect(wrongHillPick.choices.statePreservedOk).toBe(true);
          expect(wrongHillPick.choices.steps).toHaveLength(ROUTE_LABELS.length);
          expect(wrongHillPick.choices.steps[0]?.ok).toBe(true);
          expect(wrongHillPick.choices.steps[1]?.confirmationMatched).toBe(false);
          expect(wrongHillPick.choices.steps[1]?.ok).toBe(false);
          expect(wrongHillPick.choices.steps[2]?.ok).toBe(true);
          expect(wrongHillPick.reasons).toEqual(expectedWrongHillPickReasons);
        }
      } finally {
        server.stop(true);
      }
    },
    120_000,
  );

  test(
    "shows the changed winning route on screen after one closure tap without scrolling and rejects a below-fold readout at 390 touch and 1280 pointer",
    async () => {
      const authorDecision = loadDecisionInput(CASE_ID).decision as unknown as RouteAuthorDecision;
      const cases: readonly FirstTapVariant[] = ["working", "readout-below-fold"];
      const workingHtml = buildRouteAppletHtml(authorDecision, "working");
      const htmlByVariant: Record<FirstTapVariant, string> = {
        working: workingHtml,
        "readout-below-fold": buildBelowFoldCopy(workingHtml),
      };

      const server = Bun.serve({
        hostname: "127.0.0.1",
        port: 0,
        fetch(req) {
          const path = new URL(req.url).pathname;
          if (path === "/index.js") return new Response(Bun.file(join(PIECE_DIR, "index.js")), { headers: JS_HEADERS });
          if (path === "/core.js") return new Response(Bun.file(join(PIECE_DIR, "core.js")), { headers: JS_HEADERS });
          const variant = path.slice(1);
          if (Object.hasOwn(htmlByVariant, variant)) {
            return new Response(htmlByVariant[variant as FirstTapVariant], { headers: HTML_HEADERS });
          }
          return new Response("Not Found", { status: 404 });
        },
      });

      try {
        const base = `http://127.0.0.1:${server.port}`;
        const allowedUrls = new Set([
          `${base}/index.js`,
          `${base}/core.js`,
          ...cases.map((variant) => `${base}/${variant}`),
        ]);
        const viewports = [
          { label: "390x844 touch", width: 390, height: 844, hasTouch: true },
          { label: "1280x900 desktop", width: 1280, height: 900, hasTouch: false },
        ] as const;

        const runsByViewport = await runViewportCasesConcurrently({
          browser,
          viewports,
          cases,
          allowedUrls,
          concurrencyPerViewport: 2,
          caseUrl: (variant) => `${base}/${variant}`,
          caseName: (variant) => variant,
          grade: (page) => gradeFirstClosureTap(page, page.viewportSize()?.width === 390),
        });

        for (const { viewport, results } of guardRequiredScreenRuns(runsByViewport, "delivery-route-first-tap")) {
          console.log(
            [
              `[delivery-route-first-tap] ${viewport.label}`,
              ...results.map(({ item, report }) => {
                const rect = report.effect.consequenceRect;
                const box = rect ? `top=${rect.top},bottom=${rect.bottom}` : "rect=none";
                return `  ${item}: ${report.effect.passed ? "PASS" : "FAIL"} | reason=${report.effect.reason ?? "none"} | ${box} | scrollY=${report.scrollYAfter} | pointers=${report.trustedPointerTypes.join(",")}`;
              }),
            ].join("\n"),
          );

          const reportFor = (variant: FirstTapVariant): FirstTapReport => {
            const match = results.find((entry) => entry.item === variant);
            if (!match) throw new Error(`Missing first-tap report for ${variant}`);
            return match.report;
          };

          const expectedPointers = viewport.hasTouch ? ["touch"] : ["mouse"];
          const working = reportFor("working");
          const belowFold = reportFor("readout-below-fold");

          expect(working.initialActiveSummary).toBe(DEFAULT_WINNER_SUMMARY);
          expect(working.initialScrollY).toBe(0);
          expect(working.effect.passed).toBe(true);
          expect(working.effect.reason).toBeNull();
          expect(working.effect.consequenceRect).not.toBeNull();
          if (working.effect.consequenceRect) {
            expect(working.effect.consequenceRect.width).toBeGreaterThan(0);
            expect(working.effect.consequenceRect.height).toBeGreaterThan(0);
            expect(working.effect.consequenceRect.left).toBeGreaterThanOrEqual(-1);
            expect(working.effect.consequenceRect.right).toBeLessThanOrEqual(viewport.width + 1);
            expect(working.effect.consequenceRect.top).toBeGreaterThanOrEqual(-1);
            expect(working.effect.consequenceRect.bottom).toBeLessThanOrEqual(viewport.height + 1);
          }
          expect(working.activeHeadingText).toBe("ACTIVE (CLOSED: D-J)");
          expect(working.activeSummaryText).toBe(DJ_WINNER_SUMMARY);
          expect(working.baselineSummaryText).toContain("Hill");
          expect(working.djPressed).toBe("true");
          expect(working.rsPressed).toBe("false");
          expect(working.scrollYAfter).toBe(0);
          expect(working.trustedPointerTypes).toEqual(expectedPointers);

          expect(belowFold.initialActiveSummary).toBe(DEFAULT_WINNER_SUMMARY);
          expect(belowFold.initialScrollY).toBe(0);
          expect(belowFold.effect.passed).toBe(false);
          expect(belowFold.effect.reason).toBe("consequence-out-of-view");
          expect(belowFold.effect.consequenceRect).not.toBeNull();
          expect(belowFold.effect.consequenceRect?.top ?? -1).toBeGreaterThanOrEqual(viewport.height);
          expect(belowFold.activeHeadingText).toBe("ACTIVE (CLOSED: D-J)");
          expect(belowFold.activeSummaryText).toBe(DJ_WINNER_SUMMARY);
          expect(belowFold.djPressed).toBe("true");
          expect(belowFold.rsPressed).toBe("false");
          expect(belowFold.scrollYAfter).toBe(0);
          expect(belowFold.trustedPointerTypes).toEqual(expectedPointers);
        }
      } finally {
        server.stop(true);
      }
    },
    60_000,
  );
});

describe("invented-delivery-route grader helper checks", () => {
  const spec = () => buildRouteGradingSpec(loadDecisionGrading(CASE_ID));

  test("derives each closure's usable routes and winner from the listed legs", () => {
    const rs = computeRouteState("closed-R-S", "R-S");
    expect(rs.feasibleRoutes).toEqual(["Hill"]);
    expect(rs.winner).toBe("Hill");
    expect(rs.routes.Ring.decoyKeptOpen).toBe(true);
    expect(rs.routes.Riverside.decoyKeptOpen).toBe(false);
    expect(computeRouteState("closed-D-J", "D-J").winner).toBe("Ring");
    expect(computeRouteState("closed-None", "None").feasibleRoutes).toEqual(["Riverside", "Ring", "Hill"]);
    expect(computeRouteState("closed-K-R", "K-R").routes.Ring.decoyKeptOpen).toBe(false);
    expect(spec().states.map((s) => s.winner)).toEqual([
      "Hill",
      "Riverside",
      "Ring",
      "Ring",
      "Riverside",
      "Riverside",
      "Riverside",
      "Riverside",
      "Hill",
    ]);
  });

  test("reads a segment only on its own, never inside a longer path", () => {
    const rs = new RegExp(segmentPattern("R-S"));
    expect(rs.test("R-S closed")).toBe(true);
    expect(rs.test("R–S 4 min")).toBe(true);
    expect(rs.test("D-J-R-S")).toBe(false);
    expect(rs.test("R-SX")).toBe(false);
  });

  test("ties each route picture to its own legs and to the closed segment it uses", () => {
    const ringAtRS =
      "Ring · D-K-R-S · 16 min total Depot D → Site S D K R S D-K 7 min K-R 5 min R-S 4 min R-S closed";
    const ringOpen = "Ring · D-K-R-S · 16 min total Depot D → Site S D K R S D-K 7 min K-R 5 min R-S 4 min";
    expect(matchesRoutePicture(ringAtRS, ROUTES.Ring, "R-S")).toBe(true);
    expect(matchesRoutePicture(ringAtRS, ROUTES.Ring, "D-K")).toBe(false);
    expect(matchesRoutePicture(ringAtRS, ROUTES.Ring, "D-J")).toBe(false);
    expect(matchesRoutePicture(ringOpen, ROUTES.Ring, "D-J")).toBe(true);
    expect(matchesRoutePicture(ringOpen, ROUTES.Ring, "R-S")).toBe(false);
    expect(matchesRoutePicture(ringOpen.replace("K-R 5 min", "K-R 6 min"), ROUTES.Ring, "D-J")).toBe(false);
  });

  test("reads each route's own status and requires the shared-leg rejection for the decoy route", () => {
    const ringBlocked =
      "Blocked: R-S is closed on D-K-R-S (16 min unusable, no rerouting). R-S is shared with Riverside, so Ring is not an independent backup; the decoy that keeps Ring open at 16 min is wrong.";
    const ringBlockedBare = "Blocked: R-S is closed on D-K-R-S (16 min unusable, no rerouting).";
    const ringUsable = "Usable: D-K-R-S = 7 + 5 + 4 = 16 min. 1 min slower than Riverside.";
    const blocked = { usable: false, decoyKeptOpen: true };
    expect(statedRouteStatus(ringBlocked, "Ring")).toBe("blocked");
    expect(statedRouteStatus(ringUsable, "Ring")).toBe("usable");
    expect(statedRouteStatus("Ring is not usable today.", "Ring")).toBe("blocked");
    expect(statedRouteStatus("Riverside is blocked; Ring stays open.", "Ring")).toBe("usable");
    expect(matchesRouteConsequence(ringBlocked, ROUTES.Ring, "R-S", blocked)).toBe(true);
    expect(matchesRouteConsequence(ringUsable, ROUTES.Ring, "R-S", blocked)).toBe(false);
    expect(matchesRouteConsequence(ringBlockedBare.replace("R-S is", "K-R is"), ROUTES.Ring, "R-S", blocked)).toBe(false);
    expect(matchesSharedLegRejection(ringBlocked, "R-S")).toBe(true);
    expect(matchesSharedLegRejection(ringBlockedBare, "R-S")).toBe(false);
  });

  test("requires the shared-leg contrast and every closure's winner in the lead", () => {
    const { leadChecks } = spec();
    const sharedLeg =
      "R-S is the final leg of both Riverside and Ring, so closing R-S blocks both at once. Ring is not an independent backup there; the decoy that keeps Ring open at 16 min is wrong, leaving Hill (18 min) as the only usable route.";
    const summary =
      "All 8 settings: R-S → Hill (18 min); None, D-K, K-R, D-H or H-S → Riverside (15 min); D-J or J-R → Ring (16 min).";
    const facts =
      "Depot D to Site S on Riverside (D-J-R-S, 15 min), Ring (D-K-R-S, 16 min) or Hill (D-H-S, 18 min). With R-S closed, Hill is recommended.";
    expect(leadChecks.sharedLegContrast.test(sharedLeg)).toBe(true);
    expect(
      leadChecks.sharedLegContrast.test(
        "R-S is the final leg of both Riverside and Ring. Ring is a 16 min backup, leaving Hill (18 min) slower.",
      ),
    ).toBe(false);
    expect(leadChecks.closureSummary.test(summary)).toBe(true);
    expect(leadChecks.closureSummary.test(summary.replace("D-J or J-R → Ring", "D-J → Ring"))).toBe(false);
    expect(leadChecks.closureSummary.test(facts)).toBe(false);
    expect(leadChecks.sharedLegContrast.test(facts)).toBe(false);
  });
});
