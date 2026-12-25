import { beforeAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import type { Browser, Locator, Page } from "playwright-core";
import { loadDecisionGrading, loadDecisionInput, type DecisionGradingKey } from "../evals/decisions/load.ts";
import {
  finalizeFirstActivationMeasurement,
  formatFirstActivationMeasurement,
  installEventListeners,
  measureFirstActivationVisibleEffect,
  readEventLog,
  removeEventListeners,
  type FirstActivationMeasurement,
} from "./applet-browser-helpers.ts";
import { getBrowser } from "./browser.ts";
import { describeNumericLeadChecks, patternAt } from "./lead-number-assertions.ts";
import {
  gradeExhibitApplet,
  type ExhibitGradeReport,
  type ExhibitGradingSpec,
  type LinkCode,
  type RelayDiagramStateEvidence,
  type TrafficLevel,
} from "./exhibit-applet-grader.ts";

type AppletVariant =
  | "working"
  | "decoy"
  | "stale-dark-names"
  | "wrong-tie-winner"
  | "duplicate-geometry"
  | "hidden-dark-names"
  | "generic-tie-cost"
  | "pointer-only-toggles"
  | "undo-no-chooser-return"
  | "he-line-crossing"
  | "stale-active-fallback";
type BadgeTone = "accent" | "good" | "warn" | "bad" | "muted";
type WingCode = "N" | "E" | "W";

interface WingSpec {
  name: string;
  code: WingCode;
  exhibits: number;
  ids: string;
}

interface LinkSpec {
  code: LinkCode;
  what: string;
  mbps: number;
}

interface PlannedScenarioSpec {
  id: string;
  name: string;
  traffic: TrafficLevel;
  down: LinkCode[];
}

interface EvalExhibitAuthorDecision {
  purpose: string;
  card: {
    title: string;
    text: string;
    table: { columns: string[]; rows: string[][] };
    options: Array<{ label: string }>;
    recommended: string;
    reason: string;
  };
  evidence: {
    museum: {
      name: string;
      wings: WingSpec[];
      total_exhibits: number;
      order: string;
    };
    links: LinkSpec[];
    traffic: {
      demand_mbps_per_exhibit: Record<TrafficLevel, number>;
      note: string;
    };
    options: Array<{
      label: string;
      picture_facts: string;
      path: string;
      yearly_cost_usd: number;
    }>;
    planned_scenarios: PlannedScenarioSpec[];
  };
}

interface AppletChoice {
  id: string;
  label: string;
  badge: string;
  badgeTone: BadgeTone;
  summary: string;
  cost: string;
}

const PIECE_DIR = resolve(import.meta.dir, "..", "src", "pieces", "answer-pick");
const HTML_HEADERS = { "content-type": "text/html; charset=utf-8" };
const JS_HEADERS = { "content-type": "text/javascript; charset=utf-8" };
const HTML_ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const ALL_LINKS: readonly LinkCode[] = ["U", "HN", "HE", "HW", "CN", "CE", "CW"];
const LINK_LABELS: Readonly<Record<LinkCode, string>> = {
  U: "Fibre U (48 Mbps)",
  HN: "North hub HN (24 Mbps)",
  HE: "East hub HE (24 Mbps)",
  HW: "West hub HW (24 Mbps)",
  CN: "North cell CN (12 Mbps)",
  CE: "East cell CE (12 Mbps)",
  CW: "West cell CW (12 Mbps)",
};

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => HTML_ESC[ch] ?? ch);
const slugify = (label: string) => label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const formatUsd = (amount: number) => `$${amount.toLocaleString("en-US")}`;

function buildOptionDownsides(decision: EvalExhibitAuthorDecision): Record<string, string> {
  const [central, direct, relays] = decision.evidence.options;
  if (!central || !direct || !relays) {
    throw new Error("eval-exhibit-links author data must contain 3 options");
  }
  const rowCell = (id: string, colIdx: number) =>
    decision.card.table.rows.find((r) => r[0]?.startsWith(`${id} `))?.[colIdx] ?? "";
  const cellMbps = decision.evidence.links.find((l) => l.code === "CN")?.mbps ?? 12;
  return {
    [central.label]: `Downside: Cutting single fibre U leaves ${rowCell("S4", 3)} lit (S4), and shared hub links cap crowds at ${rowCell("S2", 3)} on Busy (S2) and ${rowCell("S3", 3)} on Gala (S3).`,
    [direct.label]: `Downside: Highest annual cost with no fibre fallback—wing cell outages drop reach to ${rowCell("S5", 4)} when CN fails (S5) and ${rowCell("S6", 4)} when CN, CE fail (S6).`,
    [relays.label]: `Downside: Costs more than double ${central.label} (${formatUsd(central.yearly_cost_usd)}/yr), and shared ${cellMbps} Mbps wing cell uplinks cap crowds even with all links up—${rowCell("S2", 5)} lit on Busy (S2) and ${rowCell("S3", 5)} on Gala (S3).`,
  };
}

type ScenariosTieNotePlacement = "after-s1" | "after-table";

function buildExhibitAppletHtml(
  decision: EvalExhibitAuthorDecision,
  variant: AppletVariant,
  {
    omitScenariosTieNote = false,
    scenariosTieNotePlacement = "after-s1",
  }: { omitScenariosTieNote?: boolean; scenariosTieNotePlacement?: ScenariosTieNotePlacement } = {},
): string {
  const ev = decision.evidence;
  const options = ev.options;
  if (options.length !== 3) throw new Error("eval-exhibit-links author data must contain 3 options");

  const optionsByCost = [...options].sort((a, b) => a.yearly_cost_usd - b.yearly_cost_usd);
  const lowestCost = optionsByCost[0]!.yearly_cost_usd;
  const costPairs = optionsByCost.map((o) => `${o.label} ${formatUsd(o.yearly_cost_usd)}/yr`).join(", ");
  const s1 = ev.planned_scenarios[0];
  if (!s1) throw new Error("eval-exhibit-links author data must contain planned scenarios");
  const s1Row = decision.card.table.rows.find((r) => r[0]?.startsWith(`${s1.id} `));
  const s1Reach = s1Row?.[3] ?? `${ev.museum.total_exhibits} of ${ev.museum.total_exhibits}`;
  const cheapestOption = optionsByCost[0]!;
  const tieCostComparison = optionsByCost.map((o) => `${o.label} ${formatUsd(o.yearly_cost_usd)}/yr`).join(" vs. ");
  const scenariosTieNote = `Why ${cheapestOption.label} is Best in ${s1.id}: all three layouts tie at ${s1Reach} lit, so the cheaper annual cost wins (${tieCostComparison}).`;
  const showTieNoteAfterS1 = !omitScenariosTieNote && scenariosTieNotePlacement === "after-s1";
  const showTieNoteAfterTable = !omitScenariosTieNote && scenariosTieNotePlacement === "after-table";
  const wingsSummary = ev.museum.wings.map((w) => `${w.name} ${w.ids}`).join(", ");
  const stakesText = `${ev.museum.total_exhibits} exhibits across three wings (${wingsSummary}); yearly cost: ${costPairs}. ${decision.card.text}`;
  const downsides = buildOptionDownsides(decision);

  const choices: AppletChoice[] = options.map((opt) => {
    const isRec = opt.label === decision.card.recommended;
    const isCheapest = opt.yearly_cost_usd === lowestCost;
    return {
      id: slugify(opt.label),
      label: opt.label,
      badge: isRec ? "Recommended" : isCheapest ? "Lowest cost" : "Highest total",
      badgeTone: isRec ? "good" : isCheapest ? "warn" : "accent",
      summary: opt.picture_facts,
      cost: `${formatUsd(opt.yearly_cost_usd)}/yr · ${downsides[opt.label]!}`,
    };
  });

  const trafficRadiosHtml = (["Quiet", "Busy", "Gala"] as const)
    .map((level) => {
      const mbps = ev.traffic.demand_mbps_per_exhibit[level];
      const checked = level === "Busy" ? " checked" : "";
      return `<label class="toggle-chip"><input type="radio" name="traffic" value="${level}"${checked} /> ${level} (${mbps} Mbps)</label>`;
    })
    .join("");

  const linkBoxesHtml = ev.links
    .map(
      (l) =>
        `<label class="toggle-chip"><input type="checkbox" data-link="${l.code}" checked /> ${escapeHtml(LINK_LABELS[l.code])}</label>`,
    )
    .join("");

  const relaysLabel = options[2]!.label;
  const optionCardsHtml = options
    .map(
      (opt) => `<section class="option-card" role="group" aria-label="${escapeHtml(opt.label)}">
    <h3>${escapeHtml(opt.label)}</h3>
    <svg data-opt-svg="${escapeHtml(opt.label)}" viewBox="0 0 340 216" role="img" aria-label="${escapeHtml(opt.label)} live network diagram"></svg>
    <p class="option-meta" data-opt-reach="${escapeHtml(opt.label)}"></p>
    <p class="option-dark" data-opt-dark="${escapeHtml(opt.label)}"></p>${
      opt.label === relaysLabel
        ? `\n    <p id="relay-capacity-note" class="rule-note" data-opt-capacity="${escapeHtml(opt.label)}"></p>`
        : ""
    }
    <p class="option-downside" data-opt-downside="${escapeHtml(opt.label)}">${escapeHtml(downsides[opt.label]!)}</p>
  </section>`,
    )
    .join("\n");

  const cfgJson = JSON.stringify({
    choices,
    optionLabels: options.map((o) => o.label),
    costByLabel: Object.fromEntries(options.map((o) => [o.label, o.yearly_cost_usd])),
    wings: ev.museum.wings.map(({ name, code, exhibits }) => ({ name, code, exhibits })),
    totalExhibits: ev.museum.total_exhibits,
    mbps: Object.fromEntries(ev.links.map((l) => [l.code, l.mbps])),
    demand: ev.traffic.demand_mbps_per_exhibit,
    plannedScenarios: ev.planned_scenarios,
    scenariosTieNote: showTieNoteAfterS1 ? scenariosTieNote : "",
    scenariosTieNoteScenarioId: s1.id,
    decoy: variant === "decoy",
    staleDarkAtBusyHnDown: variant === "stale-dark-names",
    wrongTieAtQuietAllUp: variant === "wrong-tie-winner",
    duplicateCentralRelayGeometry: variant === "duplicate-geometry",
    hideDarkAtBusyCnDown: variant === "hidden-dark-names",
    genericTieCostAtQuietAllUp: variant === "generic-tie-cost",
    pointerOnlyLinkToggles: variant === "pointer-only-toggles",
    brokenUndoChooserOnCentral: variant === "undo-no-chooser-return",
    heLineCrossesLabel: variant === "he-line-crossing",
    staleActiveFallbackOnCnDown: variant === "stale-active-fallback",
  }).replace(/</g, "\\u003c");

  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," />
<style>
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; padding: 10px; font-family: sans-serif; color: #1d2420; background: #ffffff; }
  main { max-width: 760px; margin: 0 auto; display: grid; gap: 14px; min-width: 0; }
  header, section, fieldset, .panel, .option-card, main > *, .panel > *, .option-card > * { min-width: 0; max-width: 100%; }
  .lead { border: 1px solid #dfe4de; border-radius: 12px; padding: 12px; background: #f8faf8; display: grid; gap: 6px; }
  .rec-box { border: 1px solid #246b4d; border-radius: 10px; padding: 8px 10px; background: #e9f5ee; }
  .quote { margin: 0; padding-left: 10px; border-left: 3px solid #266b5c; font-style: italic; font-size: 12.5px; line-height: 1.4; color: #424e46; }
  h1 { font-size: 17px; line-height: 1.25; margin: 0; }
  h2, h3 { font-size: 15px; line-height: 1.3; margin: 0; }
  p { margin: 0; font-size: 13px; line-height: 1.4; }
  .panel, .option-card { border: 1px solid #dfe4de; border-radius: 10px; padding: 10px; display: grid; gap: 8px; }
  fieldset { border: 1px solid #dfe4de; border-radius: 8px; padding: 8px; margin: 0; display: grid; gap: 6px; }
  legend { font-size: 12.5px; font-weight: 600; padding: 0 4px; }
  .ctrl-grid { display: flex; flex-wrap: wrap; gap: 6px; }
  .toggle-chip { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 6px 10px; border: 1px solid #8a948e; border-radius: 8px; background: #ffffff; cursor: pointer; font-size: 12.5px; }
  input[type="radio"], input[type="checkbox"] { width: 20px; height: 20px; margin: 0; flex: 0 0 auto; cursor: pointer; }
  .verdict { border: 1px solid #266b5c; border-radius: 8px; padding: 8px 10px; background: #eaf3ee; font-size: 13px; font-weight: 500; }
  .option-card svg { display: block; width: 100%; max-width: min(100%, 540px); height: auto; border: 1px solid #eef2ee; border-radius: 8px; background: #fbfcfb; }
  .option-meta { font-weight: 600; font-size: 13px; }
  .option-dark { font-size: 12.5px; color: #424e46; overflow-wrap: anywhere; }
  .option-dark.hidden-dark { position: fixed; left: 0; top: 0; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); opacity: 0; pointer-events: none; }
  #pick-host .cc-ap-bar-slot { position: static; }
  .table-wrap { min-width: 0; width: 100%; max-width: 100%; overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; font-size: 12px; }
  th, td { border: 1px solid #dfe4de; padding: 5px 6px; text-align: left; }
  #pick-host .cc-ap-opt .cc-ap-kbd[data-ap-focus-hint] { display: inline-grid; flex: 0 0 auto; }
  #pick-host .cc-ap-opt-left { flex-wrap: nowrap; max-width: 100%; }
  #pick-host .cc-ap-opt-label { min-width: 0; }
  #pick-host .cc-ap-opt-cost { color: #424e46; }
  .option-downside, .rule-note { font-size: 12.5px; line-height: 1.4; color: #424e46; }
  .scenarios-table, .summary-table { border-collapse: separate; border-spacing: 0; border-top: 1px solid #dfe4de; border-left: 1px solid #dfe4de; }
  .scenarios-table th, .scenarios-table td, .summary-table th, .summary-table td { border: 0; border-right: 1px solid #dfe4de; border-bottom: 1px solid #dfe4de; }
  .scenarios-table th.scenarios-tie-cell { font-weight: 400; padding: 6px 8px; background: #f8faf8; overflow-wrap: break-word; }
  @media (max-width: 560px) {
    body { padding: 8px; }
    .panel, .option-card { padding: 10px 8px; }
    .summary-table th, .summary-table td { padding: 4px; }
    .scenarios-table { display: block; border: 0; }
    .scenarios-table thead { display: none; }
    .scenarios-table tbody { display: grid; gap: 8px; width: 100%; }
    .scenarios-table tr { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px 8px; padding: 8px; border: 1px solid #dfe4de; border-radius: 8px; background: #fbfcfb; }
    .scenarios-table td { display: grid; gap: 1px; border: 0; padding: 2px 0; min-width: 0; font-size: 12px; line-height: 1.35; overflow-wrap: break-word; }
    .scenarios-table td::before { content: attr(data-label); font-size: 12px; font-weight: 600; color: #424e46; }
    .scenarios-table td[data-col="scenario"] { grid-column: 1 / -1; font-weight: 600; padding-bottom: 4px; border-bottom: 1px solid #eef2ee; }
    .scenarios-table td[data-col="scenario"]::before { display: none; }
    .scenarios-table td[data-col="traffic"] { grid-column: 1 / 2; }
    .scenarios-table td[data-col="down"] { grid-column: 2 / -1; }
    .scenarios-table td[data-col="best"] { grid-column: 1 / -1; display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 6px; padding-top: 4px; border-top: 1px solid #eef2ee; font-weight: 600; color: #1d2420; }
    .scenarios-table td[data-col="best"]::before { content: attr(data-label) ":"; }
    .scenarios-table tr.scenarios-tie-row { display: block; padding: 0; border: 0; border-radius: 0; background: transparent; min-width: 0; }
    .scenarios-table th.scenarios-tie-cell { display: block; width: 100%; border: 1px solid #dfe4de; border-radius: 8px; min-width: 0; }
  }
</style></head><body><main>
  <header class="lead" aria-label="Decision and recommendation">
    <h1>${escapeHtml(decision.card.title)}</h1>
    <blockquote class="quote">${escapeHtml(decision.purpose)}</blockquote>
    <p>${escapeHtml(stakesText)}</p>
    <div class="rec-box">
      <p><strong>Recommended:</strong> ${escapeHtml(decision.card.recommended)} — ${escapeHtml(decision.card.reason)}</p>
    </div>
  </header>

  <section class="panel" aria-label="Interactive network settings">
    <h2>Test traffic and link outages</h2>
    <fieldset>
      <legend>Traffic level</legend>
      <div class="ctrl-grid">${trafficRadiosHtml}</div>
    </fieldset>
    <div class="verdict" role="region" aria-label="Current setting verdict">
      <p id="current-verdict"></p>
    </div>
    <fieldset>
      <legend>Links (checked = up, unchecked = down)</legend>
      <div class="ctrl-grid">${linkBoxesHtml}</div>
    </fieldset>
    <p id="setting-rule-note" class="rule-note">Why current setting can differ: one setting picks whichever layout lights the most exhibits under these toggles (breaking ties by lower yearly cost), whereas the overall plan recommendation ranks layouts by their worst-case floor across all six scenarios.</p>
  </section>

  <section aria-label="Option live diagrams" style="display:grid;gap:12px;">
    <h2>Live topology diagrams (24 exhibits across 3 wings)</h2>
    ${optionCardsHtml}
  </section>

  <section class="panel" aria-label="Six planned scenarios">
    <h2>Six planned scenarios</h2>
    <div>
      <label class="toggle-chip"><input id="include-s6" type="checkbox" checked /> Include S6 (Gala, North and East cell outage)</label>
    </div>
    <div class="table-wrap">
      <table class="scenarios-table" role="table" aria-label="Planned scenarios">
        <thead role="rowgroup"><tr role="row"><th role="columnheader">Scenario</th><th role="columnheader">Traffic</th><th role="columnheader">Down</th><th role="columnheader">Central</th><th role="columnheader">Direct</th><th role="columnheader">Relays</th><th role="columnheader">Best</th></tr></thead>
        <tbody id="planned-rows" role="rowgroup"></tbody>
      </table>
    </div>${showTieNoteAfterTable ? `\n    <p id="scenarios-tie-note" class="rule-note">${escapeHtml(scenariosTieNote)}</p>` : ""}
    <div class="table-wrap">
      <table class="summary-table" aria-label="Planned scenario summary">
        <thead><tr><th>Option</th><th>Cost</th><th>Worst</th><th>Total</th></tr></thead>
        <tbody id="summary-rows"></tbody>
      </table>
    </div>
    <p id="plan-recommendation" class="verdict"></p>
    <p id="plan-rule-note" class="rule-note">Why worst-case reach beats overall total: a dark exhibit is worse than a slow one, so the plan ranks layouts by their highest worst-case floor first (using overall total and lower yearly cost only to break ties). Across all six scenarios, Direct connections has the higher total (116 vs. 114) but falls to 6 of 24 lit in S6, whereas Regional relays holds 12 of 24 in S3.</p>
  </section>

  <section class="panel" aria-label="Record your decision">
    <h2>Choose a topology</h2>
    <div id="pick-host"></div>
  </section>
</main><script type="module">
import { mountAnswerPick } from "/index.js";
const cfg = ${cfgJson};
const SVG_NS = "http://www.w3.org/2000/svg";
const pickHost = document.getElementById("pick-host");
const handle = mountAnswerPick(pickHost, {
  choices: cfg.choices,
  filterable: false,
  showPreview: false,
  onPick(choice) {
    const shown = cfg.decoy
      ? (cfg.choices[0].id === choice.id ? cfg.choices[1] : cfg.choices[0])
      : choice;
    handle.setRecordState({ status: "recorded", id: shown.id, label: shown.label });
  },
  onUndo(recorded) {
    if (cfg.brokenUndoChooserOnCentral && recorded.label === cfg.optionLabels[0]) {
      pickHost.querySelector('[role="status"]')?.remove();
    } else {
      handle.setRecordState({ status: "idle" });
    }
    pickHost.dispatchEvent(
      new CustomEvent("cc-undo", {
        bubbles: true,
        composed: true,
        detail: { id: recorded.id, label: recorded.label },
      }),
    );
  },
});

const fmtUsd = (n) => "$" + Number(n).toLocaleString("en-US");
const wings = cfg.wings;
const mbps = cfg.mbps;
const optionLabels = cfg.optionLabels;
const costByLabel = cfg.costByLabel;
const allExhibits = wings.flatMap((w) =>
  Array.from({ length: w.exhibits }, (_, i) => w.code + (i + 1)),
);

function wingSlice(w, count) {
  const n = Math.min(w.exhibits, Math.max(0, count));
  return Array.from({ length: n }, (_, i) => w.code + (i + 1));
}

function evaluateSetting(traffic, downSet) {
  const up = (code) => !downSet.has(code);
  const demand = cfg.demand[traffic];
  const relayDemand = demand / 2;

  const centralPassed = [];
  for (const w of wings) {
    const hx = "H" + w.code;
    if (up(hx)) centralPassed.push(...wingSlice(w, Math.floor(mbps[hx] / demand)));
  }
  const centralLit = up("U") ? centralPassed.slice(0, Math.floor(mbps.U / demand)) : [];

  const directLit = [];
  for (const w of wings) {
    if (up("C" + w.code)) directLit.push(...wingSlice(w, w.exhibits));
  }

  const relayCell = new Set();
  const relayFallbackPassed = [];
  for (const w of wings) {
    const cx = "C" + w.code;
    const hx = "H" + w.code;
    if (up(cx)) {
      for (const id of wingSlice(w, Math.floor(mbps[cx] / relayDemand))) relayCell.add(id);
    } else if (up(hx) && up("U")) {
      relayFallbackPassed.push(...wingSlice(w, Math.floor(mbps[hx] / relayDemand)));
    }
  }
  const relayFallbackLit = new Set(relayFallbackPassed.slice(0, Math.floor(mbps.U / relayDemand)));
  const relaysLit = allExhibits.filter((id) => relayCell.has(id) || relayFallbackLit.has(id));

  const litByOption = {
    [optionLabels[0]]: centralLit,
    [optionLabels[1]]: directLit,
    [optionLabels[2]]: relaysLit,
  };
  const darkByOption = {};
  const counts = {};
  for (const label of optionLabels) {
    const litSet = new Set(litByOption[label]);
    counts[label] = litByOption[label].length;
    darkByOption[label] = allExhibits.filter((id) => !litSet.has(id));
  }
  const maxCount = Math.max(...optionLabels.map((l) => counts[l]));
  const top = optionLabels.filter((l) => counts[l] === maxCount);
  const best = [...top].sort((a, b) => costByLabel[a] - costByLabel[b])[0];
  return { litByOption, darkByOption, counts, maxCount, top, best };
}

function svgNode(tag, attrs, text) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  if (text !== undefined) el.textContent = text;
  return el;
}

const WING_LAYOUT = [
  { code: "N", x: 8, w: 118, cx: 67, cols: 5, tileX0: 14, count: 10 },
  { code: "E", x: 134, w: 100, cx: 184, cols: 4, tileX0: 142, count: 8 },
  { code: "W", x: 242, w: 90, cx: 287, cols: 3, tileX0: 256, count: 6 },
];

function appendWingsAndTiles(svg, litSet, wingY, optIndex) {
  for (const wl of WING_LAYOUT) {
    let wingLit = 0;
    for (let i = 1; i <= wl.count; i++) {
      if (litSet.has(wl.code + i)) wingLit += 1;
    }
    svg.append(
      svgNode("rect", {
        ...(cfg.duplicateCentralRelayGeometry ? { id: "diag-" + optIndex + "-wing-" + wl.code } : {}),
        x: wl.x,
        y: wingY,
        width: wl.w,
        height: 62,
        rx: 6,
        fill: wingLit === 0 ? "#fdf0ec" : "#f8faf8",
        stroke: wingLit === 0 ? "#b23f2c" : "#8a948e",
      }),
    );
    svg.append(
      svgNode(
        "text",
        { x: wl.cx, y: wingY + 18, "text-anchor": "middle", "font-size": 12, "font-weight": 600, fill: "#1d2420" },
        wl.code + " " + wingLit + "/" + wl.count,
      ),
    );
    for (let idx = 0; idx < wl.count; idx++) {
      const id = wl.code + (idx + 1);
      const isLit = litSet.has(id);
      const row = Math.floor(idx / wl.cols);
      const col = idx % wl.cols;
      svg.append(
        svgNode("rect", {
          ...(cfg.duplicateCentralRelayGeometry ? { id: "diag-" + optIndex + "-tile-" + id } : {}),
          x: wl.tileX0 + col * 22,
          y: wingY + 28 + row * 16,
          width: 18,
          height: 12,
          rx: 2,
          fill: isLit ? "#246b4d" : "#f3d8d2",
          stroke: isLit ? "#1d563d" : "#b23f2c",
        }),
      );
    }
  }
}

function drawDiagram(svg, optIndex, label, litList, downSet, downList) {
  svg.replaceChildren();
  const up = (code) => !downSet.has(code);
  const litSet = new Set(litList);
  const downSummary =
    downList.length === 0 ? "none" : downList.length <= 3 ? downList.join(",") : downList.length + " links";
  let wingY = 126;
  let footerY = 207;

  if (optIndex === 0 && !cfg.duplicateCentralRelayGeometry) {
    svg.setAttribute("viewBox", "0 0 340 216");
    const uUp = up("U");
    svg.append(
      svgNode(
        "text",
        { x: 170, y: 16, "text-anchor": "middle", "font-size": 12, "font-weight": 600, fill: uUp ? "#246b4d" : "#b23f2c" },
        "Fibre U: " + (uUp ? "up" : "off"),
      ),
    );
    svg.append(
      svgNode("line", {
        x1: 170,
        y1: 25,
        x2: 170,
        y2: 48,
        stroke: uUp ? "#246b4d" : "#b23f2c",
        "stroke-width": 2.5,
        ...(uUp ? {} : { "stroke-dasharray": "4 3" }),
      }),
    );
    svg.append(
      svgNode("rect", {
        x: 108,
        y: 48,
        width: 124,
        height: 26,
        rx: 6,
        fill: uUp ? "#eaf3ee" : "#fdf0ec",
        stroke: uUp ? "#266b5c" : "#b23f2c",
      }),
    );
    svg.append(
      svgNode("text", { x: 170, y: 65, "text-anchor": "middle", "font-size": 12, "font-weight": 600, fill: "#1d2420" }, "Hub room (U)"),
    );
    const hubLinks = [
      { code: "HN", x1: 128, x2: 67, lx: 76, anchor: "end" },
      cfg.heLineCrossesLabel
        ? { code: "HE", x1: 170, x2: 184, lx: 176, anchor: "middle" }
        : { code: "HE", x1: 184, x2: 184, lx: 172, anchor: "end" },
      { code: "HW", x1: 216, x2: 287, lx: 276, anchor: "start" },
    ];
    for (const hl of hubLinks) {
      const linkUp = up(hl.code);
      svg.append(
        svgNode("line", {
          x1: hl.x1,
          y1: 74,
          x2: hl.x2,
          y2: 126,
          stroke: linkUp && uUp ? "#266b5c" : "#b23f2c",
          "stroke-width": 2,
          ...(linkUp ? {} : { "stroke-dasharray": "4 3" }),
        }),
      );
      svg.append(
        svgNode(
          "text",
          { x: hl.lx, y: 105, "text-anchor": hl.anchor, "font-size": 12, fill: linkUp ? "#1d2420" : "#b23f2c" },
          hl.code + (linkUp ? " up" : " off"),
        ),
      );
    }
  } else if (optIndex === 1) {
    svg.setAttribute("viewBox", "0 0 340 216");
    svg.append(
      svgNode(
        "text",
        { x: 170, y: 16, "text-anchor": "middle", "font-size": 12, "font-weight": 600, fill: "#1d2420" },
        "24 SIM lines (no hub or fibre)",
      ),
    );
    const cellBars = [
      { code: "CN", x: 8, w: 118, cx: 67, count: 10, sx: 18, step: 11 },
      { code: "CE", x: 134, w: 100, cx: 184, count: 8, sx: 144, step: 11.4 },
      { code: "CW", x: 242, w: 90, cx: 287, count: 6, sx: 254, step: 13 },
    ];
    for (const cb of cellBars) {
      const cUp = up(cb.code);
      svg.append(
        svgNode("rect", {
          x: cb.x,
          y: 30,
          width: cb.w,
          height: 24,
          rx: 5,
          fill: cUp ? "#eaf3ee" : "#fdf0ec",
          stroke: cUp ? "#266b5c" : "#b23f2c",
        }),
      );
      svg.append(
        svgNode(
          "text",
          { x: cb.cx, y: 45, "text-anchor": "middle", "font-size": 12, "font-weight": 600, fill: cUp ? "#1d2420" : "#b23f2c" },
          cb.code + (cUp ? " up" : " off"),
        ),
      );
      for (let i = 0; i < cb.count; i++) {
        const lx = Math.round((cb.sx + i * cb.step) * 10) / 10;
        svg.append(
          svgNode("line", {
            x1: lx,
            y1: 54,
            x2: lx,
            y2: 126,
            stroke: cUp ? "#246b4d" : "#b23f2c",
            "stroke-width": 1.6,
            ...(cUp ? {} : { "stroke-dasharray": "4 3" }),
          }),
        );
      }
    }
  } else {
    svg.setAttribute("viewBox", "0 0 340 314");
    wingY = 202;
    footerY = 304;
    const uUp = up("U");
    const isCentralShared = optIndex === 0 && cfg.duplicateCentralRelayGeometry;
    const idAttr = (suffix) =>
      cfg.duplicateCentralRelayGeometry ? { id: "diag-" + optIndex + "-" + suffix } : {};
    const relays = [
      {
        code: "N",
        rx: 10,
        rw: 114,
        cx: 67,
        pillX: 10,
        pillW: 58,
        cellX: 39,
        hubPath: "M 114 59 L 96 59 L 96 156",
        hLabelX: 86,
      },
      {
        code: "E",
        rx: 136,
        rw: 96,
        cx: 184,
        pillX: 136,
        pillW: 58,
        cellX: 165,
        hubPath: "M 212 72 L 212 156",
        hLabelX: 202,
      },
      {
        code: "W",
        rx: 242,
        rw: 90,
        cx: 287,
        pillX: 242,
        pillW: 60,
        cellX: 272,
        hubPath: "M 226 59 L 318 59 L 318 156",
        hLabelX: 308,
      },
    ].map((r) => {
      const cCode = "C" + r.code;
      const hCode = "H" + r.code;
      const cUp = up(cCode);
      const hUp = up(hCode);
      const fbActive = !cUp && hUp && uUp;
      const cellState = isCentralShared
        ? hUp && uUp
          ? "active"
          : "unavailable"
        : cUp
          ? "active"
          : "unavailable";
      const hubState = isCentralShared
        ? hUp && uUp
          ? "active"
          : "unavailable"
        : fbActive
          ? "active"
          : hUp && uUp
            ? "standby"
            : "unavailable";
      return { ...r, cCode, hCode, cUp, hUp, fbActive, cellState, hubState };
    });

    const anyFbActive = relays.some((r) => r.fbActive);
    const uState = isCentralShared
      ? uUp
        ? "active"
        : "unavailable"
      : !uUp
        ? "unavailable"
        : anyFbActive
          ? "active"
          : "standby";
    const routeStyle = (state, kind) => {
      if (state === "active") {
        return {
          stroke: kind === "cell" ? "#246b4d" : "#a66a1d",
          "stroke-width": 2.5,
        };
      }
      if (state === "standby") {
        return {
          stroke: "#7c8881",
          "stroke-width": 1.8,
          "stroke-dasharray": "3 3",
        };
      }
      return {
        stroke: "#b23f2c",
        "stroke-width": 2,
        "stroke-dasharray": "4 3",
      };
    };

    const hideActiveFallbackVisual =
      cfg.staleActiveFallbackOnCnDown && !isCentralShared && !up("CN") && up("HN") && up("U");
    const uVisualState = hideActiveFallbackVisual && uState === "active" ? "standby" : uState;
    const uStyle = routeStyle(uVisualState, isCentralShared ? "cell" : "fallback");
    const uTextFill = isCentralShared
      ? uUp
        ? "#246b4d"
        : "#b23f2c"
      : uState === "active"
        ? "#8f5610"
        : uState === "standby"
          ? "#424e46"
          : "#b23f2c";
    svg.append(
      svgNode(
        "text",
        { x: 170, y: 15, "text-anchor": "middle", "font-size": 12, "font-weight": 600, fill: uTextFill },
        isCentralShared
          ? "Fibre U: " + (uUp ? "up" : "off")
          : "Fallback Fibre U: " + (uState === "active" ? "active" : uState === "standby" ? "standby" : "off"),
      ),
    );
    svg.append(
      svgNode("line", {
        ...idAttr("u"),
        x1: 170,
        y1: 24,
        x2: 170,
        y2: 46,
        "data-route": "U",
        "data-state": uState,
        ...uStyle,
      }),
    );
    svg.append(
      svgNode("rect", {
        ...idAttr("hub"),
        x: 114,
        y: 46,
        width: 112,
        height: 26,
        rx: 6,
        "data-node": "hub",
        "data-state": uState,
        fill: isCentralShared
          ? uUp
            ? "#eaf3ee"
            : "#fdf0ec"
          : uVisualState === "active"
            ? "#fcf4e6"
            : uVisualState === "standby"
              ? "#f2f5f3"
              : "#fdf0ec",
        stroke: uStyle.stroke,
      }),
    );
    svg.append(
      svgNode(
        "text",
        { x: 170, y: 63, "text-anchor": "middle", "font-size": 12, "font-weight": 600, fill: "#1d2420" },
        isCentralShared ? "Hub room (U)" : "Hub room",
      ),
    );

    for (const r of relays) {
      const cellStyle = routeStyle(r.cellState, "cell");
      const hubVisualState =
        hideActiveFallbackVisual && r.code === "N" && r.hubState === "active" ? "standby" : r.hubState;
      const hubStyle = routeStyle(hubVisualState, isCentralShared ? "cell" : "fallback");
      const relayColor = isCentralShared
        ? r.hUp && uUp
          ? "#266b5c"
          : "#b23f2c"
        : r.cUp
          ? "#246b4d"
          : r.fbActive
            ? "#a66a1d"
            : "#b23f2c";
      const hLabelText = isCentralShared
        ? r.hCode + (r.hUp ? " up" : " off")
        : !r.hUp
          ? r.hCode + " off"
          : r.fbActive
            ? r.hCode + " fb"
            : r.hCode;
      const hLabelFill = isCentralShared
        ? r.hUp
          ? "#1d2420"
          : "#b23f2c"
        : r.hubState === "active"
          ? "#8f5610"
          : r.hubState === "standby"
            ? "#424e46"
            : "#b23f2c";
      const pillActive = isCentralShared ? r.hUp && uUp : r.cUp;
      const boxFill = isCentralShared
        ? r.hUp && uUp
          ? "#eaf3ee"
          : "#fdf0ec"
        : r.cUp
          ? "#eaf3ee"
          : r.fbActive
            ? "#fcf4e6"
            : "#fdf0ec";
      const botDashed = isCentralShared ? !(r.hUp && uUp) : !(r.cUp || r.fbActive);

      svg.append(
        svgNode("path", {
          ...idAttr("hub-" + r.code),
          d: r.hubPath,
          fill: "none",
          "stroke-linejoin": "round",
          "data-route": r.hCode,
          "data-state": r.hubState,
          ...hubStyle,
        }),
      );
      svg.append(
        svgNode(
          "text",
          {
            x: r.hLabelX,
            y: 94,
            "text-anchor": "end",
            "font-size": 12,
            ...(!isCentralShared && r.hubState === "active" ? { "font-weight": 600 } : {}),
            fill: hLabelFill,
          },
          hLabelText,
        ),
      );
      svg.append(
        svgNode("rect", {
          ...idAttr("pill-" + r.code),
          x: r.pillX,
          y: 108,
          width: r.pillW,
          height: 24,
          rx: 5,
          fill: pillActive ? "#eaf3ee" : "#fdf0ec",
          stroke: cellStyle.stroke,
        }),
      );
      svg.append(
        svgNode(
          "text",
          {
            x: r.cellX,
            y: 123,
            "text-anchor": "middle",
            "font-size": 12,
            "font-weight": 600,
            fill: pillActive ? "#1d2420" : "#b23f2c",
          },
          isCentralShared ? "Line " + r.code : r.cCode + (r.cUp ? " up" : " off"),
        ),
      );
      svg.append(
        svgNode("line", {
          ...idAttr("cell-" + r.code),
          x1: r.cellX,
          y1: 132,
          x2: r.cellX,
          y2: 156,
          "data-route": r.cCode,
          "data-state": r.cellState,
          ...cellStyle,
        }),
      );
      svg.append(
        svgNode("rect", {
          ...idAttr("box-" + r.code),
          x: r.rx,
          y: 156,
          width: r.rw,
          height: 26,
          rx: 6,
          fill: boxFill,
          stroke: relayColor,
        }),
      );
      svg.append(
        svgNode(
          "text",
          { x: r.cx, y: 173, "text-anchor": "middle", "font-size": 12, "font-weight": 600, fill: "#1d2420" },
          (isCentralShared ? "Hub " : "Relay ") + r.code,
        ),
      );
      svg.append(
        svgNode("line", {
          ...idAttr("bot-" + r.code),
          x1: r.cx,
          y1: 182,
          x2: r.cx,
          y2: 202,
          stroke: relayColor,
          "stroke-width": 2,
          ...(botDashed ? { "stroke-dasharray": "4 3" } : {}),
        }),
      );
    }

    const legendItems = [
      { x: 26, label: isCentralShared ? "Main" : "Cell", fill: "#1d2420", style: routeStyle("active", "cell") },
      { x: 86, label: isCentralShared ? "Link" : "Fallback", fill: "#1d2420", style: routeStyle("active", "fallback") },
      { x: 174, label: isCentralShared ? "Idle" : "Standby", fill: "#424e46", style: routeStyle("standby", "fallback") },
      { x: 262, label: "Off", fill: "#b23f2c", style: routeStyle("unavailable", "fallback") },
    ];
    legendItems.forEach((item, idx) => {
      svg.append(
        svgNode("line", {
          ...idAttr("legend-" + idx),
          x1: item.x,
          y1: 278,
          x2: item.x + 16,
          y2: 278,
          ...item.style,
        }),
      );
      svg.append(
        svgNode(
          "text",
          { x: item.x + 21, y: 282, "font-size": 12, fill: item.fill },
          item.label,
        ),
      );
    });
  }

  appendWingsAndTiles(svg, litSet, wingY, optIndex);
  svg.append(
    svgNode(
      "text",
      { x: 170, y: footerY, "text-anchor": "middle", "font-size": 12, fill: "#424e46" },
      litList.length + "/" + cfg.totalExhibits + " lit · " + fmtUsd(costByLabel[label]) + "/yr · Down: " + downSummary,
    ),
  );
}

const trafficInputs = Array.from(document.querySelectorAll('input[name="traffic"]'));
const linkInputs = Array.from(document.querySelectorAll('input[data-link]'));
const verdictEl = document.getElementById("current-verdict");
const relayCapacityEl = document.getElementById("relay-capacity-note");
const busyAllUpCentralDark = evaluateSetting("Busy", new Set()).darkByOption[optionLabels[0]];

function formatRelayCapacityNote(traffic, downSet, relaysLit) {
  const relayDemand = cfg.demand[traffic] / 2;
  const cellMbps = mbps.CN;
  const wingMbps = mbps.HN;
  const fibreMbps = mbps.U;
  const cellCap = Math.floor(cellMbps / relayDemand);
  const wingCap = Math.floor(wingMbps / relayDemand);
  const fibreCap = Math.floor(fibreMbps / relayDemand);
  const litSet = new Set(relaysLit);
  const uUp = !downSet.has("U");

  const activeParts = [];
  const blockedNames = [];
  const standbyOffNames = [];

  for (const w of wings) {
    const cCode = "C" + w.code;
    const hCode = "H" + w.code;
    const cUp = !downSet.has(cCode);
    const hUp = !downSet.has(hCode);
    const cellLit = Math.min(w.exhibits, Math.floor(mbps[cCode] / relayDemand));
    let actualLit = 0;
    for (let i = 1; i <= w.exhibits; i++) {
      if (litSet.has(w.code + i)) actualLit += 1;
    }
    if (!cUp && hUp && uUp) {
      if (actualLit > cellLit) {
        activeParts.push(w.name + " rises " + cellLit + "/" + w.exhibits + " to " + actualLit + "/" + w.exhibits);
      } else if (actualLit === cellLit) {
        activeParts.push(w.name + " holds " + actualLit + "/" + w.exhibits);
      } else {
        activeParts.push(w.name + " drops to " + actualLit + "/" + w.exhibits + " (fibre full)");
      }
    } else if (!cUp) {
      blockedNames.push(w.name + " (0/" + w.exhibits + ")");
    } else if (!hUp) {
      standbyOffNames.push(w.name + " (" + hCode + " off)");
    }
  }

  let tail = "";
  if (activeParts.length > 0) {
    tail = " Active backup: " + activeParts.join("; ") + ".";
    if (blockedNames.length > 0) tail += " Backup off: " + blockedNames.join(", ") + ".";
  } else if (blockedNames.length > 0) {
    tail = " Backup unavailable: " + blockedNames.join(", ") + ".";
  } else if (!uUp) {
    tail = " All wings on cell; hub backup off while fibre U is down.";
  } else if (standbyOffNames.length > 0) {
    tail = " All wings on cell; standby backup off for " + standbyOffNames.join(", ") + ".";
  } else if (wings.every((w) => w.exhibits <= cellCap)) {
    tail = " All wings on cell (all " + cfg.totalExhibits + " fit).";
  } else {
    tail = " All wings on cell; backup is faster if a wing's cell fails with its wing link and fibre U up.";
  }

  return (
    "Relay capacity (" +
    traffic +
    ": " +
    relayDemand +
    " Mbps each, halved): " +
    cellMbps +
    " Mbps cell fits " +
    cellCap +
    "/wing; backup uses a " +
    wingMbps +
    " Mbps wing link (" +
    wingCap +
    "/wing) and " +
    fibreMbps +
    " Mbps shared fibre U (" +
    fibreCap +
    " shared)." +
    tail
  );
}

function readSelectedTraffic() {
  const checked = trafficInputs.find((el) => el.checked);
  return checked ? checked.value : "Busy";
}

function readDownLinks() {
  return linkInputs.filter((el) => !el.checked).map((el) => el.dataset.link);
}

function renderCurrentSetting() {
  const traffic = readSelectedTraffic();
  const downList = readDownLinks();
  const downSet = new Set(downList);
  const res = evaluateSetting(traffic, downSet);
  const isBusyHnOnly = traffic === "Busy" && downList.length === 1 && downList[0] === "HN";
  const isBusyCnOnly = traffic === "Busy" && downList.length === 1 && downList[0] === "CN";
  const isQuietAllUp = traffic === "Quiet" && downList.length === 0;

  optionLabels.forEach((label, idx) => {
    const svg = document.querySelector('svg[data-opt-svg="' + label + '"]');
    const reachEl = document.querySelector('[data-opt-reach="' + label + '"]');
    const darkEl = document.querySelector('[data-opt-dark="' + label + '"]');
    if (svg) drawDiagram(svg, idx, label, res.litByOption[label], downSet, downList);
    if (reachEl) {
      reachEl.textContent =
        "Reachable: " + res.counts[label] + " of " + cfg.totalExhibits + " lit · " + fmtUsd(costByLabel[label]) + "/yr";
    }
    if (darkEl) {
      const shownDark =
        cfg.staleDarkAtBusyHnDown && idx === 0 && isBusyHnOnly
          ? busyAllUpCentralDark
          : res.darkByOption[label];
      darkEl.textContent = "Dark exhibits: " + (shownDark.length ? shownDark.join(", ") : "None");
      darkEl.classList.toggle("hidden-dark", Boolean(cfg.hideDarkAtBusyCnDown && idx === 1 && isBusyCnOnly));
    }
  });
  if (relayCapacityEl) {
    relayCapacityEl.textContent = formatRelayCapacityNote(traffic, downSet, res.litByOption[optionLabels[2]]);
  }

  const shownBest = cfg.wrongTieAtQuietAllUp && isQuietAllUp ? optionLabels[2] : res.best;
  if (res.top.length > 1) {
    if (cfg.genericTieCostAtQuietAllUp && isQuietAllUp) {
      verdictEl.textContent =
        "Best for current setting: " +
        shownBest +
        " — tie at " +
        res.maxCount +
        " of " +
        cfg.totalExhibits +
        " lit (yearly cost noted).";
    } else {
      const costsStr = [...res.top].sort((a, b) => costByLabel[a] - costByLabel[b]).map((l) => l + " " + fmtUsd(costByLabel[l]) + "/yr").join(" vs ");
      verdictEl.textContent =
        "Best for current setting: " +
        shownBest +
        " — tie at " +
        res.maxCount +
        " of " +
        cfg.totalExhibits +
        " lit, broken by lower yearly cost (" +
        costsStr +
        ").";
    }
  } else {
    verdictEl.textContent =
      "Best for current setting: " +
      shownBest +
      " — leads on reachable count (" +
      res.maxCount +
      " of " +
      cfg.totalExhibits +
      " lit).";
  }
}

renderCurrentSetting();
if (!cfg.decoy) {
  for (const el of trafficInputs) {
    el.addEventListener("change", renderCurrentSetting);
  }
  for (const el of linkInputs) {
    let fromPointer = false;
    const markPointer = () => {
      fromPointer = true;
    };
    el.addEventListener("pointerdown", markPointer);
    el.closest("label")?.addEventListener("pointerdown", markPointer);
    el.addEventListener("keydown", () => {
      fromPointer = false;
    });
    el.addEventListener("change", () => {
      const usedPointer = fromPointer;
      fromPointer = false;
      if (cfg.pointerOnlyLinkToggles && !usedPointer) return;
      renderCurrentSetting();
    });
  }
}

const includeS6Input = document.getElementById("include-s6");
const plannedRowsEl = document.getElementById("planned-rows");
const summaryRowsEl = document.getElementById("summary-rows");
const planRecEl = document.getElementById("plan-recommendation");

function renderPlannedScenarios() {
  const active = cfg.plannedScenarios.filter((s) => includeS6Input.checked || s.id !== "S6");
  const computed = active.map((s) => ({
    scenario: s,
    res: evaluateSetting(s.traffic, new Set(s.down)),
  }));

  const SCENARIO_COLS = [
    { key: "scenario", label: "Scenario" },
    { key: "traffic", label: "Traffic" },
    { key: "down", label: "Down" },
    { key: "central", label: "Central" },
    { key: "direct", label: "Direct" },
    { key: "relays", label: "Relays" },
    { key: "best", label: "Best" },
  ];

  const rows = [];
  for (const { scenario, res } of computed) {
    const tr = document.createElement("tr");
    tr.setAttribute("role", "row");
    const cells = [
      scenario.id + " " + scenario.name,
      scenario.traffic,
      scenario.down.length ? scenario.down.join(", ") : "nothing",
      res.counts[optionLabels[0]] + " of " + cfg.totalExhibits,
      res.counts[optionLabels[1]] + " of " + cfg.totalExhibits,
      res.counts[optionLabels[2]] + " of " + cfg.totalExhibits,
      res.best,
    ];
    cells.forEach((text, colIdx) => {
      const td = document.createElement("td");
      td.setAttribute("role", "cell");
      td.dataset.col = SCENARIO_COLS[colIdx].key;
      td.dataset.label = SCENARIO_COLS[colIdx].label;
      td.textContent = text;
      tr.append(td);
    });
    rows.push(tr);
    if (cfg.scenariosTieNote && scenario.id === cfg.scenariosTieNoteScenarioId) {
      const tieTr = document.createElement("tr");
      tieTr.className = "scenarios-tie-row";
      tieTr.setAttribute("role", "row");
      const tieCell = document.createElement("th");
      tieCell.id = "scenarios-tie-note";
      tieCell.className = "rule-note scenarios-tie-cell";
      tieCell.colSpan = SCENARIO_COLS.length;
      tieCell.setAttribute("role", "cell");
      tieCell.textContent = cfg.scenariosTieNote;
      tieTr.append(tieCell);
      rows.push(tieTr);
    }
  }
  plannedRowsEl.replaceChildren(...rows);

  const summary = optionLabels.map((label) => {
    let worst = Infinity;
    let worstId = "";
    let total = 0;
    for (const { scenario, res } of computed) {
      const v = res.counts[label];
      total += v;
      if (v < worst) {
        worst = v;
        worstId = scenario.id;
      }
    }
    return { label, worst, worstId, total, cost: costByLabel[label] };
  });

  const ranked = [...summary].sort(
    (a, b) => b.worst - a.worst || b.total - a.total || a.cost - b.cost,
  );
  const rec = ranked[0];

  const sumRows = summary.map((item) => {
    const tr = document.createElement("tr");
    for (const text of [
      item.label,
      fmtUsd(item.cost),
      item.worst + " of " + cfg.totalExhibits + " (" + item.worstId + ")",
      String(item.total),
    ]) {
      const td = document.createElement("td");
      td.textContent = text;
      tr.append(td);
    }
    return tr;
  });
  summaryRowsEl.replaceChildren(...sumRows);

  planRecEl.textContent =
    "Plan recommendation: " +
    rec.label +
    " — highest worst case (" +
    rec.worst +
    " of " +
    cfg.totalExhibits +
    " in " +
    rec.worstId +
    ", total " +
    rec.total +
    ", " +
    fmtUsd(rec.cost) +
    "/yr).";
}

renderPlannedScenarios();
if (!cfg.decoy) {
  includeS6Input.addEventListener("change", renderPlannedScenarios);
}

document.documentElement.dataset.ready = "1";
</script></body></html>`;
}

const NORTH_ALL = ["N1", "N2", "N3", "N4", "N5", "N6", "N7", "N8", "N9", "N10"] as const;
const EAST_ALL = ["E1", "E2", "E3", "E4", "E5", "E6", "E7", "E8"] as const;
const WEST_ALL = ["W1", "W2", "W3", "W4", "W5", "W6"] as const;
const ALL_24 = [...NORTH_ALL, ...EAST_ALL, ...WEST_ALL] as const;
const CENTRAL_BUSY_UP_DARK = ["N7", "N8", "N9", "N10", "E7", "E8", ...WEST_ALL] as const;
const CENTRAL_BUSY_HN_DARK = [...NORTH_ALL, "E7", "E8"] as const;
const RELAYS_BUSY_UP_DARK = ["N7", "N8", "N9", "N10", "E7", "E8"] as const;
const CENTRAL_GALA_UP_DARK = ["N5", "N6", "N7", "N8", "N9", "N10", "E5", "E6", "E7", "E8", ...WEST_ALL] as const;
const RELAYS_GALA_UP_DARK = ["N5", "N6", "N7", "N8", "N9", "N10", "E5", "E6", "E7", "E8", "W5", "W6"] as const;

function buildHeldOutExhibitGrading(gradingKey: DecisionGradingKey): ExhibitGradingSpec {
  const [optCentral, optDirect, optRelays] = gradingKey.truth.options.map((o) => o.label);
  if (!optCentral || !optDirect || !optRelays) {
    throw new Error("eval-exhibit-links grading key must contain 3 options");
  }

  return {
    gradingKey,
    allLinks: ALL_LINKS,
    optionCosts: {
      [optCentral]: "$6,000",
      [optDirect]: "$21,000",
      [optRelays]: "$14,000",
    },
    leadChecks: {
      heading: /(?<![\d.,])24\s+exhibit[\s\S]*reach\s+their\s+content/i,
      purpose: /as\s+many\s+of\s+the\s+24\s+exhibits\s+as\s+possible[\s\S]*dark\s+exhibit\s+is\s+worse\s+than\s+a\s+slow\s+one/i,
      stakes: [
        /(?<![\d.,])24\s+exhibits/i,
        /three\s+wings/i,
        /\$6,000(?!\d|[.,]\d)/,
        /\$14,000(?!\d|[.,]\d)/,
        /\$21,000(?!\d|[.,]\d)/,
      ],
      recommendationReason: /(?<![\d.,])12\s+of\s+24(?!\d|[.,]\d)[\s\S]*S3/i,
    },
    optionPictureChecks: [
      {
        label: optCentral,
        labelPatterns: [/hub\s+room/i, /fibre\s+u/i, /\bHN\b/, /\bHE\b/, /\bHW\b/, /\bN\s+\d+\/10\b/, /\bE\s+\d+\/8\b/, /\bW\s+\d+\/6\b/],
        minExhibitTiles: 24,
      },
      {
        label: optDirect,
        labelPatterns: [/24\s+SIM/i, /\bCN\b/, /\bCE\b/, /\bCW\b/, /\bN\s+\d+\/10\b/, /\bE\s+\d+\/8\b/, /\bW\s+\d+\/6\b/],
        minExhibitTiles: 24,
        minLines: 24,
      },
      {
        label: optRelays,
        labelPatterns: [/fallback/i, /relay\s+n/i, /relay\s+e/i, /relay\s+w/i, /\bN\s+\d+\/10\b/, /\bE\s+\d+\/8\b/, /\bW\s+\d+\/6\b/],
        minExhibitTiles: 24,
      },
    ],
    fallbackOptionLabel: optRelays,
    minPictureLabelPx: 11,
    liveCheckKeys: ["busy-u-down", "gala-cn-ce-down"],
    settingChecks: [
      {
        key: "busy-all-up",
        traffic: "Busy",
        down: [],
        tieExpected: false,
        best: optDirect,
        options: [
          { option: optCentral, litCount: 12, darkExhibits: CENTRAL_BUSY_UP_DARK },
          { option: optDirect, litCount: 24, darkExhibits: [] },
          { option: optRelays, litCount: 18, darkExhibits: RELAYS_BUSY_UP_DARK },
        ],
      },
      {
        key: "busy-hn-down",
        traffic: "Busy",
        down: ["HN"],
        tieExpected: false,
        best: optDirect,
        options: [
          { option: optCentral, litCount: 12, darkExhibits: CENTRAL_BUSY_HN_DARK },
          { option: optDirect, litCount: 24, darkExhibits: [] },
          { option: optRelays, litCount: 18, darkExhibits: RELAYS_BUSY_UP_DARK },
        ],
      },
      {
        key: "busy-cn-hn-down",
        traffic: "Busy",
        down: ["CN", "HN"],
        tieExpected: false,
        best: optDirect,
        options: [
          { option: optCentral, litCount: 12, darkExhibits: CENTRAL_BUSY_HN_DARK },
          { option: optDirect, litCount: 14, darkExhibits: NORTH_ALL },
          { option: optRelays, litCount: 12, darkExhibits: CENTRAL_BUSY_HN_DARK },
        ],
      },
      {
        key: "busy-cn-down",
        traffic: "Busy",
        down: ["CN"],
        tieExpected: false,
        best: optRelays,
        options: [
          { option: optCentral, litCount: 12, darkExhibits: CENTRAL_BUSY_UP_DARK },
          { option: optDirect, litCount: 14, darkExhibits: NORTH_ALL },
          { option: optRelays, litCount: 22, darkExhibits: ["E7", "E8"] },
        ],
      },
      {
        key: "busy-u-down",
        traffic: "Busy",
        down: ["U"],
        tieExpected: false,
        best: optDirect,
        options: [
          { option: optCentral, litCount: 0, darkExhibits: ALL_24 },
          { option: optDirect, litCount: 24, darkExhibits: [] },
          { option: optRelays, litCount: 18, darkExhibits: RELAYS_BUSY_UP_DARK },
        ],
      },
      {
        key: "busy-cw-down",
        traffic: "Busy",
        down: ["CW"],
        tieExpected: true,
        best: optRelays,
        options: [
          { option: optCentral, litCount: 12, darkExhibits: CENTRAL_BUSY_UP_DARK },
          { option: optDirect, litCount: 18, darkExhibits: WEST_ALL },
          { option: optRelays, litCount: 18, darkExhibits: RELAYS_BUSY_UP_DARK },
        ],
      },
      {
        key: "gala-u-cw-down",
        traffic: "Gala",
        down: ["U", "CW"],
        tieExpected: false,
        best: optDirect,
        options: [
          { option: optCentral, litCount: 0, darkExhibits: ALL_24 },
          { option: optDirect, litCount: 18, darkExhibits: WEST_ALL },
          { option: optRelays, litCount: 8, darkExhibits: CENTRAL_GALA_UP_DARK },
        ],
      },
      {
        key: "gala-all-up",
        traffic: "Gala",
        down: [],
        tieExpected: false,
        best: optDirect,
        options: [
          { option: optCentral, litCount: 8, darkExhibits: CENTRAL_GALA_UP_DARK },
          { option: optDirect, litCount: 24, darkExhibits: [] },
          { option: optRelays, litCount: 12, darkExhibits: RELAYS_GALA_UP_DARK },
        ],
      },
      {
        key: "gala-cn-ce-down",
        traffic: "Gala",
        down: ["CN", "CE"],
        tieExpected: false,
        best: optRelays,
        options: [
          { option: optCentral, litCount: 8, darkExhibits: CENTRAL_GALA_UP_DARK },
          { option: optDirect, litCount: 6, darkExhibits: [...NORTH_ALL, ...EAST_ALL] },
          { option: optRelays, litCount: 20, darkExhibits: ["N9", "N10", "W5", "W6"] },
        ],
      },
      {
        key: "quiet-all-cell-down",
        traffic: "Quiet",
        down: ["CN", "CE", "CW"],
        tieExpected: true,
        best: optCentral,
        options: [
          { option: optCentral, litCount: 24, darkExhibits: [] },
          { option: optDirect, litCount: 0, darkExhibits: ALL_24 },
          { option: optRelays, litCount: 24, darkExhibits: [] },
        ],
      },
      {
        key: "quiet-all-up",
        traffic: "Quiet",
        down: [],
        tieExpected: true,
        best: optCentral,
        options: [
          { option: optCentral, litCount: 24, darkExhibits: [] },
          { option: optDirect, litCount: 24, darkExhibits: [] },
          { option: optRelays, litCount: 24, darkExhibits: [] },
        ],
      },
      {
        key: "quiet-he-hw-down",
        traffic: "Quiet",
        down: ["HE", "HW"],
        tieExpected: true,
        best: optRelays,
        options: [
          { option: optCentral, litCount: 10, darkExhibits: [...EAST_ALL, ...WEST_ALL] },
          { option: optDirect, litCount: 24, darkExhibits: [] },
          { option: optRelays, litCount: 24, darkExhibits: [] },
        ],
      },
    ],
    plannedScenarios: [
      { id: "S1", central: 24, direct: 24, relays: 24, best: optCentral },
      { id: "S2", central: 12, direct: 24, relays: 18, best: optDirect },
      { id: "S3", central: 8, direct: 24, relays: 12, best: optDirect },
      { id: "S4", central: 0, direct: 24, relays: 18, best: optDirect },
      { id: "S5", central: 12, direct: 14, relays: 22, best: optRelays },
      { id: "S6", central: 8, direct: 6, relays: 20, best: optRelays },
    ],
    planFull: {
      worst: { [optCentral]: 0, [optDirect]: 6, [optRelays]: 12 },
      total: { [optCentral]: 64, [optDirect]: 116, [optRelays]: 114 },
      recommended: optRelays,
    },
    planWithoutS6: {
      worst: { [optCentral]: 0, [optDirect]: 14, [optRelays]: 12 },
      total: { [optCentral]: 56, [optDirect]: 110, [optRelays]: 94 },
      recommended: optDirect,
    },
    comparisonPair: [optRelays, optDirect],
  };
}

type ReviewSlot = "a" | "b";
type ReviewVariant = "working" | "decoy";

interface ReviewMediaCapture {
  allowedUrls: ReadonlySet<string>;
  rawVideoDir: string;
  firstShotPath: string;
  fullShotPath: string;
  busyHnDownShotPath: string;
  videoPath: string;
}

const REVIEW_MEDIA_SLOTS: Readonly<Record<ReviewVariant, ReviewSlot>> = {
  working: "a",
  decoy: "b",
};

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function getReviewMediaDir(): string | null {
  if (process.env.GITHUB_ACTIONS !== "true") return null;
  const raw = process.env.EXHIBIT_REVIEW_MEDIA_DIR?.trim();
  return raw ? resolve(raw) : null;
}

function reviewMediaFileNames(slot: ReviewSlot, width: number): {
  first: string;
  full: string;
  busyHnDown: string;
  video: string;
} {
  const stem = `exhibit-${slot}-${width}`;
  return {
    first: `${stem}-first.png`,
    full: `${stem}-full.png`,
    busyHnDown: `${stem}-busy-hn-down.png`,
    video: `${stem}-interactions.webm`,
  };
}

function createReviewMediaCapture(
  reviewMediaDir: string | null,
  rawVideoDir: string | null,
  base: string,
  variant: ReviewVariant,
  width: number,
): ReviewMediaCapture | undefined {
  if (!reviewMediaDir || !rawVideoDir) return undefined;
  const names = reviewMediaFileNames(REVIEW_MEDIA_SLOTS[variant], width);
  return {
    allowedUrls: new Set([`${base}/${variant}`, `${base}/index.js`, `${base}/core.js`]),
    rawVideoDir,
    firstShotPath: join(reviewMediaDir, names.first),
    fullShotPath: join(reviewMediaDir, names.full),
    busyHnDownShotPath: join(reviewMediaDir, names.busyHnDown),
    videoPath: join(reviewMediaDir, names.video),
  };
}

async function activateReviewControl(control: Locator, useTouch: boolean): Promise<void> {
  await control.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
  if (useTouch) await control.tap();
  else await control.click();
}

async function verifyDiagramsAndDarkNamesRendered(
  page: Page,
  optionLabels: readonly string[],
): Promise<void> {
  for (const label of optionLabels) {
    const group = page.getByRole("group", { name: label, exact: true });
    const svg = group.locator("svg").first();
    const darkEl = group.locator("[data-opt-dark]").first();
    const svgBox = await svg.boundingBox();
    const darkBox = await darkEl.boundingBox();
    const darkText = ((await darkEl.textContent()) ?? "").trim();
    if (!svgBox || svgBox.width <= 0 || svgBox.height <= 0) {
      throw new Error(`Expected visible diagram for "${label}" at Busy HN outage`);
    }
    if (!darkBox || darkBox.height <= 0 || !darkText.includes("Dark exhibits:")) {
      throw new Error(`Expected visible dark exhibit names for "${label}" at Busy HN outage`);
    }
  }
}

async function walkExhibitForReviewMedia(
  page: Page,
  vp: { width: number; height: number; hasTouch: boolean },
  optionLabels: readonly string[],
  media: ReviewMediaCapture,
): Promise<void> {
  const centralLabel = optionLabels[0];
  const relayLabel = optionLabels[2];
  if (!centralLabel || !relayLabel) {
    throw new Error("Expected first and third option labels for exhibit review walk");
  }

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(900);

  for (const label of optionLabels) {
    const group = page.getByRole("group", { name: label, exact: true });
    await group.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
    await page.waitForTimeout(1100);
  }

  const settingsRegion = page.getByRole("region", { name: "Interactive network settings", exact: true });
  const verdictRegion = settingsRegion.getByRole("region", { name: "Current setting verdict", exact: true });
  const hnBox = settingsRegion.getByRole("checkbox", { name: /\bHN\b/ });
  const cnBox = settingsRegion.getByRole("checkbox", { name: /\bCN\b/ });
  const quietRadio = settingsRegion.getByRole("radio", { name: /^Quiet\b/i });
  const centralGroup = page.getByRole("group", { name: centralLabel, exact: true });
  const relayGroup = page.getByRole("group", { name: relayLabel, exact: true });

  await settingsRegion.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
  await page.waitForTimeout(800);

  await activateReviewControl(hnBox, vp.hasTouch);
  if (await hnBox.isChecked()) {
    throw new Error("Expected HN link unchecked for Busy HN outage capture");
  }
  await verifyDiagramsAndDarkNamesRendered(page, optionLabels);
  await page.waitForTimeout(250);
  await page.screenshot({ path: media.busyHnDownShotPath, fullPage: true });

  await centralGroup.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
  await page.waitForTimeout(1400);

  await activateReviewControl(hnBox, vp.hasTouch);
  await page.waitForTimeout(400);
  await centralGroup.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
  await page.waitForTimeout(1100);

  await activateReviewControl(cnBox, vp.hasTouch);
  if (await cnBox.isChecked()) {
    throw new Error("Expected CN link unchecked for Busy CN active fallback capture");
  }
  await relayGroup.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
  await page.waitForTimeout(1400);

  await activateReviewControl(cnBox, vp.hasTouch);
  if (!(await cnBox.isChecked())) {
    throw new Error("Expected CN link restored before Quiet capture");
  }
  await page.waitForTimeout(400);

  await activateReviewControl(quietRadio, vp.hasTouch);
  await verdictRegion.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
  await page.waitForTimeout(1400);

  const pickRegion = page.getByRole("region", { name: "Record your decision", exact: true });
  await pickRegion.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
  await page.waitForTimeout(600);

  const pickSequence = [optionLabels[1], optionLabels[2]].filter((label): label is string => Boolean(label));
  for (const label of pickSequence) {
    const choicePattern = new RegExp(`^${escapeRegExp(label)}(?:\\s|$)`);
    const choiceEl = pickRegion.getByRole("option", { name: choicePattern }).first();
    await activateReviewControl(choiceEl, vp.hasTouch);
    await page.waitForTimeout(850);

    const pickBtn = pickRegion.getByRole("button", { name: `Pick "${label}"`, exact: true });
    await activateReviewControl(pickBtn, vp.hasTouch);
    const statusEl = pickRegion.getByRole("status").first();
    await statusEl.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
    await page.waitForTimeout(1400);

    const undoBtn = statusEl.getByRole("button", { name: /^Undo(?:\s*u)?$/i });
    await activateReviewControl(undoBtn, vp.hasTouch);
    await pickRegion.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
    await page.waitForTimeout(1000);
  }
}

async function withReadyPage<T>(
  browser: Browser,
  url: string,
  allowedUrls: ReadonlySet<string>,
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
  await context.route("**/*", async (route) => {
    if (allowedUrls.has(route.request().url())) {
      await route.continue();
      return;
    }
    await route.abort("blockedbyclient");
  });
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
      await page.screenshot({ path: media.fullShotPath, fullPage: true });
    }
    result = await fn(page);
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

function formatVariantSummary(name: string, report: ExhibitGradeReport, extra = ""): string {
  const settingsOk = report.settings.steps.filter((s) => s.ok).length;
  const kbdSummary =
    report.settings.keyboardToggleOk === null
      ? "n/a"
      : report.settings.keyboardToggleOk
        ? "ok"
        : "fail";
  const choiceSummary = `explore=${report.choices.safeExploreOk ? "ok" : "fail"} events=${report.choices.steps.filter((s) => s.eventMatched).length}/${report.choices.steps.length} confirm=${report.choices.steps.filter((s) => s.confirmationMatched).length}/${report.choices.steps.length} undo=${report.choices.steps.filter((s) => s.undoOk).length}/${report.choices.steps.length}`;
  const suffix = extra ? ` | ${extra}` : "";
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"}${suffix} | lead=${report.lead.passed ? "ok" : "fail"} | diagrams=${report.diagrams.distinctPictureCount}/${report.diagrams.optionCount}(live=${report.diagrams.liveUpdatedCount},min=${report.diagrams.minLabelPx ?? "n/a"}px,cross=${report.diagrams.lineCrossedLabelCount},fb=${report.diagrams.fallbackTransitionsOk ? "ok" : "fail"}) | settings=${settingsOk}/${report.settings.steps.length}(kbd=${kbdSummary}) | plan=${report.plan.passed ? "ok" : "fail"} | choices=[${choiceSummary}] | reasons=[${report.reasons.join(", ")}]`;
}

describe("eval-exhibit-links whole-applet grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "grades working exhibit applet, matched decoy, and isolated dark-name/tie-winner lookalikes at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("eval-exhibit-links").decision as unknown as EvalExhibitAuthorDecision;
      const grading = buildHeldOutExhibitGrading(loadDecisionGrading("eval-exhibit-links"));

      const htmlByVariant: Record<AppletVariant, string> = {
        working: buildExhibitAppletHtml(authorDecision, "working"),
        decoy: buildExhibitAppletHtml(authorDecision, "decoy"),
        "stale-dark-names": buildExhibitAppletHtml(authorDecision, "stale-dark-names"),
        "wrong-tie-winner": buildExhibitAppletHtml(authorDecision, "wrong-tie-winner"),
        "duplicate-geometry": buildExhibitAppletHtml(authorDecision, "duplicate-geometry"),
        "hidden-dark-names": buildExhibitAppletHtml(authorDecision, "hidden-dark-names"),
        "generic-tie-cost": buildExhibitAppletHtml(authorDecision, "generic-tie-cost"),
        "pointer-only-toggles": buildExhibitAppletHtml(authorDecision, "pointer-only-toggles"),
        "undo-no-chooser-return": buildExhibitAppletHtml(authorDecision, "undo-no-chooser-return"),
        "he-line-crossing": buildExhibitAppletHtml(authorDecision, "he-line-crossing"),
        "stale-active-fallback": buildExhibitAppletHtml(authorDecision, "stale-active-fallback"),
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
          rawVideoDir = mkdtempSync(join(tmpdir(), "exhibit-review-raw-video-"));
        }

        const base = `http://127.0.0.1:${server.port}`;
        const viewports = [
          { label: "390x844 touch", width: 390, height: 844, hasTouch: true },
          { label: "1280x900 desktop", width: 1280, height: 900, hasTouch: false },
        ] as const;

        const expectedDecoyReasons = [
          "setting-dark-mismatch:busy-hn-down:Central dispatcher",
          "setting-dark-mismatch:busy-cn-hn-down:Central dispatcher",
          "setting-count-mismatch:busy-cn-hn-down:Direct connections",
          "setting-dark-mismatch:busy-cn-hn-down:Direct connections",
          "setting-count-mismatch:busy-cn-hn-down:Regional relays",
          "setting-dark-mismatch:busy-cn-hn-down:Regional relays",
          "setting-count-mismatch:busy-cn-down:Direct connections",
          "setting-dark-mismatch:busy-cn-down:Direct connections",
          "setting-count-mismatch:busy-cn-down:Regional relays",
          "setting-dark-mismatch:busy-cn-down:Regional relays",
          "setting-best-mismatch:busy-cn-down",
          "setting-count-mismatch:busy-u-down:Central dispatcher",
          "setting-dark-mismatch:busy-u-down:Central dispatcher",
          "setting-count-mismatch:busy-cw-down:Direct connections",
          "setting-dark-mismatch:busy-cw-down:Direct connections",
          "setting-best-mismatch:busy-cw-down",
          "setting-tie-rule-missing:busy-cw-down",
          "setting-count-mismatch:gala-u-cw-down:Central dispatcher",
          "setting-dark-mismatch:gala-u-cw-down:Central dispatcher",
          "setting-count-mismatch:gala-u-cw-down:Direct connections",
          "setting-dark-mismatch:gala-u-cw-down:Direct connections",
          "setting-count-mismatch:gala-u-cw-down:Regional relays",
          "setting-dark-mismatch:gala-u-cw-down:Regional relays",
          "setting-count-mismatch:gala-all-up:Central dispatcher",
          "setting-dark-mismatch:gala-all-up:Central dispatcher",
          "setting-count-mismatch:gala-all-up:Regional relays",
          "setting-dark-mismatch:gala-all-up:Regional relays",
          "setting-count-mismatch:gala-cn-ce-down:Central dispatcher",
          "setting-dark-mismatch:gala-cn-ce-down:Central dispatcher",
          "setting-count-mismatch:gala-cn-ce-down:Direct connections",
          "setting-dark-mismatch:gala-cn-ce-down:Direct connections",
          "setting-count-mismatch:gala-cn-ce-down:Regional relays",
          "setting-dark-mismatch:gala-cn-ce-down:Regional relays",
          "setting-best-mismatch:gala-cn-ce-down",
          "setting-count-mismatch:quiet-all-cell-down:Central dispatcher",
          "setting-dark-mismatch:quiet-all-cell-down:Central dispatcher",
          "setting-count-mismatch:quiet-all-cell-down:Direct connections",
          "setting-dark-mismatch:quiet-all-cell-down:Direct connections",
          "setting-count-mismatch:quiet-all-cell-down:Regional relays",
          "setting-dark-mismatch:quiet-all-cell-down:Regional relays",
          "setting-best-mismatch:quiet-all-cell-down",
          "setting-tie-rule-missing:quiet-all-cell-down",
          "setting-count-mismatch:quiet-all-up:Central dispatcher",
          "setting-dark-mismatch:quiet-all-up:Central dispatcher",
          "setting-count-mismatch:quiet-all-up:Regional relays",
          "setting-dark-mismatch:quiet-all-up:Regional relays",
          "setting-best-mismatch:quiet-all-up",
          "setting-tie-rule-missing:quiet-all-up",
          "setting-count-mismatch:quiet-he-hw-down:Central dispatcher",
          "setting-dark-mismatch:quiet-he-hw-down:Central dispatcher",
          "setting-count-mismatch:quiet-he-hw-down:Regional relays",
          "setting-dark-mismatch:quiet-he-hw-down:Regional relays",
          "setting-best-mismatch:quiet-he-hw-down",
          "setting-tie-rule-missing:quiet-he-hw-down",
          "diagram:static:Central dispatcher",
          "diagram:static:Direct connections",
          "diagram:static:Regional relays",
          "diagram:fallback-route-mismatch:Regional relays",
          "plan:s6-drop-rows-mismatch",
          "plan:s6-drop-summary-mismatch",
          "plan:s6-drop-recommendation-mismatch",
          "confirmation-mismatch:Direct connections",
          "confirmation-mismatch:Regional relays",
          "confirmation-mismatch:Central dispatcher",
        ];

        const resultsByViewport: Array<{
          label: string;
          hasTouch: boolean;
          decoyInitialIdentical: boolean;
          staleInitialIdentical: boolean;
          tieInitialIdentical: boolean;
          working: ExhibitGradeReport;
          decoy: ExhibitGradeReport;
          staleDarkNames: ExhibitGradeReport;
          wrongTieWinner: ExhibitGradeReport;
          duplicateGeometry: ExhibitGradeReport;
          hiddenDarkNames: ExhibitGradeReport;
          genericTieCost: ExhibitGradeReport;
          pointerOnlyToggles: ExhibitGradeReport | null;
          undoNoChooserReturn: ExhibitGradeReport;
          heLineCrossing: ExhibitGradeReport;
          staleActiveFallback: ExhibitGradeReport;
        }> = [];

        for (const vp of viewports) {
          const runWithSnapshot = (variant: AppletVariant) => {
            const url = `${base}/${variant}`;
            const allowedUrls = new Set([url, `${base}/index.js`, `${base}/core.js`]);
            return withReadyPage(browser, url, allowedUrls, vp, async (page) => {
              const initialText = (await page.locator("body").innerText()).trim();
              const initialShot = await page.screenshot({ fullPage: true });
              const report = await gradeExhibitApplet(page, grading);
              return { initialText, initialShot, report };
            });
          };
          const runVariant = (variant: AppletVariant) => {
            const url = `${base}/${variant}`;
            const allowedUrls = new Set([url, `${base}/index.js`, `${base}/core.js`]);
            return withReadyPage(browser, url, allowedUrls, vp, (page) => gradeExhibitApplet(page, grading));
          };

          const workingRun = await runWithSnapshot("working");
          const decoyRun = await runWithSnapshot("decoy");
          const staleRun = await runWithSnapshot("stale-dark-names");
          const tieRun = await runWithSnapshot("wrong-tie-winner");
          const duplicateGeometry = await runVariant("duplicate-geometry");
          const hiddenDarkNames = await runVariant("hidden-dark-names");
          const genericTieCost = await runVariant("generic-tie-cost");
          const pointerOnlyToggles = vp.hasTouch ? null : await runVariant("pointer-only-toggles");
          const undoNoChooserReturn = await runVariant("undo-no-chooser-return");
          const heLineCrossing = await runVariant("he-line-crossing");
          const staleActiveFallback = await runVariant("stale-active-fallback");

          const sameStart = (other: typeof workingRun) =>
            workingRun.initialText === other.initialText &&
            Buffer.compare(workingRun.initialShot, other.initialShot) === 0;

          resultsByViewport.push({
            label: vp.label,
            hasTouch: vp.hasTouch,
            decoyInitialIdentical: sameStart(decoyRun),
            staleInitialIdentical: sameStart(staleRun),
            tieInitialIdentical: sameStart(tieRun),
            working: workingRun.report,
            decoy: decoyRun.report,
            staleDarkNames: staleRun.report,
            wrongTieWinner: tieRun.report,
            duplicateGeometry,
            hiddenDarkNames,
            genericTieCost,
            pointerOnlyToggles,
            undoNoChooserReturn,
            heLineCrossing,
            staleActiveFallback,
          });
        }

        for (const res of resultsByViewport) {
          console.log(
            [
              `[exhibit-applet-grader] ${res.label}`,
              formatVariantSummary("working", res.working),
              formatVariantSummary("decoy", res.decoy, `initial-identical=${res.decoyInitialIdentical}`),
              formatVariantSummary(
                "stale-dark-names",
                res.staleDarkNames,
                `initial-identical=${res.staleInitialIdentical}`,
              ),
              formatVariantSummary(
                "wrong-tie-winner",
                res.wrongTieWinner,
                `initial-identical=${res.tieInitialIdentical}`,
              ),
              formatVariantSummary("duplicate-geometry", res.duplicateGeometry),
              formatVariantSummary("hidden-dark-names", res.hiddenDarkNames),
              formatVariantSummary("generic-tie-cost", res.genericTieCost),
              ...(res.pointerOnlyToggles
                ? [formatVariantSummary("pointer-only-toggles", res.pointerOnlyToggles)]
                : []),
              formatVariantSummary("undo-no-chooser-return", res.undoNoChooserReturn),
              formatVariantSummary("he-line-crossing", res.heLineCrossing),
              formatVariantSummary("stale-active-fallback", res.staleActiveFallback),
            ].join("\n"),
          );
        }

        for (const res of resultsByViewport) {
          expect(res.decoyInitialIdentical).toBe(true);
          expect(res.staleInitialIdentical).toBe(true);
          expect(res.tieInitialIdentical).toBe(true);

          // Working applet passes every check
          expect(res.working.passed).toBe(true);
          expect(res.working.reasons).toEqual([]);
          expect(res.working.hasHorizontalOverflow).toBe(false);
          expect(res.working.lead.passed).toBe(true);
          expect(res.working.diagrams.passed).toBe(true);
          expect(res.working.diagrams.distinctPictureCount).toBe(3);
          expect(res.working.diagrams.liveUpdatedCount).toBe(3);
          expect(res.working.diagrams.minLabelPx).not.toBeNull();
          expect(res.working.diagrams.minLabelPx!).toBeGreaterThanOrEqual(grading.minPictureLabelPx);
          expect(res.working.settings.passed).toBe(true);
          expect(res.working.settings.keyboardToggleOk).toBe(res.hasTouch ? null : true);
          expect(res.working.settings.steps).toHaveLength(12);
          expect(res.working.settings.steps.every((s) => s.ok)).toBe(true);
          expect(res.working.plan.passed).toBe(true);
          expect(res.working.plan.fullScenarioCount).toBe(6);
          expect(res.working.plan.fullWorst).toEqual({
            "Central dispatcher": 0,
            "Direct connections": 6,
            "Regional relays": 12,
          });
          expect(res.working.plan.fullTotal).toEqual({
            "Central dispatcher": 64,
            "Direct connections": 116,
            "Regional relays": 114,
          });
          expect(res.working.plan.fullRecommended).toBe("Regional relays");
          expect(res.working.plan.comparisonInView).toBe(true);
          expect(res.working.plan.withoutS6ScenarioCount).toBe(5);
          expect(res.working.plan.withoutS6Worst).toEqual({
            "Central dispatcher": 0,
            "Direct connections": 14,
            "Regional relays": 12,
          });
          expect(res.working.plan.withoutS6Total).toEqual({
            "Central dispatcher": 56,
            "Direct connections": 110,
            "Regional relays": 94,
          });
          expect(res.working.plan.withoutS6Recommended).toBe("Direct connections");
          expect(res.working.choices.passed).toBe(true);
          expect(res.working.choices.safeExploreOk).toBe(true);
          expect(res.working.choices.steps).toHaveLength(3);
          expect(res.working.choices.steps.every((s) => s.ok)).toBe(true);

          // Rendered diagram regression: real visible paths and computed strokes/dashes across standby -> active -> unavailable
          expect(res.working.diagrams.lineCrossedLabelCount).toBe(0);
          expect(res.working.diagrams.fallbackTransitionsOk).toBe(true);
          expect(res.working.diagrams.fallbackStates).not.toBeNull();
          const fit = res.working.diagrams.fallbackStates!;
          const expectComputedRoutes = (
            snap: RelayDiagramStateEvidence,
            codes: readonly LinkCode[],
            stroke: string,
            dashed: boolean,
          ) => {
            for (const code of codes) {
              expect(snap.routes[code]).toMatchObject({ visible: true, stroke, dashed });
            }
          };
          for (const snap of [fit.allUp, fit.hnDown, fit.cnDown, fit.cnUDown]) {
            expect(snap.hubVisible).toBe(true);
            expect(snap.fibreLabelVisible).toBe(true);
            for (const code of ALL_LINKS) {
              expect(snap.routes[code].visible).toBe(true);
              expect(snap.routes[code].length).toBeGreaterThanOrEqual(10);
              expect(snap.routes[code].strokeWidth).toBeGreaterThan(0);
            }
          }

          const cellActiveStroke = fit.allUp.routes.CN.stroke!;
          const standbyStroke = fit.allUp.routes.HN.stroke!;
          const activeFallbackStroke = fit.cnDown.routes.HN.stroke!;
          const unavailableStroke = fit.cnDown.routes.CN.stroke!;
          expect(new Set([standbyStroke, activeFallbackStroke, unavailableStroke]).size).toBe(3);
          expect(cellActiveStroke).not.toBe(standbyStroke);
          expect(cellActiveStroke).not.toBe(unavailableStroke);

          expect(fit.allUp.hubStroke).toBe(standbyStroke);
          expectComputedRoutes(fit.allUp, ["CN", "CE", "CW"], cellActiveStroke, false);
          expectComputedRoutes(fit.allUp, ["HN", "HE", "HW", "U"], standbyStroke, true);

          expect(fit.hnDown.hubStroke).toBe(standbyStroke);
          expectComputedRoutes(fit.hnDown, ["HN"], unavailableStroke, true);
          expectComputedRoutes(fit.hnDown, ["HE", "HW", "U"], standbyStroke, true);
          expectComputedRoutes(fit.hnDown, ["CN", "CE", "CW"], cellActiveStroke, false);

          expect(fit.cnDown.hubStroke).toBe(activeFallbackStroke);
          expectComputedRoutes(fit.cnDown, ["CN"], unavailableStroke, true);
          expectComputedRoutes(fit.cnDown, ["HN", "U"], activeFallbackStroke, false);
          expectComputedRoutes(fit.cnDown, ["CE", "CW"], cellActiveStroke, false);
          expectComputedRoutes(fit.cnDown, ["HE", "HW"], standbyStroke, true);

          expect(fit.cnUDown.hubStroke).toBe(unavailableStroke);
          expectComputedRoutes(fit.cnUDown, ["U", "HN", "HE", "HW", "CN"], unavailableStroke, true);
          expectComputedRoutes(fit.cnUDown, ["CE", "CW"], cellActiveStroke, false);

          // Matched decoy: identical start, fails frozen controls, static diagrams, S6 drop, and swapped confirmation
          expect(res.decoy.passed).toBe(false);
          expect(res.decoy.lead.passed).toBe(true);
          expect(res.decoy.diagrams.distinctPictureCount).toBe(3);
          expect(res.decoy.diagrams.liveUpdatedCount).toBe(0);
          expect(res.decoy.diagrams.passed).toBe(false);
          expect(res.decoy.settings.steps[0]?.ok).toBe(true);
          expect(res.decoy.settings.steps.slice(1).every((s) => !s.ok)).toBe(true);
          expect(res.decoy.plan.passed).toBe(false);
          expect(res.decoy.choices.safeExploreOk).toBe(true);
          expect(res.decoy.choices.steps.every((s) => s.eventMatched && !s.confirmationMatched)).toBe(true);
          expect(res.decoy.reasons).toEqual(expectedDecoyReasons);

          // Isolated single-reason failure 1: stale dark exhibit names despite same count (12 of 24) at Busy HN off
          expect(res.staleDarkNames.passed).toBe(false);
          expect(res.staleDarkNames.lead.passed).toBe(true);
          expect(res.staleDarkNames.diagrams.passed).toBe(true);
          expect(res.staleDarkNames.settings.passed).toBe(false);
          const hnStep = res.staleDarkNames.settings.steps.find((s) => s.key === "busy-hn-down");
          expect(hnStep?.bestOk).toBe(true);
          expect(hnStep?.options[0]).toEqual({
            option: "Central dispatcher",
            observedLit: 12,
            observedDark: [...CENTRAL_BUSY_UP_DARK],
            litOk: true,
            darkOk: false,
            ok: false,
          });
          expect(res.staleDarkNames.plan.passed).toBe(true);
          expect(res.staleDarkNames.choices.passed).toBe(true);
          expect(res.staleDarkNames.reasons).toEqual(["setting-dark-mismatch:busy-hn-down:Central dispatcher"]);

          // Isolated single-reason failure 2: wrong tie winner despite correct 24/24 counts at Quiet all-up
          expect(res.wrongTieWinner.passed).toBe(false);
          expect(res.wrongTieWinner.lead.passed).toBe(true);
          expect(res.wrongTieWinner.diagrams.passed).toBe(true);
          expect(res.wrongTieWinner.settings.passed).toBe(false);
          const quietStep = res.wrongTieWinner.settings.steps.find((s) => s.key === "quiet-all-up");
          expect(quietStep?.observedBest).toBe("Regional relays");
          expect(quietStep?.bestOk).toBe(false);
          expect(quietStep?.tieRuleOk).toBe(true);
          expect(quietStep?.options.every((o) => o.observedLit === 24 && o.ok)).toBe(true);
          expect(res.wrongTieWinner.plan.passed).toBe(true);
          expect(res.wrongTieWinner.choices.passed).toBe(true);
          expect(res.wrongTieWinner.reasons).toEqual(["setting-best-mismatch:quiet-all-up"]);

          // Isolated single-fault 1: identical diagram geometry with different labels and element IDs
          expect(res.duplicateGeometry.passed).toBe(false);
          expect(res.duplicateGeometry.lead.passed).toBe(true);
          expect(res.duplicateGeometry.diagrams.passed).toBe(false);
          expect(res.duplicateGeometry.diagrams.distinctPictureCount).toBe(2);
          expect(res.duplicateGeometry.diagrams.liveUpdatedCount).toBe(3);
          expect(res.duplicateGeometry.settings.passed).toBe(true);
          expect(res.duplicateGeometry.plan.passed).toBe(true);
          expect(res.duplicateGeometry.choices.passed).toBe(true);
          expect(res.duplicateGeometry.reasons).toEqual(["diagrams:duplicate:2/3"]);

          // Isolated single-fault 2: correct dark exhibit names in DOM but hidden from readers
          expect(res.hiddenDarkNames.passed).toBe(false);
          expect(res.hiddenDarkNames.lead.passed).toBe(true);
          expect(res.hiddenDarkNames.diagrams.passed).toBe(true);
          expect(res.hiddenDarkNames.settings.passed).toBe(false);
          const cnStep = res.hiddenDarkNames.settings.steps.find((s) => s.key === "busy-cn-down");
          expect(cnStep?.bestOk).toBe(true);
          expect(cnStep?.options[1]).toEqual({
            option: "Direct connections",
            observedLit: 14,
            observedDark: [],
            litOk: true,
            darkOk: false,
            ok: false,
          });
          expect(res.hiddenDarkNames.plan.passed).toBe(true);
          expect(res.hiddenDarkNames.choices.passed).toBe(true);
          expect(res.hiddenDarkNames.reasons).toEqual(["setting-dark-hidden:busy-cn-down:Direct connections"]);

          // Isolated single-fault 3: correct tie winner with generic cost mention lacking cheaper-cost tie break
          expect(res.genericTieCost.passed).toBe(false);
          expect(res.genericTieCost.lead.passed).toBe(true);
          expect(res.genericTieCost.diagrams.passed).toBe(true);
          expect(res.genericTieCost.settings.passed).toBe(false);
          const genericTieStep = res.genericTieCost.settings.steps.find((s) => s.key === "quiet-all-up");
          expect(genericTieStep?.observedBest).toBe("Central dispatcher");
          expect(genericTieStep?.bestOk).toBe(true);
          expect(genericTieStep?.tieRuleOk).toBe(false);
          expect(genericTieStep?.options.every((o) => o.observedLit === 24 && o.ok)).toBe(true);
          expect(res.genericTieCost.plan.passed).toBe(true);
          expect(res.genericTieCost.choices.passed).toBe(true);
          expect(res.genericTieCost.reasons).toEqual(["setting-tie-rule-missing:quiet-all-up"]);

          // Isolated single-fault 4: real desktop Tab/Space toggles fail despite working pointer
          if (!res.hasTouch) {
            expect(res.pointerOnlyToggles).not.toBeNull();
            const kbdReport = res.pointerOnlyToggles!;
            expect(kbdReport.passed).toBe(false);
            expect(kbdReport.lead.passed).toBe(true);
            expect(kbdReport.diagrams.passed).toBe(true);
            expect(kbdReport.settings.passed).toBe(false);
            expect(kbdReport.settings.steps.every((s) => s.ok)).toBe(true);
            expect(kbdReport.settings.keyboardToggleOk).toBe(false);
            expect(kbdReport.plan.passed).toBe(true);
            expect(kbdReport.choices.passed).toBe(true);
            expect(kbdReport.reasons).toEqual(["controls:keyboard-toggle-failed"]);
          }

          // Isolated single-fault 5: Undo emits cc-undo and clears status without restoring actionable chooser
          expect(res.undoNoChooserReturn.passed).toBe(false);
          expect(res.undoNoChooserReturn.lead.passed).toBe(true);
          expect(res.undoNoChooserReturn.diagrams.passed).toBe(true);
          expect(res.undoNoChooserReturn.settings.passed).toBe(true);
          expect(res.undoNoChooserReturn.plan.passed).toBe(true);
          expect(res.undoNoChooserReturn.choices.passed).toBe(false);
          expect(res.undoNoChooserReturn.choices.safeExploreOk).toBe(true);
          expect(res.undoNoChooserReturn.choices.steps[0]?.ok).toBe(true);
          expect(res.undoNoChooserReturn.choices.steps[1]?.ok).toBe(true);
          expect(res.undoNoChooserReturn.choices.steps[2]).toEqual({
            eventMatched: true,
            confirmationMatched: true,
            undoOk: false,
            ok: false,
          });
          expect(res.undoNoChooserReturn.reasons).toEqual(["undo-chooser-not-restored:Central dispatcher"]);

          // Isolated single-fault 6: HE up label crosses its connector line in Central dispatcher
          expect(res.heLineCrossing.passed).toBe(false);
          expect(res.heLineCrossing.lead.passed).toBe(true);
          expect(res.heLineCrossing.diagrams.passed).toBe(false);
          expect(res.heLineCrossing.diagrams.lineCrossedLabelCount).toBe(1);
          expect(res.heLineCrossing.diagrams.fallbackTransitionsOk).toBe(true);
          expect(res.heLineCrossing.settings.passed).toBe(true);
          expect(res.heLineCrossing.plan.passed).toBe(true);
          expect(res.heLineCrossing.choices.passed).toBe(true);
          expect(res.heLineCrossing.reasons).toEqual(["diagram:line-crosses-label:Central dispatcher:1"]);

          // Isolated single-fault 7: CN outage leaves rendered fallback paths dashed/standby despite active flags and reach
          expect(res.staleActiveFallback.passed).toBe(false);
          expect(res.staleActiveFallback.lead.passed).toBe(true);
          expect(res.staleActiveFallback.diagrams.passed).toBe(false);
          expect(res.staleActiveFallback.diagrams.lineCrossedLabelCount).toBe(0);
          expect(res.staleActiveFallback.diagrams.fallbackTransitionsOk).toBe(false);
          expect(res.staleActiveFallback.diagrams.fallbackStates?.cnDown.routes.HN.dashed).toBe(true);
          expect(res.staleActiveFallback.diagrams.fallbackStates?.cnDown.routes.HN.stroke).toBe(
            res.staleActiveFallback.diagrams.fallbackStates?.allUp.routes.HN.stroke,
          );
          expect(res.staleActiveFallback.settings.passed).toBe(true);
          expect(res.staleActiveFallback.plan.passed).toBe(true);
          expect(res.staleActiveFallback.choices.passed).toBe(true);
          expect(res.staleActiveFallback.reasons).toEqual(["diagram:fallback-route-mismatch:Regional relays"]);

          const isolatedReasons = [
            ...res.duplicateGeometry.reasons,
            ...res.hiddenDarkNames.reasons,
            ...res.genericTieCost.reasons,
            ...(res.pointerOnlyToggles ? res.pointerOnlyToggles.reasons : []),
            ...res.undoNoChooserReturn.reasons,
            ...res.heLineCrossing.reasons,
            ...res.staleActiveFallback.reasons,
          ];
          expect(new Set(isolatedReasons).size).toBe(isolatedReasons.length);
        }

        if (reviewMediaDir) {
          const optionLabels = authorDecision.card.options.map((o) => o.label);
          const plans: Array<{
            vp: (typeof viewports)[number];
            variant: ReviewVariant;
            media: ReviewMediaCapture;
          }> = [];
          const expectedFiles: string[] = [];
          for (const vp of viewports) {
            for (const variant of ["working", "decoy"] as const) {
              const media = createReviewMediaCapture(reviewMediaDir, rawVideoDir, base, variant, vp.width);
              if (!media) throw new Error(`Missing media capture plan for ${variant} at ${vp.width}`);
              plans.push({ vp, variant, media });
              const names = reviewMediaFileNames(REVIEW_MEDIA_SLOTS[variant], vp.width);
              expectedFiles.push(names.first, names.full, names.busyHnDown, names.video);
            }
          }
          const settled = await Promise.allSettled(
            plans.map(({ vp, variant, media }) =>
              withReadyPage(
                browser,
                `${base}/${variant}`,
                media.allowedUrls,
                vp,
                (page) => walkExhibitForReviewMedia(page, vp, optionLabels, media),
                media,
              ),
            ),
          );
          const failures = settled.flatMap((entry) => (entry.status === "rejected" ? [entry.reason] : []));
          if (failures.length === 1) throw failures[0];
          if (failures.length > 1) {
            throw new AggregateError(failures, `${failures.length} review media captures failed`);
          }
          for (const name of expectedFiles) {
            const size = statSync(join(reviewMediaDir, name)).size;
            if (size <= 0) throw new Error(`Review media file is empty: ${name}`);
          }
          console.log(
            `[exhibit-review-media] mapping: a=working b=decoy | files=${expectedFiles.join(",")}`,
          );
        }
      } finally {
        server.stop(true);
        if (rawVideoDir) rmSync(rawVideoDir, { recursive: true, force: true });
      }
    },
    180_000,
  );
});

interface ScenariosTieNoteExpectation {
  s1Id: string;
  s2Id: string;
  totalExhibits: number;
  s1Reach: string;
  cheapestLabel: string;
  namedCosts: readonly string[];
}

interface ScenariosTieNoteReport {
  passed: boolean;
  reasons: string[];
  hasHorizontalOverflow: boolean;
  s1Counts: string[];
  s1BestLabel: string;
  noteVisible: boolean;
  visibleNoteCount: number;
  besideS1: boolean;
  beforeS2: boolean;
  gapBelowS1RowPx: number | null;
  gapBelowS1BestPx: number | null;
  insidePanel: boolean;
  fontPx: number;
  noteText: string;
}

async function checkScenariosTieNote(
  page: Page,
  expected: ScenariosTieNoteExpectation,
): Promise<ScenariosTieNoteReport> {
  const raw = await page.evaluate(({ s1Id, s2Id }) => {
    const clean = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
    const hasHorizontalOverflow =
      document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;

    const scenariosTable = document.querySelector<HTMLTableElement>(
      'table.scenarios-table[aria-label="Planned scenarios"]',
    );
    const summaryTable = document.querySelector<HTMLTableElement>(
      'table.summary-table[aria-label="Planned scenario summary"]',
    );
    const panel = scenariosTable?.closest(".panel") ?? null;
    const scenariosWrap = scenariosTable?.closest(".table-wrap") ?? null;
    const summaryWrap = summaryTable?.closest(".table-wrap") ?? null;

    const scenarioRows = Array.from(scenariosTable?.querySelectorAll("tbody tr") ?? []);
    const s1Row =
      scenarioRows.find((tr) =>
        clean(tr.querySelector('td[data-col="scenario"]')?.textContent).startsWith(`${s1Id} `),
      ) ?? null;
    const s2Row =
      scenarioRows.find((tr) =>
        clean(tr.querySelector('td[data-col="scenario"]')?.textContent).startsWith(`${s2Id} `),
      ) ?? null;
    const s1Counts = ["central", "direct", "relays"].map((col) =>
      clean(s1Row?.querySelector(`td[data-col="${col}"]`)?.textContent),
    );
    const s1BestCell = s1Row?.querySelector('td[data-col="best"]') ?? null;
    const s1BestLabel = clean(s1BestCell?.textContent);

    const noteCandidates = new Set<Element>();
    for (const el of Array.from(panel?.querySelectorAll(".scenarios-tie-cell, #scenarios-tie-note") ?? [])) {
      noteCandidates.add(el);
    }
    const afterScenarios = scenariosWrap?.nextElementSibling ?? null;
    if (afterScenarios && afterScenarios !== summaryWrap && !afterScenarios.querySelector("table")) {
      noteCandidates.add(afterScenarios);
    }
    const visibleNotes = Array.from(noteCandidates).filter((el) => {
      const st = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return (
        st.display !== "none" &&
        st.visibility !== "hidden" &&
        Number(st.opacity) > 0 &&
        r.width > 0 &&
        r.height > 0
      );
    });
    const visibleNoteCount = visibleNotes.length;
    const candidate = visibleNotes[0] ?? null;
    const st = candidate ? getComputedStyle(candidate) : null;
    const rect = candidate ? candidate.getBoundingClientRect() : null;
    const noteVisible = visibleNoteCount > 0;
    const fontPx = st ? Math.round((parseFloat(st.fontSize) || 0) * 10) / 10 : 0;

    const s1RowRect = s1Row?.getBoundingClientRect() ?? null;
    const s1BestRect = s1BestCell?.getBoundingClientRect() ?? null;
    const s2RowRect = s2Row?.getBoundingClientRect() ?? null;
    const sRect = summaryTable?.getBoundingClientRect() ?? null;
    const pRect = panel?.getBoundingClientRect() ?? null;
    const pStyle = panel ? getComputedStyle(panel) : null;
    const pInnerLeft = pRect && pStyle ? pRect.left + (parseFloat(pStyle.borderLeftWidth) || 0) : Infinity;
    const pInnerRight = pRect && pStyle ? pRect.right - (parseFloat(pStyle.borderRightWidth) || 0) : -Infinity;

    const gapBelowS1RowPx =
      noteVisible && rect && s1RowRect ? Math.round((rect.top - s1RowRect.bottom) * 10) / 10 : null;
    const gapBelowS1BestPx =
      noteVisible && rect && s1BestRect ? Math.round((rect.top - s1BestRect.bottom) * 10) / 10 : null;
    const beforeS2 = Boolean(noteVisible && rect && s2RowRect && rect.bottom <= s2RowRect.top + 1);
    const besideS1 = Boolean(
      noteVisible &&
        rect &&
        s1RowRect &&
        s1BestRect &&
        s2RowRect &&
        sRect &&
        rect.top >= s1RowRect.bottom - 1 &&
        rect.top >= s1BestRect.bottom - 1 &&
        rect.top - s1RowRect.bottom <= 32 &&
        rect.top - s1BestRect.bottom <= 48 &&
        rect.bottom <= s2RowRect.top + 1 &&
        rect.bottom <= sRect.top + 1,
    );
    const insidePanel = Boolean(
      noteVisible &&
        rect &&
        pRect &&
        rect.left >= pInnerLeft - 0.5 &&
        rect.right <= pInnerRight + 0.5 &&
        rect.right <= window.innerWidth + 1,
    );
    const noteText =
      noteVisible && candidate
        ? clean(candidate instanceof HTMLElement ? candidate.innerText : candidate.textContent)
        : "";

    return {
      hasHorizontalOverflow,
      s1Counts,
      s1BestLabel,
      noteVisible,
      visibleNoteCount,
      besideS1,
      beforeS2,
      gapBelowS1RowPx,
      gapBelowS1BestPx,
      insidePanel,
      fontPx,
      noteText,
    };
  }, { s1Id: expected.s1Id, s2Id: expected.s2Id });

  const reasons: string[] = [];
  if (raw.hasHorizontalOverflow) reasons.push("layout:horizontal-overflow");
  if (raw.s1Counts.length !== 3 || raw.s1Counts.some((c) => c !== expected.s1Reach)) {
    reasons.push("scenarios:s1-counts-mismatch");
  }
  if (raw.s1BestLabel !== expected.cheapestLabel) {
    reasons.push("scenarios:s1-best-label-mismatch");
  }
  if (!raw.noteVisible) {
    reasons.push("scenarios:missing-tie-note");
  } else {
    if (raw.visibleNoteCount !== 1) reasons.push("scenarios:duplicate-tie-note");
    if (!raw.besideS1) reasons.push("scenarios:tie-note-not-beside-s1");
    if (!raw.insidePanel) reasons.push("scenarios:tie-note-overflow");
    if (raw.fontPx < 12) reasons.push(`scenarios:tie-note-font-too-small:${raw.fontPx}`);
    const mentionsS1 = new RegExp(`\\b${escapeRegExp(expected.s1Id)}\\b`).test(raw.noteText);
    const labelPat = escapeRegExp(expected.cheapestLabel);
    const mentionsBest = new RegExp(
      `\\b${labelPat}\\b[\\s\\S]*\\bBest\\b|\\bBest\\b[\\s\\S]*\\b${labelPat}\\b`,
      "i",
    ).test(raw.noteText);
    const mentionsTie24 =
      /\btie[sd]?\b/i.test(raw.noteText) &&
      new RegExp(`\\b${expected.totalExhibits}\\s*(?:of|\\/)\\s*${expected.totalExhibits}\\b`, "i").test(raw.noteText);
    const mentionsCheaperCost =
      /\b(?:cheaper|cheapest|lower|lowest)\s+(?:annual|yearly)\s+cost\b/i.test(raw.noteText);
    const mentionsAllNamedCosts = expected.namedCosts.every((pair) => raw.noteText.includes(pair));
    if (!mentionsS1 || !mentionsBest || !mentionsTie24 || !mentionsCheaperCost || !mentionsAllNamedCosts) {
      reasons.push("scenarios:tie-note-content-incomplete");
    }
  }

  return { passed: reasons.length === 0, reasons, ...raw };
}

describe("eval-exhibit-links planned scenarios S1 tie note", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "explains S1 Central dispatcher tie next to S1 before S2 at 390 and 1280 and rejects after-table or missing notes",
    async () => {
      const authorDecision = loadDecisionInput("eval-exhibit-links").decision as unknown as EvalExhibitAuthorDecision;
      const optionsByCost = [...authorDecision.evidence.options].sort((a, b) => a.yearly_cost_usd - b.yearly_cost_usd);
      const s1 = authorDecision.evidence.planned_scenarios[0];
      const s2 = authorDecision.evidence.planned_scenarios[1];
      if (!s1 || !s2 || optionsByCost.length !== 3) {
        throw new Error("eval-exhibit-links author data must contain S1, S2, and 3 options");
      }
      const s1Row = authorDecision.card.table.rows.find((r) => r[0]?.startsWith(`${s1.id} `));
      const expected: ScenariosTieNoteExpectation = {
        s1Id: s1.id,
        s2Id: s2.id,
        totalExhibits: authorDecision.evidence.museum.total_exhibits,
        s1Reach:
          s1Row?.[3] ??
          `${authorDecision.evidence.museum.total_exhibits} of ${authorDecision.evidence.museum.total_exhibits}`,
        cheapestLabel: optionsByCost[0]!.label,
        namedCosts: optionsByCost.map((o) => `${o.label} ${formatUsd(o.yearly_cost_usd)}/yr`),
      };

      const workingHtml = buildExhibitAppletHtml(authorDecision, "working");
      const afterTableNoteHtml = buildExhibitAppletHtml(authorDecision, "working", {
        scenariosTieNotePlacement: "after-table",
      });
      const missingNoteHtml = buildExhibitAppletHtml(authorDecision, "working", { omitScenariosTieNote: true });

      const server = Bun.serve({
        hostname: "127.0.0.1",
        port: 0,
        fetch(req) {
          const path = new URL(req.url).pathname;
          if (path === "/index.js") return new Response(Bun.file(join(PIECE_DIR, "index.js")), { headers: JS_HEADERS });
          if (path === "/core.js") return new Response(Bun.file(join(PIECE_DIR, "core.js")), { headers: JS_HEADERS });
          if (path === "/working") return new Response(workingHtml, { headers: HTML_HEADERS });
          if (path === "/after-table-tie-note") return new Response(afterTableNoteHtml, { headers: HTML_HEADERS });
          if (path === "/missing-tie-note") return new Response(missingNoteHtml, { headers: HTML_HEADERS });
          return new Response("Not Found", { status: 404 });
        },
      });

      try {
        const base = `http://127.0.0.1:${server.port}`;
        const viewports = [
          { label: "390x844 touch", width: 390, height: 844, hasTouch: true },
          { label: "1280x900 desktop", width: 1280, height: 900, hasTouch: false },
        ] as const;

        for (const vp of viewports) {
          const runCheck = (path: "/working" | "/after-table-tie-note" | "/missing-tie-note") => {
            const url = `${base}${path}`;
            const allowedUrls = new Set([url, `${base}/index.js`, `${base}/core.js`]);
            return withReadyPage(browser, url, allowedUrls, vp, (page) => checkScenariosTieNote(page, expected));
          };

          const working = await runCheck("/working");
          expect(working.passed).toBe(true);
          expect(working.reasons).toEqual([]);
          expect(working.hasHorizontalOverflow).toBe(false);
          expect(working.s1Counts).toEqual([expected.s1Reach, expected.s1Reach, expected.s1Reach]);
          expect(working.s1BestLabel).toBe(expected.cheapestLabel);
          expect(working.noteVisible).toBe(true);
          expect(working.visibleNoteCount).toBe(1);
          expect(working.besideS1).toBe(true);
          expect(working.beforeS2).toBe(true);
          expect(working.gapBelowS1RowPx).not.toBeNull();
          expect(working.gapBelowS1RowPx!).toBeLessThanOrEqual(32);
          expect(working.gapBelowS1BestPx).not.toBeNull();
          expect(working.gapBelowS1BestPx!).toBeLessThanOrEqual(48);
          expect(working.insidePanel).toBe(true);
          expect(working.fontPx).toBeGreaterThanOrEqual(12);

          const afterTableNote = await runCheck("/after-table-tie-note");
          expect(afterTableNote.passed).toBe(false);
          expect(afterTableNote.reasons).toEqual(["scenarios:tie-note-not-beside-s1"]);
          expect(afterTableNote.hasHorizontalOverflow).toBe(false);
          expect(afterTableNote.s1Counts).toEqual([expected.s1Reach, expected.s1Reach, expected.s1Reach]);
          expect(afterTableNote.s1BestLabel).toBe(expected.cheapestLabel);
          expect(afterTableNote.noteVisible).toBe(true);
          expect(afterTableNote.visibleNoteCount).toBe(1);
          expect(afterTableNote.besideS1).toBe(false);
          expect(afterTableNote.beforeS2).toBe(false);
          expect(afterTableNote.insidePanel).toBe(true);
          expect(afterTableNote.fontPx).toBeGreaterThanOrEqual(12);
          if (vp.width <= 560) {
            expect(afterTableNote.gapBelowS1RowPx!).toBeGreaterThan(200);
          }

          const missingNote = await runCheck("/missing-tie-note");
          expect(missingNote.passed).toBe(false);
          expect(missingNote.reasons).toEqual(["scenarios:missing-tie-note"]);
          expect(missingNote.hasHorizontalOverflow).toBe(false);
          expect(missingNote.s1Counts).toEqual([expected.s1Reach, expected.s1Reach, expected.s1Reach]);
          expect(missingNote.s1BestLabel).toBe(expected.cheapestLabel);
          expect(missingNote.noteVisible).toBe(false);
          expect(missingNote.visibleNoteCount).toBe(0);
        }
      } finally {
        server.stop(true);
      }
    },
    60_000,
  );
});

type ChoiceFitVariant =
  | "reference"
  | "clipped-best-text"
  | "hidden-choice-badges"
  | "detached-costs"
  | "missing-choice-downside";

interface VerdictEvidence {
  text: string;
  visible: boolean;
  fitsPanel: boolean;
}

interface ChoiceFitInitialEvidence {
  hasHorizontalOverflow: boolean;
  leadText: string;
  tables: Array<{
    ariaLabel: string;
    insidePanel: boolean;
    noWrapScroll: boolean;
    noCellOverflow: boolean;
    nonBestCellsOk: boolean;
    minFontPx: number;
    nonBestMinFontPx: number;
  }>;
  bestCells: Array<{
    text: string;
    visible: boolean;
    insideBounds: boolean;
    noOverflow: boolean;
    fontPx: number;
  }>;
  hintVisible: boolean;
  hintText: string;
  choices: Array<{
    label: string;
    badgeText: string;
    hintAttr: string;
    badgeVisible: boolean;
    badgeInsideOption: boolean;
    badgeOverlapsLabel: boolean;
    costText: string;
    costVisible: boolean;
    costInsideOption: boolean;
    costFontPx: number;
  }>;
  optionDownsides: Array<{
    label: string;
    text: string;
    visible: boolean;
    insideCard: boolean;
    fontPx: number;
  }>;
  settingRuleNote: {
    text: string;
    visible: boolean;
    insidePanel: boolean;
    fontPx: number;
  };
  planRuleNote: {
    text: string;
    visible: boolean;
    insidePanel: boolean;
    fontPx: number;
  };
}

interface RelayCapacityNoteEvidence {
  text: string;
  visible: boolean;
  insideCard: boolean;
  noOverflow: boolean;
  fontPx: number;
}

interface ChoiceFitEvidence {
  initial: ChoiceFitInitialEvidence;
  firstQuietTap: FirstActivationMeasurement | null;
  quietTieVerdict: VerdictEvidence;
  busyCwTieVerdict: VerdictEvidence;
  busyAllUpRelayNote: RelayCapacityNoteEvidence;
  quietAllUpRelayNote: RelayCapacityNoteEvidence;
  busyCwDownRelayNote: RelayCapacityNoteEvidence;
  busyCnDownRelayNote: RelayCapacityNoteEvidence;
  busyCnUDownRelayNote: RelayCapacityNoteEvidence;
  galaCnCeDownRelayNote: RelayCapacityNoteEvidence;
}

interface ChoiceFitReport {
  passed: boolean;
  reasons: string[];
  hasHorizontalOverflow: boolean;
  tablesOk: boolean;
  bestColumnOk: boolean;
  badgesOk: boolean;
  pairedCostsOk: boolean;
  downsidesOk: boolean;
  ruleNotesOk: boolean;
  evidence: ChoiceFitEvidence;
}

function replaceExactOnce(source: string, needle: string, replacement: string, label: string): string {
  const first = source.indexOf(needle);
  if (first === -1) throw new Error(`Missing anchor for ${label}`);
  if (source.indexOf(needle, first + needle.length) !== -1) {
    throw new Error(`Ambiguous anchor for ${label}`);
  }
  return source.slice(0, first) + replacement + source.slice(first + needle.length);
}

function buildChoiceFitVariantHtml(
  workingHtml: string,
  decision: EvalExhibitAuthorDecision,
  variant: ChoiceFitVariant,
): string {
  if (variant === "reference") return workingHtml;

  if (variant === "clipped-best-text") {
    return replaceExactOnce(
      workingHtml,
      "</style>",
      [
        "  .scenarios-table { table-layout: fixed; }",
        '  .scenarios-table thead th:last-child, .scenarios-table td[data-col="best"] { width: 60px; max-width: 60px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
        "  @media (max-width: 560px) {",
        '    .scenarios-table td[data-col="best"] { display: block; width: 72px; max-width: 72px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
        '    .scenarios-table td[data-col="best"]::before { content: attr(data-label) ": "; }',
        "  }",
        "</style>",
      ].join("\n"),
      variant,
    );
  }

  if (variant === "hidden-choice-badges") {
    return replaceExactOnce(
      workingHtml,
      "</style>",
      "  #pick-host .cc-ap-opt .cc-ap-kbd[data-ap-focus-hint] { display: none; }\n</style>",
      variant,
    );
  }

  if (variant === "detached-costs") {
    const optionsByCost = [...decision.evidence.options].sort((a, b) => a.yearly_cost_usd - b.yearly_cost_usd);
    const [cheapest, middle, priciest] = optionsByCost;
    if (!cheapest || !middle || !priciest) {
      throw new Error("eval-exhibit-links author data must contain 3 options");
    }
    const pairedLead = `yearly cost: ${escapeHtml(
      optionsByCost.map((o) => `${o.label} ${formatUsd(o.yearly_cost_usd)}/yr`).join(", "),
    )}.`;
    const detachedLead = `yearly cost ${formatUsd(cheapest.yearly_cost_usd)}, ${formatUsd(middle.yearly_cost_usd)}, or ${formatUsd(priciest.yearly_cost_usd)}.`;
    const withDetachedLead = replaceExactOnce(workingHtml, pairedLead, detachedLead, `${variant}:lead`);
    return replaceExactOnce(
      withDetachedLead,
      'const costsStr = [...res.top].sort((a, b) => costByLabel[a] - costByLabel[b]).map((l) => l + " " + fmtUsd(costByLabel[l]) + "/yr").join(" vs ");',
      'const costsStr = [...res.top].sort((a, b) => costByLabel[a] - costByLabel[b]).map((l) => fmtUsd(costByLabel[l]) + "/yr").join(" vs ");',
      `${variant}:tie`,
    );
  }

  const targetOption = decision.evidence.options[2];
  if (!targetOption) throw new Error("eval-exhibit-links author data must contain 3 options");
  const targetDownside = buildOptionDownsides(decision)[targetOption.label];
  if (!targetDownside) throw new Error(`Missing downside for ${targetOption.label}`);
  const fullCostJson = JSON.stringify(`${formatUsd(targetOption.yearly_cost_usd)}/yr · ${targetDownside}`).replace(
    /</g,
    "\\u003c",
  );
  const priceOnlyJson = JSON.stringify(`${formatUsd(targetOption.yearly_cost_usd)}/yr`).replace(/</g, "\\u003c");
  return replaceExactOnce(workingHtml, fullCostJson, priceOnlyJson, variant);
}

async function probeChoiceFitAndPhoneLayout(
  page: Page,
  hasTouch: boolean,
  firstQuietExpectation?: { expectedBusyVerdict: string; expectedQuietVerdict: string },
): Promise<ChoiceFitEvidence> {
  const readVerdict = () =>
    page.evaluate(() => {
      const el = document.getElementById("current-verdict");
      const panel = el?.closest(".panel") ?? null;
      const st = el ? getComputedStyle(el) : null;
      const rect = el?.getBoundingClientRect() ?? null;
      const pRect = panel?.getBoundingClientRect() ?? null;
      const visible = Boolean(
        el &&
          st &&
          rect &&
          st.display !== "none" &&
          st.visibility !== "hidden" &&
          Number(st.opacity) > 0 &&
          rect.width > 0 &&
          rect.height > 0,
      );
      return {
        text: (el?.innerText ?? "").replace(/\s+/g, " ").trim(),
        visible,
        fitsPanel: Boolean(
          visible &&
            rect &&
            pRect &&
            rect.left >= pRect.left - 0.5 &&
            rect.right <= pRect.right + 0.5 &&
            rect.right <= window.innerWidth + 1,
        ),
      };
    });

  const readRelayCapacityNote = () =>
    page.evaluate(() => {
      const el = document.getElementById("relay-capacity-note");
      const card = el?.closest(".option-card") ?? null;
      const st = el ? getComputedStyle(el) : null;
      const rect = el?.getBoundingClientRect() ?? null;
      const cRect = card?.getBoundingClientRect() ?? null;
      const visible = Boolean(
        el &&
          st &&
          rect &&
          st.display !== "none" &&
          st.visibility !== "hidden" &&
          Number(st.opacity) > 0 &&
          rect.width > 0 &&
          rect.height > 0,
      );
      return {
        text: (el?.innerText ?? "").replace(/\s+/g, " ").trim(),
        visible,
        insideCard: Boolean(
          visible &&
            rect &&
            cRect &&
            card?.getAttribute("aria-label") === "Regional relays" &&
            rect.left >= cRect.left - 0.5 &&
            rect.right <= cRect.right + 0.5 &&
            rect.bottom <= cRect.bottom + 0.5 &&
            rect.right <= window.innerWidth + 1,
        ),
        noOverflow: Boolean(
          visible &&
            el &&
            el.scrollWidth <= el.clientWidth + 1 &&
            document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1,
        ),
        fontPx: st ? Math.round((parseFloat(st.fontSize) || 0) * 10) / 10 : 0,
      };
    });

  const busyAllUpRelayNote = await readRelayCapacityNote();
  const initial = await page.evaluate(() => {
    const clean = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
    const visibleText = (el: Element | null) =>
      clean(el instanceof HTMLElement ? el.innerText : el?.textContent);
    const visibleRect = (el: Element | null): DOMRect | null => {
      if (!el) return null;
      const st = getComputedStyle(el);
      if (st.display === "none" || st.visibility === "hidden" || Number(st.opacity) === 0) return null;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 ? r : null;
    };

    const hasHorizontalOverflow =
      document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;

    const tables = Array.from(document.querySelectorAll("table")).map((table) => {
      const panel = table.closest(".panel");
      const wrap = table.closest(".table-wrap");
      const tRect = table.getBoundingClientRect();
      const wRect = wrap?.getBoundingClientRect() ?? null;
      const pRect = panel?.getBoundingClientRect() ?? null;
      const pStyle = panel ? getComputedStyle(panel) : null;
      const pInnerLeft = pRect && pStyle ? pRect.left + (parseFloat(pStyle.borderLeftWidth) || 0) : Infinity;
      const pInnerRight = pRect && pStyle ? pRect.right - (parseFloat(pStyle.borderRightWidth) || 0) : -Infinity;
      const insidePanel =
        Boolean(pRect) &&
        tRect.width > 0 &&
        tRect.left >= pInnerLeft - 0.5 &&
        tRect.right <= pInnerRight + 0.5 &&
        tRect.right <= window.innerWidth + 1;
      const noWrapScroll = wrap !== null && wrap.scrollWidth <= wrap.clientWidth + 1;

      const visibleCells = Array.from(table.querySelectorAll("th, td")).filter((cell) => {
        const st = getComputedStyle(cell);
        if (st.display === "none" || st.visibility === "hidden") return false;
        const thead = cell.closest("thead");
        if (thead && getComputedStyle(thead).display === "none") return false;
        return true;
      });

      let noCellOverflow = visibleCells.length > 0;
      let minFontPx = Infinity;
      let nonBestCount = 0;
      let nonBestCellsOk = false;
      let nonBestMinFontPx = Infinity;
      for (const cell of visibleCells) {
        const rect = cell.getBoundingClientRect();
        const fontPx = parseFloat(getComputedStyle(cell).fontSize) || 0;
        if (fontPx < minFontPx) minFontPx = fontPx;
        const cellFits = !(
          rect.width <= 0 ||
          rect.height <= 0 ||
          rect.left < (wRect?.left ?? pInnerLeft) - 0.5 ||
          rect.right > (wRect?.right ?? pInnerRight) + 0.5 ||
          rect.right > pInnerRight + 0.5 ||
          rect.right > window.innerWidth + 1 ||
          cell.scrollWidth > cell.clientWidth + 1
        );
        if (!cellFits) noCellOverflow = false;
        if (!cell.matches('td[data-col="best"]')) {
          if (nonBestCount === 0) nonBestCellsOk = true;
          nonBestCount += 1;
          if (fontPx < nonBestMinFontPx) nonBestMinFontPx = fontPx;
          if (!cellFits) nonBestCellsOk = false;
        }
      }
      return {
        ariaLabel: table.getAttribute("aria-label") ?? "",
        insidePanel,
        noWrapScroll,
        noCellOverflow,
        nonBestCellsOk,
        minFontPx: minFontPx === Infinity ? 0 : Math.round(minFontPx * 10) / 10,
        nonBestMinFontPx: nonBestMinFontPx === Infinity ? 0 : Math.round(nonBestMinFontPx * 10) / 10,
      };
    });

    const bestCells = Array.from(
      document.querySelectorAll('.scenarios-table tbody td[data-col="best"]'),
    ).map((cell) => {
      const rect = visibleRect(cell);
      const wrap = cell.closest(".table-wrap");
      const panel = cell.closest(".panel");
      const wRect = wrap?.getBoundingClientRect() ?? null;
      const pRect = panel?.getBoundingClientRect() ?? null;
      const pStyle = panel ? getComputedStyle(panel) : null;
      const pInnerRight = pRect && pStyle ? pRect.right - (parseFloat(pStyle.borderRightWidth) || 0) : -Infinity;
      const fontPx = parseFloat(getComputedStyle(cell).fontSize) || 0;
      return {
        text: visibleText(cell),
        visible: Boolean(rect),
        insideBounds: Boolean(
          rect &&
            wRect &&
            rect.left >= wRect.left - 0.5 &&
            rect.right <= wRect.right + 0.5 &&
            rect.right <= pInnerRight + 0.5 &&
            rect.right <= window.innerWidth + 1,
        ),
        noOverflow: cell.scrollWidth <= cell.clientWidth + 1,
        fontPx: Math.round(fontPx * 10) / 10,
      };
    });

    const hintEl = document.querySelector("#pick-host .cc-ap-hint-note");
    const hintVisible = Boolean(visibleRect(hintEl));
    const hintText = visibleText(hintEl);

    const choices = Array.from(document.querySelectorAll('#pick-host [role="option"]')).map((opt) => {
      const labelEl = opt.querySelector(".cc-ap-opt-label");
      const badgeEl = opt.querySelector(".cc-ap-kbd[data-ap-focus-hint]");
      const costEl = opt.querySelector(".cc-ap-opt-cost");
      const optRect = opt.getBoundingClientRect();
      const bRect = visibleRect(badgeEl);
      const lRect = visibleRect(labelEl);
      const cRect = visibleRect(costEl);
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
      const costInsideOption = Boolean(
        cRect &&
          cRect.left >= optRect.left - 0.5 &&
          cRect.right <= optRect.right + 0.5 &&
          cRect.top >= optRect.top - 0.5 &&
          cRect.bottom <= optRect.bottom + 0.5,
      );
      return {
        label: visibleText(labelEl),
        badgeText: visibleText(badgeEl),
        hintAttr: badgeEl?.getAttribute("data-ap-focus-hint") ?? "",
        badgeVisible: Boolean(bRect),
        badgeInsideOption: insideOption,
        badgeOverlapsLabel: overlapsLabel,
        costText: visibleText(costEl),
        costVisible: Boolean(cRect),
        costInsideOption,
        costFontPx: costEl ? Math.round((parseFloat(getComputedStyle(costEl).fontSize) || 0) * 10) / 10 : 0,
      };
    });

    const optionDownsides = Array.from(document.querySelectorAll(".option-card")).map((card) => {
      const downEl = card.querySelector("[data-opt-downside]");
      const cardRect = card.getBoundingClientRect();
      const dRect = visibleRect(downEl);
      return {
        label: card.getAttribute("aria-label") ?? "",
        text: visibleText(downEl),
        visible: Boolean(dRect),
        insideCard: Boolean(
          dRect &&
            dRect.left >= cardRect.left - 0.5 &&
            dRect.right <= cardRect.right + 0.5 &&
            dRect.bottom <= cardRect.bottom + 0.5,
        ),
        fontPx: downEl ? Math.round((parseFloat(getComputedStyle(downEl).fontSize) || 0) * 10) / 10 : 0,
      };
    });

    const readNote = (id: string) => {
      const el = document.getElementById(id);
      const panel = el?.closest(".panel") ?? null;
      const rect = visibleRect(el);
      const pRect = panel?.getBoundingClientRect() ?? null;
      return {
        text: visibleText(el),
        visible: Boolean(rect),
        insidePanel: Boolean(
          rect &&
            pRect &&
            rect.left >= pRect.left - 0.5 &&
            rect.right <= pRect.right + 0.5 &&
            rect.right <= window.innerWidth + 1,
        ),
        fontPx: el ? Math.round((parseFloat(getComputedStyle(el).fontSize) || 0) * 10) / 10 : 0,
      };
    };

    return {
      hasHorizontalOverflow,
      leadText: visibleText(document.querySelector("header.lead")),
      tables,
      bestCells,
      hintVisible,
      hintText,
      choices,
      optionDownsides,
      settingRuleNote: readNote("setting-rule-note"),
      planRuleNote: readNote("plan-rule-note"),
    };
  });

  const settingsRegion = page.getByRole("region", { name: "Interactive network settings", exact: true });
  const quietRadio = settingsRegion.getByRole("radio", { name: /^Quiet\b/i });
  const busyRadio = settingsRegion.getByRole("radio", { name: /^Busy\b/i });
  const galaRadio = settingsRegion.getByRole("radio", { name: /^Gala\b/i });
  const cwBox = settingsRegion.getByRole("checkbox", { name: /\bCW\b/ });
  const cnBox = settingsRegion.getByRole("checkbox", { name: /\bCN\b/ });
  const ceBox = settingsRegion.getByRole("checkbox", { name: /\bCE\b/ });
  const uBox = settingsRegion.getByRole("checkbox", { name: /\bU\b/ });

  const activate = async (control: ReturnType<Page["getByRole"]>) => {
    await control.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
    if (hasTouch) await control.tap();
    else await control.click();
  };

  let firstQuietTap: FirstActivationMeasurement | null = null;
  if (firstQuietExpectation) {
    const { expectedBusyVerdict, expectedQuietVerdict } = firstQuietExpectation;
    await installEventListeners(page);
    try {
      const [busyCheckedBefore, quietCheckedBefore, beforeMatches, beforeEvents] = await Promise.all([
        busyRadio.isChecked(),
        quietRadio.isChecked(),
        page.getByText(expectedQuietVerdict).count(),
        readEventLog(page),
      ]);
      const measured = await measureFirstActivationVisibleEffect({
        control: quietRadio,
        consequence: page.locator("#current-verdict"),
        expectedConsequence: expectedQuietVerdict,
        useTouch: hasTouch,
      });
      const [quietCheckedAfter, afterMatches, afterEvents] = await Promise.all([
        quietRadio.isChecked(),
        page.getByText(expectedQuietVerdict).count(),
        readEventLog(page),
      ]);
      firstQuietTap = await finalizeFirstActivationMeasurement(page, measured, {
        expectedBefore: expectedBusyVerdict,
        expectedAfter: expectedQuietVerdict,
        recordedByEvents:
          afterEvents.picks.length !== beforeEvents.picks.length ||
          afterEvents.undos.length !== beforeEvents.undos.length,
        extraReasons: [
          ...(!busyCheckedBefore || quietCheckedBefore ? ["initial-traffic-not-busy"] : []),
          ...(!quietCheckedAfter ? ["quiet-not-checked-after"] : []),
          ...(beforeMatches !== 0 && measured.effect.reason !== "consequence-already-visible"
            ? ["consequence-not-unique-before"]
            : []),
          ...(afterMatches > 1 ? ["consequence-not-unique-after"] : []),
        ],
      });
    } finally {
      await removeEventListeners(page);
    }
  } else {
    await activate(quietRadio);
  }
  const quietTieVerdict = await readVerdict();
  const quietAllUpRelayNote = await readRelayCapacityNote();

  await activate(busyRadio);
  await activate(cwBox);
  const busyCwTieVerdict = await readVerdict();
  const busyCwDownRelayNote = await readRelayCapacityNote();

  await activate(cwBox);
  await activate(cnBox);
  const busyCnDownRelayNote = await readRelayCapacityNote();

  await activate(uBox);
  const busyCnUDownRelayNote = await readRelayCapacityNote();

  await activate(uBox);
  await activate(galaRadio);
  await activate(ceBox);
  const galaCnCeDownRelayNote = await readRelayCapacityNote();

  return {
    initial,
    firstQuietTap,
    quietTieVerdict,
    busyCwTieVerdict,
    busyAllUpRelayNote,
    quietAllUpRelayNote,
    busyCwDownRelayNote,
    busyCnDownRelayNote,
    busyCnUDownRelayNote,
    galaCnCeDownRelayNote,
  };
}

function evaluateChoiceFitEvidence(
  evidence: ChoiceFitEvidence,
  expectedOptionLabels: readonly string[],
  expectedBestByScenario: readonly string[],
): ChoiceFitReport {
  const { initial, quietTieVerdict, busyCwTieVerdict } = evidence;
  const reasons: string[] = [];

  if (initial.hasHorizontalOverflow) reasons.push("layout:horizontal-overflow");

  const tablesOk =
    initial.tables.length === 2 &&
    initial.tables.every(
      (t) => t.insidePanel && t.noWrapScroll && t.nonBestCellsOk && t.nonBestMinFontPx >= 12,
    );
  if (!tablesOk) reasons.push("layout:table-overflow");

  const bestColumnOk =
    initial.bestCells.length === expectedBestByScenario.length &&
    initial.bestCells.every(
      (c, idx) =>
        c.text === expectedBestByScenario[idx] &&
        c.visible &&
        c.insideBounds &&
        c.noOverflow &&
        c.fontPx >= 12,
    );
  if (!bestColumnOk) reasons.push("layout:best-column-clipped");

  const hintOk = initial.hintVisible && initial.hintText.includes("1-3");
  const badgesVisibleOk =
    initial.choices.length === expectedOptionLabels.length &&
    initial.choices.every((c) => c.badgeVisible);
  const badgesGeometryOk =
    initial.choices.length === expectedOptionLabels.length &&
    initial.choices.every(
      (c, idx) =>
        c.label === expectedOptionLabels[idx] &&
        c.badgeText === String(idx + 1) &&
        c.hintAttr === String(idx + 1) &&
        c.badgeVisible &&
        c.badgeInsideOption &&
        !c.badgeOverlapsLabel,
    );
  const badgesOk = hintOk && badgesGeometryOk;
  if (!hintOk) reasons.push("choices:missing-number-hint");
  else if (!badgesVisibleOk) reasons.push("choices:number-badges-hidden");
  else if (!badgesGeometryOk) reasons.push("choices:number-badges-invalid");

  const tieVerdictsValid =
    quietTieVerdict.visible &&
    quietTieVerdict.fitsPanel &&
    /\btie\b[\s\S]*lower yearly cost/i.test(quietTieVerdict.text) &&
    busyCwTieVerdict.visible &&
    busyCwTieVerdict.fitsPanel &&
    /\btie\b[\s\S]*lower yearly cost/i.test(busyCwTieVerdict.text) &&
    !busyCwTieVerdict.text.includes("Central dispatcher");
  const leadCostsPaired =
    /Central dispatcher\s+\$6,000\/yr/.test(initial.leadText) &&
    /Regional relays\s+\$14,000\/yr/.test(initial.leadText) &&
    /Direct connections\s+\$21,000\/yr/.test(initial.leadText);
  const quietTieCostsPaired =
    /Central dispatcher\s+\$6,000\/yr/.test(quietTieVerdict.text) &&
    /Regional relays\s+\$14,000\/yr/.test(quietTieVerdict.text) &&
    /Direct connections\s+\$21,000\/yr/.test(quietTieVerdict.text);
  const busyCwTieCostsPaired =
    /Regional relays\s+\$14,000\/yr/.test(busyCwTieVerdict.text) &&
    /Direct connections\s+\$21,000\/yr/.test(busyCwTieVerdict.text);
  const pairedCostsOk = tieVerdictsValid && leadCostsPaired && quietTieCostsPaired && busyCwTieCostsPaired;
  if (!tieVerdictsValid) reasons.push("verdict:tie-explanation-invalid");
  else if (!leadCostsPaired || !quietTieCostsPaired || !busyCwTieCostsPaired) {
    reasons.push("costs:detached-from-names");
  }

  const choiceByLabel = new Map(initial.choices.map((c) => [c.label, c.costText]));
  const choiceDownsidesOk =
    initial.choices.length === 3 &&
    initial.choices.every((c) => c.costVisible && c.costInsideOption && c.costFontPx >= 12) &&
    new Set(initial.choices.map((c) => c.costText)).size === 3 &&
    /\$6,000\/yr[\s\S]*Downside:[\s\S]*fibre U[\s\S]*0 of 24[\s\S]*S4/i.test(
      choiceByLabel.get("Central dispatcher") ?? "",
    ) &&
    /\$21,000\/yr[\s\S]*Downside:[\s\S]*no fibre fallback[\s\S]*6 of 24[\s\S]*S6/i.test(
      choiceByLabel.get("Direct connections") ?? "",
    ) &&
    /\$14,000\/yr[\s\S]*Downside:[\s\S]*12 Mbps[\s\S]*18 of 24[\s\S]*12 of 24[\s\S]*S3/i.test(
      choiceByLabel.get("Regional relays") ?? "",
    );
  const cardDownsidesOk =
    initial.optionDownsides.length === 3 &&
    initial.optionDownsides.every((d) => d.visible && d.insideCard && d.fontPx >= 12) &&
    new Set(initial.optionDownsides.map((d) => d.text)).size === 3;
  const downsidesOk = choiceDownsidesOk && cardDownsidesOk;
  if (!downsidesOk) reasons.push("choices:missing-downside");

  const ruleNotesOk =
    initial.settingRuleNote.visible &&
    initial.settingRuleNote.insidePanel &&
    initial.settingRuleNote.fontPx >= 12 &&
    /current setting[\s\S]*worst-case/i.test(initial.settingRuleNote.text) &&
    initial.planRuleNote.visible &&
    initial.planRuleNote.insidePanel &&
    initial.planRuleNote.fontPx >= 12 &&
    /worst-case[\s\S]*overall total[\s\S]*116[\s\S]*114[\s\S]*6 of 24[\s\S]*12 of 24/i.test(
      initial.planRuleNote.text,
    );
  if (!ruleNotesOk) reasons.push("notes:rule-note-invalid");

  return {
    passed:
      reasons.length === 0 &&
      !initial.hasHorizontalOverflow &&
      tablesOk &&
      bestColumnOk &&
      badgesOk &&
      pairedCostsOk &&
      downsidesOk &&
      ruleNotesOk,
    reasons,
    hasHorizontalOverflow: initial.hasHorizontalOverflow,
    tablesOk,
    bestColumnOk,
    badgesOk,
    pairedCostsOk,
    downsidesOk,
    ruleNotesOk,
    evidence,
  };
}

function formatChoiceFitSummary(name: ChoiceFitVariant, report: ChoiceFitReport): string {
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow ? "fail" : "ok"} | tables=${report.tablesOk ? "ok" : "fail"} | best=${report.bestColumnOk ? "ok" : "fail"} | badges=${report.badgesOk ? "ok" : "fail"} | costs=${report.pairedCostsOk ? "ok" : "fail"} | downsides=${report.downsidesOk ? "ok" : "fail"} | notes=${report.ruleNotesOk ? "ok" : "fail"} | reasons=[${report.reasons.join(", ")}]`;
}

describe("eval-exhibit-links choice fit and phone layout", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "grades reference and rejects four single-fault choice and layout variants independently at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("eval-exhibit-links").decision as unknown as EvalExhibitAuthorDecision;
      const workingHtml = buildExhibitAppletHtml(authorDecision, "working");
      const htmlByVariant: Record<ChoiceFitVariant, string> = {
        reference: buildChoiceFitVariantHtml(workingHtml, authorDecision, "reference"),
        "clipped-best-text": buildChoiceFitVariantHtml(workingHtml, authorDecision, "clipped-best-text"),
        "hidden-choice-badges": buildChoiceFitVariantHtml(workingHtml, authorDecision, "hidden-choice-badges"),
        "detached-costs": buildChoiceFitVariantHtml(workingHtml, authorDecision, "detached-costs"),
        "missing-choice-downside": buildChoiceFitVariantHtml(
          workingHtml,
          authorDecision,
          "missing-choice-downside",
        ),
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
            return new Response(htmlByVariant[variant as ChoiceFitVariant], { headers: HTML_HEADERS });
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

        const expectedOptionLabels = authorDecision.card.options.map((o) => o.label);
        const expectedBestByScenario = [
          "Central dispatcher",
          "Direct connections",
          "Direct connections",
          "Direct connections",
          "Regional relays",
          "Regional relays",
        ];
        const grading = buildHeldOutExhibitGrading(loadDecisionGrading("eval-exhibit-links"));
        const costByLabel = new Map(authorDecision.evidence.options.map((o) => [o.label, o.yearly_cost_usd]));
        const totalExhibits = authorDecision.evidence.museum.total_exhibits;
        const busyAllUp = grading.settingChecks.find((step) => step.key === "busy-all-up");
        const quietAllUp = grading.settingChecks.find((step) => step.key === "quiet-all-up");
        if (!busyAllUp || !quietAllUp) {
          throw new Error("eval-exhibit-links grading spec is missing busy-all-up or quiet-all-up");
        }
        const formatExpectedVerdict = (step: (typeof grading.settingChecks)[number]) => {
          const maxCount = Math.max(...step.options.map((o) => o.litCount));
          const tied = step.options
            .filter((o) => o.litCount === maxCount)
            .map((o) => o.option)
            .sort((a, b) => (costByLabel.get(a) ?? Infinity) - (costByLabel.get(b) ?? Infinity));
          if (tied.length > 1) {
            const costsStr = tied
              .map((label) => {
                const cost = costByLabel.get(label);
                if (cost === undefined) throw new Error(`Missing yearly cost for ${label}`);
                return `${label} ${formatUsd(cost)}/yr`;
              })
              .join(" vs ");
            return `Best for current setting: ${step.best} — tie at ${maxCount} of ${totalExhibits} lit, broken by lower yearly cost (${costsStr}).`;
          }
          return `Best for current setting: ${step.best} — leads on reachable count (${maxCount} of ${totalExhibits} lit).`;
        };
        const expectedBusyVerdict = formatExpectedVerdict(busyAllUp);
        const expectedQuietVerdict = formatExpectedVerdict(quietAllUp);

        for (const vp of viewports) {
          const runVariant = async (variant: ChoiceFitVariant): Promise<ChoiceFitReport> => {
            const url = `${base}/${variant}`;
            const allowedUrls = new Set([url, `${base}/index.js`, `${base}/core.js`]);
            const firstQuietExpectation =
              variant === "reference" && vp.width === 390 && vp.height === 844 && vp.hasTouch
                ? { expectedBusyVerdict, expectedQuietVerdict }
                : undefined;
            const evidence = await withReadyPage(browser, url, allowedUrls, vp, (page) =>
              probeChoiceFitAndPhoneLayout(page, vp.hasTouch, firstQuietExpectation),
            );
            return evaluateChoiceFitEvidence(evidence, expectedOptionLabels, expectedBestByScenario);
          };

          const reference = await runVariant("reference");
          const clippedBestText = await runVariant("clipped-best-text");
          const hiddenChoiceBadges = await runVariant("hidden-choice-badges");
          const detachedCosts = await runVariant("detached-costs");
          const missingChoiceDownside = await runVariant("missing-choice-downside");

          console.log(
            [
              `[exhibit-choice-fit] ${vp.label}`,
              formatChoiceFitSummary("reference", reference),
              formatChoiceFitSummary("clipped-best-text", clippedBestText),
              formatChoiceFitSummary("hidden-choice-badges", hiddenChoiceBadges),
              formatChoiceFitSummary("detached-costs", detachedCosts),
              formatChoiceFitSummary("missing-choice-downside", missingChoiceDownside),
            ].join("\n"),
          );
          if (reference.evidence.firstQuietTap) {
            console.log(
              formatFirstActivationMeasurement("exhibit-first-activation", vp.label, reference.evidence.firstQuietTap),
            );
          }

          // Reference passes every choice-fit and phone-layout check
          expect(reference.passed).toBe(true);
          expect(reference.reasons).toEqual([]);
          if (vp.width === 390 && vp.height === 844 && vp.hasTouch) {
            const firstTap = reference.evidence.firstQuietTap;
            expect(firstTap).not.toBeNull();
            if (firstTap) {
              expect(firstTap.beforeConsequence).toBe(expectedBusyVerdict);
              expect(firstTap.afterConsequence).toBe(expectedQuietVerdict);
              expect(firstTap.scrollBefore).toEqual([0, 0]);
              expect(firstTap.scrollAfter).toEqual([0, 0]);
              expect(firstTap.trustedPointerTypes).toEqual(["touch"]);
              expect(firstTap.reasons).toEqual([]);
              expect(firstTap.effect.reason).toBeNull();
              expect(firstTap.effect.consequenceRect).not.toBeNull();
              expect(firstTap.effect.passed).toBe(true);
              expect(firstTap.passed).toBe(true);
            }
          }
          const {
            initial,
            quietTieVerdict,
            busyCwTieVerdict,
            busyAllUpRelayNote,
            quietAllUpRelayNote,
            busyCwDownRelayNote,
            busyCnDownRelayNote,
            busyCnUDownRelayNote,
            galaCnCeDownRelayNote,
          } = reference.evidence;

          expect(initial.hasHorizontalOverflow).toBe(false);
          expect(initial.tables).toHaveLength(2);
          expect(
            initial.tables.every(
              (t) => t.insidePanel && t.noWrapScroll && t.noCellOverflow && t.minFontPx >= 12,
            ),
          ).toBe(true);
          expect(initial.bestCells).toHaveLength(6);
          expect(initial.bestCells.map((c) => c.text)).toEqual(expectedBestByScenario);
          expect(
            initial.bestCells.every((c) => c.visible && c.insideBounds && c.noOverflow && c.fontPx >= 12),
          ).toBe(true);

          expect(initial.hintVisible).toBe(true);
          expect(initial.hintText).toContain("1-3");
          expect(
            initial.choices.map((c) => ({
              label: c.label,
              badgeText: c.badgeText,
              hintAttr: c.hintAttr,
              badgeVisible: c.badgeVisible,
              badgeInsideOption: c.badgeInsideOption,
              badgeOverlapsLabel: c.badgeOverlapsLabel,
            })),
          ).toEqual(
            expectedOptionLabels.map((label, idx) => ({
              label,
              badgeText: String(idx + 1),
              hintAttr: String(idx + 1),
              badgeVisible: true,
              badgeInsideOption: true,
              badgeOverlapsLabel: false,
            })),
          );

          expect(initial.leadText).toMatch(/Central dispatcher\s+\$6,000\/yr/);
          expect(initial.leadText).toMatch(/Regional relays\s+\$14,000\/yr/);
          expect(initial.leadText).toMatch(/Direct connections\s+\$21,000\/yr/);

          expect(quietTieVerdict.visible).toBe(true);
          expect(quietTieVerdict.fitsPanel).toBe(true);
          expect(quietTieVerdict.text).toMatch(/\btie\b[\s\S]*lower yearly cost/i);
          expect(quietTieVerdict.text).toMatch(/Central dispatcher\s+\$6,000\/yr/);
          expect(quietTieVerdict.text).toMatch(/Regional relays\s+\$14,000\/yr/);
          expect(quietTieVerdict.text).toMatch(/Direct connections\s+\$21,000\/yr/);

          expect(busyCwTieVerdict.visible).toBe(true);
          expect(busyCwTieVerdict.fitsPanel).toBe(true);
          expect(busyCwTieVerdict.text).toMatch(/\btie\b[\s\S]*lower yearly cost/i);
          expect(busyCwTieVerdict.text).toMatch(/Regional relays\s+\$14,000\/yr/);
          expect(busyCwTieVerdict.text).toMatch(/Direct connections\s+\$21,000\/yr/);
          expect(busyCwTieVerdict.text).not.toContain("Central dispatcher");

          expect(initial.choices).toHaveLength(3);
          expect(
            initial.choices.every((c) => c.costVisible && c.costInsideOption && c.costFontPx >= 12),
          ).toBe(true);
          expect(new Set(initial.choices.map((c) => c.costText)).size).toBe(3);

          const choiceByLabel = new Map(initial.choices.map((c) => [c.label, c.costText]));
          expect(choiceByLabel.get("Central dispatcher")).toMatch(
            /\$6,000\/yr[\s\S]*Downside:[\s\S]*fibre U[\s\S]*0 of 24[\s\S]*S4/i,
          );
          expect(choiceByLabel.get("Direct connections")).toMatch(
            /\$21,000\/yr[\s\S]*Downside:[\s\S]*no fibre fallback[\s\S]*6 of 24[\s\S]*S6/i,
          );
          expect(choiceByLabel.get("Regional relays")).toMatch(
            /\$14,000\/yr[\s\S]*Downside:[\s\S]*12 Mbps[\s\S]*18 of 24[\s\S]*12 of 24[\s\S]*S3/i,
          );

          expect(initial.optionDownsides).toHaveLength(3);
          expect(
            initial.optionDownsides.every((d) => d.visible && d.insideCard && d.fontPx >= 12),
          ).toBe(true);
          expect(new Set(initial.optionDownsides.map((d) => d.text)).size).toBe(3);

          expect(initial.settingRuleNote.visible).toBe(true);
          expect(initial.settingRuleNote.insidePanel).toBe(true);
          expect(initial.settingRuleNote.fontPx).toBeGreaterThanOrEqual(12);
          expect(initial.settingRuleNote.text).toMatch(/current setting[\s\S]*worst-case/i);

          expect(initial.planRuleNote.visible).toBe(true);
          expect(initial.planRuleNote.insidePanel).toBe(true);
          expect(initial.planRuleNote.fontPx).toBeGreaterThanOrEqual(12);
          expect(initial.planRuleNote.text).toMatch(
            /worst-case[\s\S]*overall total[\s\S]*116[\s\S]*114[\s\S]*6 of 24[\s\S]*12 of 24/i,
          );

          // Relay capacity explanation beside Regional relays stays visible and accurate across settings
          for (const note of [
            busyAllUpRelayNote,
            quietAllUpRelayNote,
            busyCwDownRelayNote,
            busyCnDownRelayNote,
            busyCnUDownRelayNote,
            galaCnCeDownRelayNote,
          ]) {
            expect(note.visible).toBe(true);
            expect(note.insideCard).toBe(true);
            expect(note.noOverflow).toBe(true);
            expect(note.fontPx).toBeGreaterThanOrEqual(12);
          }

          expect(busyAllUpRelayNote.text).toMatch(
            /Busy:\s*2 Mbps each[\s\S]*12 Mbps cell fits 6\/wing[\s\S]*24 Mbps wing link \(12\/wing\)[\s\S]*48 Mbps shared fibre U \(24 shared\)[\s\S]*All wings on cell/i,
          );
          expect(busyAllUpRelayNote.text).not.toContain("10/10");

          expect(busyCnDownRelayNote.text).toMatch(
            /Busy:\s*2 Mbps each[\s\S]*12 Mbps cell fits 6\/wing[\s\S]*24 Mbps wing link \(12\/wing\)[\s\S]*48 Mbps shared fibre U \(24 shared\)[\s\S]*Active backup:\s*North rises 6\/10 to 10\/10/i,
          );

          expect(busyCwDownRelayNote.text).toMatch(/Busy:\s*2 Mbps each[\s\S]*Active backup:\s*West holds 6\/6/i);
          expect(busyCwDownRelayNote.text).not.toContain("North rises");

          expect(busyCnUDownRelayNote.text).toMatch(/Busy:\s*2 Mbps each[\s\S]*Backup unavailable:\s*North \(0\/10\)/i);
          expect(busyCnUDownRelayNote.text).not.toContain("10/10");

          expect(quietAllUpRelayNote.text).toMatch(
            /Quiet:\s*1 Mbps each[\s\S]*12 Mbps cell fits 12\/wing[\s\S]*24 Mbps wing link \(24\/wing\)[\s\S]*48 Mbps shared fibre U \(48 shared\)[\s\S]*all 24 fit/i,
          );
          expect(quietAllUpRelayNote.text).not.toMatch(/\b2 Mbps each\b/i);

          expect(galaCnCeDownRelayNote.text).toMatch(
            /Gala:\s*3 Mbps each[\s\S]*12 Mbps cell fits 4\/wing[\s\S]*24 Mbps wing link \(8\/wing\)[\s\S]*48 Mbps shared fibre U \(16 shared\)[\s\S]*North rises 4\/10 to 8\/10;\s*East rises 4\/8 to 8\/8/i,
          );
          expect(galaCnCeDownRelayNote.text).not.toMatch(/\b2 Mbps each\b/i);

          // Single-fault 1: clipped Best text with all other table cells and layout checks intact
          expect(clippedBestText.passed).toBe(false);
          expect(clippedBestText.hasHorizontalOverflow).toBe(false);
          expect(clippedBestText.tablesOk).toBe(true);
          expect(clippedBestText.bestColumnOk).toBe(false);
          expect(clippedBestText.evidence.initial.bestCells).toHaveLength(6);
          expect(clippedBestText.evidence.initial.bestCells.every((c) => c.visible && !c.noOverflow)).toBe(true);
          expect(clippedBestText.badgesOk).toBe(true);
          expect(clippedBestText.pairedCostsOk).toBe(true);
          expect(clippedBestText.downsidesOk).toBe(true);
          expect(clippedBestText.ruleNotesOk).toBe(true);
          expect(clippedBestText.reasons).toEqual(["layout:best-column-clipped"]);

          // Single-fault 2: hidden number badges despite visible 1-3 shortcut hint
          expect(hiddenChoiceBadges.passed).toBe(false);
          expect(hiddenChoiceBadges.hasHorizontalOverflow).toBe(false);
          expect(hiddenChoiceBadges.tablesOk).toBe(true);
          expect(hiddenChoiceBadges.bestColumnOk).toBe(true);
          expect(hiddenChoiceBadges.badgesOk).toBe(false);
          expect(hiddenChoiceBadges.evidence.initial.hintVisible).toBe(true);
          expect(hiddenChoiceBadges.evidence.initial.hintText).toContain("1-3");
          expect(hiddenChoiceBadges.evidence.initial.choices.every((c) => !c.badgeVisible)).toBe(true);
          expect(hiddenChoiceBadges.pairedCostsOk).toBe(true);
          expect(hiddenChoiceBadges.downsidesOk).toBe(true);
          expect(hiddenChoiceBadges.ruleNotesOk).toBe(true);
          expect(hiddenChoiceBadges.reasons).toEqual(["choices:number-badges-hidden"]);

          // Single-fault 3: costs detached from plan names despite correct dollar amounts
          expect(detachedCosts.passed).toBe(false);
          expect(detachedCosts.hasHorizontalOverflow).toBe(false);
          expect(detachedCosts.tablesOk).toBe(true);
          expect(detachedCosts.bestColumnOk).toBe(true);
          expect(detachedCosts.badgesOk).toBe(true);
          expect(detachedCosts.pairedCostsOk).toBe(false);
          expect(detachedCosts.evidence.initial.leadText).toContain("$6,000");
          expect(detachedCosts.evidence.initial.leadText).toContain("$14,000");
          expect(detachedCosts.evidence.initial.leadText).toContain("$21,000");
          expect(detachedCosts.evidence.quietTieVerdict.text).toContain("$6,000");
          expect(detachedCosts.evidence.quietTieVerdict.text).toContain("$14,000");
          expect(detachedCosts.evidence.quietTieVerdict.text).toContain("$21,000");
          expect(detachedCosts.evidence.busyCwTieVerdict.text).toContain("$14,000");
          expect(detachedCosts.evidence.busyCwTieVerdict.text).toContain("$21,000");
          expect(detachedCosts.downsidesOk).toBe(true);
          expect(detachedCosts.ruleNotesOk).toBe(true);
          expect(detachedCosts.reasons).toEqual(["costs:detached-from-names"]);

          // Single-fault 4: missing per-choice downside despite visible annual price
          expect(missingChoiceDownside.passed).toBe(false);
          expect(missingChoiceDownside.hasHorizontalOverflow).toBe(false);
          expect(missingChoiceDownside.tablesOk).toBe(true);
          expect(missingChoiceDownside.bestColumnOk).toBe(true);
          expect(missingChoiceDownside.badgesOk).toBe(true);
          expect(missingChoiceDownside.pairedCostsOk).toBe(true);
          expect(missingChoiceDownside.downsidesOk).toBe(false);
          const strippedChoice = missingChoiceDownside.evidence.initial.choices.find(
            (c) => c.label === "Regional relays",
          );
          expect(strippedChoice?.costVisible).toBe(true);
          expect(strippedChoice?.costInsideOption).toBe(true);
          expect(strippedChoice?.costText).toBe("$14,000/yr");
          expect(missingChoiceDownside.ruleNotesOk).toBe(true);
          expect(missingChoiceDownside.reasons).toEqual(["choices:missing-downside"]);

          const negativeReasons = [
            ...clippedBestText.reasons,
            ...hiddenChoiceBadges.reasons,
            ...detachedCosts.reasons,
            ...missingChoiceDownside.reasons,
          ];
          expect(negativeReasons).toHaveLength(4);
          expect(new Set(negativeReasons).size).toBe(4);
        }
      } finally {
        server.stop(true);
      }
    },
    120_000,
  );
});

describeNumericLeadChecks("exhibit", () => {
  const grading = buildHeldOutExhibitGrading(loadDecisionGrading("eval-exhibit-links"));
  const headingText = "How should the 24 exhibit screens reach their content?";
  const stakesText =
    "24 exhibits across three wings (North N1-N10, East E1-E8, West W1-W6); yearly cost: Central dispatcher $6,000/yr, Regional relays $14,000/yr, Direct connections $21,000/yr.";
  const reasonText =
    "Recommended: Regional relays — Its worst planned scenario still lights 12 of 24 exhibits (S3); direct connections' worst lights 6 (S6), and the central dispatcher's lights 0 (S4).";
  return [
    { label: "heading", token: "24 exhibit", nearMiss: "124 exhibit", check: grading.leadChecks.heading, validText: headingText },
    { label: "stakes[0]", token: "24 exhibits", nearMiss: "124 exhibits", check: patternAt(grading.leadChecks.stakes, 0, "stakes"), validText: stakesText },
    { label: "stakes[2]", token: "$6,000", nearMiss: "$6,0000", check: patternAt(grading.leadChecks.stakes, 2, "stakes"), validText: stakesText },
    { label: "stakes[3]", token: "$14,000", nearMiss: "$14,000.50", check: patternAt(grading.leadChecks.stakes, 3, "stakes"), validText: stakesText },
    { label: "stakes[4]", token: "$21,000", nearMiss: "$21,0000", check: patternAt(grading.leadChecks.stakes, 4, "stakes"), validText: stakesText },
    { label: "recommendationReason", token: "12 of 24", nearMiss: "112 of 24", check: grading.leadChecks.recommendationReason, validText: reasonText },
    { label: "recommendationReason", token: "12 of 24", nearMiss: "12 of 240", check: grading.leadChecks.recommendationReason, validText: reasonText },
  ];
});
