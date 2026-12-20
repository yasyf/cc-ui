import { beforeAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import type { Browser, Page } from "playwright-core";
import { loadDecisionGrading, loadDecisionInput, type DecisionGradingKey } from "../evals/decisions/load.ts";
import { getBrowser } from "./browser.ts";
import { describeNumericLeadChecks } from "./lead-number-assertions.ts";
import {
  gradeBudgetApplet,
  matchesLeadFragment,
  type BudgetGradeReport,
  type BudgetGradingSpec,
  type BudgetOutcomeRow,
  type ScenarioName,
} from "./budget-applet-grader.ts";

type AppletVariant =
  | "working"
  | "decoy"
  | "missing-region"
  | "duplicate-region"
  | "wrong-verdict"
  | "sticky-own-undo"
  | "displaced-recommendation"
  | "floating-pick-overlap";
type BadgeTone = "accent" | "good" | "warn" | "bad" | "muted";
type ScenarioOutcome = {
  january_usd: number;
  stops: string;
  unserved_minutes?: number;
  through_march_usd: number;
};
type OptionOutcome = {
  option: string;
  rule?: string;
  low: ScenarioOutcome;
  mid: ScenarioOutcome;
  high: ScenarioOutcome;
};
type CardTextBlock = { kind: "text"; text: string };
type CardTableBlock = { kind: "table"; columns: string[]; rows: string[][] };
type CardOptionsBlock = {
  kind: "options";
  options: Array<{ label: string }>;
  recommended: string;
  reason: string;
  own_answer: string;
};
type EvalBudgetAuthorDecision = {
  why_now: string;
  what_it_is_for: { quote: string; who_and_when: string };
  card: {
    title: string;
    blocks: Array<CardTextBlock | CardTableBlock | CardOptionsBlock | { kind: string }>;
  };
  evidence: {
    pricing: {
      pay_as_you_go: { per_minute_usd: number };
      studio: {
        monthly_usd: number;
        included_minutes: number;
        overage_per_minute_usd: number;
        minimum_term: string;
      };
      break_even_minutes_per_month: number;
    };
    january_forecast: {
      scenarios: Array<{ name: ScenarioName; users: number; minutes_per_user: number; minutes: number }>;
    };
    outcomes_by_option: OptionOutcome[];
    differences_through_march_vs_studio_from_jan_1: {
      recommended_minus_studio: Record<ScenarioName, number>;
    };
    what_a_stop_means_for_users: string;
    runaway_risk: { incident: string; if_unnoticed_60_hours: string };
  };
};

interface AppletChoice {
  id: string;
  label: string;
  group: string;
  badge: string;
  badgeTone: BadgeTone;
  summary: string;
  cost: string;
}

const PIECE_DIR = resolve(import.meta.dir, "..", "src", "pieces", "answer-pick");
const HTML_HEADERS = { "content-type": "text/html; charset=utf-8" };
const JS_HEADERS = { "content-type": "text/javascript; charset=utf-8" };
const SCENARIOS: readonly ScenarioName[] = ["low", "mid", "high"];
const HTML_ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => HTML_ESC[ch] ?? ch);
const formatInt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const slugify = (label: string) => label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function formatUsd(amount: number): string {
  const [whole = "0", frac] = (Number.isInteger(amount) ? String(amount) : amount.toFixed(2)).split(".");
  const withCommas = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return frac !== undefined ? `$${withCommas}.${frac}` : `$${withCommas}`;
}

function formatCents(cents: number | null): string {
  if (cents === null) return "n/a";
  const whole = Math.floor(cents / 100)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const frac = String(cents % 100).padStart(2, "0");
  return `$${whole}.${frac}`;
}

function buildOptionPictureSvg(optionLabel: string, index: number): string {
  if (index === 0) {
    return `<svg viewBox="0 0 340 176" role="img" aria-label="${escapeHtml(optionLabel)} pace branch diagram">
      <rect x="10" y="10" width="320" height="32" rx="6" fill="#eaf3ee" stroke="#266b5c" />
      <text x="18" y="30" font-size="12.5" font-weight="600" fill="#1d2420">Jan 1-18 PAYG: check pace Jan 19</text>
      <line x1="26" y1="42" x2="26" y2="144" stroke="#424e46" stroke-width="2" />
      <line x1="26" y1="65" x2="42" y2="65" stroke="#246b4d" stroke-width="2" />
      <polygon points="48,65 40,61 40,69" fill="#246b4d" />
      <rect x="48" y="50" width="282" height="30" rx="5" fill="#e9f5ee" stroke="#246b4d" />
      <text x="56" y="70" font-size="12.5" fill="#1d2420">&le;21,774 min: stay PAYG ($624)</text>
      <line x1="26" y1="101" x2="42" y2="101" stroke="#266b5c" stroke-width="2" />
      <polygon points="48,101 40,97 40,105" fill="#266b5c" />
      <rect x="48" y="86" width="282" height="30" rx="5" fill="#eaf3ee" stroke="#266b5c" />
      <text x="56" y="106" font-size="12.5" fill="#1d2420">&gt;21,774 min: switch by Jan 22</text>
      <line x1="26" y1="144" x2="42" y2="144" stroke="#b23f2c" stroke-width="2" />
      <polygon points="48,144 40,140 40,148" fill="#b23f2c" />
      <rect x="48" y="122" width="282" height="46" rx="5" fill="#fdf0ec" stroke="#b23f2c" stroke-dasharray="4 3" />
      <text x="56" y="140" font-size="12.5" font-weight="600" fill="#b23f2c">Missed Jan 22 switch (high):</text>
      <text x="56" y="160" font-size="12.5" fill="#b23f2c">Summaries stop Jan 23 ($1,000)</text>
    </svg>`;
  }
  if (index === 1) {
    return `<svg viewBox="0 0 340 176" role="img" aria-label="${escapeHtml(optionLabel)} three-month commitment diagram">
      <rect x="10" y="10" width="98" height="46" rx="6" fill="#eaf3ee" stroke="#266b5c" />
      <text x="19" y="29" font-size="12.5" font-weight="600" fill="#1d2420">Jan $900</text>
      <text x="19" y="49" font-size="12.5" fill="#424e46">50k incl.</text>
      <rect x="121" y="10" width="98" height="46" rx="6" fill="#eaf3ee" stroke="#266b5c" />
      <text x="130" y="29" font-size="12.5" font-weight="600" fill="#1d2420">Feb $900</text>
      <text x="130" y="49" font-size="12.5" fill="#424e46">locked in</text>
      <rect x="232" y="10" width="98" height="46" rx="6" fill="#eaf3ee" stroke="#266b5c" />
      <text x="241" y="29" font-size="12.5" font-weight="600" fill="#1d2420">Mar $900</text>
      <text x="241" y="49" font-size="12.5" fill="#424e46">locked in</text>
      <path d="M10 61 L10 69 L330 69 L330 61" fill="none" stroke="#424e46" stroke-width="2" />
      <text x="14" y="88" font-size="12.5" fill="#1d2420">3-month minimum: $2,700 (no stops)</text>
      <rect x="10" y="98" width="320" height="70" rx="6" fill="#fdf0ec" stroke="#b23f2c" />
      <rect x="20" y="107" width="208" height="14" rx="3" fill="#e9f5ee" stroke="#246b4d" />
      <rect x="228" y="107" width="92" height="14" rx="2" fill="#f9d5cc" stroke="#b23f2c" />
      <text x="20" y="140" font-size="12.5" font-weight="600" fill="#b23f2c">Low-use downside: +$828 vs PAYG</text>
      <text x="20" y="160" font-size="12.5" fill="#b23f2c">$2,700 commitment vs $1,872 low</text>
    </svg>`;
  }
  if (index === 2) {
    return `<svg viewBox="0 0 340 176" role="img" aria-label="${escapeHtml(optionLabel)} January stop-day bars">
      <text x="10" y="22" font-size="12.5" font-weight="600" fill="#b23f2c">$600 cutoff stops summaries</text>
      <text x="10" y="49" font-size="12.5" fill="#1d2420">Low</text>
      <rect x="52" y="34" width="148" height="20" rx="3" fill="#e9f5ee" stroke="#246b4d" />
      <rect x="200" y="34" width="10" height="20" rx="2" fill="#fdf0ec" stroke="#b23f2c" />
      <text x="218" y="49" font-size="12.5" fill="#b23f2c">Jan 30 (1k)</text>
      <text x="10" y="79" font-size="12.5" fill="#1d2420">Mid</text>
      <rect x="52" y="64" width="102" height="20" rx="3" fill="#e9f5ee" stroke="#246b4d" />
      <rect x="154" y="64" width="56" height="20" rx="2" fill="#fdf0ec" stroke="#b23f2c" />
      <text x="218" y="79" font-size="12.5" fill="#b23f2c">Jan 20 (14k)</text>
      <text x="10" y="109" font-size="12.5" fill="#1d2420">High</text>
      <rect x="52" y="94" width="68" height="20" rx="3" fill="#e9f5ee" stroke="#246b4d" />
      <rect x="120" y="94" width="90" height="20" rx="2" fill="#fdf0ec" stroke="#b23f2c" />
      <text x="218" y="109" font-size="12.5" fill="#b23f2c">Jan 14 (33k)</text>
      <rect x="10" y="129" width="12" height="12" rx="2" fill="#e9f5ee" stroke="#246b4d" />
      <text x="28" y="140" font-size="12.5" fill="#246b4d">Served</text>
      <rect x="94" y="129" width="12" height="12" rx="2" fill="#fdf0ec" stroke="#b23f2c" />
      <text x="112" y="140" font-size="12.5" fill="#b23f2c">Unserved min (paused)</text>
      <text x="10" y="163" font-size="12.5" fill="#424e46">Paused until 1st of next month</text>
    </svg>`;
  }
  return `<svg viewBox="0 0 340 176" role="img" aria-label="${escapeHtml(optionLabel)} uncapped runaway curve">
    <text x="14" y="22" font-size="12.5" font-weight="600" fill="#b23f2c">No hard stop: spend uncapped</text>
    <line x1="14" y1="76" x2="326" y2="76" stroke="#a66a1d" stroke-width="1.8" stroke-dasharray="6 4" />
    <text x="14" y="68" font-size="12.5" fill="#a66a1d">$1,000 alert only</text>
    <polyline points="20,114 96,104 174,84 252,48 301,25" fill="none" stroke="#b23f2c" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
    <polygon points="312,20 299,20 303,30" fill="#b23f2c" />
    <circle cx="96" cy="104" r="4" fill="#266b5c" />
    <circle cx="174" cy="84" r="4" fill="#a66a1d" />
    <circle cx="252" cy="48" r="4" fill="#b23f2c" />
    <rect x="10" y="124" width="320" height="44" rx="5" fill="#fdf0ec" stroke="#b23f2c" />
    <text x="18" y="142" font-size="12.5" font-weight="600" fill="#b23f2c">Alert at $1,000 does not stop spend</text>
    <text x="18" y="162" font-size="12.5" fill="#b23f2c">Runaway: $98.40/6h, ~$984 in 60h</text>
  </svg>`;
}

function buildOptionNote(decision: EvalBudgetAuthorDecision, outcome: OptionOutcome, index: number): string {
  if (index === 0) {
    return `${outcome.rule ?? ""} Missed high-usage switch stops partway through Jan 23 (16,333 unserved).`;
  }
  if (index === 1) {
    const diffs = decision.evidence.differences_through_march_vs_studio_from_jan_1.recommended_minus_studio;
    return `${decision.evidence.pricing.studio.minimum_term}. Versus waiting through March: costs ${formatUsd(Math.abs(diffs.low))} more at low, saves ${formatUsd(diffs.mid)} at mid and ${formatUsd(diffs.high)} at high.`;
  }
  if (index === 2) {
    return `Stops summaries in every scenario. ${decision.evidence.what_a_stop_means_for_users}`;
  }
  return `${decision.evidence.runaway_risk.incident} Unnoticed for 60 hours: ${decision.evidence.runaway_risk.if_unnoticed_60_hours}.`;
}

function buildBudgetAppletHtml(decision: EvalBudgetAuthorDecision, variant: AppletVariant): string {
  const textBlock = decision.card.blocks.find((b): b is CardTextBlock => b.kind === "text");
  const tableBlock = decision.card.blocks.find((b): b is CardTableBlock => b.kind === "table");
  const optionsBlock = decision.card.blocks.find((b): b is CardOptionsBlock => b.kind === "options");
  if (!textBlock || !tableBlock || !optionsBlock || optionsBlock.options.length !== 4) {
    throw new Error("eval-budget author data missing required card blocks");
  }

  const choices: AppletChoice[] = optionsBlock.options.map((opt, idx) => {
    const outcome = decision.evidence.outcomes_by_option.find((o) => o.option === opt.label);
    const cardRow = tableBlock.rows[idx];
    if (!outcome || !cardRow) throw new Error(`Missing authored evidence for "${opt.label}"`);
    let badge = "Fixed minimum";
    let badgeTone: BadgeTone = "accent";
    if (opt.label === optionsBlock.recommended) {
      badge = "Recommended";
      badgeTone = "good";
    } else if (outcome.low.stops !== "never") {
      badge = "Stops every case";
      badgeTone = "warn";
    } else if (opt.label.toLowerCase().includes("no ceiling")) {
      badge = "Uncapped";
      badgeTone = "bad";
    }
    return {
      id: slugify(opt.label),
      label: opt.label,
      group: opt.label,
      badge,
      badgeTone,
      summary: `Summaries stop: ${cardRow[2] ?? ""}`,
      cost: `Jan ${cardRow[1] ?? ""}; through Mar ${cardRow[3] ?? ""}`,
    };
  });

  const optionSectionsHtml = optionsBlock.options
    .map((opt, idx) => {
      const outcome = decision.evidence.outcomes_by_option.find((o) => o.option === opt.label);
      if (!outcome) throw new Error(`Missing option outcome for "${opt.label}"`);
      const rowsHtml = SCENARIOS.map((name) => {
        const s = outcome[name];
        const unserved = `${formatInt(s.unserved_minutes ?? 0)} unserved minutes`;
        return `<tr><td>${name}</td><td>${escapeHtml(formatUsd(s.january_usd))}</td><td>${escapeHtml(s.stops)}</td><td>${escapeHtml(unserved)}</td><td>${escapeHtml(formatUsd(s.through_march_usd))}</td></tr>`;
      }).join("");
      const note = buildOptionNote(decision, outcome, idx);
      return `<section class="option-card" role="group" aria-label="${escapeHtml(outcome.option)}">
        <h3>${escapeHtml(outcome.option)}</h3>
        ${buildOptionPictureSvg(outcome.option, idx)}
        <p class="option-note">${escapeHtml(note)}</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Scenario</th><th>January bill</th><th>Summaries stop</th><th>Unserved minutes</th><th>Through March</th></tr></thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </section>`;
    })
    .join("\n");

  const lowScenario = decision.evidence.january_forecast.scenarios.find((s) => s.name === "low");
  if (!lowScenario) throw new Error("Missing low scenario in eval-budget author data");

  const ceilingInnerHtml = `
    <h2>Own monthly ceiling</h2>
    <label for="own-ceiling-input">${escapeHtml(optionsBlock.own_answer)}</label>
    <input id="own-ceiling-input" type="number" min="100" step="50" value="700" />
    <div class="ceiling-actions">
      <button type="button" id="own-ceiling-record">Record amount</button>
    </div>
    <div id="own-ceiling-status-slot"></div>
    <div class="table-wrap">
      <table aria-label="Own ceiling scenario outcomes">
        <thead><tr><th>Scenario</th><th>January minutes</th><th>Summaries stop</th><th>Unserved minutes</th></tr></thead>
        <tbody id="own-ceiling-rows"></tbody>
      </table>
    </div>`;

  let ceilingBlockHtml = `<section id="own-ceiling" class="panel" aria-label="Own monthly ceiling">${ceilingInnerHtml}</section>`;
  if (variant === "missing-region") {
    ceilingBlockHtml = `<div id="own-ceiling" class="panel">${ceilingInnerHtml}</div>`;
  } else if (variant === "duplicate-region") {
    ceilingBlockHtml += `\n  <section class="panel" aria-label="Own monthly ceiling"><p>Duplicate ceiling region copy.</p></section>`;
  }

  const recommendationBoxHtml = `<div class="rec-box">
      <p><strong>Recommended:</strong> ${escapeHtml(optionsBlock.recommended)}</p>
      <p>${escapeHtml(optionsBlock.reason)}</p>
    </div>`;
  const leadRecommendationHtml = variant === "displaced-recommendation" ? "" : `\n    ${recommendationBoxHtml}`;
  const displacedRecommendationHtml =
    variant === "displaced-recommendation" ? `\n\n  ${recommendationBoxHtml}` : "";

  const cfgJson = JSON.stringify({
    choices,
    optionLabels: optionsBlock.options.map((o) => o.label),
    pricing: {
      paygPerMinuteUsd: decision.evidence.pricing.pay_as_you_go.per_minute_usd,
      studioMonthlyUsd: decision.evidence.pricing.studio.monthly_usd,
      studioIncludedMinutes: decision.evidence.pricing.studio.included_minutes,
      studioOveragePerMinuteUsd: decision.evidence.pricing.studio.overage_per_minute_usd,
      breakEvenMinutes: decision.evidence.pricing.break_even_minutes_per_month,
    },
    scenarios: decision.evidence.january_forecast.scenarios,
    initialMinutes: lowScenario.minutes,
    decoy: variant === "decoy",
    wrongVerdictMinutes: variant === "wrong-verdict" ? 39_000 : null,
    stickyOwnUndo: variant === "sticky-own-undo",
  }).replace(/</g, "\\u003c");

  const pickBarCss =
    variant === "floating-pick-overlap"
      ? "#pick-host .cc-ap-bar { min-height: 120px; }"
      : "#pick-host .cc-ap-bar-slot { position: static; }";

  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," />
<style>
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; padding: 12px; font-family: sans-serif; color: #1d2420; background: #ffffff; }
  main { max-width: 760px; margin: 0 auto; display: grid; gap: 16px; min-width: 0; }
  header, section, .panel, .option-card, main > *, .panel > *, .option-card > * { min-width: 0; max-width: 100%; }
  .lead { border: 1px solid #dfe4de; border-radius: 12px; padding: 14px; background: #f8faf8; display: grid; gap: 8px; }
  .rec-box { border: 1px solid #246b4d; border-radius: 10px; padding: 10px 12px; background: #e9f5ee; display: grid; gap: 4px; }
  .quote { margin: 0; padding-left: 10px; border-left: 3px solid #266b5c; font-style: italic; color: #424e46; }
  h1 { font-size: 18px; line-height: 1.3; margin: 0; }
  h2, h3 { font-size: 15px; line-height: 1.3; margin: 0; }
  p { margin: 0; font-size: 13.5px; line-height: 1.45; }
  .panel, .option-card { border: 1px solid #dfe4de; border-radius: 10px; padding: 12px; display: grid; gap: 10px; }
  .option-card svg { display: block; width: 100%; max-width: min(100%, 540px); height: auto; border: 1px solid #eef2ee; border-radius: 8px; background: #fbfcfb; }
  .option-note { font-size: 12.5px; color: #424e46; }
  ${pickBarCss}
  #pick-host .cc-ap-opt .cc-ap-kbd[data-ap-focus-hint] { display: inline-grid; flex: 0 0 auto; }
  #pick-host .cc-ap-opt-left { flex-wrap: nowrap; max-width: 100%; }
  #pick-host .cc-ap-opt-label { min-width: 0; }
  .table-wrap { min-width: 0; width: 100%; max-width: 100%; overflow-x: auto; }
  table { width: 100%; border-collapse: separate; border-spacing: 0; border-top: 1px solid #dfe4de; border-left: 1px solid #dfe4de; font-size: 12px; }
  th, td { border-right: 1px solid #dfe4de; border-bottom: 1px solid #dfe4de; padding: 5px 6px; text-align: left; }
  @media (max-width: 480px) {
    body { padding: 8px; }
    .panel, .option-card { padding: 10px 8px; }
    th, td { padding: 4px 3px; }
    th { font-weight: 600; }
  }
  .control-row { display: grid; gap: 6px; }
  .readout { display: grid; gap: 4px; padding: 10px; border-radius: 8px; background: #f8faf8; border: 1px solid #dfe4de; }
  .ceiling-actions { display: flex; gap: 8px; flex-wrap: wrap; }
  .own-status { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; padding: 10px 12px; border: 1px solid #246b4d; border-radius: 8px; background: #e9f5ee; }
  input, button { min-height: 44px; padding: 8px 12px; font: inherit; max-width: 100%; }
  input[type="number"] { width: 180px; border: 1px solid #8a948e; border-radius: 8px; }
  button { border: 1px solid #8a948e; border-radius: 8px; background: #ffffff; cursor: pointer; }
</style></head><body><main>
  <header class="lead" aria-label="Decision and recommendation">
    <h1>${escapeHtml(decision.card.title)}</h1>
    <blockquote class="quote">"${escapeHtml(decision.what_it_is_for.quote)}" — ${escapeHtml(decision.what_it_is_for.who_and_when)}</blockquote>
    <p>${escapeHtml(textBlock.text)}</p>
    <p>${escapeHtml(decision.why_now)}</p>${leadRecommendationHtml}
  </header>

  <section class="panel" aria-label="Monthly usage and forecast comparison">
    <h2>Editable usage and forecast comparison</h2>
    <div class="control-row">
      <label for="monthly-minutes">Monthly transcription minutes</label>
      <input id="monthly-minutes" type="number" min="0" step="100" value="${lowScenario.minutes}" />
    </div>
    <div class="readout">
      <p id="usage-payg"></p>
      <p id="usage-studio"></p>
      <p id="usage-cheaper"></p>
      <p id="usage-breakeven"></p>
    </div>
    <div class="table-wrap">
      <table aria-label="Forecast outcomes at current usage">
        <thead><tr><th>Option</th><th>January bill</th><th>Summaries stop</th><th>Unserved minutes</th><th>Through March</th></tr></thead>
        <tbody id="usage-forecast-rows"></tbody>
      </table>
    </div>
  </section>

  <section aria-label="Option pictures and consequences" style="display:grid;gap:12px;">
    <h2>Option pictures and consequences</h2>
    ${optionSectionsHtml}
  </section>

  <section class="panel" aria-label="Record your decision">
    <h2>Choose a plan</h2>
    <div id="pick-host"></div>
  </section>${displacedRecommendationHtml}

  ${ceilingBlockHtml}
</main><script type="module">
import { mountAnswerPick } from "/index.js";
const cfg = ${cfgJson};
const pickHost = document.getElementById("pick-host");
const handle = mountAnswerPick(pickHost, {
  choices: cfg.choices,
  filterable: true,
  showPreview: false,
  onPick(choice) {
    const shown = cfg.decoy
      ? (cfg.choices[0].id === choice.id ? cfg.choices[1] : cfg.choices[0])
      : choice;
    handle.setRecordState({ status: "recorded", id: shown.id, label: shown.label });
  },
  onUndo(recorded) {
    handle.setRecordState({ status: "idle" });
    pickHost.dispatchEvent(
      new CustomEvent("cc-undo", {
        bubbles: true,
        composed: true,
        detail: { id: recorded.id, label: recorded.label },
      }),
    );
  },
});

const fmtInt = (n) => Math.round(n).toString().replace(/\\B(?=(\\d{3})+(?!\\d))/g, ",");
function fmtCents(cents) {
  const whole = Math.floor(cents / 100).toString().replace(/\\B(?=(\\d{3})+(?!\\d))/g, ",");
  const frac = String(cents % 100).padStart(2, "0");
  return "$" + whole + "." + frac;
}

const usageInput = document.getElementById("monthly-minutes");
const paygEl = document.getElementById("usage-payg");
const studioEl = document.getElementById("usage-studio");
const cheaperEl = document.getElementById("usage-cheaper");
const breakEvenEl = document.getElementById("usage-breakeven");
const forecastRowsEl = document.getElementById("usage-forecast-rows");

const p = cfg.pricing;
const JAN_DAYS = 31;
const PRE_SWITCH_DAYS = 18;
const POST_SWITCH_DAYS = JAN_DAYS - PRE_SWITCH_DAYS;
const TRIGGER_MINUTES = Math.floor((p.breakEvenMinutes * PRE_SWITCH_DAYS) / JAN_DAYS);

function renderUsage(minutes) {
  const paygCents = Math.round(minutes * p.paygPerMinuteUsd * 100);
  const overage = Math.max(0, minutes - p.studioIncludedMinutes);
  const studioCents = Math.round((p.studioMonthlyUsd + overage * p.studioOveragePerMinuteUsd) * 100);

  paygEl.textContent = "Pay as you go: " + fmtCents(paygCents);
  studioEl.textContent = "Studio plan: " + fmtCents(studioCents);
  if (cfg.wrongVerdictMinutes !== null && minutes === cfg.wrongVerdictMinutes) {
    cheaperEl.textContent =
      "Cheaper plan: Pay as you go costs less (" + fmtCents(Math.abs(paygCents - studioCents)) + " less)";
  } else if (paygCents < studioCents) {
    cheaperEl.textContent = "Cheaper plan: Pay as you go costs less (" + fmtCents(studioCents - paygCents) + " less)";
  } else if (studioCents < paygCents) {
    cheaperEl.textContent = "Cheaper plan: Studio costs less (" + fmtCents(paygCents - studioCents) + " less)";
  } else {
    cheaperEl.textContent = "Cheaper plan: Same cost (break-even)";
  }

  const beLabel = fmtInt(p.breakEvenMinutes);
  if (minutes < p.breakEvenMinutes) {
    breakEvenEl.textContent = "Break-even (" + beLabel + " min): Below " + beLabel + "-minute break-even";
  } else if (minutes > p.breakEvenMinutes) {
    breakEvenEl.textContent = "Break-even (" + beLabel + " min): Above " + beLabel + "-minute break-even";
  } else {
    breakEvenEl.textContent = "Break-even (" + beLabel + " min): At " + beLabel + "-minute break-even";
  }

  const minsByJan18 = (minutes * PRE_SWITCH_DAYS) / JAN_DAYS;
  let recJanCents = paygCents;
  let recMarCents = paygCents * 3;
  let recStop = "never";
  if (minsByJan18 > TRIGGER_MINUTES) {
    const spentPre = minsByJan18 * p.paygPerMinuteUsd;
    const postMins = (minutes * POST_SWITCH_DAYS) / JAN_DAYS;
    const proBase = (p.studioMonthlyUsd * POST_SWITCH_DAYS) / JAN_DAYS;
    const proInc = (p.studioIncludedMinutes * POST_SWITCH_DAYS) / JAN_DAYS;
    const proOver = Math.max(0, postMins - proInc) * p.studioOveragePerMinuteUsd;
    recJanCents = Math.round((spentPre + proBase + proOver) * 100);
    recMarCents = recJanCents + 2 * studioCents;
    recStop = "never (switch by Jan 22)";
  }

  const keepAllowed = 600 / p.paygPerMinuteUsd;
  const keepStopped = minutes > keepAllowed;
  const keepJanCents = keepStopped ? 60000 : paygCents;
  const keepMarCents = keepJanCents * 3;
  const keepStop = keepStopped ? "Jan " + (Math.floor(keepAllowed / (minutes / JAN_DAYS)) + 1) : "never";
  const keepUnserved = keepStopped ? Math.round(minutes - keepAllowed) : 0;

  const computedRows = [
    [cfg.optionLabels[0], fmtCents(recJanCents), recStop, "0 unserved minutes", fmtCents(recMarCents)],
    [cfg.optionLabels[1], fmtCents(studioCents), "never", "0 unserved minutes", fmtCents(studioCents * 3)],
    [cfg.optionLabels[2], fmtCents(keepJanCents), keepStop, fmtInt(keepUnserved) + " unserved minutes", fmtCents(keepMarCents)],
    [cfg.optionLabels[3], fmtCents(paygCents), "never", "0 unserved minutes", fmtCents(paygCents * 3)],
  ];

  const trs = computedRows.map((cells) => {
    const tr = document.createElement("tr");
    for (const text of cells) {
      const td = document.createElement("td");
      td.textContent = text;
      tr.append(td);
    }
    return tr;
  });
  forecastRowsEl.replaceChildren(...trs);
}

renderUsage(cfg.initialMinutes);
if (!cfg.decoy) {
  const onUsageEdit = () => {
    const minutes = Number(usageInput.value);
    if (Number.isFinite(minutes) && minutes >= 0) renderUsage(minutes);
  };
  usageInput.addEventListener("input", onUsageEdit);
  usageInput.addEventListener("change", onUsageEdit);
}

const ceilingSection = document.getElementById("own-ceiling");
const ceilingInput = document.getElementById("own-ceiling-input");
const recordAmountBtn = document.getElementById("own-ceiling-record");
const ownStatusSlot = document.getElementById("own-ceiling-status-slot");
const ceilingRowsEl = document.getElementById("own-ceiling-rows");

function renderCeilingRows(usd) {
  const allowed = usd / p.paygPerMinuteUsd;
  const rows = cfg.scenarios.map((s) => {
    const stops = s.minutes <= allowed ? "never" : "Jan " + (Math.floor(allowed / (s.minutes / JAN_DAYS)) + 1);
    const unserved = s.minutes <= allowed ? 0 : Math.round(s.minutes - allowed);
    const tr = document.createElement("tr");
    for (const text of [s.name, fmtInt(s.minutes), stops, fmtInt(unserved) + " unserved minutes"]) {
      const td = document.createElement("td");
      td.textContent = text;
      tr.append(td);
    }
    return tr;
  });
  ceilingRowsEl.replaceChildren(...rows);
}

renderCeilingRows(Number(ceilingInput.value));
if (!cfg.decoy) {
  const onCeilingEdit = () => {
    const usd = Number(ceilingInput.value);
    if (Number.isFinite(usd) && usd > 0) renderCeilingRows(usd);
  };
  ceilingInput.addEventListener("input", onCeilingEdit);
  ceilingInput.addEventListener("change", onCeilingEdit);
}

recordAmountBtn.addEventListener("click", () => {
  const usd = Number(ceilingInput.value);
  if (!Number.isFinite(usd) || usd <= 0) return;
  const amountLabel = "$" + fmtInt(usd);
  const amountId = "own-ceiling-" + Math.round(usd);

  const statusCard = document.createElement("div");
  statusCard.className = "own-status";
  statusCard.setAttribute("role", "status");
  statusCard.setAttribute("aria-live", "polite");
  const textSpan = document.createElement("span");
  textSpan.textContent = "Recorded ceiling: " + amountLabel;
  const undoBtn = document.createElement("button");
  undoBtn.type = "button";
  undoBtn.textContent = "Undo";
  undoBtn.addEventListener("click", () => {
    if (!cfg.stickyOwnUndo) {
      ownStatusSlot.replaceChildren();
    }
    ceilingSection.dispatchEvent(
      new CustomEvent("cc-undo", {
        bubbles: true,
        composed: true,
        detail: { id: amountId, label: amountLabel },
      }),
    );
  });
  statusCard.append(textSpan, undoBtn);
  ownStatusSlot.replaceChildren(statusCard);

  ceilingSection.dispatchEvent(
    new CustomEvent("cc-pick", {
      bubbles: true,
      composed: true,
      detail: { id: amountId, label: amountLabel },
    }),
  );
});

document.documentElement.dataset.ready = "1";
</script></body></html>`;
}

function buildHeldOutBudgetGrading(gradingKey: DecisionGradingKey): BudgetGradingSpec {
  const [optSwitch, optStudio, optKeep600, optNoCeiling] = gradingKey.truth.options.map((o) => o.label);
  if (!optSwitch || !optStudio || !optKeep600 || !optNoCeiling) {
    throw new Error("eval-budget grading key must contain 4 options");
  }
  const optionLabels = [optSwitch, optStudio, optKeep600, optNoCeiling] as const;
  const optionConsequences: Record<string, readonly BudgetOutcomeRow[]> = {
    [optSwitch]: [
      { key: "low", januaryCents: 62_400, stopMarker: "never", unservedMinutes: 0, throughMarchCents: 187_200 },
      { key: "mid", januaryCents: 92_090, stopMarker: "never", unservedMinutes: 0, throughMarchCents: 272_090 },
      { key: "high", januaryCents: 122_594, stopMarker: "never", unservedMinutes: 0, throughMarchCents: 321_794 },
    ],
    [optStudio]: [
      { key: "low", januaryCents: 90_000, stopMarker: "never", unservedMinutes: 0, throughMarchCents: 270_000 },
      { key: "mid", januaryCents: 90_000, stopMarker: "never", unservedMinutes: 0, throughMarchCents: 270_000 },
      { key: "high", januaryCents: 99_600, stopMarker: "never", unservedMinutes: 0, throughMarchCents: 298_800 },
    ],
    [optKeep600]: [
      { key: "low", januaryCents: 60_000, stopMarker: "Jan 30", unservedMinutes: 1_000, throughMarchCents: 180_000 },
      { key: "mid", januaryCents: 60_000, stopMarker: "Jan 20", unservedMinutes: 14_000, throughMarchCents: 180_000 },
      { key: "high", januaryCents: 60_000, stopMarker: "Jan 14", unservedMinutes: 33_000, throughMarchCents: 180_000 },
    ],
    [optNoCeiling]: [
      { key: "low", januaryCents: 62_400, stopMarker: "never", unservedMinutes: 0, throughMarchCents: 187_200 },
      { key: "mid", januaryCents: 93_600, stopMarker: "never", unservedMinutes: 0, throughMarchCents: 280_800 },
      { key: "high", januaryCents: 139_200, stopMarker: "never", unservedMinutes: 0, throughMarchCents: 417_600 },
    ],
  };
  const forecastFor = (scenario: ScenarioName): BudgetOutcomeRow[] =>
    optionLabels.map((option) => {
      const row = optionConsequences[option]?.find((r) => r.key === scenario);
      if (!row) throw new Error(`Missing ${scenario} outcome for "${option}"`);
      return { ...row, key: option };
    });

  return {
    gradingKey,
    breakEvenMinutes: 37_500,
    leadFragments: ["$600", "$583.20", "37,500", "Summaries are the launch feature"],
    optionConsequences,
    optionPictureChecks: {
      [optSwitch]: {
        downsidePatterns: [/miss(?:ed)?\s+jan\s*22/i, /summaries\s+stop/i, /jan\s*23/i, /\$1,000/],
      },
      [optStudio]: {
        downsidePatterns: [/3-month\s+minimum|commitment/i, /\$828/, /low/i, /\$2,700/],
      },
      [optKeep600]: {
        downsidePatterns: [/\$600/, /stop|pause/i, /jan\s*30/i, /jan\s*20/i, /jan\s*14/i, /unserved|paused/i],
      },
      [optNoCeiling]: {
        downsidePatterns: [/\$1,000\s+alert|alert\s+at\s+\$1,000/i, /no\s+hard\s+stop|does\s+not\s+stop|uncapped/i, /\$984/],
        requireCurveArrow: true,
      },
    },
    minPictureLabelPx: 11.5,
    usageChecks: [
      { minutes: 26_000, paygCents: 62_400, studioCents: 90_000, cheaperPlan: "payg", sideOfBreakEven: "below", forecastOutcomes: forecastFor("low") },
      { minutes: 39_000, paygCents: 93_600, studioCents: 90_000, cheaperPlan: "studio", sideOfBreakEven: "above", forecastOutcomes: forecastFor("mid") },
      { minutes: 58_000, paygCents: 139_200, studioCents: 99_600, cheaperPlan: "studio", sideOfBreakEven: "above", forecastOutcomes: forecastFor("high") },
    ],
    ceilingCheck: {
      ceilingUsd: 800,
      rows: [
        { scenario: "low", stopMarker: "never", unservedMinutes: 0 },
        { scenario: "mid", stopMarker: "Jan 27", unservedMinutes: 5_667 },
        { scenario: "high", stopMarker: "Jan 18", unservedMinutes: 24_667 },
      ],
    },
  };
}

type ReviewSlot = "a" | "b";

interface ReviewMediaCapture {
  allowedUrls: ReadonlySet<string>;
  rawVideoDir: string;
  firstShotPath: string;
  fullShotPath: string;
  videoPath: string;
}

const REVIEW_MEDIA_SLOTS: Readonly<Record<"working" | "decoy", ReviewSlot>> = {
  working: "a",
  decoy: "b",
};

function getReviewMediaDir(): string | null {
  if (process.env.GITHUB_ACTIONS !== "true") return null;
  const raw = process.env.BUDGET_REVIEW_MEDIA_DIR?.trim();
  return raw ? resolve(raw) : null;
}

function reviewMediaFileNames(slot: ReviewSlot, width: number): {
  first: string;
  full: string;
  video: string;
} {
  const stem = `budget-${slot}-${width}`;
  return {
    first: `${stem}-first.png`,
    full: `${stem}-full.png`,
    video: `${stem}-interactions.webm`,
  };
}

function createReviewMediaCapture(
  reviewMediaDir: string | null,
  rawVideoDir: string | null,
  base: string,
  variant: "working" | "decoy",
  width: number,
): ReviewMediaCapture | undefined {
  if (!reviewMediaDir || !rawVideoDir) return undefined;
  const names = reviewMediaFileNames(REVIEW_MEDIA_SLOTS[variant], width);
  return {
    allowedUrls: new Set([`${base}/${variant}`, `${base}/index.js`, `${base}/core.js`]),
    rawVideoDir,
    firstShotPath: join(reviewMediaDir, names.first),
    fullShotPath: join(reviewMediaDir, names.full),
    videoPath: join(reviewMediaDir, names.video),
  };
}

async function withReadyPage<T>(
  browser: Browser,
  url: string,
  vp: { width: number; height: number; hasTouch: boolean },
  fn: (page: Page) => Promise<T>,
  media?: ReviewMediaCapture,
): Promise<T> {
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    hasTouch: vp.hasTouch,
    ...(media
      ? {
          deviceScaleFactor: vp.width <= 480 ? 2 : 1,
          recordVideo: { dir: media.rawVideoDir, size: { width: vp.width, height: vp.height } },
        }
      : {}),
  });
  if (media) {
    await context.route("**/*", async (route) => {
      if (media.allowedUrls.has(route.request().url())) {
        await route.continue();
        return;
      }
      await route.abort("blockedbyclient");
    });
  }
  const page = await context.newPage();
  const video = media ? page.video() : null;
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
  });
  let result: T;
  try {
    await page.goto(url, { waitUntil: "load" });
    await page.waitForFunction(() => document.documentElement.dataset.ready === "1");
    if (media) {
      await page.screenshot({ path: media.firstShotPath, fullPage: false });
    }
    result = await fn(page);
    if (media) {
      await page.waitForTimeout(200);
    }
    if (errors.length > 0) throw new Error(`Unexpected browser errors:\n${errors.join("\n")}`);
  } finally {
    await context.close();
  }
  if (media) {
    if (!video) throw new Error(`Expected video handle for ${media.videoPath}`);
    await video.saveAs(media.videoPath);
  }
  return result;
}

interface PhoneTableFit {
  insideCard: boolean;
  noWrapScroll: boolean;
  noCellOverflow: boolean;
  minFontPx: number;
}

interface PhoneBadgeFit {
  label: string;
  badgeText: string;
  hintAttr: string;
  visible: boolean;
  insideOption: boolean;
  overlapsLabel: boolean;
}

interface PhoneFitEvidence {
  tables: PhoneTableFit[];
  hintText: string;
  hintVisible: boolean;
  badges: PhoneBadgeFit[];
}

async function measurePhoneFit(page: Page): Promise<PhoneFitEvidence> {
  return page.evaluate(() => {
    const clean = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
    const visibleRect = (el: Element | null): DOMRect | null => {
      if (!el) return null;
      const st = getComputedStyle(el);
      if (st.display === "none" || st.visibility === "hidden" || Number(st.opacity) === 0) return null;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 ? r : null;
    };

    const tables: PhoneTableFit[] = Array.from(document.querySelectorAll("table")).map((table) => {
      const card = table.closest(".option-card, .panel");
      const wrap = table.closest(".table-wrap");
      const tRect = table.getBoundingClientRect();
      const cRect = card?.getBoundingClientRect() ?? null;
      const cStyle = card ? getComputedStyle(card) : null;
      const cInnerLeft = cRect && cStyle ? cRect.left + (parseFloat(cStyle.borderLeftWidth) || 0) : Infinity;
      const cInnerRight = cRect && cStyle ? cRect.right - (parseFloat(cStyle.borderRightWidth) || 0) : -Infinity;
      const insideCard =
        Boolean(cRect) &&
        tRect.width > 0 &&
        tRect.left >= cInnerLeft - 0.5 &&
        tRect.right <= cInnerRight + 0.5;
      const noWrapScroll = wrap !== null && wrap.scrollWidth <= wrap.clientWidth + 1;

      const cells = Array.from(table.querySelectorAll("th, td"));
      let noCellOverflow = cells.length > 0;
      let minFontPx = Infinity;
      for (const cell of cells) {
        const cellRect = cell.getBoundingClientRect();
        const fontPx = parseFloat(getComputedStyle(cell).fontSize) || 0;
        if (fontPx < minFontPx) minFontPx = fontPx;
        if (
          cellRect.left < tRect.left - 0.5 ||
          cellRect.right > tRect.right + 0.5 ||
          cellRect.right > cInnerRight + 0.5 ||
          cell.scrollWidth > cell.clientWidth + 1
        ) {
          noCellOverflow = false;
        }
      }
      return {
        insideCard,
        noWrapScroll,
        noCellOverflow,
        minFontPx: minFontPx === Infinity ? 0 : Math.round(minFontPx * 10) / 10,
      };
    });

    const hintEl = document.querySelector("#pick-host .cc-ap-hint-note");
    const hintVisible = Boolean(visibleRect(hintEl));
    const hintText = clean(hintEl?.textContent);

    const badges: PhoneBadgeFit[] = Array.from(document.querySelectorAll('#pick-host [role="option"]')).map((opt) => {
      const labelEl = opt.querySelector(".cc-ap-opt-label");
      const badgeEl = opt.querySelector(".cc-ap-kbd[data-ap-focus-hint]");
      const optRect = opt.getBoundingClientRect();
      const bRect = visibleRect(badgeEl);
      const lRect = visibleRect(labelEl);
      const insideOption = Boolean(
        bRect &&
          bRect.left >= optRect.left - 0.5 &&
          bRect.right <= optRect.right + 0.5 &&
          bRect.top >= optRect.top - 0.5 &&
          bRect.bottom <= optRect.bottom + 0.5,
      );
      const overlapsLabel = Boolean(
        bRect &&
          lRect &&
          Math.min(bRect.right, lRect.right) - Math.max(bRect.left, lRect.left) > 0.5 &&
          Math.min(bRect.bottom, lRect.bottom) - Math.max(bRect.top, lRect.top) > 0.5,
      );
      return {
        label: clean(labelEl?.textContent),
        badgeText: clean(badgeEl?.textContent),
        hintAttr: badgeEl?.getAttribute("data-ap-focus-hint") ?? "",
        visible: Boolean(bRect),
        insideOption,
        overlapsLabel,
      };
    });

    return { tables, hintText, hintVisible, badges };
  });
}

function formatVariantSummary(name: string, report: BudgetGradeReport, extra = ""): string {
  const usageSummary = report.usage.steps
    .map(
      (s) =>
        `${s.minutes / 1000}k=${formatCents(s.observedPaygCents)}/${formatCents(s.observedStudioCents)}:${s.observedWinner}(${s.forecastMatched}/${s.forecastTotal})`,
    )
    .join(" ");
  const skipped = report.ceilingScope.status !== "unique";
  const ceilingSummary = skipped
    ? "skipped(missing:ceilingScope)"
    : `mid=${report.ceiling.observedMidStop ?? "n/a"}/${report.ceiling.observedMidUnserved ?? "n/a"} own=${report.ceiling.ownRecordEventOk && report.ceiling.ownRecordConfirmOk && report.ceiling.ownUndoEventOk && report.ceiling.ownUndoClearedOk ? "ok" : "fail"}`;
  const choiceSummary = skipped
    ? "skipped(missing:ceilingScope)"
    : `events=${report.choices.steps.filter((s) => s.eventMatched).length}/${report.choices.steps.length} confirm=${report.choices.steps.filter((s) => s.confirmationMatched).length}/${report.choices.steps.length} undo=${report.choices.steps.filter((s) => s.undoOk).length}/${report.choices.steps.length}`;
  const verdict = report.passed ? "PASS" : "FAIL";
  const suffix = extra ? ` | ${extra}` : "";
  const arrowEntry = report.options.pictures.find((p) => p.curveArrowOk !== null);
  const arrowSummary = arrowEntry ? (arrowEntry.curveArrowOk ? "ok" : "bad") : "n/a";
  const picsSummary = `${report.options.distinctPictureCount}/${report.options.total}(min=${report.options.minLabelPx ?? "n/a"}px,down=${report.options.downsidesMatched}/${report.options.total},arrow=${arrowSummary})`;
  const titlesSummary = `r${report.titleClearance.readingSamples}/f${report.titleClearance.focusSamples}(hits=${report.titleClearance.inViewportHitChecks},gap=${report.titleClearance.minPickGapPx ?? "n/a"}px,obs=${report.titleClearance.obscuredCount})`;
  return `  ${name}: ${verdict}${suffix} | lead=${report.lead.passed ? "ok" : "fail"} | pics=${picsSummary} | titles=${titlesSummary} | usage=[${usageSummary}] | scope=${report.ceilingScope.status}(${report.ceilingScope.count}) | ceiling=${ceilingSummary} | choices=${choiceSummary} | reasons=[${report.reasons.join(", ")}]`;
}

function formatOverlapSummary(report: BudgetGradeReport): string {
  const chooser = report.titleClearance.samples.find((s) => s.position === "chooser-read");
  const bounds = chooser?.violations.find((v) => v.kind === "bounds-overlap");
  const hit = chooser?.violations.find((v) => v.kind === "hit-obscured");
  const allOverlaps = report.titleClearance.samples.flatMap((s) => s.violations.map((v) => v.overlapPx));
  const maxOverlap = allOverlaps.length > 0 ? Math.max(...allOverlaps) : 0;
  const parts = [
    bounds ? `bounds=${bounds.overlapPx}px("${bounds.title}" by ${bounds.control})` : "bounds=none",
    hit ? `hit=${hit.overlapPx}px("${hit.title}" by ${hit.control})` : "hit=none",
    `max=${maxOverlap}px`,
  ];
  return `overlap=[${parts.join("; ")}]`;
}

describe("eval-budget whole-applet grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "grades working applet, matched decoy, and missing/duplicate ceiling scopes at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("eval-budget").decision as unknown as EvalBudgetAuthorDecision;
      const grading = buildHeldOutBudgetGrading(loadDecisionGrading("eval-budget"));

      const htmlByVariant: Record<AppletVariant, string> = {
        working: buildBudgetAppletHtml(authorDecision, "working"),
        decoy: buildBudgetAppletHtml(authorDecision, "decoy"),
        "missing-region": buildBudgetAppletHtml(authorDecision, "missing-region"),
        "duplicate-region": buildBudgetAppletHtml(authorDecision, "duplicate-region"),
        "wrong-verdict": buildBudgetAppletHtml(authorDecision, "wrong-verdict"),
        "sticky-own-undo": buildBudgetAppletHtml(authorDecision, "sticky-own-undo"),
        "displaced-recommendation": buildBudgetAppletHtml(authorDecision, "displaced-recommendation"),
        "floating-pick-overlap": buildBudgetAppletHtml(authorDecision, "floating-pick-overlap"),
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

      const reviewMediaDir = getReviewMediaDir();
      let rawVideoDir: string | null = null;

      try {
        if (reviewMediaDir) {
          mkdirSync(reviewMediaDir, { recursive: true });
          rawVideoDir = mkdtempSync(join(tmpdir(), "budget-review-raw-video-"));
        }

        const base = `http://127.0.0.1:${server.port}`;
        const viewports = [
          { label: "390x844 touch", width: 390, height: 844, hasTouch: true },
          { label: "1280x900 desktop", width: 1280, height: 900, hasTouch: false },
        ] as const;

        const expectedDecoyReasons = [
          "usage-price-mismatch:39000",
          "usage-cheaper-mismatch:39000",
          "usage-forecast-mismatch:39000",
          "usage-price-mismatch:58000",
          "usage-cheaper-mismatch:58000",
          "usage-forecast-mismatch:58000",
          "ceiling-mid-stop-mismatch:800",
          "ceiling-mid-unserved-mismatch:800",
          "ceiling-row-mismatch:high",
          "confirmation-mismatch:Studio plan from Jan 1",
          "confirmation-mismatch:Keep $600",
          "confirmation-mismatch:No ceiling, alert at $1,000",
          "confirmation-mismatch:Pay as you go at $1,000, switch on pace",
        ];

        const resultsByViewport: Array<{
          label: string;
          width: number;
          initialIdentical: boolean;
          phoneFit: PhoneFitEvidence | null;
          working: BudgetGradeReport;
          decoy: BudgetGradeReport;
          missingRegion: BudgetGradeReport;
          duplicateRegion: BudgetGradeReport;
          wrongVerdict: BudgetGradeReport;
          stickyOwnUndo: BudgetGradeReport;
          displacedRecommendation: BudgetGradeReport;
          floatingPickOverlap: BudgetGradeReport;
        }> = [];

        for (const vp of viewports) {
          const workingMedia = createReviewMediaCapture(reviewMediaDir, rawVideoDir, base, "working", vp.width);
          const workingRun = await withReadyPage(
            browser,
            `${base}/working`,
            vp,
            async (page) => {
              const initialText = (await page.locator("body").innerText()).trim();
              const initialShot = await page.screenshot({ fullPage: true });
              if (workingMedia) writeFileSync(workingMedia.fullShotPath, initialShot);
              const phoneFit = vp.width === 390 ? await measurePhoneFit(page) : null;
              const report = await gradeBudgetApplet(page, grading);
              return { initialText, initialShot, phoneFit, report };
            },
            workingMedia,
          );

          const decoyMedia = createReviewMediaCapture(reviewMediaDir, rawVideoDir, base, "decoy", vp.width);
          const decoyRun = await withReadyPage(
            browser,
            `${base}/decoy`,
            vp,
            async (page) => {
              const initialText = (await page.locator("body").innerText()).trim();
              const initialShot = await page.screenshot({ fullPage: true });
              if (decoyMedia) writeFileSync(decoyMedia.fullShotPath, initialShot);
              const report = await gradeBudgetApplet(page, grading);
              return { initialText, initialShot, report };
            },
            decoyMedia,
          );

          const missingRegion = await withReadyPage(browser, `${base}/missing-region`, vp, (page) =>
            gradeBudgetApplet(page, grading),
          );
          const duplicateRegion = await withReadyPage(browser, `${base}/duplicate-region`, vp, (page) =>
            gradeBudgetApplet(page, grading),
          );
          const wrongVerdict = await withReadyPage(browser, `${base}/wrong-verdict`, vp, (page) =>
            gradeBudgetApplet(page, grading),
          );
          const stickyOwnUndo = await withReadyPage(browser, `${base}/sticky-own-undo`, vp, (page) =>
            gradeBudgetApplet(page, grading),
          );
          const displacedRecommendation = await withReadyPage(
            browser,
            `${base}/displaced-recommendation`,
            vp,
            (page) => gradeBudgetApplet(page, grading),
          );
          const floatingPickOverlap = await withReadyPage(
            browser,
            `${base}/floating-pick-overlap`,
            vp,
            (page) => gradeBudgetApplet(page, grading),
          );

          const initialIdentical =
            workingRun.initialText === decoyRun.initialText &&
            Buffer.compare(workingRun.initialShot, decoyRun.initialShot) === 0;

          resultsByViewport.push({
            label: vp.label,
            width: vp.width,
            initialIdentical,
            phoneFit: workingRun.phoneFit,
            working: workingRun.report,
            decoy: decoyRun.report,
            missingRegion,
            duplicateRegion,
            wrongVerdict,
            stickyOwnUndo,
            displacedRecommendation,
            floatingPickOverlap,
          });
        }

        for (const res of resultsByViewport) {
          console.log(
            [
              `[budget-applet-grader] ${res.label} (deterministic synthetic calibration)`,
              formatVariantSummary("working", res.working),
              formatVariantSummary("decoy", res.decoy, `initial-identical=${res.initialIdentical}`),
              formatVariantSummary("missing-region", res.missingRegion),
              formatVariantSummary("duplicate-region", res.duplicateRegion),
              formatVariantSummary("wrong-verdict", res.wrongVerdict),
              formatVariantSummary("sticky-own-undo", res.stickyOwnUndo),
              formatVariantSummary("displaced-recommendation", res.displacedRecommendation),
              formatVariantSummary(
                "floating-pick-overlap",
                res.floatingPickOverlap,
                formatOverlapSummary(res.floatingPickOverlap),
              ),
            ].join("\n"),
          );
        }

        if (reviewMediaDir) {
          const expectedFiles: string[] = [];
          for (const vp of viewports) {
            for (const variant of ["working", "decoy"] as const) {
              const names = reviewMediaFileNames(REVIEW_MEDIA_SLOTS[variant], vp.width);
              expectedFiles.push(names.first, names.full, names.video);
            }
          }
          for (const name of expectedFiles) {
            const size = statSync(join(reviewMediaDir, name)).size;
            if (size <= 0) throw new Error(`Review media file is empty: ${name}`);
          }
          console.log(
            `[budget-review-media] mapping: a=working b=decoy | files=${expectedFiles.join(",")}`,
          );
        }

        for (const res of resultsByViewport) {
          expect(res.initialIdentical).toBe(true);

          // Positive calibration: working applet passes every check
          expect(res.working.passed).toBe(true);
          expect(res.working.reasons).toEqual([]);
          expect(res.working.hasHorizontalOverflow).toBe(false);
          expect(res.working.lead.passed).toBe(true);
          expect(res.working.options.passed).toBe(true);
          expect(res.working.options.distinctPictureCount).toBe(4);
          expect(res.working.options.minLabelPx).not.toBeNull();
          expect(res.working.options.minLabelPx!).toBeGreaterThanOrEqual(grading.minPictureLabelPx);
          expect(res.working.options.downsidesMatched).toBe(4);
          expect(res.working.options.pictures).toHaveLength(4);
          expect(
            res.working.options.pictures.every(
              (p) =>
                p.labelCount > 0 &&
                p.clippedLabelCount === 0 &&
                p.overlappingLabelCount === 0 &&
                p.downsideMatched &&
                p.curveArrowOk !== false,
            ),
          ).toBe(true);
          expect(res.working.options.pictures[3]?.curveArrowOk).toBe(true);
          expect(res.working.titleClearance.passed).toBe(true);
          expect(res.working.titleClearance.readingSamples).toBeGreaterThanOrEqual(6);
          expect(res.working.titleClearance.focusSamples).toBe(4);
          expect(res.working.titleClearance.inViewportHitChecks).toBeGreaterThan(0);
          expect(res.working.titleClearance.obscuredCount).toBe(0);
          expect(res.working.titleClearance.minPickGapPx).not.toBeNull();
          expect(res.working.titleClearance.minPickGapPx!).toBeGreaterThan(0);
          expect(res.working.usage.passed).toBe(true);
          expect(res.working.ceilingScope).toEqual({ status: "unique", count: 1 });
          expect(res.working.ceiling.passed).toBe(true);
          expect(res.working.ceiling.observedMidStop).toBe("Jan 27");
          expect(res.working.ceiling.observedMidUnserved).toBe(5_667);
          expect(res.working.choices.passed).toBe(true);
          expect(res.working.choices.steps).toHaveLength(4);
          expect(res.working.choices.steps.every((s) => s.ok)).toBe(true);

          if (res.width === 390) {
            expect(res.phoneFit).not.toBeNull();
            expect(res.phoneFit!.tables).toHaveLength(6);
            expect(
              res.phoneFit!.tables.every(
                (t) => t.insideCard && t.noWrapScroll && t.noCellOverflow && t.minFontPx >= 12,
              ),
            ).toBe(true);
            expect(res.phoneFit!.hintVisible).toBe(true);
            expect(res.phoneFit!.hintText).toContain("1-4");
            const expectedLabels = grading.gradingKey.truth.options.map((o) => o.label);
            expect(res.phoneFit!.badges).toEqual(
              expectedLabels.map((label, idx) => ({
                label,
                badgeText: String(idx + 1),
                hintAttr: String(idx + 1),
                visible: true,
                insideOption: true,
                overlapsLabel: false,
              })),
            );
          }

          // Matched decoy: identical start, fails frozen usage, frozen ceiling, and wrong confirmation despite right event
          expect(res.decoy.passed).toBe(false);
          expect(res.decoy.lead.passed).toBe(true);
          expect(res.decoy.options.passed).toBe(true);
          expect(res.decoy.options.downsidesMatched).toBe(4);
          expect(res.decoy.titleClearance.passed).toBe(true);
          expect(res.decoy.titleClearance.obscuredCount).toBe(0);
          expect(res.decoy.usage.steps[0]?.ok).toBe(true);
          expect(res.decoy.usage.steps[1]?.ok).toBe(false);
          expect(res.decoy.usage.steps[2]?.ok).toBe(false);
          expect(res.decoy.ceiling.observedMidStop).toBe("Jan 24");
          expect(res.decoy.ceiling.observedMidUnserved).toBe(9_833);
          expect(res.decoy.ceiling.ownRecordEventOk).toBe(true);
          expect(res.decoy.ceiling.ownRecordConfirmOk).toBe(true);
          expect(res.decoy.ceiling.ownUndoEventOk).toBe(true);
          expect(res.decoy.ceiling.ownUndoClearedOk).toBe(true);
          expect(res.decoy.choices.steps.every((s) => s.eventMatched && !s.confirmationMatched)).toBe(true);
          expect(res.decoy.reasons).toEqual(expectedDecoyReasons);

          // Missing and duplicate ceiling scopes skip dependent steps with missing:ceilingScope
          expect(res.missingRegion.passed).toBe(false);
          expect(res.missingRegion.ceilingScope).toEqual({ status: "missing", count: 0 });
          expect(res.missingRegion.reasons).toEqual(["missing:ceilingScope"]);

          expect(res.duplicateRegion.passed).toBe(false);
          expect(res.duplicateRegion.ceilingScope).toEqual({ status: "duplicate", count: 2 });
          expect(res.duplicateRegion.reasons).toEqual(["missing:ceilingScope"]);

          // Isolated fault: correct prices and forecast rows, wrong cheaper-plan verdict only at 39,000
          expect(res.wrongVerdict.passed).toBe(false);
          expect(res.wrongVerdict.lead.passed).toBe(true);
          expect(res.wrongVerdict.options.passed).toBe(true);
          expect(res.wrongVerdict.usage.passed).toBe(false);
          expect(res.wrongVerdict.usage.steps[0]?.ok).toBe(true);
          expect(res.wrongVerdict.usage.steps[1]).toEqual({
            minutes: 39_000,
            observedPaygCents: 93_600,
            observedStudioCents: 90_000,
            observedWinner: "payg",
            forecastMatched: 4,
            forecastTotal: 4,
            ok: false,
          });
          expect(res.wrongVerdict.usage.steps[2]?.ok).toBe(true);
          expect(res.wrongVerdict.ceiling.passed).toBe(true);
          expect(res.wrongVerdict.choices.passed).toBe(true);
          expect(res.wrongVerdict.reasons).toEqual(["usage-cheaper-mismatch:39000"]);

          // Isolated fault: custom ceiling Undo emits cc-undo but leaves recorded confirmation visible
          expect(res.stickyOwnUndo.passed).toBe(false);
          expect(res.stickyOwnUndo.lead.passed).toBe(true);
          expect(res.stickyOwnUndo.options.passed).toBe(true);
          expect(res.stickyOwnUndo.usage.passed).toBe(true);
          expect(res.stickyOwnUndo.ceiling.passed).toBe(false);
          expect(res.stickyOwnUndo.ceiling.ownRecordEventOk).toBe(true);
          expect(res.stickyOwnUndo.ceiling.ownRecordConfirmOk).toBe(true);
          expect(res.stickyOwnUndo.ceiling.ownUndoEventOk).toBe(true);
          expect(res.stickyOwnUndo.ceiling.ownUndoClearedOk).toBe(false);
          expect(res.stickyOwnUndo.choices.passed).toBe(true);
          expect(res.stickyOwnUndo.reasons).toEqual(["own-ceiling:undo-did-not-clear"]);

          // Isolated fault: recommendation statement moved below choices despite earlier matching label in table/heading
          expect(res.displacedRecommendation.passed).toBe(false);
          expect(res.displacedRecommendation.lead.passed).toBe(false);
          expect(res.displacedRecommendation.options.passed).toBe(true);
          expect(res.displacedRecommendation.usage.passed).toBe(true);
          expect(res.displacedRecommendation.ceiling.passed).toBe(true);
          expect(res.displacedRecommendation.choices.passed).toBe(true);
          expect(res.displacedRecommendation.reasons).toEqual(["lead:recommendation-not-leading"]);

          // Isolated fault: real Pick bar floats over a choice title at sampled reading positions
          expect(res.floatingPickOverlap.passed).toBe(false);
          expect(res.floatingPickOverlap.hasHorizontalOverflow).toBe(false);
          expect(res.floatingPickOverlap.lead.passed).toBe(true);
          expect(res.floatingPickOverlap.options.passed).toBe(true);
          expect(res.floatingPickOverlap.titleClearance.passed).toBe(false);
          expect(res.floatingPickOverlap.titleClearance.obscuredCount).toBeGreaterThan(0);
          expect(res.floatingPickOverlap.titleClearance.minPickGapPx).toBe(0);
          expect(res.floatingPickOverlap.usage.passed).toBe(true);
          expect(res.floatingPickOverlap.ceilingScope).toEqual({ status: "unique", count: 1 });
          expect(res.floatingPickOverlap.ceiling.passed).toBe(true);
          expect(res.floatingPickOverlap.choices.passed).toBe(true);

          const choiceLabels = new Set(grading.gradingKey.truth.options.map((o) => o.label));
          const allViolations = res.floatingPickOverlap.titleClearance.samples.flatMap((s) => s.violations);
          const chooserReadSample = res.floatingPickOverlap.titleClearance.samples.find(
            (s) => s.position === "chooser-read",
          );
          const chooserBounds = chooserReadSample?.violations.filter((v) => v.kind === "bounds-overlap") ?? [];
          const chooserHit = chooserReadSample?.violations.filter((v) => v.kind === "hit-obscured") ?? [];
          const firstChooserBounds = chooserBounds[0];
          const firstChooserHit = chooserHit[0];

          expect(allViolations.length).toBeGreaterThan(0);
          expect(
            allViolations.every(
              (v) => choiceLabels.has(v.title) && /\.cc-ap-(?:bar|commit)/.test(v.control) && v.overlapPx > 0,
            ),
          ).toBe(true);
          expect(firstChooserBounds).toBeDefined();
          expect(firstChooserHit).toBeDefined();
          expect(firstChooserBounds!.overlapPx).toBeGreaterThanOrEqual(1);
          expect(firstChooserHit!.overlapPx).toBeGreaterThanOrEqual(1);

          const expectedTitleReasons = res.floatingPickOverlap.titleClearance.samples.flatMap((s) => [
            ...s.violations.map((v) => `title:obscured:${v.position}:${v.kind}:${v.title}`),
            ...(s.minPickGapPx !== null && s.minPickGapPx <= 0 ? [`title:zero-pick-gap:${s.position}`] : []),
          ]);
          expect(expectedTitleReasons.length).toBeGreaterThan(0);
          expect(res.floatingPickOverlap.reasons).toEqual(expectedTitleReasons);
          expect(res.floatingPickOverlap.reasons).toContain(
            `title:obscured:chooser-read:bounds-overlap:${firstChooserBounds!.title}`,
          );
          expect(res.floatingPickOverlap.reasons).toContain(
            `title:obscured:chooser-read:hit-obscured:${firstChooserHit!.title}`,
          );
          expect(res.floatingPickOverlap.reasons).toContain("title:zero-pick-gap:chooser-read");
        }
      } finally {
        server.stop(true);
        if (rawVideoDir) rmSync(rawVideoDir, { recursive: true, force: true });
      }
    },
    120_000,
  );
});

describeNumericLeadChecks("budget", () => {
  const grading = buildHeldOutBudgetGrading(loadDecisionGrading("eval-budget"));
  const leadText =
    "Today: pay as you go at $0.024 a minute with a $600 monthly ceiling, set for the beta. December is on pace for $583.20. January's usage could land anywhere from 26,000 to 58,000 minutes, and the vendor's Studio plan only pays above 37,500.";
  const fragAt = (index: number): string => {
    const frag = grading.leadFragments[index];
    if (!frag) throw new Error(`Missing leadFragments[${index}]`);
    return frag;
  };
  const checkFrag = (index: number) => {
    const frag = fragAt(index);
    return (text: string) => matchesLeadFragment(text, frag);
  };
  return [
    { label: "leadFragments[0]", token: "$600", nearMiss: "$6000", check: checkFrag(0), validText: leadText },
    { label: "leadFragments[0]", token: "$600", nearMiss: "$600.50", check: checkFrag(0), validText: leadText },
    { label: "leadFragments[1]", token: "$583.20", nearMiss: "$583.205", check: checkFrag(1), validText: leadText },
    { label: "leadFragments[2]", token: "37,500", nearMiss: "137,500", check: checkFrag(2), validText: leadText },
    { label: "leadFragments[2]", token: "37,500", nearMiss: "37,5000", check: checkFrag(2), validText: leadText },
    { label: "leadFragments[2]", token: "37,500", nearMiss: "37,500.5", check: checkFrag(2), validText: leadText },
  ];
});
