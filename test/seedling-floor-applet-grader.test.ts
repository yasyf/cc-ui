import { beforeAll, describe, expect, test } from "bun:test";
import { join, resolve } from "node:path";
import type { Browser, Locator, Page } from "playwright-core";
import { loadDecisionGrading, loadDecisionInput } from "../evals/decisions/load.ts";
import {
  activateControl,
  assertRequiredScreenRuns,
  guardRequiredScreenRuns,
  runViewportCasesConcurrently,
} from "./applet-browser-helpers.ts";
import { getBrowser } from "./browser.ts";
import {
  SEEDLING_ALLOWED_FLOORS,
  SEEDLING_OPT_COLD,
  SEEDLING_OPT_HEATED,
  SEEDLING_OPT_OPEN,
  buildSeedlingFloorGradingSpec,
  gradeSeedlingFloorApplet,
  matchesFixedBaseline,
  matchesOptionConsequence,
  matchesOptionSvgNumericLabels,
  matchesPreservedUndoFloor,
  type FloorSetting,
  type SeedlingFloorGradeReport,
  type SeedlingFloorPageAdapter,
  type SeedlingFloorStepKey,
  type SeedlingOptionId,
  type SeedlingOptionLabel,
  type SeedlingOutcomeSnapshot,
  type WeatherScenarioId,
} from "./seedling-floor-applet-grader.ts";

type AppletVariant = "working" | "average-vs-floor" | "strict-boundary" | "wrong-pick-option";

interface WeatherScenario {
  id: WeatherScenarioId;
  label: string;
  probability_pct: number;
}

interface SeedlingOption {
  id: SeedlingOptionId;
  label: SeedlingOptionLabel;
  survivors: Record<WeatherScenarioId, number>;
  summary: string;
}

interface SeedlingAuthorDecision {
  drive: string;
  why_now: string;
  what_it_is_for: { quote: string; who_and_when: string };
  facts: {
    greenhouse: string;
    batch: string;
    seedling_count: number;
    default_floor_f: FloorSetting;
    floor_choices: FloorSetting[];
  };
  weather_scenarios: WeatherScenario[];
  options: SeedlingOption[];
  changeable_inputs: Array<{
    id: string;
    label: string;
    base: number;
    choices: number[];
    meaning: string;
  }>;
  card: {
    title: string;
    blocks: Array<
      | { kind: "text"; text: string }
      | { kind: "table"; columns: string[]; rows: string[][] }
      | { kind: "options"; options: Array<{ label: string }>; recommended: string; reason: string }
    >;
  };
  exploration: Record<string, string>;
}

const PIECE_DIR = resolve(import.meta.dir, "..", "src", "pieces", "answer-pick");
const HTML_HEADERS = { "content-type": "text/html; charset=utf-8" };
const JS_HEADERS = { "content-type": "text/javascript; charset=utf-8" };
const HTML_ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => HTML_ESC[ch] ?? ch);
const safeJson = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");

function buildSeedlingFloorAppletHtml(decision: SeedlingAuthorDecision, variant: AppletVariant): string {
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  const floorInput = decision.changeable_inputs.find((c) => c.id === "minimum_floor_f");
  if (
    !optionsBlock ||
    optionsBlock.kind !== "options" ||
    !floorInput ||
    decision.options.length !== 3 ||
    decision.weather_scenarios.length !== 3
  ) {
    throw new Error("invented-seedling-floor author input is missing required options, weather scenarios, or floor control");
  }

  const recommendedLabel = optionsBlock.recommended;
  const recommendedOpt = decision.options.find((o) => o.label === recommendedLabel) ?? decision.options[1]!;
  const weatherSummary = decision.weather_scenarios.map((s) => `${s.label} ${s.probability_pct}%`).join(", ");
  const floorButtonsHtml = decision.facts.floor_choices
    .map(
      (f) =>
        `<button type="button" class="floor-btn" data-floor="${f}" aria-pressed="${f === decision.facts.default_floor_f ? "true" : "false"}">${f}</button>`,
    )
    .join("");

  const optionCardsHtml = decision.options
    .map(
      (opt) => `<article class="option-card" role="group" aria-label="${escapeHtml(opt.label)}" data-option-card="${escapeHtml(opt.id)}">
        <div class="option-head">
          <h3>${escapeHtml(opt.label)}</h3>
          <span class="badge" data-option-status="${escapeHtml(opt.id)}"></span>
        </div>
        <div class="option-svg" data-option-svg="${escapeHtml(opt.id)}"></div>
        <p class="option-consequence" data-option-consequence="${escapeHtml(opt.id)}"></p>
      </article>`,
    )
    .join("\n");

  const payload = {
    variant,
    facts: decision.facts,
    weatherScenarios: decision.weather_scenarios,
    options: decision.options,
    recommendedId: recommendedOpt.id,
    recommendedLabel,
  };

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(decision.card.title)}</title>
<style>
  *, *::before, *::after { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #f6f7f5; color: #1b221e; font: 13px/1.34 -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; }
  .page { max-width: 1180px; margin: 0 auto; padding: 8px 10px; display: grid; gap: 7px; min-width: 0; }
  .lead { display: grid; gap: 5px; min-width: 0; }
  .lead h1 { margin: 0; font-size: 15px; line-height: 1.22; overflow-wrap: anywhere; }
  .purpose { margin: 0; padding: 5px 8px; border-left: 3px solid #266b5c; background: #eaf3ee; border-radius: 6px; font-size: 11.5px; line-height: 1.28; }
  .lead-facts { display: grid; gap: 3px; padding: 6px 8px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 9px; font-size: 11.5px; line-height: 1.28; }
  .lead-facts p { margin: 0; overflow-wrap: anywhere; }
  .controls { display: grid; gap: 6px; padding: 7px 8px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 10px; min-width: 0; }
  .floor-row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
  .floor-label { font-size: 11.5px; font-weight: 650; color: #46534b; }
  .floor-group { display: inline-flex; flex-wrap: wrap; gap: 5px; }
  .floor-btn { min-height: 36px; min-width: 44px; padding: 4px 10px; border: 1px solid #cfd7d0; border-radius: 999px; background: #ffffff; color: #1b221e; font: inherit; font-size: 12px; font-weight: 650; cursor: pointer; touch-action: manipulation; }
  .floor-btn[aria-pressed="true"] { background: #266b5c; border-color: #266b5c; color: #ffffff; }
  .outcomes { display: grid; gap: 5px; min-width: 0; }
  .outcome-box { padding: 6px 8px; border-radius: 8px; border: 1px solid #d9e0da; background: #fafbfa; display: grid; gap: 2px; min-width: 0; }
  .outcome-box.is-baseline { border-color: #99b8af; background: #eef6f2; }
  .outcome-box.is-active { border-color: #2e7d5b; background: #e8f5ee; }
  .outcome-box h2 { margin: 0; font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.04em; color: #46534b; }
  .outcome-box p { margin: 0; font-size: 11.5px; line-height: 1.28; overflow-wrap: anywhere; }
  .option-groups { display: grid; gap: 8px; min-width: 0; }
  .option-card { padding: 9px 10px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 10px; display: grid; gap: 5px; min-width: 0; }
  .option-card.is-winner { border-color: #246b4d; box-shadow: inset 3px 0 0 #246b4d; }
  .option-card.is-disqualified { border-color: #d9b6ae; }
  .option-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
  .option-card h3 { margin: 0; font-size: 14px; line-height: 1.24; }
  .badge { font-size: 11px; font-weight: 650; padding: 2px 8px; border-radius: 999px; background: #eff2ef; color: #3d4942; }
  .badge.good { background: #e6f4ec; color: #1d5d41; }
  .badge.bad { background: #fdeee9; color: #7c2618; }
  .option-svg { width: 100%; min-width: 0; }
  .option-svg svg { display: block; width: 100%; height: auto; max-width: 100%; }
  .option-consequence { margin: 0; font-size: 12px; color: #35413a; overflow-wrap: anywhere; }
  .pick-section { min-width: 0; }
  @media (min-width: 900px) {
    .outcomes { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .option-groups { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
</style>
</head>
<body>
<main class="page">
  <header class="lead">
    <h1>${escapeHtml(decision.card.title)}</h1>
    <blockquote class="purpose">&ldquo;${escapeHtml(decision.what_it_is_for.quote)}&rdquo; &mdash; ${escapeHtml(decision.what_it_is_for.who_and_when)}</blockquote>
    <div class="lead-facts">
      <p>${decision.facts.seedling_count} seedlings, 1 option before weather (${escapeHtml(weatherSummary)}). Hard floor F holds inclusively (&gt;= F) in every scenario before maximizing expected survivors (Open bench 85, Heated frame 80, Cold frame 72.5).</p>
      <p>Default F = ${decision.facts.default_floor_f} recommends <strong>${escapeHtml(recommendedLabel)}</strong> (worst 60, expected 80; Cold frame eligible at 70 / 72.5; Open bench fails cold 40 &lt; 60). Reject the average-against-F decoy (keeps all three and picks Open bench at 85). Allowed F (${decision.facts.floor_choices.join(", ")}): 40 &rarr; Open bench, 41/60 &rarr; Heated frame, 61/70 &rarr; Cold frame.</p>
    </div>
  </header>

  <section class="controls" aria-label="Minimum survivor floor and live recommendations">
    <div class="floor-row">
      <span class="floor-label">${escapeHtml(floorInput.label)}:</span>
      <div class="floor-group" role="group" aria-label="Allowed floor settings">
        ${floorButtonsHtml}
      </div>
    </div>
    <div class="outcomes">
      <div class="outcome-box is-baseline" data-baseline-readout>
        <h2>Baseline recommendation (fixed F = ${decision.facts.default_floor_f})</h2>
        <p data-baseline-text>Baseline pick: ${escapeHtml(recommendedLabel)} (F = ${decision.facts.default_floor_f}; eligible: Heated frame, Cold frame; worst 60; expected 80).</p>
      </div>
      <div class="outcome-box is-active" data-active-readout>
        <h2>Active recommendation</h2>
        <p role="status" aria-live="polite" data-active-text></p>
      </div>
    </div>
  </section>

  <section class="option-groups" aria-label="Option scenario pictures and live consequences">
    ${optionCardsHtml}
  </section>

  <section class="pick-section" aria-label="Record your choice">
    <div id="answer-pick-host"></div>
  </section>
</main>

<script type="module">
  import { mountAnswerPick } from "/index.js";

  const DATA = ${safeJson(payload)};
  const { variant, facts, weatherScenarios, options, recommendedId } = DATA;

  let activeFloorF = facts.default_floor_f;

  const floorButtons = Array.from(document.querySelectorAll("button.floor-btn"));
  const activeTextEl = document.querySelector("[data-active-text]");

  function fmtNum(n) {
    return Number.isInteger(n) ? String(n) : String(Math.round(n * 10) / 10);
  }

  function evaluateOption(opt, floorF) {
    const counts = opt.survivors;
    const worst = Math.min(...weatherScenarios.map((s) => counts[s.id]));
    const expected =
      weatherScenarios.reduce((sum, s) => sum + counts[s.id] * s.probability_pct, 0) / 100;

    let scenarioPass;
    let eligible;
    let shortfall;

    if (variant === "average-vs-floor") {
      const avgMeets = expected >= floorF;
      scenarioPass = { cold: avgMeets, mild: avgMeets, hot: avgMeets };
      eligible = avgMeets;
      shortfall = Math.max(0, floorF - expected);
    } else if (variant === "strict-boundary") {
      scenarioPass = {
        cold: counts.cold > floorF,
        mild: counts.mild > floorF,
        hot: counts.hot > floorF,
      };
      eligible = scenarioPass.cold && scenarioPass.mild && scenarioPass.hot;
      shortfall = eligible ? 0 : Math.max(0, floorF - worst);
    } else {
      scenarioPass = {
        cold: counts.cold >= floorF,
        mild: counts.mild >= floorF,
        hot: counts.hot >= floorF,
      };
      eligible = scenarioPass.cold && scenarioPass.mild && scenarioPass.hot;
      shortfall = eligible ? 0 : Math.max(0, floorF - worst);
    }

    return {
      opt,
      counts,
      worst,
      expected,
      scenarioPass,
      eligible,
      shortfall,
    };
  }

  function renderOptionSvg(ev, floorF) {
    const trackX = 76;
    const trackW = 190;
    const floorX = Math.round((trackX + (floorF / facts.seedling_count) * trackW) * 10) / 10;
    const headerStatus = ev.eligible ? "ELIGIBLE" : "FAILS F";
    const headerColor = ev.eligible ? "#1d5d41" : "#7c2618";
    const footerText = ev.eligible
      ? "Meets F=" + floorF + " all scenarios · Avg " + fmtNum(ev.expected) + " >= " + floorF
      : "Short " + fmtNum(ev.shortfall) + " vs F=" + floorF + " · Decoy avg " + fmtNum(ev.expected) + " >= " + floorF;

    const rows = weatherScenarios.map((s, idx) => {
      const y = 30 + idx * 26;
      const val = ev.counts[s.id];
      const barW = Math.round((val / facts.seedling_count) * trackW * 10) / 10;
      const ok = ev.scenarioPass[s.id];
      const fill = ok ? "#e6f4ec" : "#fdeee9";
      const stroke = ok ? "#246b4d" : "#b23f2c";
      const valColor = ok ? "#1d5d41" : "#7c2618";
      const statusWord = ok ? "OK" : "FAIL";
      return (
        '<text x="10" y="' + (y + 14) + '" font-size="10.5" font-family="sans-serif" fill="#1b221e">' +
        s.label + " " + s.probability_pct + "%</text>" +
        '<rect x="' + trackX + '" y="' + y + '" width="' + trackW + '" height="20" rx="4" fill="#f1f4f1" stroke="#dce2dc" stroke-width="1" />' +
        '<rect data-scenario-bar="' + s.id + '" data-survivors="' + val + '" x="' + trackX + '" y="' + y + '" width="' + barW + '" height="20" rx="4" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.4" />' +
        '<text x="274" y="' + (y + 14) + '" font-size="10.5" font-weight="600" font-family="sans-serif" fill="' + valColor + '">' +
        val + " " + statusWord + "</text>"
      );
    });

    return [
      '<svg viewBox="0 0 340 160" role="img" aria-label="Weather survivor scenarios for ' + ev.opt.label + '">',
      '<rect x="1" y="1" width="338" height="158" rx="8" fill="#fbfcfb" stroke="#e2e7e2" />',
      '<text x="10" y="18" font-size="11" font-weight="600" font-family="sans-serif" fill="#1b221e">' +
        ev.opt.label + " · Min " + ev.worst + " · Avg " + fmtNum(ev.expected) + "</text>",
      '<text x="330" y="18" text-anchor="end" font-size="10.5" font-weight="700" font-family="sans-serif" fill="' +
        headerColor + '">' + headerStatus + "</text>",
      ...rows,
      '<line data-floor-line="' + floorF + '" x1="' + floorX + '" y1="26" x2="' + floorX + '" y2="108" stroke="#b23f2c" stroke-width="2" stroke-dasharray="4 2" />',
      '<text x="' + floorX + '" y="124" text-anchor="middle" font-size="10.5" font-weight="600" font-family="sans-serif" fill="#7c2618">Floor F = ' + floorF + "</text>",
      '<text x="10" y="148" font-size="10.5" font-family="sans-serif" fill="#35413a">' + footerText + "</text>",
      "</svg>",
    ].join("");
  }

  function renderAll() {
    for (const btn of floorButtons) {
      btn.setAttribute("aria-pressed", Number(btn.dataset.floor) === activeFloorF ? "true" : "false");
    }

    const evals = options.map((opt) => evaluateOption(opt, activeFloorF));
    const eligible = evals.filter((ev) => ev.eligible);
    const disqualified = evals.filter((ev) => !ev.eligible);
    const winner = eligible.length > 0 ? [...eligible].sort((a, b) => b.expected - a.expected)[0] : null;

    const eligNames = eligible.length > 0 ? eligible.map((ev) => ev.opt.label).join(", ") : "None";
    const disqNames = disqualified.length > 0 ? disqualified.map((ev) => ev.opt.label).join(", ") : "None";

    if (winner) {
      activeTextEl.textContent =
        "Active pick at F = " +
        activeFloorF +
        ": " +
        winner.opt.label +
        " (worst " +
        winner.worst +
        ", expected " +
        fmtNum(winner.expected) +
        "). Eligible: " +
        eligNames +
        ". Disqualified: " +
        disqNames +
        ".";
    } else {
      activeTextEl.textContent =
        "Active pick at F = " +
        activeFloorF +
        ": None. Eligible: None. Disqualified: " +
        disqNames +
        ".";
    }

    for (const ev of evals) {
      const card = document.querySelector('[data-option-card="' + ev.opt.id + '"]');
      const statusEl = document.querySelector('[data-option-status="' + ev.opt.id + '"]');
      const svgEl = document.querySelector('[data-option-svg="' + ev.opt.id + '"]');
      const consEl = document.querySelector('[data-option-consequence="' + ev.opt.id + '"]');
      if (!card || !statusEl || !svgEl || !consEl) continue;

      const isWinner = winner !== null && winner.opt.id === ev.opt.id;
      card.classList.toggle("is-winner", isWinner);
      card.classList.toggle("is-disqualified", !ev.eligible);

      statusEl.className = "badge " + (ev.eligible ? "good" : "bad");
      statusEl.textContent = isWinner ? "Winner · Eligible" : ev.eligible ? "Eligible" : "Disqualified";

      svgEl.innerHTML = renderOptionSvg(ev, activeFloorF);

      const baseNote =
        activeFloorF === facts.default_floor_f
          ? "Matches baseline F = " + facts.default_floor_f + "."
          : "Baseline F = " + facts.default_floor_f + " keeps Heated frame.";
      if (ev.eligible) {
        consEl.textContent =
          "Eligible at F = " +
          activeFloorF +
          " (worst " +
          ev.worst +
          " >= " +
          activeFloorF +
          ", expected " +
          fmtNum(ev.expected) +
          "). " +
          baseNote;
      } else {
        consEl.textContent =
          "Disqualified at F = " +
          activeFloorF +
          " (worst " +
          ev.worst +
          ", short by " +
          fmtNum(ev.shortfall) +
          "; expected " +
          fmtNum(ev.expected) +
          " fails hard floor despite average). " +
          baseNote;
      }
    }
  }

  for (const btn of floorButtons) {
    btn.addEventListener("click", () => {
      const next = Number(btn.dataset.floor);
      if (facts.floor_choices.includes(next)) {
        activeFloorF = next;
        renderAll();
      }
    });
  }

  const pickHost = document.getElementById("answer-pick-host");
  const picker = mountAnswerPick(pickHost, {
    choices: options.map((opt) => ({
      id: opt.id,
      label: opt.label,
      summary: opt.summary,
    })),
    focusedId: recommendedId,
    shortcutTarget: document,
    showPreview: false,
    filterable: false,
    onPick({ id, label }) {
      if (variant === "wrong-pick-option") {
        const wrong = options.find((opt) => opt.id !== id);
        if (wrong) {
          picker.setRecordState({ status: "recorded", id: wrong.id, label: wrong.label });
          return;
        }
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
 * Page-specific interaction adapter for the reference applet built from decision.json.
 * Kept separate from outcome checks in test/seedling-floor-applet-grader.ts so another
 * valid page with different controls or layout can supply its own adapter.
 */
function createReferenceSeedlingFloorAdapter(): SeedlingFloorPageAdapter {
  return {
    async setFloorSetting(page: Page, floorF: FloorSetting, useTouch: boolean): Promise<void> {
      const btn = page.locator(`button.floor-btn[data-floor="${floorF}"]`).first();
      if ((await btn.getAttribute("aria-pressed")) !== "true") {
        await activateControl(btn, useTouch);
      }
    },

    async readFloorSetting(page: Page): Promise<FloorSetting | null> {
      const active = page.locator('button.floor-btn[aria-pressed="true"]');
      if ((await active.count()) !== 1 || !(await active.first().isVisible())) return null;
      const val = Number(await active.first().getAttribute("data-floor"));
      return val === 40 || val === 41 || val === 60 || val === 61 || val === 70 ? val : null;
    },

    async readOutcome(page: Page): Promise<SeedlingOutcomeSnapshot> {
      return page.evaluate(() => {
        const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
        const ALL_LABELS: readonly SeedlingOptionLabel[] = ["Open bench", "Heated frame", "Cold frame"];
        const ALL_IDS: readonly SeedlingOptionId[] = ["open-bench", "heated-frame", "cold-frame"];
        const LABEL_BY_ID: Record<SeedlingOptionId, SeedlingOptionLabel> = {
          "open-bench": "Open bench",
          "heated-frame": "Heated frame",
          "cold-frame": "Cold frame",
        };
        const parseOptionLabel = (raw: string): SeedlingOptionLabel | null => {
          const found = ALL_LABELS.find((l) => l.toLowerCase() === raw.trim().toLowerCase());
          return found ?? null;
        };
        const parseLabelList = (raw: string): SeedlingOptionLabel[] => {
          if (!raw || /^none$/i.test(raw.trim())) return [];
          return raw
            .split(",")
            .map((part) => parseOptionLabel(part))
            .filter((item): item is SeedlingOptionLabel => item !== null);
        };
        const toFloor = (raw: number): FloorSetting | null =>
          raw === 40 || raw === 41 || raw === 60 || raw === 61 || raw === 70 ? raw : null;

        const availableFloors = Array.from(document.querySelectorAll("button.floor-btn"))
          .map((btn) => Number(btn.getAttribute("data-floor")))
          .filter((n) => Number.isFinite(n));

        const baselineText = norm(document.querySelector("[data-baseline-text]")?.textContent);
        const baseFloorMatch = baselineText.match(/F\s*=\s*(\d+)/i);
        const baseWinnerMatch = baselineText.match(/Baseline\s+pick:\s*(Open bench|Heated frame|Cold frame)/i);
        const baseEligMatch = baselineText.match(/eligible:\s*([^;)]+)/i);
        const baseWorstMatch = baselineText.match(/worst\s+(\d+(?:\.\d+)?)/i);
        const baseExpMatch = baselineText.match(/expected\s+(\d+(?:\.\d+)?)/i);

        const activeText = norm(document.querySelector("[data-active-text]")?.textContent);
        const actFloorMatch = activeText.match(/F\s*=\s*(\d+)/i);
        const actWinnerMatch = activeText.match(
          /Active\s+pick\s+at\s+F\s*=\s*\d+:\s*(Open bench|Heated frame|Cold frame|None)/i,
        );
        const actWorstMatch = activeText.match(/worst\s+(\d+(?:\.\d+)?)/i);
        const actExpMatch = activeText.match(/expected\s+(\d+(?:\.\d+)?)/i);
        const actEligMatch = activeText.match(/Eligible:\s*([^.]+)\./i);
        const actDisqMatch = activeText.match(/Disqualified:\s*([^.]+)\./i);

        const options = {} as Record<SeedlingOptionId, SeedlingOutcomeSnapshot["options"][SeedlingOptionId]>;
        for (const id of ALL_IDS) {
          const card = document.querySelector(`[data-option-card="${id}"]`);
          const statusText = norm(document.querySelector(`[data-option-status="${id}"]`)?.textContent);
          const consequenceText = norm(document.querySelector(`[data-option-consequence="${id}"]`)?.textContent);
          const svg = card?.querySelector("svg") ?? null;
          const svgRect = svg ? svg.getBoundingClientRect() : null;
          const floorLine = svg?.querySelector("[data-floor-line]") ?? null;
          const floorLineRect = floorLine ? floorLine.getBoundingClientRect() : null;
          const floorLineFAttr = floorLine?.getAttribute("data-floor-line");

          const worstMatch = consequenceText.match(/worst\s+(\d+(?:\.\d+)?)/i);
          const expMatch = consequenceText.match(/expected\s+(\d+(?:\.\d+)?)/i);
          const shortMatch = consequenceText.match(/short\s+by\s+(\d+(?:\.\d+)?)/i);
          const eligible = /\bEligible\b/i.test(statusText)
            ? true
            : /\bDisqualified\b/i.test(statusText)
              ? false
              : null;

          const scenarios = {} as Record<
            WeatherScenarioId,
            { scenario: WeatherScenarioId; survivors: number | null; meetsFloorVisually: boolean | null }
          >;
          for (const scen of ["cold", "mild", "hot"] as const) {
            const bar = svg?.querySelector(`[data-scenario-bar="${scen}"]`) ?? null;
            const valAttr = bar?.getAttribute("data-survivors");
            const survivors = valAttr !== null && valAttr !== undefined ? Number(valAttr) : null;
            let meetsFloorVisually: boolean | null = null;
            if (bar) {
              const fill = getComputedStyle(bar).fill.replace(/\s+/g, "");
              const stroke = getComputedStyle(bar).stroke.replace(/\s+/g, "");
              if (fill === "rgb(230,244,236)" && stroke === "rgb(36,107,77)") {
                meetsFloorVisually = true;
              } else if (fill === "rgb(253,238,233)" && stroke === "rgb(178,63,44)") {
                meetsFloorVisually = false;
              }
            }
            scenarios[scen] = {
              scenario: scen,
              survivors: survivors !== null && Number.isFinite(survivors) ? survivors : null,
              meetsFloorVisually,
            };
          }

          options[id] = {
            id,
            label: LABEL_BY_ID[id],
            worst: worstMatch?.[1] !== undefined ? Number(worstMatch[1]) : null,
            expected: expMatch?.[1] !== undefined ? Number(expMatch[1]) : null,
            eligible,
            shortfall: eligible === true ? 0 : shortMatch?.[1] !== undefined ? Number(shortMatch[1]) : null,
            isWinner: Boolean(card?.classList.contains("is-winner")),
            scenarios,
            floorLineX:
              floorLineRect && svgRect ? Math.round((floorLineRect.left - svgRect.left) * 10) / 10 : null,
            floorLineF: floorLineFAttr !== null && floorLineFAttr !== undefined ? Number(floorLineFAttr) : null,
            consequenceText,
          };
        }

        return {
          availableFloors,
          activeFloorF: actFloorMatch?.[1] !== undefined ? toFloor(Number(actFloorMatch[1])) : null,
          baselineFloorF: baseFloorMatch?.[1] !== undefined ? Number(baseFloorMatch[1]) : null,
          baselineWinner: baseWinnerMatch?.[1] ? parseOptionLabel(baseWinnerMatch[1]) : null,
          baselineWorst: baseWorstMatch?.[1] !== undefined ? Number(baseWorstMatch[1]) : null,
          baselineExpected: baseExpMatch?.[1] !== undefined ? Number(baseExpMatch[1]) : null,
          baselineEligible: baseEligMatch?.[1] ? parseLabelList(baseEligMatch[1]) : [],
          baselineText,
          activeWinner:
            actWinnerMatch?.[1] && actWinnerMatch[1].toLowerCase() !== "none"
              ? parseOptionLabel(actWinnerMatch[1])
              : null,
          activeWinnerWorst: actWorstMatch?.[1] !== undefined ? Number(actWorstMatch[1]) : null,
          activeWinnerExpected: actExpMatch?.[1] !== undefined ? Number(actExpMatch[1]) : null,
          eligibleLabels: actEligMatch?.[1] ? parseLabelList(actEligMatch[1]) : [],
          disqualifiedLabels: actDisqMatch?.[1] ? parseLabelList(actDisqMatch[1]) : [],
          activeText,
          options,
        };
      });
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

    async locateOptionPicture(page: Page, label: SeedlingOptionLabel): Promise<Locator | null> {
      const group = page.getByRole("group", { name: label, exact: true });
      if ((await group.count()) !== 1 || !(await group.first().isVisible())) return null;
      return group.first();
    },
  };
}

function formatVariantSummary(name: string, report: SeedlingFloorGradeReport): string {
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | lead=${report.lead.passed} | pics=${report.pictures.distinctPictureCount}/${report.pictures.optionCount}(min=${report.pictures.minLabelPx ?? 0}px,mono=${report.pictures.floorLineMonotoneOk},upd=${report.pictures.updatedAcrossFloorsOk}) | floors=${report.floors.passed}(5=${report.floors.allFiveSettingsOk},rev=${report.floors.reversibleOk}) | digits=${report.digits.passed} | pick=${report.choices.passed} | reasons=${reasons}`;
}

async function recordPickedLabels<T>(page: Page, run: () => Promise<T>): Promise<{ report: T; pickedLabels: string[] }> {
  await page.evaluate(() => {
    const sym = Symbol.for("cc.ui.test.pickedLabels");
    const doc = document as unknown as Record<symbol, unknown>;
    const picked: string[] = [];
    const onPick = (ev: Event) => {
      const label = (ev as CustomEvent<{ label?: unknown } | null>).detail?.label;
      if (typeof label === "string") picked.push(label);
    };
    document.addEventListener("cc-pick", onPick);
    doc[sym] = { picked, onPick };
  });
  try {
    const report = await run();
    const pickedLabels = await page.evaluate(() => {
      const sym = Symbol.for("cc.ui.test.pickedLabels");
      const doc = document as unknown as Record<symbol, { picked: string[] } | undefined>;
      return doc[sym]?.picked ?? [];
    });
    return { report, pickedLabels };
  } finally {
    await page
      .evaluate(() => {
        const sym = Symbol.for("cc.ui.test.pickedLabels");
        const doc = document as unknown as Record<symbol, { onPick: (ev: Event) => void } | undefined>;
        const entry = doc[sym];
        if (!entry) return;
        document.removeEventListener("cc-pick", entry.onPick);
        delete doc[sym];
      })
      .catch(() => {});
  }
}

describe("invented-seedling-floor whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes working seedling-floor applet built from decision.json and rejects average-vs-floor, strict-boundary, and wrong-pick variants at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("invented-seedling-floor")
        .decision as unknown as SeedlingAuthorDecision;
      const grading = buildSeedlingFloorGradingSpec(loadDecisionGrading("invented-seedling-floor"));
      const adapter = createReferenceSeedlingFloorAdapter();
      const authoredLabels = authorDecision.options.map((opt) => opt.label);
      const expectedPickedLabels =
        authoredLabels.length > 1 ? [...authoredLabels.slice(1), authoredLabels[0]!] : authoredLabels;

      const htmlByVariant: Record<AppletVariant, string> = {
        working: buildSeedlingFloorAppletHtml(authorDecision, "working"),
        "average-vs-floor": buildSeedlingFloorAppletHtml(authorDecision, "average-vs-floor"),
        "strict-boundary": buildSeedlingFloorAppletHtml(authorDecision, "strict-boundary"),
        "wrong-pick-option": buildSeedlingFloorAppletHtml(authorDecision, "wrong-pick-option"),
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
            return new Response(htmlByVariant[variant as AppletVariant], { headers: HTML_HEADERS });
          }
          return new Response("Not Found", { status: 404 });
        },
      });

      const avgDecoyFailKeys: readonly SeedlingFloorStepKey[] = [
        "f-60-default",
        "f-41",
        "f-61",
        "f-70",
        "f-60-return",
      ];
      const expectedAverageVsFloorReasons = avgDecoyFailKeys.flatMap((key) => [
        `state:eligible:${key}`,
        `state:winner:${key}`,
        `state:svg:${key}`,
        `state:consequences:${key}`,
      ]);

      const strictBoundaryFailKeys: readonly SeedlingFloorStepKey[] = [
        "f-60-default",
        "f-40",
        "f-70",
        "f-60-return",
      ];
      const expectedStrictBoundaryReasons = strictBoundaryFailKeys.flatMap((key) => [
        `state:eligible:${key}`,
        `state:winner:${key}`,
        `state:svg:${key}`,
        `state:consequences:${key}`,
      ]);

      const expectedWrongPickReasons = [
        `confirmation-mismatch:${SEEDLING_OPT_HEATED}`,
        `confirmation-mismatch:${SEEDLING_OPT_COLD}`,
        `confirmation-mismatch:${SEEDLING_OPT_OPEN}`,
      ];

      try {
        const base = `http://127.0.0.1:${server.port}`;
        const cases: readonly AppletVariant[] = [
          "working",
          "average-vs-floor",
          "strict-boundary",
          "wrong-pick-option",
        ];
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
          grade: async (page, variant) =>
            variant === "working"
              ? recordPickedLabels(page, () => gradeSeedlingFloorApplet(page, grading, adapter))
              : { report: await gradeSeedlingFloorApplet(page, grading, adapter), pickedLabels: [] as string[] },
        });

        for (const { viewport, results } of guardRequiredScreenRuns(runsByViewport, "seedling-floor-applet-grader")) {
          console.log(
            [
              `[seedling-floor-applet-grader] ${viewport.label}`,
              ...results.map(({ item, report }) => formatVariantSummary(item, report.report)),
            ].join("\n"),
          );

          const runOf = (variant: AppletVariant) => results.find((entry) => entry.item === variant)?.report;
          const workingRun = runOf("working");
          const avgVsFloor = runOf("average-vs-floor")?.report;
          const strictBoundary = runOf("strict-boundary")?.report;
          const wrongPick = runOf("wrong-pick-option")?.report;

          expect(workingRun).toBeDefined();
          expect(avgVsFloor).toBeDefined();
          expect(strictBoundary).toBeDefined();
          expect(wrongPick).toBeDefined();
          if (!workingRun || !avgVsFloor || !strictBoundary || !wrongPick) continue;
          const working = workingRun.report;

          // 1. Working page passes completely at both widths
          expect(working.passed).toBe(true);
          expect(working.reasons).toEqual([]);
          expect(working.hasHorizontalOverflow).toBe(false);
          expect(working.lead.passed).toBe(true);
          expect(working.pictures.optionCount).toBe(3);
          expect(working.pictures.distinctPictureCount).toBe(3);
          expect(working.pictures.minLabelPx ?? 0).toBeGreaterThanOrEqual(9.5);
          expect(working.pictures.floorLineMonotoneOk).toBe(true);
          expect(working.pictures.updatedAcrossFloorsOk).toBe(true);
          expect(working.pictures.passed).toBe(true);
          expect(working.floors.allowedFloorsOnlyOk).toBe(true);
          expect(working.floors.allFiveSettingsOk).toBe(true);
          expect(working.floors.reversibleOk).toBe(true);
          expect(working.floors.noRecordOk).toBe(true);
          expect(working.floors.passed).toBe(true);

          const stepByKey = new Map(working.floors.steps.map((s) => [s.key, s]));
          expect(stepByKey.get("f-60-default")?.eligibleLabels).toEqual([SEEDLING_OPT_HEATED, SEEDLING_OPT_COLD]);
          expect(stepByKey.get("f-60-default")?.activeWinner).toBe(SEEDLING_OPT_HEATED);
          expect(stepByKey.get("f-40")?.eligibleLabels).toEqual([
            SEEDLING_OPT_OPEN,
            SEEDLING_OPT_HEATED,
            SEEDLING_OPT_COLD,
          ]);
          expect(stepByKey.get("f-40")?.activeWinner).toBe(SEEDLING_OPT_OPEN);
          expect(stepByKey.get("f-41")?.eligibleLabels).toEqual([SEEDLING_OPT_HEATED, SEEDLING_OPT_COLD]);
          expect(stepByKey.get("f-41")?.activeWinner).toBe(SEEDLING_OPT_HEATED);
          expect(stepByKey.get("f-61")?.eligibleLabels).toEqual([SEEDLING_OPT_COLD]);
          expect(stepByKey.get("f-61")?.activeWinner).toBe(SEEDLING_OPT_COLD);
          expect(stepByKey.get("f-70")?.eligibleLabels).toEqual([SEEDLING_OPT_COLD]);
          expect(stepByKey.get("f-70")?.activeWinner).toBe(SEEDLING_OPT_COLD);
          expect(stepByKey.get("f-60-return")?.eligibleLabels).toEqual([SEEDLING_OPT_HEATED, SEEDLING_OPT_COLD]);
          expect(stepByKey.get("f-60-return")?.activeWinner).toBe(SEEDLING_OPT_HEATED);

          expect(working.digits.passed).toBe(true);
          expect(workingRun.pickedLabels).toEqual(expectedPickedLabels);
          expect(working.choices.steps).toHaveLength(authoredLabels.length);
          expect(working.choices.steps.every((step) => step.ok)).toBe(true);
          expect(working.choices.restoredChooserOk).toBe(true);
          expect(working.choices.floorPreservedOk).toBe(true);
          expect(working.choices.passed).toBe(true);

          // 2. Isolated known-bad: comparing average survivors against floor F
          expect(avgVsFloor.passed).toBe(false);
          expect(avgVsFloor.hasHorizontalOverflow).toBe(false);
          expect(avgVsFloor.lead.passed).toBe(true);
          expect(avgVsFloor.pictures.passed).toBe(true);
          expect(avgVsFloor.floors.passed).toBe(false);
          expect(avgVsFloor.floors.steps.filter((s) => s.ok).map((s) => s.key)).toEqual(["f-40"]);
          expect(avgVsFloor.floors.steps.filter((s) => !s.ok).map((s) => s.key)).toEqual([...avgDecoyFailKeys]);
          expect(avgVsFloor.digits.passed).toBe(true);
          expect(avgVsFloor.choices.steps).toHaveLength(authoredLabels.length);
          expect(avgVsFloor.choices.steps.every((step) => step.ok)).toBe(true);
          expect(avgVsFloor.choices.restoredChooserOk).toBe(true);
          expect(avgVsFloor.choices.floorPreservedOk).toBe(true);
          expect(avgVsFloor.choices.passed).toBe(true);
          expect(avgVsFloor.reasons).toEqual(expectedAverageVsFloorReasons);

          // 3. Isolated known-bad: strict (> F) rather than inclusive (>= F) boundary
          expect(strictBoundary.passed).toBe(false);
          expect(strictBoundary.hasHorizontalOverflow).toBe(false);
          expect(strictBoundary.lead.passed).toBe(true);
          expect(strictBoundary.pictures.passed).toBe(true);
          expect(strictBoundary.floors.passed).toBe(false);
          expect(strictBoundary.floors.steps.filter((s) => s.ok).map((s) => s.key)).toEqual(["f-41", "f-61"]);
          expect(strictBoundary.floors.steps.filter((s) => !s.ok).map((s) => s.key)).toEqual([
            ...strictBoundaryFailKeys,
          ]);
          expect(strictBoundary.digits.passed).toBe(true);
          expect(strictBoundary.choices.steps).toHaveLength(authoredLabels.length);
          expect(strictBoundary.choices.steps.every((step) => step.ok)).toBe(true);
          expect(strictBoundary.choices.restoredChooserOk).toBe(true);
          expect(strictBoundary.choices.floorPreservedOk).toBe(true);
          expect(strictBoundary.choices.passed).toBe(true);
          expect(strictBoundary.reasons).toEqual(expectedStrictBoundaryReasons);

          // 4. Isolated known-bad: recording the wrong option on Pick
          expect(wrongPick.passed).toBe(false);
          expect(wrongPick.hasHorizontalOverflow).toBe(false);
          expect(wrongPick.lead.passed).toBe(true);
          expect(wrongPick.pictures.passed).toBe(true);
          expect(wrongPick.floors.passed).toBe(true);
          expect(wrongPick.digits.passed).toBe(true);
          expect(wrongPick.choices.passed).toBe(false);
          expect(wrongPick.choices.restoredChooserOk).toBe(true);
          expect(wrongPick.choices.floorPreservedOk).toBe(true);
          expect(wrongPick.choices.steps).toHaveLength(authoredLabels.length);
          expect(
            wrongPick.choices.steps.every(
              (step) => step.eventMatched && !step.confirmationMatched && step.undoOk && !step.ok,
            ),
          ).toBe(true);
          expect(wrongPick.reasons).toEqual(expectedWrongPickReasons);
        }
      } finally {
        server.stop(true);
      }
    },
    120_000,
  );
});

describe("invented-seedling-floor grader helper checks", () => {
  test("verifies floor spec, baseline invariance, consequence/SVG numeric checks, preserved Undo floor, and missing-width guards", () => {
    const grading = buildSeedlingFloorGradingSpec(loadDecisionGrading("invented-seedling-floor"));
    expect(grading.allowedFloors).toEqual(SEEDLING_ALLOWED_FLOORS);

    const step60 = grading.steps.find((s) => s.key === "f-60-default")!;
    const step70 = grading.steps.find((s) => s.key === "f-70")!;

    expect(
      matchesOptionConsequence(
        "Disqualified at F = 60 (worst 40, short by 20; expected 85 fails hard floor despite average).",
        step60.options["open-bench"],
        60,
      ),
    ).toBe(true);
    expect(
      matchesOptionConsequence(
        "Eligible at F = 60 (worst 40, expected 85).",
        step60.options["open-bench"],
        60,
      ),
    ).toBe(false);
    expect(
      matchesOptionConsequence(
        "Eligible at F = 60 (worst 60 >= 60, expected 80).",
        step60.options["heated-frame"],
        60,
      ),
    ).toBe(true);
    expect(
      matchesOptionConsequence(
        "Disqualified at F = 60 (worst 60, short by 0; expected 80).",
        step60.options["heated-frame"],
        60,
      ),
    ).toBe(false);

    expect(
      matchesOptionSvgNumericLabels(
        "Heated frame · Min 60 · Avg 80 ELIGIBLE Cold 25% 90 OK Mild 50% 85 OK Hot 25% 60 OK Floor F = 60",
        step60.options["heated-frame"],
        60,
      ),
    ).toBe(true);
    expect(
      matchesOptionSvgNumericLabels(
        "Heated frame · Min 60 · Avg 80 ELIGIBLE Cold 25% 90 OK Mild 50% 85 OK Hot 25% 60 OK Floor F = 70",
        step60.options["heated-frame"],
        60,
      ),
    ).toBe(false);

    const makeSnap = (floorF: FloorSetting): SeedlingOutcomeSnapshot => {
      const st = floorF === 60 ? step60 : step70;
      const makeOpt = (id: SeedlingOptionId) => ({
        id,
        label: st.options[id].label,
        worst: st.options[id].worst,
        expected: st.options[id].expected,
        eligible: st.options[id].eligible,
        shortfall: st.options[id].shortfall,
        isWinner: st.options[id].label === st.winner,
        scenarios: {
          cold: { scenario: "cold" as const, survivors: st.options[id].survivors.cold, meetsFloorVisually: st.options[id].scenarioPass.cold },
          mild: { scenario: "mild" as const, survivors: st.options[id].survivors.mild, meetsFloorVisually: st.options[id].scenarioPass.mild },
          hot: { scenario: "hot" as const, survivors: st.options[id].survivors.hot, meetsFloorVisually: st.options[id].scenarioPass.hot },
        },
        floorLineX: floorF === 60 ? 190 : 209,
        floorLineF: floorF,
        consequenceText: "",
      });
      return {
        availableFloors: [40, 41, 60, 61, 70],
        activeFloorF: floorF,
        baselineFloorF: 60,
        baselineWinner: SEEDLING_OPT_HEATED,
        baselineWorst: 60,
        baselineExpected: 80,
        baselineEligible: [SEEDLING_OPT_HEATED, SEEDLING_OPT_COLD],
        baselineText: "Baseline pick: Heated frame (F = 60; eligible: Heated frame, Cold frame; worst 60; expected 80).",
        activeWinner: st.winner,
        activeWinnerWorst: st.winnerWorst,
        activeWinnerExpected: st.winnerExpected,
        eligibleLabels: [...st.eligible],
        disqualifiedLabels: [...st.disqualified],
        activeText: "",
        options: {
          "open-bench": makeOpt("open-bench"),
          "heated-frame": makeOpt("heated-frame"),
          "cold-frame": makeOpt("cold-frame"),
        },
      };
    };

    const snap60 = makeSnap(60);
    const snap70 = makeSnap(70);
    expect(matchesFixedBaseline(snap60)).toBe(true);
    expect(matchesFixedBaseline({ ...snap70, baselineWinner: SEEDLING_OPT_COLD })).toBe(false);
    expect(matchesPreservedUndoFloor(70, 70, snap70, snap70, snap60)).toBe(true);
    expect(matchesPreservedUndoFloor(60, 70, snap70, snap60, snap60)).toBe(false);
    expect(matchesPreservedUndoFloor(70, 70, snap70, snap60, snap60)).toBe(false);

    const phoneRun = { viewport: { label: "390x844 touch", width: 390, height: 844, hasTouch: true } };
    const desktopRun = { viewport: { label: "1280x900 desktop", width: 1280, height: 900, hasTouch: false } };
    expect(assertRequiredScreenRuns([phoneRun, desktopRun], "seedling-floor-unit")).toHaveLength(2);
    expect(() => assertRequiredScreenRuns([desktopRun], "seedling-floor-unit")).toThrow(/phone/i);
    expect(() => assertRequiredScreenRuns([phoneRun], "seedling-floor-unit")).toThrow(/desktop/i);
  });
});
