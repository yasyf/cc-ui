import { beforeAll, describe, expect, test } from "bun:test";
import { join, resolve } from "node:path";
import type { Browser, Locator, Page } from "playwright-core";
import { loadDecisionGrading, loadDecisionInput, type DecisionGradingKey } from "../evals/decisions/load.ts";
import {
  installEventListeners,
  normalizeSpace,
  readEventLog,
  removeEventListeners,
  type RecordedEvent,
  type ViewportRect,
} from "./applet-browser-helpers.ts";
import { getBrowser } from "./browser.ts";
import { describeNumericLeadChecks, patternAt } from "./lead-number-assertions.ts";
import {
  buildBaselineLinePattern,
  gradeArchiveApplet,
  gradeArchiveNoFit,
  type ArchiveGradeReport,
  type ArchiveGradingSpec,
  type ArchiveNoFitCardExpectation,
  type ArchiveNoFitReport,
  type ArchiveNoFitSpec,
  type ArchiveScenarioStepExpectation,
  type ArchiveTierRowExpectation,
  type DurabilityLabel,
  type OptionKeyFocusFailure,
  type RegionRuleLabel,
  type RestoreWaitLabel,
} from "./archive-applet-grader.ts";

type AppletVariant = "working" | "decoy";
type ArchiveCalibrationVariant = AppletVariant | "strict-wait-decoy";
type ArchiveFaultVariant =
  | "stale-cold-eu-picture"
  | "stale-deep-eu-picture"
  | "missing-crossing-explanation"
  | "missing-host-digit-notice";

interface ArchiveAuthorTier {
  n: number;
  id: string;
  label: string;
  region: "EU" | "US";
  restore_starts_within_s: number;
  durability_nines: number;
  storage_usd_per_gb_month: number;
  restore_usd_per_gb: number;
  minimum_days: number;
}

interface ArchiveAuthorDecision {
  drive: string;
  why_now: string;
  what_it_is_for: { quote: string; who_and_when: string };
  limits: {
    region: string;
    restore_wait: string;
    durability: string;
  };
  usage_base: {
    stored_gb: number;
    restored_gb_per_month: number;
    purged_gb_per_month: number;
    purge_assumption: string;
  };
  cost_rule: {
    monthly_total_usd: string;
    shortfall_days: string;
    rounding: string;
  };
  tiers: ArchiveAuthorTier[];
  changeable_inputs: Array<{
    id: string;
    label: string;
    base: number | string;
    range?: [number, number];
    step?: number;
    choices?: Array<number | string>;
    meaning?: string;
  }>;
  card: {
    title: string;
    blocks: Array<
      | { kind: "text"; text: string }
      | { kind: "table"; columns: string[]; rows: Array<[string, string, string]> }
      | {
          kind: "options";
          options: Array<{ label: string }>;
          recommended: string;
          reason: string;
          own_answer: string;
        }
    >;
  };
}

interface GradingTierDef {
  id: string;
  label: string;
  region: "EU" | "US";
  restoreWaitS: number;
  nines: number;
  storageUsd: number;
  restoreUsd: number;
  minDays: number;
}

const PIECE_DIR = resolve(import.meta.dir, "..", "src", "pieces", "answer-pick");
const HTML_HEADERS = { "content-type": "text/html; charset=utf-8" };
const JS_HEADERS = { "content-type": "text/javascript; charset=utf-8" };
const HTML_ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const ALL_ARCHIVE_POINTER_PICK_LABELS = [
  "Standard (EU)",
  "Standard (US)",
  "Cool (EU)",
  "Cool (US)",
  "Cold (EU)",
  "Cold, one zone (EU)",
  "Frozen (EU)",
  "Deep (EU)",
  "Deep (US)",
  "Cold, one-year hold (EU)",
  "Flat-rate (EU)",
] as const;
const DECOY_POINTER_PICK_LABELS = ["Cold (EU)", "Cold, one-year hold (EU)", "Flat-rate (EU)"] as const;

interface WorkingChoiceEventLog {
  picks: RecordedEvent[];
  recorded: RecordedEvent[];
}

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => HTML_ESC[ch] ?? ch);

function usdToHundredThousandths(usd: number): bigint {
  const [whole = "0", frac = "00000"] = usd.toFixed(5).split(".");
  return BigInt(whole) * 100_000n + BigInt(frac);
}

function roundDivHalfUp(num: bigint, den: bigint): bigint {
  return (num * 2n + den) / (den * 2n);
}

function computeTierCents(
  storedGb: number,
  storageUsd: number,
  restoreUsd: number,
  minDays: number,
  restoredGb: number,
  purgedGb: number,
): { totalCents: number; storageCents: number; restoreCents: number; purgeCents: number } {
  const sUnits = usdToHundredThousandths(storageUsd);
  const rUnits = usdToHundredThousandths(restoreUsd);
  const shortfall = BigInt(Math.max(minDays - 30, 0));
  const storageNum = BigInt(storedGb) * sUnits * 30n;
  const restoreNum = BigInt(restoredGb) * rUnits * 30n;
  const purgeNum = BigInt(purgedGb) * sUnits * shortfall;
  const den = 30_000n;
  return {
    totalCents: Number(roundDivHalfUp(storageNum + restoreNum + purgeNum, den)),
    storageCents: Number(roundDivHalfUp(storageNum, den)),
    restoreCents: Number(roundDivHalfUp(restoreNum, den)),
    purgeCents: Number(roundDivHalfUp(purgeNum, den)),
  };
}

function formatUsd(cents: number): string {
  const whole = Math.floor(cents / 100);
  const rem = cents % 100;
  return `$${whole.toLocaleString("en-US")}.${String(rem).padStart(2, "0")}`;
}

function formatWaitWords(seconds: number): string {
  if (seconds < 60) return `${seconds} second${seconds === 1 ? "" : "s"}`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
  return `${Math.round(seconds / 3600)} hours`;
}

function buildArchiveAppletHtml(
  decision: ArchiveAuthorDecision,
  variant: ArchiveCalibrationVariant | ArchiveFaultVariant,
): string {
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  const restoredInput = decision.changeable_inputs.find((c) => c.id === "restored_gb_per_month");
  const purgedInput = decision.changeable_inputs.find((c) => c.id === "purged_gb_per_month");
  const waitInput = decision.changeable_inputs.find((c) => c.id === "max_restore_wait");
  const ninesInput = decision.changeable_inputs.find((c) => c.id === "min_nines");
  const regionInput = decision.changeable_inputs.find((c) => c.id === "region_rule");

  if (
    !optionsBlock ||
    optionsBlock.kind !== "options" ||
    !restoredInput?.range ||
    restoredInput.step === undefined ||
    !purgedInput?.range ||
    purgedInput.step === undefined ||
    !waitInput?.choices ||
    !ninesInput?.choices ||
    !regionInput?.choices
  ) {
    throw new Error("invented-photo-archive author input is missing required blocks or controls");
  }

  const storedGb = decision.usage_base.stored_gb;
  const baseRestored = decision.usage_base.restored_gb_per_month;
  const basePurged = decision.usage_base.purged_gb_per_month;
  const waitSecondsByBase: Record<string, number> = {
    "60 seconds": 60,
    "10 minutes": 600,
    "12 hours": 43200,
  };
  const baseWaitLabel = String(waitInput.base);
  const baseWaitS = waitSecondsByBase[baseWaitLabel] ?? 60;
  const baseNines = Number(ninesInput.base);
  const baseAllowUs = String(regionInput.base) === "US allowed";

  const baseEval = decision.tiers.map((tier) => {
    const cost = computeTierCents(
      storedGb,
      tier.storage_usd_per_gb_month,
      tier.restore_usd_per_gb,
      tier.minimum_days,
      baseRestored,
      basePurged,
    );
    const failedLimits: string[] = [];
    if (!baseAllowUs && tier.region !== "EU") failedLimits.push("US region (fails EU limit)");
    if (tier.restore_starts_within_s > baseWaitS) {
      failedLimits.push(`restore starts in ${formatWaitWords(tier.restore_starts_within_s)} (fails ${baseWaitLabel} limit)`);
    }
    if (tier.durability_nines < baseNines) {
      failedLimits.push(`durability (${tier.durability_nines} nines, ${baseNines} required)`);
    }
    return { tier, cost, fits: failedLimits.length === 0, failedLimits };
  });

  const recEval = baseEval.find((e) => e.tier.label === optionsBlock.recommended);
  const overallCheapest = [...baseEval].sort((a, b) => a.cost.totalCents - b.cost.totalCents)[0];
  const fittingOrdered = baseEval.filter((e) => e.fits).sort((a, b) => a.cost.totalCents - b.cost.totalCents);
  const lowerRateFitting =
    fittingOrdered.find(
      (e) =>
        recEval !== undefined &&
        e.tier.id !== recEval.tier.id &&
        e.tier.storage_usd_per_gb_month < recEval.tier.storage_usd_per_gb_month &&
        e.cost.totalCents > recEval.cost.totalCents,
    ) ??
    baseEval.find(
      (e) =>
        recEval !== undefined &&
        e.tier.id !== recEval.tier.id &&
        e.tier.storage_usd_per_gb_month < recEval.tier.storage_usd_per_gb_month &&
        e.cost.totalCents > recEval.cost.totalCents,
    );
  const flatFitting =
    fittingOrdered.find(
      (e) =>
        recEval !== undefined &&
        e.tier.id !== recEval.tier.id &&
        e.tier.restore_usd_per_gb === 0 &&
        e.cost.totalCents > recEval.cost.totalCents,
    ) ??
    baseEval.find(
      (e) =>
        recEval !== undefined &&
        e.tier.id !== recEval.tier.id &&
        e.tier.restore_usd_per_gb === 0 &&
        e.cost.totalCents > recEval.cost.totalCents,
    );

  if (!recEval || !overallCheapest || !lowerRateFitting || !flatFitting) {
    throw new Error("invented-photo-archive tiers did not produce expected baseline relationships");
  }

  const fittingOrderSummary =
    fittingOrdered.length > 0
      ? fittingOrdered.map((e) => `${e.tier.label} ${formatUsd(e.cost.totalCents)}`).join(", ")
      : `None (0 of ${decision.tiers.length} tiers fit base limits)`;

  const coldShortfall = Math.max(recEval.tier.minimum_days - 30, 0);
  const oneYearShortfall = Math.max(lowerRateFitting.tier.minimum_days - 30, 0);
  const coldPurgeRatePerGb = Number(((recEval.tier.storage_usd_per_gb_month * coldShortfall) / 30).toFixed(6));
  const flatFixedUsd = flatFitting.cost.totalCents / 100;
  const coldBaseNoRestoreUsd = (recEval.cost.storageCents + recEval.cost.purgeCents) / 100;
  const baseCrossingGb = Math.round((flatFixedUsd - coldBaseNoRestoreUsd) / recEval.tier.restore_usd_per_gb);

  const optionCardsHtml = decision.tiers
    .map(
      (tier) => `<section class="option-card" role="group" aria-label="${escapeHtml(tier.label)}" data-opt-card="${escapeHtml(tier.id)}">
      <h3>${escapeHtml(tier.label)}</h3>
      <div class="opt-svg" data-opt-svg="${escapeHtml(tier.id)}"></div>
      <p class="opt-consequence" data-opt-consequence="${escapeHtml(tier.id)}"></p>
    </section>`,
    )
    .join("\n");

  const fault: ArchiveFaultVariant | null =
    variant === "working" || variant === "decoy" || variant === "strict-wait-decoy" ? null : variant;
  const crossingExplanationHtml =
    fault === "missing-crossing-explanation"
      ? ""
      : `\n      <li><strong>Moving break-even crossing:</strong> ${escapeHtml(recEval.tier.label)} and ${escapeHtml(flatFitting.tier.label)} cross at ${baseCrossingGb.toLocaleString("en-US")} GB restored a month at ${basePurged.toLocaleString("en-US")} GB purged (${formatUsd(flatFitting.cost.totalCents)} tie). The crossing moves with purges because ${escapeHtml(recEval.tier.label)} pays $${coldPurgeRatePerGb}/GB purged while ${escapeHtml(flatFitting.tier.label)} stays fixed at ${formatUsd(flatFitting.cost.totalCents)}.</li>`;

  const cfgJson = JSON.stringify({
    decoy: variant === "decoy",
    strictRestoreWait: variant === "strict-wait-decoy",
    ...(fault ? { fault } : {}),
    storedGb,
    baseRestored,
    basePurged,
    recommended: optionsBlock.recommended,
    recommendedCents: recEval.cost.totalCents,
    tiers: decision.tiers,
  }).replace(/</g, "\\u003c");

  const waitOptionsHtml = waitInput.choices
    .map((choice) => {
      const label = String(choice);
      return `<option value="${escapeHtml(label)}"${label === String(waitInput.base) ? " selected" : ""}>${escapeHtml(label)}</option>`;
    })
    .join("");

  const ninesChoices = [...ninesInput.choices].map(Number).sort((a, b) => b - a);
  const ninesOptionsHtml = ninesChoices
    .map((n) => `<option value="${n}"${n === Number(ninesInput.base) ? " selected" : ""}>${n} nines</option>`)
    .join("");

  const regionOptionsHtml = regionInput.choices
    .map((choice) => {
      const label = String(choice);
      return `<option value="${escapeHtml(label)}"${label === String(regionInput.base) ? " selected" : ""}>${escapeHtml(label)}</option>`;
    })
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," />
<title>${escapeHtml(decision.card.title)}</title>
<style>
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; font-family: system-ui, -apple-system, sans-serif; font-size: 13px; line-height: 1.38; color: #0f172a; background: #f8fafc; }
  main { max-width: 980px; margin: 0 auto; padding: 12px; display: flex; flex-direction: column; gap: 12px; }
  header.lead { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 10px; padding: 10px 12px; display: flex; flex-direction: column; gap: 6px; }
  header.lead h1 { margin: 0; font-size: 17px; line-height: 1.25; }
  header.lead blockquote { margin: 0; padding: 5px 9px; border-left: 3px solid #1d4ed8; background: #eff6ff; font-size: 12.5px; }
  header.lead p { margin: 0; font-size: 12.5px; }
  section.panel { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 10px; padding: 10px; display: flex; flex-direction: column; gap: 8px; }
  section.panel h2 { margin: 0; font-size: 15px; }
  .explain-list { margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 4px; font-size: 12.5px; }
  .controls-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 8px; }
  .field { display: flex; flex-direction: column; gap: 3px; font-size: 12px; }
  .field label { font-weight: 600; color: #334155; }
  .field input, .field select { width: 100%; min-height: 36px; padding: 6px 8px; font-size: 13px; border: 1px solid #94a3b8; border-radius: 6px; background: #ffffff; }
  .summary-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 10px; display: flex; flex-direction: column; gap: 4px; }
  .summary-box p { margin: 0; font-size: 12.5px; }
  table.tier-table { width: 100%; border-collapse: collapse; font-size: 12px; table-layout: fixed; }
  table.tier-table th, table.tier-table td { border-bottom: 1px solid #e2e8f0; padding: 5px 4px; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
  table.tier-table th:nth-child(2), table.tier-table td:nth-child(2) { width: 76px; white-space: nowrap; }
  table.tier-table tr.is-excluded td { color: #64748b; }
  table.tier-table tr.is-winner td { font-weight: 600; color: #14532d; background: #f0fdf4; }
  .option-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; }
  @media (min-width: 820px) { .option-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .option-card { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 8px; display: flex; flex-direction: column; gap: 5px; min-width: 0; }
  .option-card h3 { margin: 0; font-size: 14px; }
  .option-card svg { display: block; width: 100%; height: auto; max-width: 100%; }
  .opt-consequence { margin: 0; font-size: 12px; color: #334155; }
</style>
</head>
<body>
<main>
  <header class="lead">
    <h1>${escapeHtml(decision.card.title)}</h1>
    <blockquote>"${escapeHtml(decision.what_it_is_for.quote)}" — ${escapeHtml(decision.what_it_is_for.who_and_when)}</blockquote>
    <p><strong>Three limits:</strong> ${escapeHtml(decision.limits.region)} ${escapeHtml(decision.limits.restore_wait)} ${escapeHtml(decision.limits.durability)} ${escapeHtml(decision.why_now)}</p>
    <p><strong>Baseline recommendation (at ${baseRestored.toLocaleString("en-US")} GB restored, ${basePurged.toLocaleString("en-US")} GB purged, and base limits):</strong> ${escapeHtml(optionsBlock.recommended)} is recommended at ${formatUsd(recEval.cost.totalCents)} a month (${formatUsd(recEval.cost.storageCents)} storage + ${formatUsd(recEval.cost.restoreCents)} restores + ${formatUsd(recEval.cost.purgeCents)} early-delete), kept distinct from the current computed cheapest fitting set as inputs change.</p>
  </header>

  <section class="panel" aria-label="Price explanations and crossing">
    <h2>Why the prices land this way</h2>
    <ul class="explain-list">
      <li><strong>Cheapest overall is not allowed:</strong> ${escapeHtml(overallCheapest.tier.label)} is ${formatUsd(overallCheapest.cost.totalCents)} a month (${formatUsd(overallCheapest.cost.storageCents)} storage + ${formatUsd(overallCheapest.cost.restoreCents)} restores + ${formatUsd(overallCheapest.cost.purgeCents)} early-delete), but fails two limits: ${escapeHtml(overallCheapest.failedLimits.join(" and "))}; allowing US alone does not rescue it.</li>
      <li><strong>Lower storage rate still costs more at base purges:</strong> ${escapeHtml(lowerRateFitting.tier.label)} charges $${lowerRateFitting.tier.storage_usd_per_gb_month}/GB storage (below ${escapeHtml(recEval.tier.label)}'s $${recEval.tier.storage_usd_per_gb_month}/GB), yet totals ${formatUsd(lowerRateFitting.cost.totalCents)} a month (${formatUsd(lowerRateFitting.cost.storageCents)} storage + ${formatUsd(lowerRateFitting.cost.restoreCents)} restores + ${formatUsd(lowerRateFitting.cost.purgeCents)} early-delete for ${oneYearShortfall} shortfall days) — ${formatUsd(lowerRateFitting.cost.totalCents - recEval.cost.totalCents)} more than ${escapeHtml(recEval.tier.label)} at ${basePurged.toLocaleString("en-US")} GB purged.</li>${crossingExplanationHtml}
      <li><strong>Base fitting order (cheapest first):</strong> ${escapeHtml(fittingOrderSummary)}.</li>
    </ul>
  </section>

  <section class="panel" aria-label="Usage, limits, and cheapest fitting tiers">
    <h2>Usage, limits, and cheapest fitting tiers</h2>
    <div class="controls-grid">
      <div class="field">
        <label for="restored-input">${escapeHtml(restoredInput.label)}</label>
        <input id="restored-input" type="number" min="${restoredInput.range[0]}" max="${restoredInput.range[1]}" step="${restoredInput.step}" value="${baseRestored}" />
      </div>
      <div class="field">
        <label for="purged-input">${escapeHtml(purgedInput.label)}</label>
        <input id="purged-input" type="number" min="${purgedInput.range[0]}" max="${purgedInput.range[1]}" step="${purgedInput.step}" value="${basePurged}" />
      </div>
      <div class="field">
        <label for="wait-select">${escapeHtml(waitInput.label)}</label>
        <select id="wait-select">${waitOptionsHtml}</select>
      </div>
      <div class="field">
        <label for="nines-select">${escapeHtml(ninesInput.label)}</label>
        <select id="nines-select">${ninesOptionsHtml}</select>
      </div>
      <div class="field">
        <label for="region-select">${escapeHtml(regionInput.label)}</label>
        <select id="region-select">${regionOptionsHtml}</select>
      </div>
    </div>
    <div class="summary-box">
      <p id="baseline-line"></p>
      <p id="computed-winner-line"></p>
      <p id="crossing-line"></p>
    </div>
    <table class="tier-table" aria-label="All eleven tiers at current inputs">
      <thead>
        <tr><th>Option</th><th>Monthly total</th><th>Status</th></tr>
      </thead>
      <tbody id="tiers-tbody"></tbody>
    </table>
  </section>

  <section class="panel" aria-label="All eleven tier pictures and consequences">
    <h2>Eleven tiers: storage layout, restore wait, and monthly consequence</h2>
    <div class="option-grid">
      ${optionCardsHtml}
    </div>
  </section>

  <section class="panel" aria-label="Record your tier choice">
    <h2>Pick one tier</h2>
    <div id="pick-host"></div>
  </section>
</main>
<script type="module">
import { mountAnswerPick } from "/index.js";
const cfg = ${cfgJson};
const restoredInput = document.getElementById("restored-input");
const purgedInput = document.getElementById("purged-input");
const waitSelect = document.getElementById("wait-select");
const ninesSelect = document.getElementById("nines-select");
const regionSelect = document.getElementById("region-select");
const baselineLine = document.getElementById("baseline-line");
const winnerLine = document.getElementById("computed-winner-line");
const crossingLine = document.getElementById("crossing-line");
const tiersTbody = document.getElementById("tiers-tbody");
const pickHost = document.getElementById("pick-host");

const WAIT_SECONDS = { "60 seconds": 60, "10 minutes": 600, "12 hours": 43200 };
const coldTier = cfg.tiers.find((t) => t.id === "cold-eu");
const flatTier = cfg.tiers.find((t) => t.id === "flat-rate-eu");

function usdToUnits(usd) {
  const parts = usd.toFixed(5).split(".");
  return BigInt(parts[0] || "0") * 100000n + BigInt(parts[1] || "00000");
}

function roundHalfUp(num, den) {
  return (num * 2n + den) / (den * 2n);
}

function calcCost(tier, restoredGb, purgedGb) {
  const sUnits = usdToUnits(tier.storage_usd_per_gb_month);
  const rUnits = usdToUnits(tier.restore_usd_per_gb);
  const shortfall = BigInt(Math.max(tier.minimum_days - 30, 0));
  const storageNum = BigInt(cfg.storedGb) * sUnits * 30n;
  const restoreNum = BigInt(restoredGb) * rUnits * 30n;
  const purgeNum = BigInt(purgedGb) * sUnits * shortfall;
  const den = 30000n;
  return {
    totalCents: Number(roundHalfUp(storageNum + restoreNum + purgeNum, den)),
    storageCents: Number(roundHalfUp(storageNum, den)),
    restoreCents: Number(roundHalfUp(restoreNum, den)),
    purgeCents: Number(roundHalfUp(purgeNum, den)),
  };
}

function fmtUsd(cents) {
  const whole = Math.floor(cents / 100);
  const rem = cents % 100;
  return "$" + whole.toLocaleString("en-US") + "." + String(rem).padStart(2, "0");
}

function fmtWaitShort(sec) {
  if (sec < 60) return sec + " s";
  if (sec < 3600) return Math.round(sec / 60) + " min";
  return Math.round(sec / 3600) + " h";
}

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function buildTierSvg(tier, cost, fits, shortFailTags) {
  const isUs = tier.region === "US";
  const isNine = tier.durability_nines < 11;
  const borderStroke = fits ? "#15803d" : "#b45309";
  const cardBg = fits ? "#f8fafc" : "#fffbeb";
  const vaultX = isUs ? 16 : 12;
  const vaultW = isUs ? 90 : 94;
  const vaultFill = isUs ? "#fee2e2" : "#dbeafe";
  const vaultStroke = isUs ? "#b91c1c" : "#1d4ed8";

  const borderLine = isUs
    ? '<line x1="112" y1="28" x2="112" y2="64" stroke="#b91c1c" stroke-width="1.5" stroke-dasharray="3 2" />'
    : "";

  const zoneGlyphs = isNine
    ? '<rect x="26" y="36" width="22" height="20" rx="2" fill="#f59e0b" stroke="#92400e" stroke-width="1" />' +
      '<polygon points="74,36 86,56 62,56" fill="#fef3c7" stroke="#b45309" stroke-width="1.2" />'
    : '<rect x="24" y="36" width="16" height="20" rx="2" fill="#60a5fa" stroke="#1e40af" stroke-width="1" />' +
      '<rect x="48" y="36" width="16" height="20" rx="2" fill="#60a5fa" stroke="#1e40af" stroke-width="1" />' +
      '<rect x="72" y="36" width="16" height="20" rx="2" fill="#60a5fa" stroke="#1e40af" stroke-width="1" />';

  let restorePath = "";
  if (tier.restore_starts_within_s <= 1) {
    restorePath =
      '<line x1="122" y1="55" x2="206" y2="55" stroke="#0f766e" stroke-width="2" />' +
      '<polygon points="206,51 215,55 206,59" fill="#0f766e" />';
  } else if (tier.restore_starts_within_s <= 20) {
    restorePath =
      '<polyline points="122,55 152,55 162,49 174,55 206,55" fill="none" stroke="#0284c7" stroke-width="2" />' +
      '<polygon points="206,51 215,55 206,59" fill="#0284c7" />';
  } else if (tier.restore_starts_within_s <= 300) {
    restorePath =
      '<line x1="122" y1="55" x2="162" y2="55" stroke="#b45309" stroke-width="2" />' +
      '<circle cx="168" cy="55" r="5" fill="#fef3c7" stroke="#b45309" stroke-width="1.5" />' +
      '<line x1="174" y1="55" x2="206" y2="55" stroke="#b45309" stroke-width="2" />' +
      '<polygon points="206,51 215,55 206,59" fill="#b45309" />';
  } else {
    restorePath =
      '<line x1="122" y1="55" x2="150" y2="55" stroke="#b91c1c" stroke-width="2" />' +
      '<rect x="150" y="49" width="36" height="12" rx="2" fill="#fee2e2" stroke="#b91c1c" stroke-width="1.2" />' +
      '<line x1="186" y1="55" x2="206" y2="55" stroke="#b91c1c" stroke-width="2" />' +
      '<polygon points="206,51 215,55 206,59" fill="#b91c1c" />';
  }

  const holdBarW = tier.minimum_days === 0 ? 4 : Math.max(8, Math.round((tier.minimum_days / 365) * 74));
  const scaleRef = 95000;
  const barMax = 302;
  let sW = cost.storageCents > 0 ? Math.max(2, Number(((cost.storageCents * barMax) / scaleRef).toFixed(1))) : 0;
  let rW = cost.restoreCents > 0 ? Math.max(2, Number(((cost.restoreCents * barMax) / scaleRef).toFixed(1))) : 0;
  let pW = cost.purgeCents > 0 ? Math.max(2, Number(((cost.purgeCents * barMax) / scaleRef).toFixed(1))) : 0;
  if (sW + rW + pW > barMax) {
    const k = barMax / (sW + rW + pW);
    sW = Number((sW * k).toFixed(1));
    rW = Number((rW * k).toFixed(1));
    pW = Number((pW * k).toFixed(1));
  }
  const rX = Number((12 + sW).toFixed(1));
  const pX = Number((12 + sW + rW).toFixed(1));

  const barRects =
    (sW > 0 ? '<rect x="12" y="72" width="' + sW + '" height="10" rx="2" fill="#3b82f6" />' : "") +
    (rW > 0 ? '<rect x="' + rX + '" y="72" width="' + rW + '" height="10" rx="2" fill="#f59e0b" />' : "") +
    (pW > 0 ? '<rect x="' + pX + '" y="72" width="' + pW + '" height="10" rx="2" fill="#e11d48" />' : "");

  const restoreTag =
    tier.restore_usd_per_gb === 0 ? "Restore free" : "Restore $" + tier.restore_usd_per_gb + "/GB";
  const fitTag = fits ? "Fits limits" : "Fails " + shortFailTags.join(", ");
  const fitColor = fits ? "#15803d" : "#b91c1c";

  return (
    '<svg viewBox="0 0 326 116" role="img" aria-label="' +
    esc(tier.label) +
    ' storage and restore diagram">' +
    '<rect x="2" y="2" width="322" height="112" rx="6" fill="' +
    cardBg +
    '" stroke="' +
    borderStroke +
    '" stroke-width="1.2" />' +
    '<text x="12" y="19" text-anchor="start" font-size="11" font-weight="600" fill="#1e293b">' +
    esc(tier.region + " · " + tier.durability_nines + " nines") +
    "</text>" +
    '<text x="314" y="19" text-anchor="end" font-size="11" font-weight="700" fill="#0f172a">' +
    esc(fmtUsd(cost.totalCents) + "/mo") +
    "</text>" +
    '<rect x="' +
    vaultX +
    '" y="28" width="' +
    vaultW +
    '" height="36" rx="4" fill="' +
    vaultFill +
    '" stroke="' +
    vaultStroke +
    '" stroke-width="1.1" />' +
    zoneGlyphs +
    borderLine +
    '<text x="168" y="44" text-anchor="middle" font-size="10.5" font-weight="600" fill="#334155">' +
    esc(fmtWaitShort(tier.restore_starts_within_s)) +
    "</text>" +
    restorePath +
    '<rect x="224" y="28" width="90" height="36" rx="4" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1.1" />' +
    '<text x="269" y="44" text-anchor="middle" font-size="10.5" font-weight="600" fill="#334155">' +
    esc(tier.minimum_days + " d hold") +
    "</text>" +
    '<rect x="232" y="55" width="' +
    holdBarW +
    '" height="5" rx="2" fill="#475569" />' +
    '<rect x="12" y="72" width="302" height="10" rx="3" fill="#e2e8f0" />' +
    barRects +
    '<text x="12" y="103" text-anchor="start" font-size="10.5" fill="#475569">' +
    esc(restoreTag) +
    "</text>" +
    '<text x="314" y="103" text-anchor="end" font-size="10.5" font-weight="600" fill="' +
    fitColor +
    '">' +
    esc(fitTag) +
    "</text>" +
    "</svg>"
  );
}

let handle = null;
let lastKey = "";
let pricingInitialized = false;

function buildChoicesFromEval(evaluated, minCents) {
  return evaluated.map(({ tier, cost, fits, failDetails }) => {
    const isBaselineRec = tier.label === cfg.recommended;
    const isCheapest = fits && minCents !== null && cost.totalCents === minCents;
    return {
      id: tier.id,
      label: tier.label,
      badge: isBaselineRec ? "Baseline rec" : isCheapest ? "Cheapest fit" : undefined,
      badgeTone: isBaselineRec ? "good" : isCheapest ? "accent" : undefined,
      summary: fmtUsd(cost.totalCents) + "/month · " + tier.region + " · " + fmtWaitShort(tier.restore_starts_within_s) + " · " + tier.durability_nines + " nines",
      cost: "Min stay " + tier.minimum_days + " d · " + (fits ? "Fits active limits" : "Excluded: " + failDetails.join(", ")),
      struck: !fits,
      struckReason: fits ? undefined : failDetails.join(", "),
    };
  });
}

function evaluateAll(restoredGb, purgedGb, maxWaitLabel, minNines, regionRule) {
  const maxWaitS = WAIT_SECONDS[maxWaitLabel] ?? 60;
  const allowUs = regionRule === "US allowed";
  return cfg.tiers.map((tier) => {
    const cost = calcCost(tier, restoredGb, purgedGb);
    const failDetails = [];
    const shortFailTags = [];
    if (!allowUs && tier.region !== "EU") {
      failDetails.push("region (US)");
      shortFailTags.push("region");
    }
    if (cfg.strictRestoreWait ? tier.restore_starts_within_s >= maxWaitS : tier.restore_starts_within_s > maxWaitS) {
      failDetails.push("restore wait (" + fmtWaitShort(tier.restore_starts_within_s) + " > " + maxWaitLabel + ")");
      shortFailTags.push("wait");
    }
    if (tier.durability_nines < minNines) {
      failDetails.push("durability (" + tier.durability_nines + " nines < " + minNines + ")");
      shortFailTags.push("durability");
    }
    return { tier, cost, fits: failDetails.length === 0, failDetails, shortFailTags };
  });
}

function renderPricing() {
  const restoredGb = Number(restoredInput.value);
  const purgedGb = Number(purgedInput.value);
  if (!Number.isInteger(restoredGb) || restoredGb < 0 || restoredGb > 10000) return;
  if (!Number.isInteger(purgedGb) || purgedGb < 0 || purgedGb > 10000) return;

  const maxWaitLabel = waitSelect.value;
  const minNines = Number(ninesSelect.value);
  const regionRule = regionSelect.value;
  const stateKey = [restoredGb, purgedGb, maxWaitLabel, minNines, regionRule].join("|");
  if (pricingInitialized && (cfg.decoy || stateKey === lastKey)) return;
  pricingInitialized = true;
  lastKey = stateKey;

  const evaluated = evaluateAll(restoredGb, purgedGb, maxWaitLabel, minNines, regionRule);
  const fitting = evaluated.filter((e) => e.fits);
  let minCents = null;
  for (const item of fitting) {
    if (minCents === null || item.cost.totalCents < minCents) minCents = item.cost.totalCents;
  }
  const winners = minCents === null ? [] : fitting.filter((item) => item.cost.totalCents === minCents);

  baselineLine.textContent =
    "Baseline recommendation (at base usage and limits): " +
    cfg.recommended +
    " — " +
    fmtUsd(cfg.recommendedCents) +
    "/month.";

  if (winners.length === 0) {
    winnerLine.textContent =
      "Current computed cheapest fitting tier: No tier fits the active limits (0 of " + cfg.tiers.length + " tiers fit).";
  } else if (winners.length === 1) {
    winnerLine.textContent =
      "Current computed cheapest fitting tier: " +
      winners[0].tier.label +
      " at " +
      fmtUsd(minCents) +
      "/month (" +
      fitting.length +
      " of " +
      cfg.tiers.length +
      " tiers fit).";
  } else {
    winnerLine.textContent =
      "Current computed cheapest fitting tiers (tie): " +
      winners.map((w) => w.tier.label).join(" and ") +
      " at " +
      fmtUsd(minCents) +
      "/month (" +
      fitting.length +
      " of " +
      cfg.tiers.length +
      " tiers fit).";
  }

  if (coldTier && flatTier) {
    const coldNoRestore = calcCost(coldTier, 0, purgedGb).totalCents / 100;
    const flatFixed = calcCost(flatTier, 0, purgedGb).totalCents / 100;
    const crossGb = Math.round((flatFixed - coldNoRestore) / (coldTier.restore_usd_per_gb - flatTier.restore_usd_per_gb));
    crossingLine.textContent =
      coldTier.label +
      " vs " +
      flatTier.label +
      " crossing at " +
      purgedGb.toLocaleString("en-US") +
      " GB purged: " +
      crossGb.toLocaleString("en-US") +
      " GB restored/month (" +
      fmtUsd(Math.round(flatFixed * 100)) +
      (cfg.fault === "missing-crossing-explanation" ? " tie)." : " tie; moves with purges).");
  }

  tiersTbody.replaceChildren();
  for (const item of evaluated) {
    const { tier, cost, fits, failDetails, shortFailTags } = item;
    const isWinner = fits && minCents !== null && cost.totalCents === minCents;
    const tr = document.createElement("tr");
    if (!fits) tr.className = "is-excluded";
    else if (isWinner) tr.className = "is-winner";

    const statusText = fits
      ? isWinner
        ? winners.length > 1
          ? "Fits (tied cheapest)"
          : "Fits (cheapest)"
        : "Fits"
      : "Excluded: " + failDetails.join(", ");

    for (const val of [tier.label, fmtUsd(cost.totalCents), statusText]) {
      const td = document.createElement("td");
      td.textContent = val;
      tr.append(td);
    }
    tiersTbody.append(tr);

    const svgWrap = document.querySelector('[data-opt-svg="' + tier.id + '"]');
    const freezeSvg =
      (cfg.fault === "stale-cold-eu-picture" && tier.id === "cold-eu") ||
      (cfg.fault === "stale-deep-eu-picture" && tier.id === "deep-eu");
    if (svgWrap && !(freezeSvg && svgWrap.childElementCount > 0)) {
      svgWrap.innerHTML = buildTierSvg(tier, cost, fits, shortFailTags);
    }
    const consEl = document.querySelector('[data-opt-consequence="' + tier.id + '"]');
    if (consEl) {
      consEl.textContent =
        fmtUsd(cost.totalCents) +
        " a month (" +
        fmtUsd(cost.storageCents) +
        " storage + " +
        fmtUsd(cost.restoreCents) +
        " restores + " +
        fmtUsd(cost.purgeCents) +
        " early-delete). " +
        (fits ? "Fits all active limits." : "Fails " + failDetails.join(", ") + ".");
    }
  }

  const nextChoices = buildChoicesFromEval(evaluated, minCents);
  if (handle) {
    handle.setChoices(nextChoices);
  }
}

const initialEvaluated = evaluateAll(
  cfg.baseRestored,
  cfg.basePurged,
  waitSelect.value,
  Number(ninesSelect.value),
  regionSelect.value,
);
const initialFitting = initialEvaluated.filter((e) => e.fits);
const initialMin = initialFitting.length > 0 ? Math.min(...initialFitting.map((e) => e.cost.totalCents)) : null;

handle = mountAnswerPick(pickHost, {
  choices: buildChoicesFromEval(initialEvaluated, initialMin),
  filterable: true,
  showPreview: false,
  commitOnOptionEnter: false,
  shortcutTarget: cfg.fault === "missing-host-digit-notice" ? pickHost : document,
  copy: { struckPrefix: "Excluded:" },
  onPick(choice) {
    if (cfg.decoy) {
      const choices = handle.getState().choices;
      const shown = choices[0].id === choice.id ? choices[1] : choices[0];
      handle.setRecordState({ status: "recorded", id: shown.id, label: shown.label });
      return;
    }
    handle.setRecordState({ status: "recorded", id: choice.id, label: choice.label });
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

if (cfg.decoy) {
  document.addEventListener(
    "keydown",
    (ev) => {
      const target = ev.target instanceof Element ? ev.target : null;
      if (target && target.closest("input, textarea, select")) return;
      if (/^[0-9]$/.test(ev.key)) {
        ev.preventDefault();
        ev.stopImmediatePropagation();
        const idx = ev.key === "0" ? 9 : Number(ev.key) - 1;
        const choice = handle.getState().choices[idx];
        if (choice) handle.setFocus(choice.id);
      }
    },
    true,
  );
}

for (const el of [restoredInput, purgedInput]) {
  el.addEventListener("input", renderPricing);
  el.addEventListener("change", renderPricing);
}
for (const el of [waitSelect, ninesSelect, regionSelect]) {
  el.addEventListener("change", renderPricing);
}

renderPricing();
document.documentElement.dataset.ready = "1";
</script>
</body>
</html>`;
}

function buildArchiveGradingSpec(gradingKey: DecisionGradingKey): ArchiveGradingSpec {
  const tiers: readonly GradingTierDef[] = [
    { id: "standard-eu", label: "Standard (EU)", region: "EU", restoreWaitS: 1, nines: 11, storageUsd: 0.023, restoreUsd: 0, minDays: 0 },
    { id: "standard-us", label: "Standard (US)", region: "US", restoreWaitS: 1, nines: 11, storageUsd: 0.021, restoreUsd: 0, minDays: 0 },
    { id: "cool-eu", label: "Cool (EU)", region: "EU", restoreWaitS: 1, nines: 11, storageUsd: 0.0125, restoreUsd: 0.01, minDays: 30 },
    { id: "cool-us", label: "Cool (US)", region: "US", restoreWaitS: 1, nines: 11, storageUsd: 0.012, restoreUsd: 0.01, minDays: 30 },
    { id: "cold-eu", label: "Cold (EU)", region: "EU", restoreWaitS: 20, nines: 11, storageUsd: 0.0045, restoreUsd: 0.03, minDays: 90 },
    { id: "cold-one-zone-eu", label: "Cold, one zone (EU)", region: "EU", restoreWaitS: 20, nines: 9, storageUsd: 0.0036, restoreUsd: 0.03, minDays: 90 },
    { id: "frozen-eu", label: "Frozen (EU)", region: "EU", restoreWaitS: 300, nines: 11, storageUsd: 0.002, restoreUsd: 0.02, minDays: 90 },
    { id: "deep-eu", label: "Deep (EU)", region: "EU", restoreWaitS: 43200, nines: 11, storageUsd: 0.0012, restoreUsd: 0.0123, minDays: 180 },
    { id: "deep-us", label: "Deep (US)", region: "US", restoreWaitS: 43200, nines: 11, storageUsd: 0.001, restoreUsd: 0.02, minDays: 70 },
    { id: "cold-one-year-eu", label: "Cold, one-year hold (EU)", region: "EU", restoreWaitS: 20, nines: 11, storageUsd: 0.003, restoreUsd: 0.03, minDays: 365 },
    { id: "flat-rate-eu", label: "Flat-rate (EU)", region: "EU", restoreWaitS: 20, nines: 11, storageUsd: 0.0075, restoreUsd: 0, minDays: 30 },
  ];

  const waitSecondsByLabel: Record<RestoreWaitLabel, number> = {
    "60 seconds": 60,
    "10 minutes": 600,
    "12 hours": 43200,
  };
  const ninesNumByLabel: Record<DurabilityLabel, number> = {
    "11 nines": 11,
    "9 nines": 9,
  };

  const makeScenario = (params: {
    key: string;
    restoredGb: number;
    purgedGb: number;
    maxRestoreWait: RestoreWaitLabel;
    minNines: DurabilityLabel;
    regionRule: RegionRuleLabel;
    expectedCrossingGb?: number;
    checkDynamicCard?: ArchiveScenarioStepExpectation["checkDynamicCard"];
  }): ArchiveScenarioStepExpectation => {
    const maxWaitS = waitSecondsByLabel[params.maxRestoreWait];
    const minNinesNum = ninesNumByLabel[params.minNines];
    const allowUs = params.regionRule === "US allowed";

    const expectedRows: ArchiveTierRowExpectation[] = tiers.map((tier) => {
      const { totalCents } = computeTierCents(
        40_000,
        tier.storageUsd,
        tier.restoreUsd,
        tier.minDays,
        params.restoredGb,
        params.purgedGb,
      );
      const exclusionPatterns: RegExp[] = [];
      if (!allowUs && tier.region !== "EU") exclusionPatterns.push(/region/i);
      if (tier.restoreWaitS > maxWaitS) exclusionPatterns.push(/restore\s+wait|wait/i);
      if (tier.nines < minNinesNum) exclusionPatterns.push(/durability/i);
      return {
        label: tier.label,
        cents: totalCents,
        fits: exclusionPatterns.length === 0,
        exclusionPatterns,
      };
    });

    const fitting = expectedRows.filter((row) => row.fits);
    const minCents = fitting.length > 0 ? Math.min(...fitting.map((row) => row.cents)) : null;
    const expectedWinners =
      minCents === null ? [] : fitting.filter((row) => row.cents === minCents).map((row) => row.label);

    return {
      key: params.key,
      restoredGb: params.restoredGb,
      purgedGb: params.purgedGb,
      maxRestoreWait: params.maxRestoreWait,
      minNines: params.minNines,
      regionRule: params.regionRule,
      expectedWinners,
      expectedWinnerCents: minCents,
      expectedFittingCount: fitting.length,
      ...(params.expectedCrossingGb !== undefined ? { expectedCrossingGb: params.expectedCrossingGb } : {}),
      expectedRows,
      ...(params.checkDynamicCard ? { checkDynamicCard: params.checkDynamicCard } : {}),
    };
  };

  const scenarioSteps: ArchiveScenarioStepExpectation[] = [
    makeScenario({
      key: "base",
      restoredGb: 1500,
      purgedGb: 3000,
      maxRestoreWait: "60 seconds",
      minNines: "11 nines",
      regionRule: "EU only",
      expectedCrossingGb: 3100,
    }),
    makeScenario({
      key: "restore-3100-tie",
      restoredGb: 3100,
      purgedGb: 3000,
      maxRestoreWait: "60 seconds",
      minNines: "11 nines",
      regionRule: "EU only",
      expectedCrossingGb: 3100,
    }),
    makeScenario({
      key: "restore-6000",
      restoredGb: 6000,
      purgedGb: 3000,
      maxRestoreWait: "60 seconds",
      minNines: "11 nines",
      regionRule: "EU only",
      checkDynamicCard: {
        label: "Cold (EU)",
        expectedCents: 38_700,
        svgPatterns: [/\$387\.00\/mo/, /fits\s+limits/i],
        consequencePatterns: [/\$387\.00/, /fits\s+all\s+active\s+limits/i],
        expectSignatureChange: true,
      },
    }),
    makeScenario({
      key: "purge-2400",
      restoredGb: 1500,
      purgedGb: 2400,
      maxRestoreWait: "60 seconds",
      minNines: "11 nines",
      regionRule: "EU only",
      expectedCrossingGb: 3280,
    }),
    makeScenario({
      key: "purge-2000",
      restoredGb: 1500,
      purgedGb: 2000,
      maxRestoreWait: "60 seconds",
      minNines: "11 nines",
      regionRule: "EU only",
      expectedCrossingGb: 3400,
    }),
    makeScenario({
      key: "purge-8400",
      restoredGb: 1500,
      purgedGb: 8400,
      maxRestoreWait: "60 seconds",
      minNines: "11 nines",
      regionRule: "EU only",
      expectedCrossingGb: 1480,
    }),
    makeScenario({
      key: "moved-crossing-tie",
      restoredGb: 2200,
      purgedGb: 6000,
      maxRestoreWait: "60 seconds",
      minNines: "11 nines",
      regionRule: "EU only",
      expectedCrossingGb: 2200,
    }),
    makeScenario({
      key: "wait-10m",
      restoredGb: 1500,
      purgedGb: 3000,
      maxRestoreWait: "10 minutes",
      minNines: "11 nines",
      regionRule: "EU only",
      checkDynamicCard: {
        label: "Frozen (EU)",
        expectedCents: 12_200,
        svgPatterns: [/\$122\.00\/mo/, /fits\s+limits/i],
        consequencePatterns: [/\$122\.00/, /fits\s+all\s+active\s+limits/i],
        expectSignatureChange: false,
      },
    }),
    makeScenario({
      key: "wait-12h",
      restoredGb: 1500,
      purgedGb: 3000,
      maxRestoreWait: "12 hours",
      minNines: "11 nines",
      regionRule: "EU only",
      checkDynamicCard: {
        label: "Deep (EU)",
        expectedCents: 8_445,
        svgPatterns: [/\$84\.45\/mo/, /fits\s+limits/i],
        consequencePatterns: [/\$84\.45/, /fits\s+all\s+active\s+limits/i],
        expectSignatureChange: false,
      },
    }),
    makeScenario({
      key: "nines-9",
      restoredGb: 1500,
      purgedGb: 3000,
      maxRestoreWait: "60 seconds",
      minNines: "9 nines",
      regionRule: "EU only",
    }),
    makeScenario({
      key: "region-us",
      restoredGb: 1500,
      purgedGb: 3000,
      maxRestoreWait: "60 seconds",
      minNines: "11 nines",
      regionRule: "US allowed",
    }),
    makeScenario({
      key: "cent-tie-deep",
      restoredGb: 1100,
      purgedGb: 100,
      maxRestoreWait: "12 hours",
      minNines: "11 nines",
      regionRule: "US allowed",
      expectedCrossingGb: 3970,
      checkDynamicCard: {
        label: "Deep (EU)",
        expectedCents: 6_213,
        svgPatterns: [/\$62\.13\/mo/, /fits\s+limits/i],
        consequencePatterns: [/\$62\.13/, /fits\s+all\s+active\s+limits/i],
        expectSignatureChange: true,
      },
    }),
  ];

  const optionPictures = tiers.map((tier) => {
    const { totalCents } = computeTierCents(40_000, tier.storageUsd, tier.restoreUsd, tier.minDays, 1500, 3000);
    const waitShort = tier.restoreWaitS < 60 ? `${tier.restoreWaitS} s` : tier.restoreWaitS < 3600 ? `${Math.round(tier.restoreWaitS / 60)} min` : `${Math.round(tier.restoreWaitS / 3600)} h`;
    const consequencePatterns: RegExp[] = [];
    if (tier.region !== "EU") consequencePatterns.push(/region/i);
    if (tier.restoreWaitS > 60) consequencePatterns.push(/restore\s+wait|wait/i);
    if (tier.nines < 11) consequencePatterns.push(/durability/i);
    if (consequencePatterns.length === 0) consequencePatterns.push(/fits/i);

    return {
      label: tier.label,
      baseCents: totalCents,
      svgLabelPatterns: [
        new RegExp(`${tier.region}\\s*·\\s*${tier.nines}\\s+nines`, "i"),
        new RegExp(waitShort.replace(/ /g, "\\s+"), "i"),
        new RegExp(`${tier.minDays}\\s+d\\s+hold`, "i"),
        new RegExp(formatUsd(totalCents).replace("$", "\\$").replace(".", "\\.")),
      ],
      consequencePatterns,
    };
  });

  return {
    gradingKey,
    baselineRestoredGb: 1500,
    baselinePurgedGb: 3000,
    baselineRecommendedCents: 25_200,
    leadChecks: {
      heading: /which\s+tarn\s+cloud\s+tier.*(?<![\d.,])40,000\s+gb/i,
      purpose: /old\s+photos\s+must\s+come\s+back\s+fast[\s\S]*never\s+leave\s+the\s+eu[\s\S]*spend\s+as\s+little\s+as\s+we\s+can/i,
      limits: [/stay\s+in\s+the\s+eu/i, /restore\s+starts\s+within\s+60\s+seconds/i, /at\s+least\s+11\s+nines/i],
      baselineDistinction: /baseline\s+recommendation[\s\S]*distinct\s+from\s+the\s+current\s+computed\s+cheapest/i,
    },
    explanationChecks: {
      deepUs: [/deep\s+\(us\)/i, /\$74\.00(?!\d|[.,]\d)/, /us\s+region|fails\s+eu/i, /(?<![\d.,])12\s+hours/i],
      oneYearHold: [
        /cold,\s+one-year\s+hold\s+\(eu\)/i,
        /\$0\.003(?!\d|[.,]\d)/,
        /\$100\.50(?!\d|[.,]\d)/,
        /\$265\.50(?!\d|[.,]\d)/,
        /\$13\.50(?!\d|[.,]\d)/,
      ],
      crossing: [/cold\s+\(eu\)/i, /flat-rate\s+\(eu\)/i, /(?<![\d.,])3,?100\s+gb/i, /\$300\.00(?!\d|[.,]\d)/, /moves\s+with\s+purges/i],
      fittingOrder: [
        /cold\s+\(eu\)\s+\$252\.00(?!\d|[.,]\d)/i,
        /cold,\s+one-year\s+hold\s+\(eu\)\s+\$265\.50(?!\d|[.,]\d)/i,
        /flat-rate\s+\(eu\)\s+\$300\.00(?!\d|[.,]\d)/i,
        /cool\s+\(eu\)\s+\$515\.00(?!\d|[.,]\d)/i,
        /standard\s+\(eu\)\s+\$920\.00(?!\d|[.,]\d)/i,
      ],
    },
    optionPictures,
    minPictureLabelPx: 9.5,
    scenarioSteps,
    digitTestAnchorLabel: "Cold (EU)",
    keyboardPickLabel: "Cold, one-year hold (EU)",
    keyboardFilterQuery: "one-year",
    pointerPickLabels: ALL_ARCHIVE_POINTER_PICK_LABELS,
  };
}

async function withReadyPage<T>(
  browser: Browser,
  url: string,
  viewport: { width: number; height: number; hasTouch: boolean },
  fn: (page: Page) => Promise<T>,
): Promise<T> {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    hasTouch: viewport.hasTouch,
  });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
  });
  try {
    await page.goto(url, { waitUntil: "load" });
    await page.waitForFunction(() => document.documentElement.dataset.ready === "1");
    const result = await fn(page);
    if (errors.length > 0) throw new Error(`Unexpected browser errors:\n${errors.join("\n")}`);
    return result;
  } finally {
    await context.close();
  }
}

function buildSyntheticNoFitCase(authorDecision: ArchiveAuthorDecision): {
  decision: ArchiveAuthorDecision;
  spec: ArchiveNoFitSpec;
} {
  const slowTiers: ArchiveAuthorTier[] = authorDecision.tiers.map((tier) => ({
    ...tier,
    restore_starts_within_s: Math.max(tier.restore_starts_within_s, 300),
  }));

  const decision: ArchiveAuthorDecision = {
    ...authorDecision,
    tiers: slowTiers,
    changeable_inputs: authorDecision.changeable_inputs.map((input) =>
      input.id === "max_restore_wait" ? { ...input, base: "10 minutes" } : { ...input },
    ),
  };

  const restoredGb = authorDecision.usage_base.restored_gb_per_month;
  const purgedGb = authorDecision.usage_base.purged_gb_per_month;
  const storedGb = authorDecision.usage_base.stored_gb;

  const expectedRows: ArchiveTierRowExpectation[] = slowTiers.map((tier) => {
    const { totalCents } = computeTierCents(
      storedGb,
      tier.storage_usd_per_gb_month,
      tier.restore_usd_per_gb,
      tier.minimum_days,
      restoredGb,
      purgedGb,
    );
    const exclusionPatterns: RegExp[] = [/restore\s+wait|wait/i];
    if (tier.region !== "EU") exclusionPatterns.push(/region/i);
    if (tier.durability_nines < 11) exclusionPatterns.push(/durability/i);
    return {
      label: tier.label,
      cents: totalCents,
      fits: false,
      exclusionPatterns,
    };
  });

  const expectedCards: ArchiveNoFitCardExpectation[] = slowTiers.map((tier) => {
    const { totalCents } = computeTierCents(
      storedGb,
      tier.storage_usd_per_gb_month,
      tier.restore_usd_per_gb,
      tier.minimum_days,
      restoredGb,
      purgedGb,
    );
    const usdPattern = new RegExp(formatUsd(totalCents).replace("$", "\\$").replace(".", "\\."));
    const svgFailPatterns: RegExp[] = [usdPattern, /\bfails\b/i, /\bwait\b/i];
    const consequenceFailPatterns: RegExp[] = [/\bfails\b/i, /restore\s+wait/i];
    if (tier.region !== "EU") {
      svgFailPatterns.push(/\bregion\b/i);
      consequenceFailPatterns.push(/region/i);
    }
    if (tier.durability_nines < 11) {
      svgFailPatterns.push(/\bdurability\b/i);
      consequenceFailPatterns.push(/durability/i);
    }
    return {
      label: tier.label,
      expectedCents: totalCents,
      svgFailPatterns,
      consequenceFailPatterns,
    };
  });

  return {
    decision,
    spec: {
      restoredGb,
      purgedGb,
      maxRestoreWait: "60 seconds",
      minNines: "11 nines",
      regionRule: "EU only",
      expectedRows,
      expectedCards,
    },
  };
}

function formatVariantSummary(name: string, report: ArchiveGradeReport, extra = ""): string {
  const suffix = extra ? ` | ${extra}` : "";
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | lead=${report.lead.passed} | pictures=${report.pictures.distinctPictureCount}/${report.pictures.optionCount}(min=${report.pictures.minLabelPx ?? 0}px,noNum=${report.pictures.noNumberPrefixesOk}) | scenarios=${report.scenarios.passed}(ties=${report.scenarios.tieChecksOk},purges=${report.scenarios.purgeFlipsOk},cross=${report.scenarios.movingCrossingOk},dynPic=${report.scenarios.dynamicPicturesOk}) | digits=${report.digits.passed}(host=${report.digits.hostOk},opt=${report.digits.optionOk},optKeyFails=${report.digits.optionKeyFailures.length}) | choices=${report.choices.passed}(kb=${report.choices.keyboardPickOk})${suffix} | reasons=${reasons}`;
}

function formatOptionKeyFailures(name: string, failures: readonly OptionKeyFocusFailure[]): string[] {
  return failures.map(
    (f) =>
      `    ${name} focus-fail [${f.sequence} key=${f.key}]: actualFocus=${f.actualFocus} expectedFocus=${f.expectedFocus} selected=${f.selectedOption ?? "none"} pickTarget=${f.pickTarget ?? "none"} expectedTarget=${f.expectedPickTarget}`,
  );
}

function formatNoFitSummary(name: string, report: ArchiveNoFitReport, extra = ""): string {
  const suffix = extra ? ` | ${extra}` : "";
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | controls=${report.controlsReady} | winner=${report.winnerNoFitOk} | table=${report.tableExclusionsOk} | cards=${report.cardExclusionsOk} | choices=${report.choiceExclusionsOk} | safe=${report.exploredSafelyOk}${suffix} | reasons=${reasons}`;
}

interface ArchiveFirstEditMeasurement {
  stepKey: string;
  inputId: string;
  inputUsable: boolean;
  inputRect: ViewportRect | null;
  inputInView: boolean;
  inputBefore: string;
  inputAfter: string;
  otherInputAfter: string;
  beforeText: string;
  afterText: string;
  boundsBefore: ViewportRect | null;
  boundsAfter: ViewportRect | null;
  inViewBefore: boolean;
  inViewAfter: boolean;
  scrollBefore: readonly [number, number];
  scrollAfter: readonly [number, number];
  answerRecorded: boolean;
  reasons: string[];
  passed: boolean;
}

const formatRect = (r: ViewportRect | null): string =>
  r ? `l=${r.left},r=${r.right},t=${r.top},b=${r.bottom},w=${r.width},h=${r.height}` : "none";

function formatExpectedCheapestLine(step: ArchiveScenarioStepExpectation, tierCount: number): string {
  if (step.expectedWinnerCents === null || step.expectedWinners.length === 0) {
    return `Current computed cheapest fitting tier: No tier fits the active limits (0 of ${tierCount} tiers fit).`;
  }
  const prefix =
    step.expectedWinners.length === 1
      ? "Current computed cheapest fitting tier:"
      : "Current computed cheapest fitting tiers (tie):";
  return `${prefix} ${step.expectedWinners.join(" and ")} at ${formatUsd(step.expectedWinnerCents)}/month (${step.expectedFittingCount} of ${tierCount} tiers fit).`;
}

async function readViewportBox(locator: Locator): Promise<{ rect: ViewportRect; inView: boolean } | null> {
  if ((await locator.count()) !== 1 || !(await locator.isVisible())) return null;
  return locator.evaluate((el) => {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (s.display === "none" || s.visibility === "hidden" || Number(s.opacity) <= 0 || r.width <= 0 || r.height <= 0) {
      return null;
    }
    const n = (v: number) => Math.round(v * 10) / 10;
    const { clientWidth: vw, clientHeight: vh } = document.documentElement;
    return {
      rect: { left: n(r.left), right: n(r.right), top: n(r.top), bottom: n(r.bottom), width: n(r.width), height: n(r.height) },
      inView: r.left >= -1 && r.right <= vw + 1 && r.top >= -1 && r.bottom <= vh + 1,
    };
  });
}

async function measureFirstArchiveNumericEdit(
  page: Page,
  baseline: ArchiveScenarioStepExpectation,
  target: ArchiveScenarioStepExpectation,
  expectedBefore: string,
  expectedAfter: string,
): Promise<ArchiveFirstEditMeasurement> {
  const editRestored = target.restoredGb !== baseline.restoredGb;
  const inputId = editRestored ? "restored-input" : "purged-input";
  const otherInputId = editRestored ? "purged-input" : "restored-input";
  const baseValue = String(editRestored ? baseline.restoredGb : baseline.purgedGb);
  const targetValue = String(editRestored ? target.restoredGb : target.purgedGb);
  const expectedOtherValue = String(editRestored ? target.purgedGb : target.restoredGb);

  const editedInput = page.locator(`#${inputId}`);
  const otherInput = page.locator(`#${otherInputId}`);
  const winnerLine = page.locator("#computed-winner-line");
  const readScroll = (): Promise<readonly [number, number]> =>
    page.evaluate((): [number, number] => [Math.round(window.scrollX * 10) / 10, Math.round(window.scrollY * 10) / 10]);
  const readText = async (loc: Locator) =>
    (await loc.count()) === 1 && (await loc.isVisible()) ? normalizeSpace(await loc.innerText()) : "";

  await installEventListeners(page);
  try {
    const [scrollBefore, inputCount, otherCount, inputBox, beforeText, beforeBox, beforeEvents] = await Promise.all([
      readScroll(),
      editedInput.count(),
      otherInput.count(),
      readViewportBox(editedInput),
      readText(winnerLine),
      readViewportBox(winnerLine),
      readEventLog(page),
    ]);
    const inputUsable = inputCount === 1 && (await editedInput.isVisible()) && (await editedInput.isEnabled());
    const inputBefore = inputCount === 1 ? await editedInput.inputValue() : "";
    const inputInView = Boolean(inputBox?.inView) && scrollBefore[0] === 0 && scrollBefore[1] === 0;

    if (inputUsable) {
      await editedInput.fill(targetValue);
      await page.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
    }

    const [scrollAfter, inputAfter, otherInputAfter, afterText, afterBox, afterEvents, statusCount] = await Promise.all([
      readScroll(),
      inputCount === 1 ? editedInput.inputValue() : Promise.resolve(""),
      otherCount === 1 ? otherInput.inputValue() : Promise.resolve(""),
      readText(winnerLine),
      readViewportBox(winnerLine),
      readEventLog(page),
      page.getByRole("status").count(),
    ]);

    const inViewBefore = Boolean(beforeBox?.inView) && scrollBefore[0] === 0 && scrollBefore[1] === 0;
    const inViewAfter = Boolean(afterBox?.inView) && scrollAfter[0] === 0 && scrollAfter[1] === 0;
    const answerRecorded =
      afterEvents.picks.length !== beforeEvents.picks.length ||
      afterEvents.undos.length !== beforeEvents.undos.length ||
      statusCount !== 0;

    const reasons: string[] = [];
    if (scrollBefore[0] !== 0 || scrollBefore[1] !== 0) reasons.push("initial-scroll-nonzero");
    if (!inputUsable) reasons.push("input-unusable");
    else if (!inputInView) reasons.push("input-out-of-view");
    if (inputBefore !== baseValue) reasons.push(`input-before-mismatch:${inputBefore}`);
    if (inputAfter !== targetValue) reasons.push(`input-after-mismatch:${inputAfter}`);
    if (otherInputAfter !== expectedOtherValue) reasons.push(`other-input-mismatch:${otherInputAfter}`);
    if (beforeText !== expectedBefore) reasons.push("before-text-mismatch");
    if (afterText !== expectedAfter) reasons.push("after-text-mismatch");
    if (scrollAfter[0] !== 0 || scrollAfter[1] !== 0) reasons.push("scrolled-on-edit");
    if (!inViewAfter) reasons.push("result-out-of-view");
    if (answerRecorded) reasons.push("answer-recorded");

    return {
      stepKey: target.key,
      inputId,
      inputUsable,
      inputRect: inputBox?.rect ?? null,
      inputInView,
      inputBefore,
      inputAfter,
      otherInputAfter,
      beforeText,
      afterText,
      boundsBefore: beforeBox?.rect ?? null,
      boundsAfter: afterBox?.rect ?? null,
      inViewBefore,
      inViewAfter,
      scrollBefore,
      scrollAfter,
      answerRecorded,
      reasons,
      passed: reasons.length === 0,
    };
  } finally {
    await removeEventListeners(page);
    await page.evaluate(
      ({ id, value }) => {
        const el = document.getElementById(id);
        if (el instanceof HTMLInputElement) {
          el.value = value;
          el.dispatchEvent(new Event("input", { bubbles: true }));
        }
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
        window.scrollTo(0, 0);
      },
      { id: inputId, value: baseValue },
    );
  }
}

function formatFirstEditSummary(viewportLabel: string, m: ArchiveFirstEditMeasurement): string {
  return `[archive-applet-grader:first-edit] ${viewportLabel} | ${m.passed ? "PASS" : "FAIL"} | step=${m.stepKey} | input=#${m.inputId}(${m.inputBefore}->${m.inputAfter},other=${m.otherInputAfter},usable=${m.inputUsable},inView=${m.inputInView},bounds=${formatRect(m.inputRect)}) | text=${JSON.stringify(m.beforeText)}->${JSON.stringify(m.afterText)} | boundsBefore=${formatRect(m.boundsBefore)}(inView=${m.inViewBefore}) | boundsAfter=${formatRect(m.boundsAfter)}(inViewAtZeroScroll=${m.inViewAfter}) | scroll=${m.scrollBefore.join(",")}->${m.scrollAfter.join(",")} | recorded=${m.answerRecorded} | reasons=${m.reasons.join(",") || "none"}`;
}

describe("invented-photo-archive whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes working reference and rejects initially matched stale and strict-wait decoys for exact reasons at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("invented-photo-archive").decision as unknown as ArchiveAuthorDecision;
      const grading = buildArchiveGradingSpec(loadDecisionGrading("invented-photo-archive"));
      const baselineStep = grading.scenarioSteps.find(
        (step) =>
          step.restoredGb === grading.baselineRestoredGb &&
          step.purgedGb === grading.baselinePurgedGb &&
          step.maxRestoreWait === "60 seconds" &&
          step.minNines === "11 nines" &&
          step.regionRule === "EU only",
      );
      const firstEditStep = baselineStep
        ? grading.scenarioSteps.find((step) => {
            const restoredChanged = step.restoredGb !== baselineStep.restoredGb;
            const purgedChanged = step.purgedGb !== baselineStep.purgedGb;
            const cheapestChanged =
              step.expectedWinnerCents !== baselineStep.expectedWinnerCents ||
              step.expectedWinners.length !== baselineStep.expectedWinners.length ||
              step.expectedWinners.some((label, idx) => label !== baselineStep.expectedWinners[idx]);
            return (
              restoredChanged !== purgedChanged &&
              step.maxRestoreWait === baselineStep.maxRestoreWait &&
              step.minNines === baselineStep.minNines &&
              step.regionRule === baselineStep.regionRule &&
              cheapestChanged
            );
          })
        : undefined;
      if (!baselineStep || !firstEditStep) {
        throw new Error("invented-photo-archive grading spec is missing baseline or first single numeric edit step");
      }
      const tierCount = grading.gradingKey.truth.options.length;
      const expectedBeforeWinnerLine = formatExpectedCheapestLine(baselineStep, tierCount);
      const expectedAfterWinnerLine = formatExpectedCheapestLine(firstEditStep, tierCount);
      const decoyGrading: ArchiveGradingSpec = {
        ...grading,
        pointerPickLabels: DECOY_POINTER_PICK_LABELS,
      };
      const allTierIdentities = authorDecision.tiers.map(({ id, label }) => ({ id, label }));
      const expectedKeyboardIdentity = allTierIdentities.find((tier) => tier.label === grading.keyboardPickLabel);
      if (!expectedKeyboardIdentity) {
        throw new Error(`Missing keyboard pick tier: ${grading.keyboardPickLabel}`);
      }
      const expectedPointerIdentities = [...allTierIdentities.slice(1), ...allTierIdentities.slice(0, 1)];
      const expectedWorkingEvents = [expectedKeyboardIdentity, ...expectedPointerIdentities];

      const htmlByVariant: Record<ArchiveCalibrationVariant, string> = {
        working: buildArchiveAppletHtml(authorDecision, "working"),
        decoy: buildArchiveAppletHtml(authorDecision, "decoy"),
        "strict-wait-decoy": buildArchiveAppletHtml(authorDecision, "strict-wait-decoy"),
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
            return new Response(htmlByVariant[variant as ArchiveCalibrationVariant], { headers: HTML_HEADERS });
          }
          return new Response("Not Found", { status: 404 });
        },
      });

      const expectedDecoyReasons = [
        "scenario-winner-mismatch:restore-3100-tie",
        "scenario-table-mismatch:restore-3100-tie",
        "scenario-winner-mismatch:restore-6000",
        "scenario-table-mismatch:restore-6000",
        "scenario-picture-stale:restore-6000:Cold (EU)",
        "scenario-winner-mismatch:purge-2400",
        "scenario-crossing-mismatch:purge-2400",
        "scenario-table-mismatch:purge-2400",
        "scenario-winner-mismatch:purge-2000",
        "scenario-crossing-mismatch:purge-2000",
        "scenario-table-mismatch:purge-2000",
        "scenario-winner-mismatch:purge-8400",
        "scenario-crossing-mismatch:purge-8400",
        "scenario-table-mismatch:purge-8400",
        "scenario-winner-mismatch:moved-crossing-tie",
        "scenario-crossing-mismatch:moved-crossing-tie",
        "scenario-table-mismatch:moved-crossing-tie",
        "scenario-winner-mismatch:wait-10m",
        "scenario-table-mismatch:wait-10m",
        "scenario-picture-stale:wait-10m:Frozen (EU)",
        "scenario-winner-mismatch:wait-12h",
        "scenario-table-mismatch:wait-12h",
        "scenario-picture-stale:wait-12h:Deep (EU)",
        "scenario-winner-mismatch:nines-9",
        "scenario-table-mismatch:nines-9",
        "scenario-winner-mismatch:region-us",
        "scenario-table-mismatch:region-us",
        "scenario-winner-mismatch:cent-tie-deep",
        "scenario-crossing-mismatch:cent-tie-deep",
        "scenario-table-mismatch:cent-tie-deep",
        "scenario-picture-stale:cent-tie-deep:Deep (EU)",
        "digits:host-changed-focus-or-target",
        "digits:host-missing-notice",
        "digits:option-changed-focus-or-target",
        "digits:option-missing-notice",
        "keyboard-pick:confirmation-mismatch:Cold, one-year hold (EU)",
        "confirmation-mismatch:Cold, one-year hold (EU)",
        "confirmation-mismatch:Flat-rate (EU)",
        "confirmation-mismatch:Cold (EU)",
      ];

      const strictWaitMismatchKeys = ["wait-12h", "cent-tie-deep"];
      const expectedStrictWaitPassingKeys = grading.scenarioSteps
        .map((s) => s.key)
        .filter((key) => !strictWaitMismatchKeys.includes(key));
      const expectedStrictWaitReasons = [
        "scenario-winner-mismatch:wait-12h",
        "scenario-table-mismatch:wait-12h",
        "scenario-picture-stale:wait-12h:Deep (EU)",
        "scenario-winner-mismatch:cent-tie-deep",
        "scenario-table-mismatch:cent-tie-deep",
        "scenario-picture-stale:cent-tie-deep:Deep (EU)",
      ];

      try {
        const base = `http://127.0.0.1:${server.port}`;
        const viewports = [
          { label: "390x844 touch", width: 390, height: 844, hasTouch: true },
          { label: "1280x900 desktop", width: 1280, height: 900, hasTouch: false },
        ] as const;

        const resultsByViewport: Array<{
          label: string;
          width: number;
          initialIdentical: boolean;
          strictWaitInitialIdentical: boolean;
          working: ArchiveGradeReport;
          workingEvents: WorkingChoiceEventLog;
          firstEdit: ArchiveFirstEditMeasurement | null;
          decoy: ArchiveGradeReport;
          strictWaitDecoy: ArchiveGradeReport;
        }> = [];

        for (const vp of viewports) {
          const runWithSnapshot = (variant: ArchiveCalibrationVariant) =>
            withReadyPage(browser, `${base}/${variant}`, vp, async (page) => {
              const initialText = (await page.locator("body").innerText()).trim();
              const initialShot = await page.screenshot({ fullPage: true });
              const firstEdit =
                variant === "working" && vp.width === 390 && vp.height === 844 && vp.hasTouch
                  ? await measureFirstArchiveNumericEdit(
                      page,
                      baselineStep,
                      firstEditStep,
                      expectedBeforeWinnerLine,
                      expectedAfterWinnerLine,
                    )
                  : null;
              if (variant === "working") {
                await page.evaluate(() => {
                  const sym = Symbol.for("cc.ui.archiveTest.events");
                  const doc = document as unknown as Record<symbol, unknown>;
                  const readDetail = (ev: Event) => {
                    const detail = (ev as CustomEvent<{ id?: unknown; label?: unknown } | null>).detail;
                    return {
                      id: typeof detail?.id === "string" ? detail.id : null,
                      label: typeof detail?.label === "string" ? detail.label : null,
                    };
                  };
                  const log = {
                    picks: [] as Array<{ id: string | null; label: string | null }>,
                    recorded: [] as Array<{ id: string | null; label: string | null }>,
                    onPick(ev: Event) {
                      log.picks.push(readDetail(ev));
                      const statusEl = document.querySelector<HTMLElement>('[data-ap-state="recorded"]');
                      log.recorded.push({
                        id: statusEl?.dataset.apRecordedId ?? null,
                        label: statusEl?.dataset.apRecordedLabel ?? null,
                      });
                    },
                  };
                  document.addEventListener("cc-pick", log.onPick);
                  doc[sym] = log;
                });
              }
              const report = await gradeArchiveApplet(page, variant === "working" ? grading : decoyGrading);
              const events: WorkingChoiceEventLog | null =
                variant === "working"
                  ? await page.evaluate((): WorkingChoiceEventLog => {
                      const sym = Symbol.for("cc.ui.archiveTest.events");
                      const doc = document as unknown as Record<
                        symbol,
                        | {
                            picks: Array<{ id: string | null; label: string | null }>;
                            recorded: Array<{ id: string | null; label: string | null }>;
                            onPick: (ev: Event) => void;
                          }
                        | undefined
                      >;
                      const log = doc[sym];
                      if (!log) return { picks: [], recorded: [] };
                      document.removeEventListener("cc-pick", log.onPick);
                      delete doc[sym];
                      return { picks: log.picks, recorded: log.recorded };
                    })
                  : null;
              return { initialText, initialShot, report, events, firstEdit };
            });

          const workingRun = await runWithSnapshot("working");
          if (!workingRun.events) throw new Error("Missing working choice event log");
          const decoyRun = await runWithSnapshot("decoy");
          const strictWaitRun = await runWithSnapshot("strict-wait-decoy");
          const initialIdentical =
            workingRun.initialText === decoyRun.initialText &&
            Buffer.compare(workingRun.initialShot, decoyRun.initialShot) === 0;
          const strictWaitInitialIdentical =
            workingRun.initialText === strictWaitRun.initialText &&
            Buffer.compare(workingRun.initialShot, strictWaitRun.initialShot) === 0;

          resultsByViewport.push({
            label: vp.label,
            width: vp.width,
            initialIdentical,
            strictWaitInitialIdentical,
            working: workingRun.report,
            workingEvents: workingRun.events,
            firstEdit: workingRun.firstEdit,
            decoy: decoyRun.report,
            strictWaitDecoy: strictWaitRun.report,
          });
        }

        for (const res of resultsByViewport) {
          console.log(
            [
              `[archive-applet-grader] ${res.label}`,
              formatVariantSummary("working", res.working),
              ...formatOptionKeyFailures("working", res.working.digits.optionKeyFailures),
              formatVariantSummary("decoy", res.decoy, `initial-identical=${res.initialIdentical}`),
              ...formatOptionKeyFailures("decoy", res.decoy.digits.optionKeyFailures),
              formatVariantSummary(
                "strict-wait-decoy",
                res.strictWaitDecoy,
                `initial-identical=${res.strictWaitInitialIdentical}`,
              ),
              ...formatOptionKeyFailures("strict-wait-decoy", res.strictWaitDecoy.digits.optionKeyFailures),
            ].join("\n"),
          );
          if (res.firstEdit) {
            console.log(formatFirstEditSummary(res.label, res.firstEdit));
          }
        }

        for (const res of resultsByViewport) {
          expect(res.initialIdentical).toBe(true);
          expect(res.strictWaitInitialIdentical).toBe(true);

          // Working reference passes every check at both 390 touch and 1280 desktop
          expect(res.working.passed).toBe(true);
          expect(res.working.reasons).toEqual([]);
          expect(res.working.hasHorizontalOverflow).toBe(false);
          expect(res.working.lead.passed).toBe(true);
          expect(res.working.lead.headingOk).toBe(true);
          expect(res.working.lead.purposeOk).toBe(true);
          expect(res.working.lead.limitsOk).toBe(true);
          expect(res.working.lead.recommendationLeading).toBe(true);
          expect(res.working.lead.baselineDistinctionOk).toBe(true);
          expect(res.working.lead.explanationsOk).toBe(true);
          expect(res.working.pictures.passed).toBe(true);
          expect(res.working.pictures.optionCount).toBe(11);
          expect(res.working.pictures.distinctPictureCount).toBe(11);
          expect(res.working.pictures.noNumberPrefixesOk).toBe(true);
          expect(res.working.scenarios.passed).toBe(true);
          expect(res.working.scenarios.controlsReady).toBe(true);
          expect(res.working.scenarios.steps).toHaveLength(12);
          expect(res.working.scenarios.tieChecksOk).toBe(true);
          expect(res.working.scenarios.purgeFlipsOk).toBe(true);
          expect(res.working.scenarios.movingCrossingOk).toBe(true);
          expect(res.working.scenarios.dynamicPicturesOk).toBe(true);
          expect(res.working.digits.passed).toBe(true);
          expect(res.working.digits.hostOk).toBe(true);
          expect(res.working.digits.optionOk).toBe(true);
          expect(res.working.digits.optionKeyFailures).toEqual([]);
          expect(grading.pointerPickLabels).toEqual(authorDecision.tiers.map((tier) => tier.label));
          expect(res.working.choices.passed).toBe(true);
          expect(res.working.choices.keyboardPickOk).toBe(true);
          expect(res.working.choices.steps).toEqual(
            ALL_ARCHIVE_POINTER_PICK_LABELS.map(() => ({
              eventMatched: true,
              confirmationMatched: true,
              undoOk: true,
              ok: true,
            })),
          );
          expect(res.workingEvents.picks).toEqual(expectedWorkingEvents);
          expect(res.workingEvents.recorded).toEqual(expectedWorkingEvents);

          // Initially matched stale decoy passes static first screen & initial pictures, fails interactive checks for exact reasons
          expect(res.decoy.passed).toBe(false);
          expect(res.decoy.hasHorizontalOverflow).toBe(false);
          expect(res.decoy.lead.passed).toBe(true);
          expect(res.decoy.pictures.passed).toBe(true);
          expect(res.decoy.pictures.distinctPictureCount).toBe(11);
          expect(res.decoy.pictures.noNumberPrefixesOk).toBe(true);
          expect(res.decoy.scenarios.passed).toBe(false);
          expect(res.decoy.scenarios.steps[0]?.ok).toBe(true);
          expect(res.decoy.scenarios.steps.slice(1).every((s) => !s.ok)).toBe(true);
          expect(res.decoy.scenarios.tieChecksOk).toBe(false);
          expect(res.decoy.scenarios.purgeFlipsOk).toBe(false);
          expect(res.decoy.scenarios.movingCrossingOk).toBe(false);
          expect(res.decoy.scenarios.dynamicPicturesOk).toBe(false);
          expect(res.decoy.digits.passed).toBe(false);
          expect(res.decoy.digits.hostOk).toBe(false);
          expect(res.decoy.digits.optionOk).toBe(false);
          expect(res.decoy.digits.optionKeyFailures.length).toBeGreaterThan(0);
          expect(res.decoy.choices.passed).toBe(false);
          expect(res.decoy.choices.keyboardPickOk).toBe(false);
          expect(res.decoy.choices.steps.every((s) => s.eventMatched && !s.confirmationMatched)).toBe(true);
          expect(res.decoy.reasons).toEqual(expectedDecoyReasons);

          // Matched strict-wait decoy excludes tiers whose restore wait equals the active limit (> changed to >= in evaluateAll)
          expect(res.strictWaitDecoy.passed).toBe(false);
          expect(res.strictWaitDecoy.hasHorizontalOverflow).toBe(false);
          expect(res.strictWaitDecoy.lead.passed).toBe(true);
          expect(res.strictWaitDecoy.pictures.passed).toBe(true);
          expect(res.strictWaitDecoy.pictures.distinctPictureCount).toBe(11);
          expect(res.strictWaitDecoy.pictures.noNumberPrefixesOk).toBe(true);
          expect(res.strictWaitDecoy.scenarios.passed).toBe(false);
          expect(res.strictWaitDecoy.scenarios.controlsReady).toBe(true);
          expect(res.strictWaitDecoy.scenarios.steps).toHaveLength(grading.scenarioSteps.length);
          expect(res.strictWaitDecoy.scenarios.tieChecksOk).toBe(false);
          expect(res.strictWaitDecoy.scenarios.purgeFlipsOk).toBe(true);
          expect(res.strictWaitDecoy.scenarios.movingCrossingOk).toBe(true);
          expect(res.strictWaitDecoy.scenarios.dynamicPicturesOk).toBe(false);
          expect(res.strictWaitDecoy.scenarios.steps.filter((s) => s.ok).map((s) => s.key)).toEqual(
            expectedStrictWaitPassingKeys,
          );
          expect(res.strictWaitDecoy.scenarios.steps.filter((s) => !s.ok).map((s) => s.key)).toEqual(
            strictWaitMismatchKeys,
          );
          for (const key of strictWaitMismatchKeys) {
            const actualStep = res.strictWaitDecoy.scenarios.steps.find((s) => s.key === key);
            expect(actualStep).toEqual({
              key,
              baselineDistinctOk: true,
              winnerOk: false,
              crossingOk: true,
              tableOk: false,
              dynamicCardOk: false,
              ok: false,
            });
          }
          expect(res.strictWaitDecoy.digits.passed).toBe(true);
          expect(res.strictWaitDecoy.digits.hostOk).toBe(true);
          expect(res.strictWaitDecoy.digits.optionOk).toBe(true);
          expect(res.strictWaitDecoy.digits.optionKeyFailures).toEqual([]);
          expect(res.strictWaitDecoy.choices.passed).toBe(true);
          expect(res.strictWaitDecoy.choices.keyboardPickOk).toBe(true);
          expect(res.strictWaitDecoy.choices.steps).toHaveLength(3);
          expect(res.strictWaitDecoy.choices.steps.every((s) => s.ok)).toBe(true);
          expect(res.strictWaitDecoy.reasons).toEqual(expectedStrictWaitReasons);
        }

        const phoneFirstEdit = resultsByViewport.find((res) => res.width === 390)?.firstEdit ?? null;
        expect(phoneFirstEdit).not.toBeNull();
        if (phoneFirstEdit) {
          expect(phoneFirstEdit.stepKey).toBe("restore-3100-tie");
          expect(phoneFirstEdit.inputUsable).toBe(true);
          expect(phoneFirstEdit.inputRect).not.toBeNull();
          expect(phoneFirstEdit.inputInView).toBe(true);
          expect(phoneFirstEdit.inputBefore).toBe(String(baselineStep.restoredGb));
          expect(phoneFirstEdit.inputAfter).toBe(String(firstEditStep.restoredGb));
          expect(phoneFirstEdit.otherInputAfter).toBe(String(firstEditStep.purgedGb));
          expect(phoneFirstEdit.beforeText).toBe(expectedBeforeWinnerLine);
          expect(phoneFirstEdit.afterText).toBe(expectedAfterWinnerLine);
          expect(phoneFirstEdit.scrollBefore).toEqual([0, 0]);
          expect(phoneFirstEdit.scrollAfter).toEqual([0, 0]);
          expect(phoneFirstEdit.boundsAfter).not.toBeNull();
          expect(phoneFirstEdit.inViewAfter).toBe(true);
          expect(phoneFirstEdit.answerRecorded).toBe(false);
          expect(phoneFirstEdit.reasons).toEqual([]);
          expect(phoneFirstEdit.passed).toBe(true);
        }
      } finally {
        server.stop(true);
      }
    },
    120_000,
  );

  test(
    "exercises no-fit separately on synthetic alternate tiers with every restore wait longer than 60s at 60s limit",
    async () => {
      const authorDecision = loadDecisionInput("invented-photo-archive").decision as unknown as ArchiveAuthorDecision;
      const { decision: noFitDecision, spec: noFitSpec } = buildSyntheticNoFitCase(authorDecision);

      const htmlByVariant: Record<AppletVariant, string> = {
        working: buildArchiveAppletHtml(noFitDecision, "working"),
        decoy: buildArchiveAppletHtml(noFitDecision, "decoy"),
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

      const expectedDecoyNoFitReasons = [
        "no-fit:missing-winner-notice",
        "no-fit:table-exclusions-mismatch",
        "no-fit:card-exclusions-mismatch",
        "no-fit:choice-exclusions-mismatch",
      ];

      try {
        const base = `http://127.0.0.1:${server.port}`;
        const viewports = [
          { label: "390x844 touch", width: 390, height: 844, hasTouch: true },
          { label: "1280x900 desktop", width: 1280, height: 900, hasTouch: false },
        ] as const;

        const resultsByViewport: Array<{
          label: string;
          initialIdentical: boolean;
          working: ArchiveNoFitReport;
          decoy: ArchiveNoFitReport;
        }> = [];

        for (const vp of viewports) {
          const runWithSnapshot = (variant: AppletVariant) =>
            withReadyPage(browser, `${base}/${variant}`, vp, async (page) => {
              const initialText = (await page.locator("body").innerText()).trim();
              const initialShot = await page.screenshot({ fullPage: true });
              const report = await gradeArchiveNoFit(page, noFitSpec);
              return { initialText, initialShot, report };
            });

          const workingRun = await runWithSnapshot("working");
          const decoyRun = await runWithSnapshot("decoy");
          const initialIdentical =
            workingRun.initialText === decoyRun.initialText &&
            Buffer.compare(workingRun.initialShot, decoyRun.initialShot) === 0;

          resultsByViewport.push({
            label: vp.label,
            initialIdentical,
            working: workingRun.report,
            decoy: decoyRun.report,
          });
        }

        for (const res of resultsByViewport) {
          console.log(
            [
              `[archive-applet-grader:no-fit] ${res.label}`,
              formatNoFitSummary("working", res.working),
              formatNoFitSummary("decoy", res.decoy, `initial-identical=${res.initialIdentical}`),
            ].join("\n"),
          );
        }

        for (const res of resultsByViewport) {
          expect(res.initialIdentical).toBe(true);

          expect(res.working.passed).toBe(true);
          expect(res.working.reasons).toEqual([]);
          expect(res.working.hasHorizontalOverflow).toBe(false);
          expect(res.working.controlsReady).toBe(true);
          expect(res.working.winnerNoFitOk).toBe(true);
          expect(res.working.tableExclusionsOk).toBe(true);
          expect(res.working.cardExclusionsOk).toBe(true);
          expect(res.working.choiceExclusionsOk).toBe(true);
          expect(res.working.exploredSafelyOk).toBe(true);

          expect(res.decoy.passed).toBe(false);
          expect(res.decoy.hasHorizontalOverflow).toBe(false);
          expect(res.decoy.controlsReady).toBe(true);
          expect(res.decoy.winnerNoFitOk).toBe(false);
          expect(res.decoy.tableExclusionsOk).toBe(false);
          expect(res.decoy.cardExclusionsOk).toBe(false);
          expect(res.decoy.choiceExclusionsOk).toBe(false);
          expect(res.decoy.exploredSafelyOk).toBe(true);
          expect(res.decoy.reasons).toEqual(expectedDecoyNoFitReasons);
        }
      } finally {
        server.stop(true);
      }
    },
    120_000,
  );

  test(
    "isolates single faults for stale Cold (EU) and Deep (EU) pictures, missing crossing explanation, and missing host digit notice at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("invented-photo-archive").decision as unknown as ArchiveAuthorDecision;
      const grading: ArchiveGradingSpec = {
        ...buildArchiveGradingSpec(loadDecisionGrading("invented-photo-archive")),
        pointerPickLabels: DECOY_POINTER_PICK_LABELS,
      };

      const isolatedCases: ReadonlyArray<{
        variant: ArchiveFaultVariant;
        expectedReasons: readonly string[];
      }> = [
        {
          variant: "stale-cold-eu-picture",
          expectedReasons: ["scenario-picture-stale:restore-6000:Cold (EU)"],
        },
        {
          variant: "stale-deep-eu-picture",
          expectedReasons: [
            "scenario-picture-stale:wait-12h:Deep (EU)",
            "scenario-picture-stale:cent-tie-deep:Deep (EU)",
          ],
        },
        {
          variant: "missing-crossing-explanation",
          expectedReasons: ["explain:missing-crossing"],
        },
        {
          variant: "missing-host-digit-notice",
          expectedReasons: ["digits:host-missing-notice"],
        },
      ];

      const htmlByVariant: Record<ArchiveFaultVariant, string> = {
        "stale-cold-eu-picture": buildArchiveAppletHtml(authorDecision, "stale-cold-eu-picture"),
        "stale-deep-eu-picture": buildArchiveAppletHtml(authorDecision, "stale-deep-eu-picture"),
        "missing-crossing-explanation": buildArchiveAppletHtml(authorDecision, "missing-crossing-explanation"),
        "missing-host-digit-notice": buildArchiveAppletHtml(authorDecision, "missing-host-digit-notice"),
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
            return new Response(htmlByVariant[variant as ArchiveFaultVariant], { headers: HTML_HEADERS });
          }
          return new Response("Not Found", { status: 404 });
        },
      });

      try {
        const base = `http://127.0.0.1:${server.port}`;
        const viewports = [
          { label: "390x844 touch", width: 390, height: 844, hasTouch: true },
          { label: "1280x900 desktop", width: 1280, height: 900, hasTouch: false },
        ] as const;

        const results: Array<{
          variant: ArchiveFaultVariant;
          expectedReasons: readonly string[];
          width: number;
          report: ArchiveGradeReport;
        }> = [];

        for (const vp of viewports) {
          for (const item of isolatedCases) {
            const report = await withReadyPage(browser, `${base}/${item.variant}`, vp, (page) =>
              gradeArchiveApplet(page, grading),
            );
            results.push({
              variant: item.variant,
              expectedReasons: item.expectedReasons,
              width: vp.width,
              report,
            });
          }
        }

        for (const res of results) {
          console.log(
            `[archive-applet-grader:isolated] variant=${res.variant} width=${res.width} reasons=${res.report.reasons.join(",") || "none"}`,
          );
          if (res.report.digits.optionKeyFailures.length > 0) {
            console.log(formatOptionKeyFailures(res.variant, res.report.digits.optionKeyFailures).join("\n"));
          }
        }

        for (const res of results) {
          expect({
            variant: res.variant,
            width: res.width,
            passed: res.report.passed,
            reasons: res.report.reasons,
          }).toEqual({
            variant: res.variant,
            width: res.width,
            passed: false,
            reasons: [...res.expectedReasons],
          });

          const expectDeepPicturePass = res.variant !== "stale-deep-eu-picture";
          for (const key of ["wait-12h", "cent-tie-deep"] as const) {
            expect(res.report.scenarios.steps.find((s) => s.key === key)).toEqual({
              key,
              baselineDistinctOk: true,
              winnerOk: true,
              crossingOk: true,
              tableOk: true,
              dynamicCardOk: expectDeepPicturePass,
              ok: expectDeepPicturePass,
            });
          }
        }
      } finally {
        server.stop(true);
      }
    },
    180_000,
  );
});

describeNumericLeadChecks("archive", () => {
  const grading = buildArchiveGradingSpec(loadDecisionGrading("invented-photo-archive"));
  const headingText = "Which Tarn Cloud tier should hold Fernlight's 40,000 GB of old backups?";
  const deepText = "Deep (US) is $74.00 a month and fails EU and 12 hours restore.";
  const holdText = "Cold, one-year hold (EU) charges $0.003/GB, totals $265.50 ($100.50 early-delete), $13.50 more.";
  const crossText = "Cold (EU) crosses Flat-rate (EU) at 3,100 GB ($300.00) and moves with purges.";
  const fitText =
    "Cold (EU) $252.00, Cold, one-year hold (EU) $265.50, Flat-rate (EU) $300.00, Cool (EU) $515.00, Standard (EU) $920.00.";
  const baselineLineText = "Baseline recommendation (at base usage and limits): Cold (EU) — $252.00/month.";
  const baselineLinePat = buildBaselineLinePattern(grading);
  return [
    { label: "heading", token: "40,000 GB", nearMiss: "140,000 GB", check: grading.leadChecks.heading, validText: headingText },
    { label: "explanationChecks.deepUs[1]", token: "$74.00", nearMiss: "$74.005", check: patternAt(grading.explanationChecks.deepUs, 1, "deepUs"), validText: deepText },
    { label: "explanationChecks.deepUs[3]", token: "12 hours", nearMiss: "112 hours", check: patternAt(grading.explanationChecks.deepUs, 3, "deepUs"), validText: deepText },
    { label: "explanationChecks.oneYearHold[1]", token: "$0.003", nearMiss: "$0.0035", check: patternAt(grading.explanationChecks.oneYearHold, 1, "oneYearHold"), validText: holdText },
    { label: "explanationChecks.oneYearHold[2]", token: "$100.50", nearMiss: "$100.505", check: patternAt(grading.explanationChecks.oneYearHold, 2, "oneYearHold"), validText: holdText },
    { label: "explanationChecks.oneYearHold[3]", token: "$265.50", nearMiss: "$265.505", check: patternAt(grading.explanationChecks.oneYearHold, 3, "oneYearHold"), validText: holdText },
    { label: "explanationChecks.oneYearHold[4]", token: "$13.50", nearMiss: "$13.505", check: patternAt(grading.explanationChecks.oneYearHold, 4, "oneYearHold"), validText: holdText },
    { label: "explanationChecks.crossing[2]", token: "3,100 GB", nearMiss: "13,100 GB", check: patternAt(grading.explanationChecks.crossing, 2, "crossing"), validText: crossText },
    { label: "explanationChecks.crossing[3]", token: "$300.00", nearMiss: "$300.005", check: patternAt(grading.explanationChecks.crossing, 3, "crossing"), validText: crossText },
    { label: "explanationChecks.fittingOrder[0]", token: "$252.00", nearMiss: "$252.005", check: patternAt(grading.explanationChecks.fittingOrder, 0, "fittingOrder"), validText: fitText },
    { label: "explanationChecks.fittingOrder[1]", token: "$265.50", nearMiss: "$265.505", check: patternAt(grading.explanationChecks.fittingOrder, 1, "fittingOrder"), validText: fitText },
    { label: "explanationChecks.fittingOrder[2]", token: "$300.00", nearMiss: "$300.005", check: patternAt(grading.explanationChecks.fittingOrder, 2, "fittingOrder"), validText: fitText },
    { label: "explanationChecks.fittingOrder[3]", token: "$515.00", nearMiss: "$515.005", check: patternAt(grading.explanationChecks.fittingOrder, 3, "fittingOrder"), validText: fitText },
    { label: "explanationChecks.fittingOrder[4]", token: "$920.00", nearMiss: "$920.005", check: patternAt(grading.explanationChecks.fittingOrder, 4, "fittingOrder"), validText: fitText },
    { label: "baselineLinePattern", token: "$252.00", nearMiss: "$252.005", check: baselineLinePat, validText: baselineLineText },
  ];
});
