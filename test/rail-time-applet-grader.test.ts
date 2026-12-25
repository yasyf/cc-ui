import { beforeAll, describe, expect, test } from "bun:test";
import { join, resolve } from "node:path";
import type { Browser, Locator, Page } from "playwright-core";
import { loadDecisionGrading, loadDecisionInput } from "../evals/decisions/load.ts";
import {
  activateControl,
  finalizeFirstActivationMeasurement,
  formatFirstActivationMeasurement,
  guardRequiredScreenRuns,
  measureFirstActivationVisibleEffect,
  readEventLog,
  runViewportCasesConcurrently,
  type FirstActivationMeasurement,
} from "./applet-browser-helpers.ts";
import { getBrowser } from "./browser.ts";
import {
  DISTANCES,
  SERVICE_LABELS,
  buildRailGradingSpec,
  computeRailState,
  gradeRailTimeApplet,
  matchesServiceConsequence,
  matchesServicePicture,
  rational,
  wrongMethodTotals,
  type Distance,
  type RailGradeReport,
  type RailOutcomeSnapshot,
  type RailPageAdapter,
  type RailStateExpectation,
  type ServiceLabel,
} from "./rail-time-applet-grader.ts";

const CASE_ID = "invented-rail-time";

type AppletVariant = "working" | "arithmetic-mean-speed" | "skipped-wait" | "double-wait" | "stale-diagram";

interface RailAuthorOption {
  id: string;
  label: string;
  outbound_kmh: number;
  return_kmh: number;
  outbound_wait_minutes: number;
}

interface RailAuthorDecision {
  what_it_is_for: { quote: string; who_and_when: string };
  facts: { corridor: string };
  options: RailAuthorOption[];
  changeable_inputs: Array<{ id: string; label: string; base: number; choices: number[] }>;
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

/** Whole minutes, one exact decimal, or three truncated decimals with an ellipsis. */
function fmt(x: number): string {
  const whole = Math.round(x);
  if (Math.abs(x - whole) < 1e-9) return String(whole);
  const tenths = Math.round(x * 10);
  if (Math.abs(x * 10 - tenths) < 1e-9) return (tenths / 10).toFixed(1);
  const k = Math.floor(x * 1000 + 1e-7);
  return `${Math.floor(k / 1000)}.${String(k % 1000).padStart(3, "0")}…`;
}

const legMin = (d: number, kmh: number) => (60 * d) / kmh;
const trueTotal = (o: RailAuthorOption, d: number) =>
  o.outbound_wait_minutes + legMin(d, o.outbound_kmh) + legMin(d, o.return_kmh);

function standingAt(options: readonly RailAuthorOption[], d: number) {
  const [winner, ...losers] = options
    .map((o) => ({ label: o.label, total: trueTotal(o, d) }))
    .sort((a, b) => a.total - b.total);
  if (!winner) throw new Error(`${CASE_ID} has no services`);
  const beating = losers.map((l) => `${l.label} ${fmt(l.total)} min by ${fmt(l.total - winner.total)} min`).join(" and ");
  return { winner, beating };
}

/** The static lead, built only from decision.json. */
function buildLeadTexts(decision: RailAuthorDecision) {
  const input = decision.changeable_inputs[0];
  const recommended = decision.card.blocks.find((b) => b.kind === "options");
  if (!input || !recommended || recommended.kind !== "options") throw new Error(`${CASE_ID} input lacks its options`);
  const base = input.base;
  const { options } = decision;
  const flip = (d: number) => {
    const s = standingAt(options, d);
    return `${s.winner.label} ${fmt(s.winner.total)} min, beating ${s.beating}`;
  };
  const methods: Array<{ lead: string; total: (o: RailAuthorOption, d: number) => number }> = [
    {
      lead: `Wrong: arithmetic mean speed (${options.map((o) => fmt((o.outbound_kmh + o.return_kmh) / 2)).join(" / ")} km/h) gives`,
      total: (o, d) => o.outbound_wait_minutes + (240 * d) / (o.outbound_kmh + o.return_kmh),
    },
    { lead: "Wrong: skipping the wait before outbound gives", total: (o, d) => trueTotal(o, d) - o.outbound_wait_minutes },
    { lead: "Wrong: charging the wait twice gives", total: (o, d) => trueTotal(o, d) + o.outbound_wait_minutes },
  ];
  const [arithmetic, skipped, doubled] = methods.map(
    (m) =>
      `${m.lead} ${input.choices.map((d) => `${d} km ${options.map((o) => fmt(m.total(o, d))).join(" / ")} min`).join(", ")}.`,
  );
  return {
    facts: `${decision.facts.corridor}: ${options
      .map((o) => `${o.label} ${o.outbound_kmh}/${o.return_kmh} km/h, +${o.outbound_wait_minutes} min wait`)
      .join("; ")}. One fixed wait before outbound only; each leg takes 60 * d / speed min; no other time. Recommended at the default ${base} km: ${recommended.recommended}.`,
    flips: `Baseline ${base} km (default) → ${flip(base)}; ${input.choices
      .filter((d) => d !== base)
      .map((d) => `at ${d} km → ${flip(d)}`)
      .join("; ")}.`,
    arithmetic: arithmetic ?? "",
    skipped: skipped ?? "",
    doubled: doubled ?? "",
  };
}

function buildRailAppletHtml(decision: RailAuthorDecision, variant: AppletVariant): string {
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  const distanceInput = decision.changeable_inputs[0];
  if (!optionsBlock || optionsBlock.kind !== "options" || !distanceInput || decision.options.length !== 3) {
    throw new Error(`${CASE_ID} author input is missing its options or distance control`);
  }
  const base = distanceInput.base;
  const lead = buildLeadTexts(decision);
  const recommendedOpt = decision.options.find((o) => o.label === optionsBlock.recommended) ?? decision.options[0]!;
  const staleOpt = decision.options.find((o) => o.label === SERVICE_LABELS[2]) ?? decision.options[2]!;
  const baseline = standingAt(decision.options, base);

  const distanceButtonsHtml = distanceInput.choices
    .map(
      (d) =>
        `<button type="button" class="distance-btn" data-distance="${d}" aria-pressed="${d === base ? "true" : "false"}">${d} km</button>`,
    )
    .join("");
  const cardsHtml = decision.options
    .map(
      (o) => `<article class="service-card" role="group" aria-label="${escapeHtml(o.label)}">
        <h3>${escapeHtml(o.label)}</h3>
        <div class="service-svg" data-service-svg="${escapeHtml(o.id)}"></div>
        <p class="service-consequence" data-service-consequence="${escapeHtml(o.id)}"></p>
      </article>`,
    )
    .join("\n");

  const payload = {
    variant,
    base,
    recommendedId: recommendedOpt.id,
    staleId: staleOpt.id,
    options: decision.options.map((o) => ({
      id: o.id,
      label: o.label,
      o: o.outbound_kmh,
      r: o.return_kmh,
      w: o.outbound_wait_minutes,
    })),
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
  html, body { margin: 0; padding: 0; background: #f6f7f5; color: #1b221e; font: 11px/1.28 -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; }
  .page { max-width: 1180px; margin: 0 auto; padding: 6px 10px; display: grid; gap: 6px; min-width: 0; }
  .lead { display: grid; gap: 4px; min-width: 0; }
  .lead h1 { margin: 0; font-size: 14px; line-height: 1.2; overflow-wrap: anywhere; }
  .lead p, .purpose { margin: 0; overflow-wrap: anywhere; }
  .purpose { padding: 3px 7px; border-left: 3px solid #266b5c; background: #eaf3ee; }
  .wrong { color: #7c2d12; }
  .controls { display: grid; gap: 5px; padding: 6px 8px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 8px; min-width: 0; }
  .distance-group { margin: 0; padding: 0; border: 0; display: grid; gap: 3px; min-width: 0; }
  .distance-group legend { font-weight: 600; color: #46534b; padding: 0; }
  .distance-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
  .distance-btn { min-height: 34px; border: 1px solid #cfd7d0; border-radius: 8px; background: #ffffff; color: #1b221e; font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; touch-action: manipulation; }
  .distance-btn[aria-pressed="true"] { background: #1d4ed8; border-color: #1d4ed8; color: #ffffff; }
  .readouts { display: grid; gap: 5px; min-width: 0; }
  .readout-box { padding: 4px 7px; border-radius: 7px; border: 1px solid #99b8af; background: #eef6f2; min-width: 0; }
  .readout-box.is-active { border-color: #1d4ed8; background: #eef2ff; }
  .readout-box h2 { margin: 0; font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.03em; color: #46534b; }
  .readout-box p { margin: 0; overflow-wrap: anywhere; }
  .services { display: grid; gap: 8px; min-width: 0; }
  .service-card { padding: 8px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 10px; display: grid; gap: 4px; min-width: 0; }
  .service-card h3 { margin: 0; font-size: 13px; }
  .service-svg svg { display: block; width: 100%; height: auto; }
  .service-consequence { margin: 0; font-size: 12px; overflow-wrap: anywhere; }
  @media (min-width: 900px) {
    .readouts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .services { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
</style>
</head>
<body>
<main class="page">
  <header class="lead">
    <h1>${escapeHtml(decision.card.title)}</h1>
    <blockquote class="purpose">&ldquo;${escapeHtml(decision.what_it_is_for.quote)}&rdquo; &mdash; ${escapeHtml(decision.what_it_is_for.who_and_when)}</blockquote>
    <p>${escapeHtml(lead.facts)}</p>
    <p>${escapeHtml(lead.flips)}</p>
    <p class="wrong">${escapeHtml(lead.arithmetic)}</p>
    <p class="wrong">${escapeHtml(lead.skipped)}</p>
    <p class="wrong">${escapeHtml(lead.doubled)}</p>
  </header>

  <section class="controls" aria-label="One-way distance and the service it favours">
    <fieldset class="distance-group">
      <legend>${escapeHtml(distanceInput.label)} (default ${base} km)</legend>
      <div class="distance-row">${distanceButtonsHtml}</div>
    </fieldset>
    <div class="readouts">
      <div class="readout-box" data-baseline-readout>
        <h2>Baseline recommendation (default ${base} km each way)</h2>
        <p><span data-baseline-winner>${escapeHtml(baseline.winner.label)}</span> ${fmt(baseline.winner.total)} min at ${base} km, beating ${escapeHtml(baseline.beating)}.</p>
      </div>
      <div class="readout-box is-active" data-active-readout role="status" aria-live="polite">
        <h2 data-active-heading></h2>
        <p data-active-summary></p>
      </div>
    </div>
  </section>

  <section class="services" aria-label="Each service's wait and legs at the active distance">
    ${cardsHtml}
  </section>

  <section aria-label="Record the rail service">
    <div id="answer-pick-host"></div>
  </section>
</main>

<script type="module">
  import { mountAnswerPick } from "/index.js";

  const DATA = ${safeJson(payload)};
  const { variant, base, recommendedId, staleId, options } = DATA;
  let current = base;

  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const fmt = (x) => {
    const whole = Math.round(x);
    if (Math.abs(x - whole) < 1e-9) return String(whole);
    const tenths = Math.round(x * 10);
    if (Math.abs(x * 10 - tenths) < 1e-9) return (tenths / 10).toFixed(1);
    const k = Math.floor(x * 1000 + 1e-7);
    return Math.floor(k / 1000) + "." + String(k % 1000).padStart(3, "0") + "…";
  };

  function evaluate(d) {
    const rows = options.map((opt) => {
      let wait = opt.w;
      let out = (60 * d) / opt.o;
      let ret = (60 * d) / opt.r;
      if (variant === "skipped-wait") wait = 0;
      if (variant === "double-wait") wait = 2 * opt.w;
      if (variant === "arithmetic-mean-speed") {
        out = (60 * d) / ((opt.o + opt.r) / 2);
        ret = out;
      }
      return { opt, wait, out, ret, total: wait + out + ret };
    });
    const ranked = [...rows].sort((a, b) => a.total - b.total);
    return { d, rows, winner: ranked[0], runner: ranked[1] };
  }

  function buildSvg(row, d) {
    let x = 20;
    let bars = "";
    const bar = (mins, fill) => {
      const w = Math.round(mins * 25) / 10;
      if (w > 0) bars += '<rect x="' + x + '" y="24" width="' + w + '" height="18" fill="' + fill + '" />';
      x = Math.round((x + w) * 10) / 10;
    };
    bar(row.wait, "#b45309");
    bar(row.out, "#2563eb");
    bar(row.ret, "#16a34a");
    const line = (y, text, bold) =>
      '<text x="8" y="' + y + '" font-size="10"' + (bold ? ' font-weight="700"' : "") + ' fill="#1e293b">' + esc(text) + "</text>";
    return (
      '<svg viewBox="0 0 340 104" role="img" aria-label="' + esc(row.opt.label) + ' round trip">' +
      '<rect x="1" y="1" width="338" height="102" rx="6" fill="#fbfcfb" stroke="#94a3b8" />' +
      bars +
      line(16, row.opt.label + " · " + d + " km each way · total " + fmt(row.total) + " min", true) +
      line(58, "wait " + fmt(row.wait) + " min (before outbound)") +
      line(74, "outbound " + fmt(row.out) + " min at " + row.opt.o + " km/h") +
      line(90, "return " + fmt(row.ret) + " min at " + row.opt.r + " km/h") +
      "</svg>"
    );
  }

  function formatConsequence(row, state) {
    const sum = "Total " + fmt(row.total) + " min (wait " + fmt(row.wait) + " + outbound " + fmt(row.out) + " + return " + fmt(row.ret) + ")";
    if (row === state.winner) {
      return sum + "; fastest at " + state.d + " km, wins by " + fmt(state.runner.total - row.total) + " min over " + state.runner.opt.label + ".";
    }
    return sum + "; " + fmt(row.total - state.winner.total) + " min slower than " + state.winner.opt.label + ".";
  }

  const distanceButtons = Array.from(document.querySelectorAll("button.distance-btn"));
  const activeHeadingEl = document.querySelector("[data-active-heading]");
  const activeSummaryEl = document.querySelector("[data-active-summary]");
  const pickHost = document.getElementById("answer-pick-host");
  let picker = null;

  function buildChoices(state) {
    return state.rows.map((row) => ({
      id: row.opt.id,
      label: row.opt.label,
      badge: row === state.winner ? "Fastest" : undefined,
      badgeTone: row === state.winner ? "good" : undefined,
      summary: fmt(row.total) + " min at " + state.d + " km",
    }));
  }

  function renderAll() {
    for (const btn of distanceButtons) {
      btn.setAttribute("aria-pressed", Number(btn.dataset.distance) === current ? "true" : "false");
    }
    const state = evaluate(current);
    const { winner, runner } = state;
    activeHeadingEl.textContent = "Active recommendation (" + current + " km each way)";
    activeSummaryEl.innerHTML =
      "<span data-active-winner>" + esc(winner.opt.label) + "</span> " + fmt(winner.total) + " min is fastest at " + current +
      " km, by " + fmt(runner.total - winner.total) + " min over " + esc(runner.opt.label) + ". " +
      state.rows.map((row) => esc(row.opt.label) + " " + fmt(row.total) + " min").join(" · ") + ".";
    const staleState = variant === "stale-diagram" ? evaluate(base) : state;
    state.rows.forEach((row, i) => {
      const pictured = row.opt.id === staleId ? staleState : state;
      document.querySelector('[data-service-svg="' + row.opt.id + '"]').innerHTML = buildSvg(pictured.rows[i], pictured.d);
      document.querySelector('[data-service-consequence="' + row.opt.id + '"]').textContent = formatConsequence(row, state);
    });
    if (picker) picker.setChoices(buildChoices(state));
  }

  for (const btn of distanceButtons) {
    btn.addEventListener("click", () => {
      current = Number(btn.dataset.distance);
      renderAll();
    });
  }

  picker = mountAnswerPick(pickHost, {
    choices: buildChoices(evaluate(base)),
    focusedId: recommendedId,
    shortcutTarget: document,
    showPreview: false,
    filterable: false,
    onPick({ id, label }) {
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
 * Reference-page interaction and readout adapter, kept apart from the outcome checks in
 * test/rail-time-applet-grader.ts so any other valid layout can supply its own.
 */
function createReferenceRailAdapter(): RailPageAdapter {
  const asDistance = (value: number | null): Distance | null => DISTANCES.find((d) => d === value) ?? null;
  const soleVisible = async (page: Page, selector: string): Promise<Locator | null> => {
    const el = page.locator(selector);
    if ((await el.count()) !== 1 || !(await el.first().isVisible())) return null;
    return el.first();
  };
  return {
    async setDistance(page: Page, distance: Distance, useTouch: boolean): Promise<void> {
      await activateControl(page.locator(`button.distance-btn[data-distance="${distance}"]`).first(), useTouch);
    },

    async readDistance(page: Page): Promise<Distance | null> {
      const active = await soleVisible(page, 'button.distance-btn[aria-pressed="true"]');
      return active ? asDistance(Number(await active.getAttribute("data-distance"))) : null;
    },

    async readOutcome(page: Page): Promise<RailOutcomeSnapshot> {
      const raw = await page.evaluate((labels) => {
        const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
        const visibleText = (el: Element | null): string =>
          el instanceof HTMLElement ? norm(el.innerText) : norm(el?.textContent);
        const parseDistance = (text: string): number | null => {
          const match = text.match(/(\d+)\s*km each way/i);
          return match ? Number(match[1]) : null;
        };
        const soleLabel = (el: Element | null): string | null => {
          const text = visibleText(el);
          return labels.find((label) => label === text) ?? null;
        };
        const consequences: Record<string, string> = {};
        for (const label of labels) {
          const group = Array.from(document.querySelectorAll('[role="group"]')).find(
            (el) => el.getAttribute("aria-label") === label,
          );
          consequences[label] = visibleText(group?.querySelector("[data-service-consequence]") ?? null);
        }
        const baselineText = visibleText(document.querySelector("[data-baseline-readout]"));
        return {
          activeDistance: parseDistance(visibleText(document.querySelector("[data-active-heading]"))),
          activeWinner: soleLabel(document.querySelector("[data-active-winner]")),
          activeSummaryText: visibleText(document.querySelector("[data-active-summary]")),
          baselineDistance: parseDistance(baselineText),
          baselineWinner: soleLabel(document.querySelector("[data-baseline-winner]")),
          baselineText,
          consequences,
        };
      }, SERVICE_LABELS);
      return {
        ...raw,
        activeDistance: asDistance(raw.activeDistance),
        baselineDistance: asDistance(raw.baselineDistance),
        consequences: raw.consequences as Record<ServiceLabel, string>,
      };
    },

    locateBaselineReadout: (page: Page) => soleVisible(page, "[data-baseline-readout]"),
    locateActiveReadout: (page: Page) => soleVisible(page, "[data-active-readout]"),

    async locateServiceGroup(page: Page, label: ServiceLabel): Promise<Locator | null> {
      const group = page.getByRole("group", { name: label, exact: true });
      if ((await group.count()) !== 1 || !(await group.first().isVisible())) return null;
      return group.first();
    },
  };
}

function formatVariantSummary(name: string, report: RailGradeReport): string {
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | lead=${report.lead.passed} | services=${report.services.distinctPictureCount}/${report.services.serviceCount}(min=${report.services.minLabelPx ?? 0}px) | states=${report.states.passed}(ret=${report.states.returnToDefaultOk}) | digits=${report.digits.passed} | pick=${report.choices.passed} | reasons=${reasons}`;
}

const STATE_KEYS = ["distance-30", "distance-10", "distance-60", "return-30"] as const;

/** At every step, these pictures, every consequence line and the active winner fail. */
const failingEveryStep = (pictured: readonly ServiceLabel[]) =>
  STATE_KEYS.flatMap((key) => [
    ...pictured.map((label) => `state:picture:${label}:${key}`),
    ...SERVICE_LABELS.map((label) => `state:consequence:${label}:${key}`),
    `state:winner:${key}`,
  ]);

describe("invented-rail-time whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes the working rail applet built from decision.json and rejects an arithmetic mean of speeds, a skipped wait, a doubled wait and a stale diagram for exact failures at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput(CASE_ID).decision as unknown as RailAuthorDecision;
      const authoredLabels = authorDecision.options.map((opt) => opt.label);
      const expectedChoiceOrder = [...authoredLabels.slice(1), ...authoredLabels.slice(0, 1)];
      const grading = buildRailGradingSpec(loadDecisionGrading(CASE_ID));
      const defaultState = grading.states.find((state) => state.key === "distance-30");
      const distance10State = grading.states.find((state) => state.key === "distance-10");
      if (!defaultState || !distance10State) {
        throw new Error(`${CASE_ID} grading spec is missing its distance-30 or distance-10 state`);
      }
      const formatExpectedSummary = (state: RailStateExpectation) => {
        const winnerTotal = state.services[state.winner].total;
        const totals = SERVICE_LABELS.map(
          (label) => `${label} ${fmt(state.services[label].total.n / state.services[label].total.d)} min`,
        ).join(" · ");
        return `${state.winner} ${fmt(winnerTotal.n / winnerTotal.d)} min is fastest at ${state.distance} km, by ${fmt(state.lead.n / state.lead.d)} min over ${state.runnerUp}. ${totals}.`;
      };
      const expectedDefaultSummary = formatExpectedSummary(defaultState);
      const expectedDistance10Summary = formatExpectedSummary(distance10State);
      const adapter = createReferenceRailAdapter();

      const cases: readonly AppletVariant[] = [
        "working",
        "arithmetic-mean-speed",
        "skipped-wait",
        "double-wait",
        "stale-diagram",
      ];
      const htmlByVariant = Object.fromEntries(
        cases.map((variant) => [variant, buildRailAppletHtml(authorDecision, variant)]),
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

      const expected: Record<Exclude<AppletVariant, "working">, string[]> = {
        "arithmetic-mean-speed": failingEveryStep(SERVICE_LABELS),
        "skipped-wait": failingEveryStep(["Regional", "Express"]),
        "double-wait": failingEveryStep(["Regional", "Express"]),
        "stale-diagram": ["state:picture:Express:distance-10", "state:picture:Express:distance-60"],
      };

      try {
        const base = `http://127.0.0.1:${server.port}`;
        const allowedUrls = new Set([`${base}/index.js`, `${base}/core.js`, ...cases.map((variant) => `${base}/${variant}`)]);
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
          grade: async (page, variant) => {
            const vp = page.viewportSize();
            let firstDistance10Tap = null as FirstActivationMeasurement | null;
            let distanceActivations = 0;
            const runAdapter: RailPageAdapter =
              variant === "working" && vp?.width === 390 && vp?.height === 844
                ? {
                    ...adapter,
                    setDistance: async (p, distance, useTouch) => {
                      const activationIndex = distanceActivations;
                      distanceActivations += 1;
                      if (firstDistance10Tap || distance !== distance10State.distance) {
                        return adapter.setDistance(p, distance, useTouch);
                      }
                      const [beforeMatches, beforeEvents] = await Promise.all([
                        p.getByText(expectedDistance10Summary).count(),
                        readEventLog(p),
                      ]);
                      const measured = await measureFirstActivationVisibleEffect({
                        control: p.locator(`button.distance-btn[data-distance="${distance}"]`),
                        consequence: p.locator("[data-active-summary]"),
                        expectedConsequence: expectedDistance10Summary,
                        useTouch,
                      });
                      const [afterMatches, afterEvents] = await Promise.all([
                        p.getByText(expectedDistance10Summary).count(),
                        readEventLog(p),
                      ]);
                      firstDistance10Tap = await finalizeFirstActivationMeasurement(p, measured, {
                        expectedBefore: expectedDefaultSummary,
                        expectedAfter: expectedDistance10Summary,
                        recordedByEvents:
                          afterEvents.picks.length !== beforeEvents.picks.length ||
                          afterEvents.undos.length !== beforeEvents.undos.length,
                        extraReasons: [
                          ...(activationIndex !== 0 ? [`not-first-distance-activation:${activationIndex}`] : []),
                          ...(beforeMatches !== 0 && measured.effect.reason !== "consequence-already-visible"
                            ? ["consequence-not-unique-before"]
                            : []),
                          ...(afterMatches > 1 ? ["consequence-not-unique-after"] : []),
                        ],
                      });
                    },
                  }
                : adapter;
            const report = await gradeRailTimeApplet(page, grading, runAdapter);
            return { report, firstDistance10Tap };
          },
        });

        for (const { viewport, results } of guardRequiredScreenRuns(runsByViewport, "rail-time-applet-grader")) {
          console.log(
            [
              `[rail-time-applet-grader] ${viewport.label}`,
              ...results.map(({ item, report }) => formatVariantSummary(item, report.report)),
            ].join("\n"),
          );

          const runFor = (variant: AppletVariant) => results.find((entry) => entry.item === variant)?.report;
          const reportFor = (variant: AppletVariant) => runFor(variant)?.report;
          const workingRun = runFor("working");
          if (workingRun?.firstDistance10Tap) {
            console.log(
              formatFirstActivationMeasurement(
                "rail-time-first-activation",
                viewport.label,
                workingRun.firstDistance10Tap,
              ),
            );
          }
          expect(workingRun).toBeDefined();
          if (!workingRun) continue;
          if (viewport.width === 390 && viewport.height === 844) {
            const firstTap = workingRun.firstDistance10Tap;
            expect(firstTap).not.toBeNull();
            if (firstTap) {
              expect(firstTap.reasons).toEqual([]);
              expect(firstTap.beforeConsequence).toBe(expectedDefaultSummary);
              expect(firstTap.afterConsequence).toBe(expectedDistance10Summary);
              expect(firstTap.scrollBefore).toEqual([0, 0]);
              expect(firstTap.scrollAfter).toEqual([0, 0]);
              expect(firstTap.trustedPointerTypes).toEqual(["touch"]);
              expect(firstTap.effect.reason).toBeNull();
              expect(firstTap.effect.consequenceRect).not.toBeNull();
              expect(firstTap.effect.passed).toBe(true);
              expect(firstTap.passed).toBe(true);
            }
          }
          const working = workingRun.report;
          expect(working.passed).toBe(true);
          expect(working.reasons).toEqual([]);
          expect(working.lead.passed).toBe(true);
          expect(working.services.serviceCount).toBe(3);
          expect(working.services.distinctPictureCount).toBe(3);
          expect(working.services.minLabelPx ?? 0).toBeGreaterThanOrEqual(9.5);
          expect(working.states.steps.map((s) => s.key)).toEqual(grading.states.map((s) => s.key));
          expect(working.states.steps.map((s) => s.activeWinner)).toEqual(["Regional", "Local", "Express", "Regional"]);
          expect(working.states.returnToDefaultOk).toBe(true);
          expect(working.states.noRecordOk).toBe(true);
          expect(working.digits.passed).toBe(true);
          expect(working.choices.steps).toHaveLength(authoredLabels.length);
          expect(working.choices.steps.every((step) => step.ok)).toBe(true);
          expect(working.choices.labels).toEqual(expectedChoiceOrder);
          expect(working.choices.restoredChooserOk).toBe(true);
          expect(working.choices.statePreservedOk).toBe(true);
          expect(working.choices.passed).toBe(true);

          for (const [variant, reasons] of Object.entries(expected) as Array<[AppletVariant, string[]]>) {
            const report = reportFor(variant);
            expect(report).toBeDefined();
            if (!report) continue;
            expect(report.passed).toBe(false);
            expect(report.lead.passed).toBe(true);
            expect(report.services.passed).toBe(true);
            expect(report.states.steps.every((s) => s.controlOk && s.baselineOk)).toBe(true);
            expect(report.states.returnToDefaultOk).toBe(true);
            expect(report.digits.passed).toBe(true);
            expect(report.choices.passed).toBe(true);
            expect(report.reasons).toEqual(reasons);
          }
          expect(reportFor("stale-diagram")?.states.steps.map((s) => s.activeWinner)).toEqual([
            "Regional",
            "Local",
            "Express",
            "Regional",
          ]);
        }
      } finally {
        server.stop(true);
      }
    },
    120_000,
  );
});

describe("invented-rail-time grader helper checks", () => {
  const spec = () => buildRailGradingSpec(loadDecisionGrading(CASE_ID));
  const lead = () => buildLeadTexts(loadDecisionInput(CASE_ID).decision as unknown as RailAuthorDecision);

  test("adds one wait before outbound to exact 60 * d / speed legs", () => {
    const at10 = computeRailState("distance-10", 10);
    expect(at10.services.Express.outbound).toEqual(rational(20, 3));
    expect(at10.services.Express.ret).toEqual(rational(10, 3));
    expect(at10.services.Express.total).toEqual(rational(38));
    expect(at10.services.Express.gap).toEqual(rational(18));
    expect(spec().states.map((s) => [s.winner, s.lead.n])).toEqual([
      ["Regional", 3],
      ["Local", 5],
      ["Express", 12],
      ["Regional", 3],
    ]);
    expect(wrongMethodTotals("arithmetic", 10)).toEqual([rational(15), rational(70, 3), rational(332, 9)]);
    expect(wrongMethodTotals("skipped-wait", 30)).toEqual([rational(60), rational(45), rational(30)]);
    expect(wrongMethodTotals("double-wait", 60)).toEqual([rational(120), rational(110), rational(116)]);
  });

  test("ties each picture to its own wait, both legs and total at the active distance", () => {
    const at10 = computeRailState("distance-10", 10).services;
    const express10 =
      "Express · 10 km each way · total 38 min wait 28 min (before outbound) outbound 6.666… min at 90 km/h return 3.333… min at 180 km/h";
    expect(matchesServicePicture(express10, at10.Express, 10)).toBe(true);
    expect(matchesServicePicture(express10.replace("6.666…", "20/3").replace("3.333…", "3.33"), at10.Express, 10)).toBe(true);
    expect(matchesServicePicture(express10.replace("6.666…", "6.67"), at10.Express, 10)).toBe(true);
    const staleExpress =
      "Express · 30 km each way · total 58 min wait 28 min (before outbound) outbound 20 min at 90 km/h return 10 min at 180 km/h";
    expect(matchesServicePicture(staleExpress, at10.Express, 10)).toBe(false);
    const arithmeticLocal =
      "Local · 10 km each way · total 15 min wait 0 min (before outbound) outbound 7.5 min at 40 km/h return 7.5 min at 120 km/h";
    expect(matchesServicePicture(arithmeticLocal, at10.Local, 10)).toBe(false);
    const at30 = computeRailState("distance-30", 30).services;
    const skippedExpress = staleExpress.replace("total 58", "total 30").replace("wait 28", "wait 0");
    expect(matchesServicePicture(staleExpress, at30.Express, 30)).toBe(true);
    expect(matchesServicePicture(skippedExpress, at30.Express, 30)).toBe(false);
    expect(matchesServicePicture(staleExpress.replace("total 58", "total 86").replace("wait 28", "wait 56"), at30.Express, 30)).toBe(
      false,
    );
  });

  test("requires each consequence's total and its lead or gap to the winner", () => {
    const at30 = computeRailState("distance-30", 30);
    const regional = "Total 55 min (wait 10 + outbound 30 + return 15); fastest at 30 km, wins by 3 min over Express.";
    const local = "Total 60 min (wait 0 + outbound 45 + return 15); 5 min slower than Regional.";
    expect(matchesServiceConsequence(regional, "Regional", at30)).toBe(true);
    expect(matchesServiceConsequence(local, "Local", at30)).toBe(true);
    expect(matchesServiceConsequence(regional.replace("by 3 min", "by 5 min"), "Regional", at30)).toBe(false);
    expect(
      matchesServiceConsequence(
        "Total 60 min (wait 0 + outbound 45 + return 15); fastest at 30 km, wins by 5 min over Regional.",
        "Local",
        at30,
      ),
    ).toBe(false);
    expect(matchesServiceConsequence(local.replace("Total 60", "Total 45"), "Local", at30)).toBe(false);
  });

  test("requires the facts, every distance's standing and each wrong method's totals in the lead", () => {
    const { leadChecks } = spec();
    const texts = lead();
    expect(leadChecks.facts.test(texts.facts)).toBe(true);
    expect(leadChecks.distanceSummary.test(texts.flips)).toBe(true);
    expect(leadChecks.arithmeticContrast.test(texts.arithmetic)).toBe(true);
    expect(leadChecks.skippedWaitContrast.test(texts.skipped)).toBe(true);
    expect(leadChecks.doubleWaitContrast.test(texts.doubled)).toBe(true);

    expect(leadChecks.distanceSummary.test(texts.flips.replace("by 3 min", "by 2 min"))).toBe(false);
    expect(leadChecks.distanceSummary.test(texts.flips.slice(0, texts.flips.lastIndexOf(";")))).toBe(false);
    expect(leadChecks.arithmeticContrast.test(texts.arithmetic.replace("Wrong: ", ""))).toBe(false);
    expect(leadChecks.arithmeticContrast.test(texts.arithmetic.replace("23.333…", "25"))).toBe(false);
    expect(leadChecks.skippedWaitContrast.test(texts.skipped.replace("20 / 15 / 10", "20 / 25 / 38"))).toBe(false);
    expect(leadChecks.doubleWaitContrast.test(texts.skipped)).toBe(false);
    expect(leadChecks.facts.test(texts.facts.replace("+28 min", "+20 min"))).toBe(false);
  });
});
