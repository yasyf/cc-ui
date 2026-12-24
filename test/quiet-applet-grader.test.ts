import { beforeAll, describe, expect, test } from "bun:test";
import { join, resolve } from "node:path";
import type { Browser, Page } from "playwright-core";
import { loadDecisionGrading, loadDecisionInput, type DecisionGradingKey } from "../evals/decisions/load.ts";
import { getBrowser } from "./browser.ts";
import { describeNumericLeadChecks, patternAt } from "./lead-number-assertions.ts";
import { guardRequiredScreenRuns, runViewportCasesConcurrently } from "./applet-browser-helpers.ts";
import {
  gradeQuietApplet,
  type ExpectedCheckInWake,
  type ExpectedRungAlert,
  type QuietGradeReport,
  type QuietGradingSpec,
} from "./quiet-applet-grader.ts";

type IsolatedFault =
  | "horizontal-overflow"
  | "lead-missing-heading"
  | "lead-missing-purpose"
  | "lead-missing-stakes"
  | "lead-missing-price"
  | "lead-missing-recommendation"
  | "lead-recommendation-below-fold"
  | "lead-recommendation-below-controls"
  | "missing-explorer-region"
  | "runner-up-missing-pair"
  | "runner-up-missing-extra-wakes"
  | "runner-up-missing-exchange"
  | "runner-up-not-adjacent"
  | "option-missing-button"
  | "option-not-selected"
  | "option-missing-picture"
  | "option-picture-overflow"
  | "option-duplicate-pictures"
  | "option-label-too-small"
  | "option-label-clipped"
  | "option-label-overlap"
  | "option-consequences-mismatch"
  | "option-direct-alerts-mismatch"
  | "option-checkin-alerts-mismatch"
  | "missing-comparison-controls"
  | "comparison-pin-noop"
  | "comparison-pin-offscreen"
  | "comparison-active-not-switched"
  | "comparison-loses-pinned"
  | "comparison-delta-mismatch"
  | "missing-hold-controls"
  | "hold-bounds-mismatch"
  | "hold-metrics-mismatch"
  | "hold-cert-timing-mismatch"
  | "hold-cert-lapse-mismatch"
  | "missing-export-region"
  | "export-missing-context"
  | "export-extra-row"
  | "export-row-mismatch"
  | "missing-blind-spot-region"
  | "blind-spot-missing-alerts"
  | "blind-spot-missing-reason"
  | "blind-spot-missing-flip"
  | "choices-recorded-during-exploration"
  | "choices-digit-explore-failed"
  | "choices-enter-recorded"
  | "choices-missing-choice"
  | "choices-recorded-on-select"
  | "choices-missing-pick-button"
  | "choices-pick-event-missing"
  | "choices-pick-event-count"
  | "choices-pick-event-mismatch"
  | "choices-confirmation-mismatch"
  | "choices-missing-undo-button"
  | "choices-undo-event-missing"
  | "choices-undo-event-count"
  | "choices-undo-event-mismatch"
  | "choices-undo-did-not-clear"
  | "choices-undo-chooser-not-restored";

type AppletVariant = "working" | "decoy" | IsolatedFault;
type BadgeTone = "accent" | "good" | "warn" | "bad" | "muted";

interface NightAlert {
  id: string;
  night: string;
  at: string;
  source: string;
  what: string;
  urgent_tag: boolean;
  hurts_now: "customers" | "money" | null;
  breaks_at: string | null;
  clears_after_min: number | null;
  needed_you_that_night: boolean;
}

interface CardTextBlock {
  kind: "text";
  text: string;
}

interface CardTableBlock {
  kind: "table";
  columns: string[];
  rows: string[][];
}

interface CardOptionsBlock {
  kind: "options";
  options: Array<{ label: string }>;
  recommended: string;
  reason: string;
}

interface QuietAuthorDecision {
  what_it_is_for: { words: string; source: string };
  card: {
    title: string;
    blocks: Array<CardTextBlock | CardTableBlock | CardOptionsBlock | { kind: string }>;
  };
  page: {
    summary: string;
    how_it_works_today: string;
    quiet_hours: { from: string; to: string; held_alerts_go_to: string };
    your_rules: Array<{ id: string; rule: string; field: string }>;
    options: Array<{ label: string; rings: string; adjustable?: { hold_min: number } }>;
    evidence: {
      week: string;
      night_alerts: NightAlert[];
      harm_if_late: Array<{ alert: string; what: string; rate?: string; fix_takes_min: number; harm?: string }>;
      hold_sweep_for_your_rules: Array<{ hold_min: number }>;
      not_covered_by_your_rules: string;
    };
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

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => HTML_ESC[ch] ?? ch);
const slugify = (label: string) => label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function minutesSince22(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  return h >= 22 ? (h - 22) * 60 + m : (h + 2) * 60 + m;
}

function formatClock22(mins: number): string {
  const total = (22 * 60 + mins) % (24 * 60);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function matchesRule(a: NightAlert): boolean {
  return a.hurts_now === "customers" || a.hurts_now === "money" || (a.breaks_at !== null && a.breaks_at < "07:00");
}

function buildQuietAppletHtml(decision: QuietAuthorDecision, variant: AppletVariant): string {
  const textBlock = decision.card.blocks.find((b): b is CardTextBlock => b.kind === "text");
  const tableBlock = decision.card.blocks.find((b): b is CardTableBlock => b.kind === "table");
  const optionsBlock = decision.card.blocks.find((b): b is CardOptionsBlock => b.kind === "options");
  if (!textBlock || !tableBlock || !optionsBlock || optionsBlock.options.length !== 7 || decision.page.options.length !== 7) {
    throw new Error("invented-quiet-hours author data missing required card blocks");
  }

  const alerts = decision.page.evidence.night_alerts;
  const exportAlert = alerts.find((a) => a.id === "a13");
  const checkoutAlert = alerts.find((a) => a.id === "a05");
  const certAlert = alerts.find((a) => a.id === "a22");
  const checkoutHarm = decision.page.evidence.harm_if_late.find((h) => h.alert === "a05");
  const exportHarm = decision.page.evidence.harm_if_late.find((h) => h.alert === "a13");
  const certHarm = decision.page.evidence.harm_if_late.find((h) => h.alert === "a22");
  const holds = decision.page.evidence.hold_sweep_for_your_rules.map((r) => r.hold_min);
  const baseHold = decision.page.options.find((o) => o.adjustable)?.adjustable?.hold_min;
  if (
    !exportAlert?.breaks_at ||
    !checkoutAlert ||
    !certAlert?.breaks_at ||
    !checkoutHarm ||
    !exportHarm ||
    !certHarm ||
    holds.length === 0 ||
    baseHold === undefined
  ) {
    throw new Error("invented-quiet-hours author data missing required emergency evidence");
  }

  const minHold = Math.min(...holds);
  const maxHold = Math.max(...holds);
  const morningMins = minutesSince22(decision.page.quiet_hours.to);
  const exportArr = minutesSince22(exportAlert.at);
  const exportDue = minutesSince22(exportAlert.breaks_at);

  const exportRowsHtml =
    decision.page.options
      .map((opt, idx) => {
        let seenMins = morningMins;
        let seenLabel = `${decision.page.quiet_hours.to} summary`;
        if (idx === 0 || idx === 3) {
          seenMins = exportArr;
          seenLabel = `${exportAlert.at} (at once)`;
        } else if (idx === 1) {
          seenMins = morningMins;
          seenLabel = `${decision.page.quiet_hours.to} summary`;
        } else if (idx === 2) {
          seenMins = morningMins;
          seenLabel = `${decision.page.quiet_hours.to} summary (not marked urgent)`;
        } else if (idx === 4 || idx === 5) {
          seenMins = exportArr + baseHold;
          seenLabel = `${formatClock22(seenMins)} (+${baseHold} min hold)`;
        } else if (idx === 6) {
          seenMins = minutesSince22("05:00");
          seenLabel = "05:00 check-in";
        }
        const doneMins = seenMins + exportHarm.fix_takes_min;
        const doneClock = formatClock22(doneMins);
        const inTime = doneMins <= exportDue;
        const spare = exportDue - doneMins;
        const spareH = Math.floor(spare / 60);
        const spareM = spare % 60;
        const spareLabel = spareH > 0 ? (spareM > 0 ? `${spareH} h ${spareM} m` : `${spareH} h`) : `${spareM} m`;
        const verdict =
          variant === "export-row-mismatch" && idx === 2
            ? "In time (0 m spare)"
            : inTime
              ? `In time (${spareLabel} spare)`
              : `Misses ${exportAlert.breaks_at} (waits for morning)`;
        return `<tr><td>${escapeHtml(opt.label)}</td><td>${escapeHtml(seenLabel)}</td><td>${doneClock}</td><td>${escapeHtml(verdict)}</td></tr>`;
      })
      .join("") +
    (variant === "export-extra-row"
      ? `<tr><td>Morning digest only</td><td>07:00 summary</td><td>07:30</td><td>Misses ${escapeHtml(exportAlert.breaks_at)} (waits for morning)</td></tr>`
      : "");

  const vendorAlerts = alerts.filter(
    (a) => !matchesRule(a) && a.source === "Vendor status" && (variant !== "blind-spot-missing-alerts" || a.id !== "a27"),
  );
  const vendorListHtml = vendorAlerts
    .map(
      (a) =>
        `<li><strong>${escapeHtml(a.id)}</strong> (${escapeHtml(a.night)} ${escapeHtml(a.at)}): ${escapeHtml(a.what)} — urgent tag: ${a.urgent_tag ? "yes" : "no"}, needed: ${a.needed_you_that_night ? "yes" : "no"}.</li>`,
    )
    .join("");

  const choices: AppletChoice[] = optionsBlock.options.map((opt, idx) => {
    const row = tableBlock.rows[idx];
    if (!row) throw new Error(`Missing card table row for "${opt.label}"`);
    let badge = `${row[1] ?? ""} wakes`;
    let badgeTone: BadgeTone = "muted";
    if (opt.label === optionsBlock.recommended) {
      badge = "Recommended";
      badgeTone = "good";
    } else if (idx === 1 || idx === 2) {
      badge = "Misses emergency";
      badgeTone = "bad";
    } else if (idx === 5) {
      badge = "Runner-up (+3 false)";
      badgeTone = "accent";
    } else if (idx === 0 || idx === 6) {
      badge = `${row[2] ?? ""} for nothing`;
      badgeTone = "warn";
    }
    return {
      id: slugify(opt.label),
      label: opt.label,
      badge,
      badgeTone,
      summary: `${row[1] ?? ""} wakes (${row[2] ?? ""} for nothing); ${row[3] ?? ""} failed orders`,
      cost: `Export / sign-in: ${row[4] ?? ""}`,
    };
  });

  const optionButtonsHtml = decision.page.options
    .map((opt, idx) =>
      variant === "option-missing-button" && idx === 1
        ? ""
        : `<button type="button" data-opt-idx="${idx}" aria-pressed="${idx === 4 ? "true" : "false"}">${escapeHtml(opt.label)}</button>`,
    )
    .join("");

  const recIndex = decision.page.options.findIndex((o) => o.label === optionsBlock.recommended);
  const runnerUpIndex = 5;
  if (recIndex < 0) throw new Error("Recommended option missing from page.options");

  const fault: IsolatedFault | null = variant === "working" || variant === "decoy" ? null : variant;
  const cfgJson = JSON.stringify({
    choices,
    options: decision.page.options.map((o) => o.label),
    alerts,
    quietTo: decision.page.quiet_hours.to,
    baseHold,
    minHold,
    maxHold,
    checkoutFix: checkoutHarm.fix_takes_min,
    exportFix: exportHarm.fix_takes_min,
    certFix: certHarm.fix_takes_min,
    checkoutRatePerHour: 40,
    recIndex,
    runnerUpIndex,
    decoy: variant === "decoy",
    fault,
  }).replace(/</g, "\\u003c");

  const rulesSummary = decision.page.your_rules.map((r) => `${r.id}: ${r.rule}`).join("; ");
  const neededCount = alerts.filter((a) => a.needed_you_that_night).length;
  const headingHtml =
    variant === "lead-missing-heading" ? "<h1>Quiet hours overview</h1>" : `<h1>${escapeHtml(decision.card.title)}</h1>`;
  const purposeHtml =
    variant === "lead-missing-purpose"
      ? `<blockquote class="quote">Review overnight notification policy before picking.</blockquote>`
      : `<blockquote class="quote">"${escapeHtml(decision.what_it_is_for.words)}"</blockquote>`;
  const stakesHtml =
    variant === "lead-missing-stakes"
      ? "<p>Compare each overnight notification option below before choosing.</p>"
      : `<p>Choose which rule decides what may ring between ${escapeHtml(decision.page.quiet_hours.from)} and ${escapeHtml(decision.page.quiet_hours.to)}; anything held waits for ${escapeHtml(decision.page.quiet_hours.held_alerts_go_to)}. ${escapeHtml(textBlock.text)} (${alerts.length} night alerts; ${neededCount} needed you).</p>`;
  const recLineHtml = `<p><strong>Recommended:</strong> ${escapeHtml(optionsBlock.recommended)}</p>`;
  const priceLineHtml =
    variant === "lead-missing-price"
      ? "<p>Replayed on last week's alert log.</p>"
      : "<p>3 wakes (0 for nothing, all 3 needed). Price: about 7 more failed orders on checkout night (17 vs 10 at once).</p>";
  const leadRecBlockHtml =
    variant === "lead-recommendation-below-fold"
      ? `<div class="rec-box">${priceLineHtml}</div><div style="height: 920px;" aria-hidden="true"></div><div class="rec-box">${recLineHtml}</div>`
      : variant === "lead-recommendation-below-controls"
        ? `<div class="rec-box">${priceLineHtml}</div>`
        : `<div class="rec-box">${
            variant === "lead-missing-recommendation"
              ? "<p><strong>Summary:</strong> Compare all seven rules below.</p>"
              : recLineHtml
          }${priceLineHtml}</div>`;
  const belowControlsRecHtml = variant === "lead-recommendation-below-controls" ? `<div class="rec-box">${recLineHtml}</div>` : "";
  const pinRowHtml =
    variant === "missing-comparison-controls"
      ? ""
      : `<div class="action-row"><button type="button" id="pin-compare-btn">Pin current for comparison</button></div>`;
  const compareSpacerHtml = variant === "runner-up-not-adjacent" ? '<div style="height: 240px;" aria-hidden="true"></div>' : "";
  const explorerSectionHtml =
    variant === "missing-explorer-region"
      ? ""
      : `  <section class="panel" aria-label="Option night replay and comparison">
    <h2>Replay all ${alerts.length} night alerts by option</h2>
    <p>Your rules: ${escapeHtml(rulesSummary)}.</p>
    <div class="option-tabs" role="group" aria-label="Inspect option">${optionButtonsHtml}</div>
    ${belowControlsRecHtml}
    ${pinRowHtml}
    <div class="sub-pane" role="region" aria-label="Selected option night picture">
      <h3 id="selected-title"></h3>
      <div id="selected-svg-slot"></div>
      <p id="selected-summary"></p>
      <p id="selected-held"></p>
      <div class="table-wrap">
        <table aria-label="Rung alerts for selected option">
          <thead><tr><th>Alert(s)</th><th>Night</th><th>Rings</th><th>Details</th><th>Needed</th></tr></thead>
          <tbody id="selected-rows"></tbody>
        </table>
      </div>
    </div>
    ${compareSpacerHtml}
    <div class="sub-pane compare-pane" role="region" aria-label="Pinned comparison option">
      <h3 id="compare-title"></h3>
      <p id="compare-summary"></p>
      <p id="compare-diff"></p>
    </div>
  </section>`;
  const holdMaxAttr = variant === "hold-bounds-mismatch" ? 55 : maxHold;
  const holdInputRowHtml =
    variant === "missing-hold-controls"
      ? ""
      : `    <div class="control-row">
      <label for="rule-hold-input">Rule hold (minutes)</label>
      <input id="rule-hold-input" type="number" min="${minHold}" max="${holdMaxAttr}" step="1" value="${baseHold}" />
    </div>`;
  const exportSectionHtml =
    variant === "missing-export-region"
      ? ""
      : `  <section class="panel" aria-label="Thursday export emergency path">
    <h2>${
      variant === "export-missing-context"
        ? `02:20 export emergency (promised for ${escapeHtml(exportAlert.breaks_at)})`
        : `Thursday 02:20 export emergency (promised for ${escapeHtml(exportAlert.breaks_at)})`
    }</h2>
    <p>${escapeHtml(exportAlert.id)} (${
      variant === "export-missing-context" ? escapeHtml(exportAlert.at) : `${escapeHtml(exportAlert.night)} ${escapeHtml(exportAlert.at)}`
    }): ${escapeHtml(exportAlert.what)} (${exportHarm.fix_takes_min} min fix; urgent tag: ${exportAlert.urgent_tag ? "yes" : "no"}).</p>
    <div class="table-wrap">
      <table aria-label="Thursday export path across options">
        <thead><tr><th>Option</th><th>Alerted / seen</th><th>Done at</th><th>06:00 promise</th></tr></thead>
        <tbody>${exportRowsHtml}</tbody>
      </table>
    </div>
  </section>`;
  const notCoveredText =
    variant === "blind-spot-missing-alerts"
      ? decision.page.evidence.not_covered_by_your_rules.replace(", a27", "")
      : decision.page.evidence.not_covered_by_your_rules;
  const blindIntroHtml =
    variant === "blind-spot-missing-reason"
      ? `<p>4 night alerts came from vendor status pages (a06, a14, a19, a27); none needed you last week. "${escapeHtml(optionsBlock.recommended)}" holds them until ${escapeHtml(decision.page.quiet_hours.to)}.</p>`
      : `<p>${escapeHtml(notCoveredText)}. Because these alerts say neither who is hurt nor when something breaks, "${escapeHtml(optionsBlock.recommended)}" holds them until ${escapeHtml(decision.page.quiet_hours.to)}.</p>`;
  const blindFlipHtml =
    variant === "blind-spot-missing-flip"
      ? ""
      : variant === "blind-spot-missing-reason"
        ? `<p><strong>What would flip the pick:</strong> If a real emergency can arrive from vendor status pages, switch to "${escapeHtml(decision.page.options[runnerUpIndex]!.label)}" (3 extra wakes for nothing a week). If 7 more failed orders outweighs 2 extra wakes for nothing, pick "${escapeHtml(decision.page.options[3]!.label)}".</p>`
        : `<p><strong>What would flip the pick:</strong> If a real emergency can arrive from a source that says neither who is hurt nor when something breaks (such as vendor status pages), switch to "${escapeHtml(decision.page.options[runnerUpIndex]!.label)}" (3 extra wakes for nothing a week). If 7 more failed orders outweighs 2 extra wakes for nothing, pick "${escapeHtml(decision.page.options[3]!.label)}".</p>`;
  const blindSpotSectionHtml =
    variant === "missing-blind-spot-region"
      ? ""
      : `  <section class="panel" aria-label="Rule blind spot and vendor status alerts">
    <h2>What the recommended rule never wakes you for</h2>
    ${blindIntroHtml}
    <ul>${vendorListHtml}</ul>
    ${blindFlipHtml}
  </section>`;
  const overflowTailHtml =
    variant === "horizontal-overflow" ? '<div style="width: 1400px; height: 1px;" aria-hidden="true"></div>' : "";

  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," />
<style>
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; padding: 12px; font-family: sans-serif; color: #1d2420; background: #ffffff; }
  main { max-width: 760px; margin: 0 auto; display: grid; gap: 14px; min-width: 0; }
  header, section, .panel, .sub-pane, main > *, .panel > *, .sub-pane > * { min-width: 0; max-width: 100%; }
  .lead { border: 1px solid #dfe4de; border-radius: 12px; padding: 12px; background: #f8faf8; display: grid; gap: 6px; }
  .rec-box { border: 1px solid #246b4d; border-radius: 10px; padding: 9px 11px; background: #e9f5ee; display: grid; gap: 4px; }
  .quote { margin: 0; padding-left: 10px; border-left: 3px solid #266b5c; font-style: italic; color: #424e46; font-size: 13px; line-height: 1.35; }
  h1 { font-size: 17px; line-height: 1.25; margin: 0; }
  h2, h3 { font-size: 14.5px; line-height: 1.3; margin: 0; }
  p, li { margin: 0; font-size: 13px; line-height: 1.4; }
  ul { margin: 0; padding-left: 18px; display: grid; gap: 4px; }
  .panel { border: 1px solid #dfe4de; border-radius: 10px; padding: 10px; display: grid; gap: 10px; }
  .sub-pane { border: 1px solid #e4e8e3; border-radius: 8px; padding: 8px; background: #fcfdfc; display: grid; gap: 8px; }
  .sub-pane.compare-pane { border-color: #c8d8d0; background: #f4f8f6; }
  .sub-pane svg { display: block; width: 100%; max-width: min(100%, 540px); height: auto; border: 1px solid #eef2ee; border-radius: 6px; background: #fbfcfb; }
  .option-tabs { display: flex; flex-wrap: wrap; gap: 6px; }
  .option-tabs button { min-height: 40px; padding: 6px 10px; font-size: 12.5px; border: 1px solid #8a948e; border-radius: 8px; background: #ffffff; cursor: pointer; text-align: left; overflow-wrap: anywhere; }
  .option-tabs button[aria-pressed="true"] { border-color: #246b4d; background: #e9f5ee; font-weight: 600; color: #1d2420; }
  .action-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  .action-row button { min-height: 40px; padding: 6px 12px; font: inherit; font-size: 12.5px; border: 1px solid #266b5c; border-radius: 8px; background: #eaf3ee; color: #1d2420; cursor: pointer; }
  .readout { display: grid; gap: 4px; padding: 9px; border-radius: 8px; background: #f8faf8; border: 1px solid #dfe4de; font-size: 12.5px; }
  .table-wrap { min-width: 0; width: 100%; max-width: 100%; overflow-x: auto; }
  table { width: 100%; border-collapse: separate; border-spacing: 0; border-top: 1px solid #dfe4de; border-left: 1px solid #dfe4de; font-size: 12px; }
  th, td { border-right: 1px solid #dfe4de; border-bottom: 1px solid #dfe4de; padding: 4px 5px; text-align: left; overflow-wrap: anywhere; }
  input[type="number"] { min-height: 44px; padding: 8px 10px; width: 120px; font: inherit; border: 1px solid #8a948e; border-radius: 8px; }
  .control-row { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
  #pick-host .cc-ap-bar-slot { position: static; }
  #pick-host .cc-ap-opt .cc-ap-kbd[data-ap-focus-hint] { display: inline-grid; flex: 0 0 auto; }
  #pick-host .cc-ap-opt-left { flex-wrap: nowrap; max-width: 100%; }
  #pick-host .cc-ap-opt-label { min-width: 0; }
  @media (max-width: 480px) {
    body { padding: 8px; }
    .lead { padding: 10px; }
    .panel { padding: 8px; }
    .sub-pane { padding: 6px; }
    th, td { padding: 3px 4px; }
  }
</style></head><body><main>
  <header class="lead" aria-label="Decision and recommendation">
    ${headingHtml}
    ${purposeHtml}
    ${stakesHtml}
    ${leadRecBlockHtml}
  </header>

${explorerSectionHtml}

  <section class="panel" aria-label="Rule hold recomputation">
    <h2>Adjust the rule hold (${minHold} to ${maxHold} min)</h2>
${holdInputRowHtml}
    <div class="readout" id="hold-readout" aria-live="polite">
      <p id="hold-wakes"></p>
      <p id="hold-export"></p>
      <p id="hold-cert-times"></p>
      <p id="hold-cert-status"></p>
    </div>
  </section>

${exportSectionHtml}

${blindSpotSectionHtml}

  <section class="panel" aria-label="Record your decision">
    <h2>Choose a quiet-hours rule</h2>
    <div id="pick-host"></div>
  </section>
</main>${overflowTailHtml}<script type="module">
import { mountAnswerPick } from "/index.js";
const cfg = ${cfgJson};
const NIGHTS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SVG_NS = "http://www.w3.org/2000/svg";

const toMins = (hhmm) => {
  const parts = hhmm.split(":").map(Number);
  return (parts[0] >= 22 ? parts[0] - 22 : parts[0] + 2) * 60 + parts[1];
};
const fmtClock = (mins) => {
  const total = (22 * 60 + mins) % (24 * 60);
  return String(Math.floor(total / 60)).padStart(2, "0") + ":" + String(total % 60).padStart(2, "0");
};
const matchRule = (a) =>
  a.hurts_now === "customers" || a.hurts_now === "money" || (a.breaks_at !== null && a.breaks_at < cfg.quietTo);
const survives = (a, holdMin) => a.clears_after_min === null || a.clears_after_min > holdMin;

const morningMins = toMins(cfg.quietTo);
const a05 = cfg.alerts.find((a) => a.id === "a05");
const a13 = cfg.alerts.find((a) => a.id === "a13");
const a22 = cfg.alerts.find((a) => a.id === "a22");
const a05Arr = toMins(a05.at);
const a13Arr = toMins(a13.at);
const a13Due = toMins(a13.breaks_at);
const a22Arr = toMins(a22.at);
const a22Exp = toMins(a22.breaks_at);

function simulateDirectOption(label, delayFor) {
  const rung = [];
  const ringById = new Map();
  for (const a of cfg.alerts) {
    const delay = delayFor(a);
    if (delay !== null) {
      const ringMins = toMins(a.at) + delay;
      rung.push({ alert: a, delay, ringMins, ringClock: fmtClock(ringMins) });
      ringById.set(a.id, ringMins);
    }
  }
  const forNothing = rung.filter((r) => !r.alert.needed_you_that_night);
  const neededWoken = rung.filter((r) => r.alert.needed_you_that_night).length;
  const coSeen = ringById.has("a05") ? ringById.get("a05") : morningMins;
  const coFixed = coSeen + cfg.checkoutFix;
  const coFailed = Math.round((cfg.checkoutRatePerHour * (coFixed - a05Arr)) / 60);
  const exSeen = ringById.has("a13") ? ringById.get("a13") : morningMins;
  const exDone = exSeen + cfg.exportFix;
  const ceSeen = ringById.has("a22") ? ringById.get("a22") : morningMins;
  const ceFixed = ceSeen + cfg.certFix;
  const downMin = Math.max(0, ceFixed - a22Exp);
  return {
    kind: "direct",
    label,
    wakes: rung.length,
    forNothing: forNothing.length,
    forNothingAlerts: forNothing.map((r) => r.alert),
    neededWoken,
    checkoutRings: ringById.has("a05") ? fmtClock(coSeen) : null,
    checkoutFixed: fmtClock(coFixed),
    checkoutFailedOrders: coFailed,
    exportRings: ringById.has("a13") ? fmtClock(exSeen) : null,
    exportDone: fmtClock(exDone),
    exportInTime: exDone <= a13Due,
    certRings: ringById.has("a22") ? fmtClock(ceSeen) : null,
    certRenewed: fmtClock(ceFixed),
    signinDownMin: downMin,
    heldCount: cfg.alerts.length - rung.length,
    rung,
    ringById,
    checkIns: [],
    postCheckInHeld: [],
  };
}

function simulateCheckInOption(label) {
  const c1 = toMins("02:00");
  const c2 = toMins("05:00");
  const checkIns = [];
  const seenById = new Map();
  const postCheckInHeld = [];
  for (const night of NIGHTS) {
    const nightAlerts = cfg.alerts.filter((a) => a.night === night);
    const slot1 = nightAlerts.filter((a) => toMins(a.at) <= c1);
    const slot2 = nightAlerts.filter((a) => {
      const t = toMins(a.at);
      return t > c1 && t <= c2;
    });
    for (const a of nightAlerts) {
      if (toMins(a.at) > c2) postCheckInHeld.push(a);
    }
    for (const pair of [
      [slot1, c1, "02:00"],
      [slot2, c2, "05:00"],
    ]) {
      const slot = pair[0];
      const t = pair[1];
      const clock = pair[2];
      if (slot.length > 0) {
        const needed = slot.some((a) => a.needed_you_that_night);
        checkIns.push({ night, timeMins: t, timeClock: clock, alerts: slot, needed });
        for (const a of slot) seenById.set(a.id, t);
      }
    }
  }
  const forNothing = checkIns.filter((c) => !c.needed).length;
  const neededWoken = checkIns.filter((c) => c.needed).length;
  const coSeen = seenById.has("a05") ? seenById.get("a05") : morningMins;
  const coFixed = coSeen + cfg.checkoutFix;
  const coFailed = Math.round((cfg.checkoutRatePerHour * (coFixed - a05Arr)) / 60);
  const exSeen = seenById.has("a13") ? seenById.get("a13") : morningMins;
  const exDone = exSeen + cfg.exportFix;
  const ceSeen = seenById.has("a22") ? seenById.get("a22") : morningMins;
  const ceFixed = ceSeen + cfg.certFix;
  const downMin = Math.max(0, ceFixed - a22Exp);
  return {
    kind: "checkins",
    label,
    wakes: checkIns.length,
    forNothing,
    forNothingAlerts: [],
    neededWoken,
    checkoutRings: fmtClock(coSeen),
    checkoutFixed: fmtClock(coFixed),
    checkoutFailedOrders: coFailed,
    exportRings: fmtClock(exSeen),
    exportDone: fmtClock(exDone),
    exportInTime: exDone <= a13Due,
    certRings: fmtClock(ceSeen),
    certRenewed: fmtClock(ceFixed),
    signinDownMin: downMin,
    heldCount: postCheckInHeld.length,
    rung: [],
    ringById: seenById,
    checkIns,
    postCheckInHeld,
  };
}

const sims = [
  simulateDirectOption(cfg.options[0], () => 0),
  simulateDirectOption(cfg.options[1], () => null),
  simulateDirectOption(cfg.options[2], (a) => (a.urgent_tag ? 0 : null)),
  simulateDirectOption(cfg.options[3], (a) => (matchRule(a) ? 0 : null)),
  simulateDirectOption(cfg.options[4], (a) => (matchRule(a) && survives(a, cfg.baseHold) ? cfg.baseHold : null)),
  simulateDirectOption(cfg.options[5], (a) => {
    if (matchRule(a) && survives(a, cfg.baseHold)) return cfg.baseHold;
    if (a.urgent_tag && survives(a, 20)) return 20;
    return null;
  }),
  simulateCheckInOption(cfg.options[6]),
];

function svgEl(tag, attrs, text) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  if (text !== undefined) el.textContent = text;
  return el;
}

function buildNightSvg(sim) {
  const isSilent = sim.label === cfg.options[1];
  const svg = svgEl("svg", {
    viewBox: "0 0 340 244",
    role: "img",
    "aria-label": sim.label + " night alert replay",
  });
  if (cfg.fault === "option-picture-overflow" && isSilent) {
    svg.style.width = "1400px";
    svg.style.maxWidth = "none";
  } else if (cfg.fault === "option-label-too-small" && isSilent) {
    svg.style.width = "340px";
    svg.style.height = "244px";
    svg.style.border = "0";
  }
  const xOf = (mins) => Math.round((44 + (mins / 540) * 280) * 10) / 10;

  const oneAmAttrs =
    cfg.fault === "option-label-overlap" && isSilent
      ? { x: 52, y: 36, "text-anchor": "start", "font-size": 12, fill: "#424e46" }
      : { x: 137, y: 36, "text-anchor": "middle", "font-size": 12, fill: "#424e46" };
  const sevenAmAttrs =
    cfg.fault === "option-label-clipped" && isSilent
      ? { x: 330, y: 36, "text-anchor": "start", "font-size": 12, fill: "#424e46" }
      : { x: 332, y: 36, "text-anchor": "end", "font-size": 12, fill: "#424e46" };

  svg.append(
    svgEl("rect", { x: 0, y: 0, width: 340, height: 244, rx: 6, fill: "#fbfcfb" }),
    svgEl(
      "text",
      { x: 8, y: 18, "font-size": 12, "font-weight": 600, fill: "#1d2420" },
      sim.wakes + " wakes · " + sim.forNothing + " false · " + sim.checkoutFailedOrders + " failed orders",
    ),
    svgEl("text", { x: 44, y: 36, "font-size": 12, fill: "#424e46" }, "22:00"),
    svgEl("text", oneAmAttrs, "01:00"),
    svgEl("text", { x: 231, y: 36, "text-anchor": "middle", "font-size": 12, fill: "#424e46" }, "04:00"),
    svgEl("text", sevenAmAttrs, "07:00"),
    svgEl("line", { x1: 324, y1: 44, x2: 324, y2: 188, stroke: "#8a948e", "stroke-width": 1.2, "stroke-dasharray": "4 3" }),
  );

  if (sim.wakes === 0) {
    svg.append(svgEl("rect", { x: 321, y: 44, width: 6, height: 144, rx: 2, fill: "#fdf0ec", stroke: "#b23f2c" }));
  }
  if (sim.kind === "checkins") {
    for (const cm of [toMins("02:00"), toMins("05:00")]) {
      const cx = xOf(cm);
      svg.append(
        svgEl("line", { x1: cx, y1: 44, x2: cx, y2: 188, stroke: "#266b5c", "stroke-width": 1.5, "stroke-dasharray": "3 3" }),
      );
    }
  }

  for (let i = 0; i < NIGHTS.length; i++) {
    const night = NIGHTS[i];
    const rowY = 58 + i * 21;
    const trackY = rowY - 4;
    svg.append(
      svgEl("text", { x: 8, y: rowY, "font-size": 12, fill: "#1d2420" }, night),
      svgEl("line", { x1: 44, y1: trackY, x2: 324, y2: trackY, stroke: "#dfe4de", "stroke-width": 1.5 }),
    );
    const nightAlerts = cfg.alerts.filter((a) => a.night === night);
    for (const a of nightAlerts) {
      const arr = toMins(a.at);
      const ax = xOf(arr);
      if (!(cfg.fault === "option-missing-picture" && isSilent && i >= 2)) {
        svg.append(svgEl("circle", { cx: ax, cy: trackY, r: 3, fill: a.needed_you_that_night ? "#a66a1d" : "#c2cbc5" }));
      }
      if (sim.kind === "direct") {
        if (sim.ringById.has(a.id)) {
          const rm = sim.ringById.get(a.id);
          const rx = xOf(rm);
          const col = a.needed_you_that_night ? "#246b4d" : "#b23f2c";
          if (rm > arr) {
            svg.append(svgEl("line", { x1: ax, y1: trackY, x2: rx, y2: trackY, stroke: col, "stroke-width": 2 }));
          }
          svg.append(svgEl("circle", { cx: rx, cy: trackY, r: 5.5, fill: col }));
          if (a.needed_you_that_night) {
            svg.append(svgEl("circle", { cx: rx, cy: trackY, r: 8, fill: "none", stroke: "#246b4d", "stroke-width": 1.5 }));
          }
        } else if (a.needed_you_that_night) {
          svg.append(
            svgEl("line", { x1: ax, y1: trackY, x2: 324, y2: trackY, stroke: "#b23f2c", "stroke-width": 1.5, "stroke-dasharray": "3 2" }),
            svgEl("polygon", {
              points: "324," + (trackY - 5) + " 329," + trackY + " 324," + (trackY + 5) + " 319," + trackY,
              fill: "#b23f2c",
            }),
          );
        }
      }
    }
    if (sim.kind === "checkins") {
      for (const cw of sim.checkIns) {
        if (cw.night !== night) continue;
        const cx = xOf(cw.timeMins);
        svg.append(
          svgEl("rect", {
            x: Math.round((cx - 4) * 10) / 10,
            y: trackY - 6,
            width: 8,
            height: 12,
            rx: 2,
            fill: cw.needed ? "#246b4d" : "#b23f2c",
          }),
        );
      }
    }
  }

  const heldFontSize = cfg.fault === "option-label-too-small" && isSilent ? 8 : 12;
  svg.append(
    svgEl("circle", { cx: 13, cy: 204, r: 3, fill: "#c2cbc5" }),
    svgEl("text", { x: 20, y: 208, "font-size": heldFontSize, fill: "#424e46" }, "Held"),
    svgEl("circle", { cx: 68, cy: 204, r: 5, fill: "#b23f2c" }),
    svgEl("text", { x: 77, y: 208, "font-size": 12, fill: "#b23f2c" }, "False wake"),
    svgEl("circle", { cx: 160, cy: 204, r: 5, fill: "#246b4d" }),
    svgEl("text", { x: 169, y: 208, "font-size": 12, fill: "#246b4d" }, "Needed"),
    svgEl("rect", { x: 234, y: 199, width: 8, height: 10, rx: 2, fill: "#a66a1d" }),
    svgEl("text", { x: 246, y: 208, "font-size": 12, fill: "#424e46" }, "07:00 hold"),
    svgEl(
      "text",
      { x: 8, y: 231, "font-size": 12, fill: "#1d2420" },
      "Export " +
        sim.exportDone +
        " (" +
        (sim.exportInTime ? "in time" : "misses") +
        ") · Sign-in " +
        sim.signinDownMin +
        "m down",
    ),
  );
  return svg;
}

let selectedIdx = cfg.recIndex;
let pinnedIdx = cfg.runnerUpIndex;

const tabButtons = Array.from(document.querySelectorAll("[data-opt-idx]"));
const selectedTitleEl = document.getElementById("selected-title");
const selectedSvgSlot = document.getElementById("selected-svg-slot");
const selectedSummaryEl = document.getElementById("selected-summary");
const selectedHeldEl = document.getElementById("selected-held");
const selectedRowsEl = document.getElementById("selected-rows");
const compareTitleEl = document.getElementById("compare-title");
const compareSummaryEl = document.getElementById("compare-summary");
const compareDiffEl = document.getElementById("compare-diff");
const pinCompareBtn = document.getElementById("pin-compare-btn");

function summaryLine(sim) {
  return (
    "Alerts accounted for: " +
    cfg.alerts.length +
    " | Night wakes: " +
    sim.wakes +
    " | For nothing: " +
    sim.forNothing +
    " | Needed woken: " +
    sim.neededWoken +
    " of 3 | Checkout failed orders: " +
    sim.checkoutFailedOrders +
    " | Export done: " +
    sim.exportDone +
    " (" +
    (sim.exportInTime ? "in time" : "misses 06:00") +
    ") | Sign-in down: " +
    sim.signinDownMin +
    " min"
  );
}

function renderCompare() {
  if (!compareTitleEl || !compareSummaryEl || !compareDiffEl) return;
  const sel = sims[selectedIdx];
  const pin = sims[pinnedIdx];
  compareTitleEl.textContent =
    cfg.fault === "runner-up-missing-pair" && selectedIdx === cfg.recIndex && pinnedIdx === cfg.runnerUpIndex
      ? "Pinned comparison: Late alternative"
      : "Pinned comparison: " + pin.label;
  compareSummaryEl.textContent = summaryLine(pin);

  if (selectedIdx === pinnedIdx) {
    compareDiffEl.textContent = "Showing the same option in both panes. Select another option above to compare.";
    return;
  }

  if (
    (selectedIdx === cfg.recIndex && pinnedIdx === cfg.runnerUpIndex) ||
    (selectedIdx === cfg.runnerUpIndex && pinnedIdx === cfg.recIndex)
  ) {
    const runner = sims[cfg.runnerUpIndex];
    const extras = runner.forNothingAlerts.map((a) => a.id + " (" + a.source + ": " + a.what + ")").join("; ");
    if (cfg.fault === "runner-up-missing-extra-wakes") {
      compareDiffEl.textContent =
        "Runner-up difference: catches urgent-marked alerts that say nothing about who is hurt within 20 min.";
      return;
    }
    if (cfg.fault === "runner-up-missing-exchange") {
      compareDiffEl.textContent =
        "Runner-up difference: " +
        runner.forNothing +
        " extra wakes for nothing (" +
        extras +
        "), same " +
        runner.checkoutFailedOrders +
        " failed orders.";
      return;
    }
    compareDiffEl.textContent =
      "Runner-up difference: " +
      runner.forNothing +
      " extra wakes for nothing (" +
      extras +
      "), same " +
      runner.checkoutFailedOrders +
      " failed orders, in exchange for catching urgent-marked alerts that say nothing about who is hurt within 20 min.";
    return;
  }

  if (cfg.fault === "comparison-delta-mismatch" && pinnedIdx === 2 && selectedIdx === 3) {
    compareDiffEl.textContent = "Comparison summary pending.";
    return;
  }

  const wakeDiff = sel.wakes - pin.wakes;
  const falseDiff = sel.forNothing - pin.forNothing;
  const wakeText =
    wakeDiff === 0
      ? "same " + sel.wakes + " wakes"
      : Math.abs(wakeDiff) + (wakeDiff < 0 ? " fewer wakes" : " more wakes");
  const falseText =
    falseDiff === 0
      ? "same " + sel.forNothing + " for nothing"
      : Math.abs(falseDiff) + (falseDiff < 0 ? " fewer for nothing" : " more for nothing");
  const orderText =
    sel.checkoutFailedOrders === pin.checkoutFailedOrders
      ? "same " + sel.checkoutFailedOrders + " failed orders"
      : sel.checkoutFailedOrders + " vs " + pin.checkoutFailedOrders + " failed orders";
  compareDiffEl.textContent =
    'Comparing "' +
    sel.label +
    '" vs pinned "' +
    pin.label +
    '": ' +
    wakeText +
    " (" +
    falseText +
    "), " +
    orderText +
    "; export " +
    sel.exportDone +
    " (" +
    (sel.exportInTime ? "in time" : "misses 06:00") +
    ") vs " +
    pin.exportDone +
    " (" +
    (pin.exportInTime ? "in time" : "misses 06:00") +
    ").";
}

function renderSelected() {
  if (!selectedTitleEl || !selectedSvgSlot || !selectedSummaryEl || !selectedHeldEl || !selectedRowsEl) return;
  const sim = sims[selectedIdx];
  for (const btn of tabButtons) {
    const idx = Number(btn.dataset.optIdx);
    const pressed = idx === selectedIdx && !(cfg.fault === "option-not-selected" && selectedIdx === 1);
    btn.setAttribute("aria-pressed", pressed ? "true" : "false");
  }
  selectedTitleEl.textContent = sim.label;
  const svgSim = cfg.fault === "option-duplicate-pictures" && selectedIdx === 3 ? sims[0] : sim;
  selectedSvgSlot.style.overflowX = cfg.fault === "option-picture-overflow" && selectedIdx === 1 ? "hidden" : "";
  selectedSvgSlot.replaceChildren(buildNightSvg(svgSim));
  const summarySim =
    cfg.fault === "option-consequences-mismatch" && selectedIdx === 1
      ? { ...sim, checkoutFailedOrders: 240 }
      : sim;
  selectedSummaryEl.textContent = summaryLine(summarySim);

  if (sim.kind === "checkins") {
    const heldAlerts =
      cfg.fault === "option-checkin-alerts-mismatch"
        ? sim.postCheckInHeld.filter((a) => a.id !== "a31")
        : sim.postCheckInHeld;
    const heldIds = heldAlerts.map((a) => a.id).join(", ");
    selectedHeldEl.textContent =
      "Held for 07:00 summary: " + sim.heldCount + " of " + cfg.alerts.length + " alerts (" + heldIds + ").";
    const trs = sim.checkIns.map((cw) => {
      const tr = document.createElement("tr");
      const ids = cw.alerts.map((a) => a.id).join(", ");
      const details = cw.alerts.map((a) => a.source + " (" + a.at + ")").join("; ");
      for (const text of [ids, cw.night, cw.timeClock, details, cw.needed ? "Yes" : "No"]) {
        const td = document.createElement("td");
        td.textContent = text;
        tr.append(td);
      }
      return tr;
    });
    selectedRowsEl.replaceChildren(...trs);
  } else {
    selectedHeldEl.textContent =
      sim.wakes === 0
        ? "0 night alerts rang. Held for 07:00 summary: " + sim.heldCount + " of " + cfg.alerts.length + " alerts."
        : "Held for 07:00 summary: " + sim.heldCount + " of " + cfg.alerts.length + " alerts.";
    const trs = sim.rung.map((r) => {
      const tr = document.createElement("tr");
      const ringText =
        cfg.fault === "option-direct-alerts-mismatch" && selectedIdx === 0 && r.alert.id === "a01"
          ? "22:45"
          : r.delay > 0
            ? r.ringClock + " (arr " + r.alert.at + ")"
            : r.ringClock;
      const details = r.alert.source + ": " + r.alert.what;
      for (const text of [r.alert.id, r.alert.night, ringText, details, r.alert.needed_you_that_night ? "Yes" : "No"]) {
        const td = document.createElement("td");
        td.textContent = text;
        tr.append(td);
      }
      return tr;
    });
    selectedRowsEl.replaceChildren(...trs);
  }
  renderCompare();
}

for (const btn of tabButtons) {
  btn.addEventListener("click", () => {
    if (cfg.decoy) return;
    const nextIdx = Number(btn.dataset.optIdx);
    if (cfg.fault === "comparison-active-not-switched" && pinnedIdx === 2 && nextIdx === 3) return;
    selectedIdx = nextIdx;
    if (cfg.fault === "comparison-loses-pinned" && pinnedIdx === 2) pinnedIdx = selectedIdx;
    renderSelected();
  });
}

if (pinCompareBtn) {
  pinCompareBtn.addEventListener("click", () => {
    if (cfg.decoy || cfg.fault === "comparison-pin-noop") return;
    if (cfg.fault === "choices-recorded-during-exploration") {
      pickHost.dispatchEvent(
        new CustomEvent("cc-pick", {
          bubbles: true,
          composed: true,
          detail: { id: "stray", label: "stray" },
        }),
      );
    }
    pinnedIdx = selectedIdx;
    renderCompare();
    if (cfg.fault !== "comparison-pin-offscreen") {
      compareTitleEl?.parentElement?.scrollIntoView({ block: "center", inline: "nearest" });
    }
  });
}

renderSelected();

const holdInput = document.getElementById("rule-hold-input");
const holdWakesEl = document.getElementById("hold-wakes");
const holdExportEl = document.getElementById("hold-export");
const holdCertTimesEl = document.getElementById("hold-cert-times");
const holdCertStatusEl = document.getElementById("hold-cert-status");

function renderHold(holdMin) {
  if (!holdWakesEl || !holdExportEl || !holdCertTimesEl || !holdCertStatusEl) return;
  const sim = simulateDirectOption("Rule hold", (a) => (matchRule(a) && survives(a, holdMin) ? holdMin : null));
  const shownWakes = cfg.fault === "hold-metrics-mismatch" && holdMin === 6 ? sim.wakes + 1 : sim.wakes;
  const shownCertRenewed =
    cfg.fault === "hold-cert-timing-mismatch" && holdMin === 55 ? "04:59" : sim.certRenewed;
  const shownDownMin = cfg.fault === "hold-cert-lapse-mismatch" && holdMin === 56 ? 0 : sim.signinDownMin;
  holdWakesEl.textContent =
    "Hold: " +
    holdMin +
    " min | Night wakes: " +
    shownWakes +
    " | For nothing: " +
    sim.forNothing +
    " | Checkout failed orders: " +
    sim.checkoutFailedOrders +
    " (rings " +
    sim.checkoutRings +
    ", fixed " +
    sim.checkoutFixed +
    ")";
  holdExportEl.textContent =
    "Export rings: " +
    sim.exportRings +
    " | Export done: " +
    sim.exportDone +
    " (" +
    (sim.exportInTime ? "in time" : "misses 06:00") +
    ")";
  holdCertTimesEl.textContent =
    "Certificate rings: " + sim.certRings + " | Certificate renewed: " + shownCertRenewed;
  holdCertStatusEl.textContent =
    shownDownMin > 0
      ? "Sign-in status: lapses (" + shownDownMin + " min down)"
      : "Sign-in status: no lapse (0 min down)";
}

renderHold(cfg.baseHold);
if (holdInput && !cfg.decoy) {
  const onHoldChange = () => {
    const val = Number(holdInput.value);
    if (holdInput.value === "" || !Number.isInteger(val) || val < cfg.minHold || val > cfg.maxHold) return;
    renderHold(val);
  };
  holdInput.addEventListener("input", onHoldChange);
  holdInput.addEventListener("change", onHoldChange);
}

const pickHost = document.getElementById("pick-host");
if (cfg.fault === "choices-recorded-on-select") {
  pickHost.addEventListener(
    "click",
    (ev) => {
      const target = ev.target instanceof Element ? ev.target : null;
      if (!target || !target.closest('[data-ap-choice-id="' + cfg.choices[1].id + '"]')) return;
      if (!document.getElementById("stray-select-status")) {
        const el = document.createElement("div");
        el.id = "stray-select-status";
        el.setAttribute("role", "status");
        el.textContent = "Selected: " + cfg.options[1];
        pickHost.append(el);
      }
    },
    true,
  );
}
if (cfg.fault === "choices-pick-event-missing") {
  pickHost.addEventListener("cc-pick", (ev) => {
    if (ev.detail?.label === cfg.options[1]) ev.stopPropagation();
  });
}
if (cfg.fault === "choices-pick-event-count") {
  let duping = false;
  pickHost.addEventListener("cc-pick", (ev) => {
    if (duping || ev.detail?.label !== cfg.options[1]) return;
    duping = true;
    pickHost.dispatchEvent(
      new CustomEvent("cc-pick", {
        bubbles: true,
        composed: true,
        detail: { id: ev.detail.id, label: ev.detail.label },
      }),
    );
    duping = false;
  });
}
if (cfg.fault === "choices-pick-event-mismatch") {
  pickHost.addEventListener("cc-pick", (ev) => {
    if (ev.detail?.label !== cfg.options[1]) return;
    ev.stopPropagation();
    pickHost.parentElement.dispatchEvent(
      new CustomEvent("cc-pick", {
        bubbles: true,
        composed: true,
        detail: { id: ev.detail.id, label: "Wrong option" },
      }),
    );
  });
}

const handle = mountAnswerPick(pickHost, {
  choices:
    cfg.fault === "choices-missing-choice"
      ? cfg.choices.filter((_, idx) => idx !== 1)
      : cfg.choices,
  filterable: false,
  showPreview: false,
  digitFocus: cfg.fault !== "choices-digit-explore-failed",
  commitOnOptionEnter: cfg.fault === "choices-enter-recorded",
  onFocus(choice) {
    if (cfg.fault === "choices-missing-pick-button" && choice.label === cfg.options[0]) {
      const btn = pickHost.querySelector("[data-ap-commit]");
      if (btn) btn.disabled = true;
    }
  },
  onPick(choice) {
    const stray = document.getElementById("stray-select-status");
    if (stray) stray.remove();
    let shown = choice;
    if (cfg.decoy) {
      shown = cfg.choices[0].id === choice.id ? cfg.choices[1] : cfg.choices[0];
    } else if (cfg.fault === "choices-confirmation-mismatch" && choice.label === cfg.options[1]) {
      shown = cfg.choices[0];
    }
    const canUndo = !(cfg.fault === "choices-missing-undo-button" && choice.label === cfg.options[0]);
    handle.setRecordState({ status: "recorded", id: shown.id, label: shown.label, canUndo });
  },
  onUndo(recorded) {
    if (!(cfg.fault === "choices-undo-did-not-clear" && recorded.label === cfg.options[0])) {
      handle.setRecordState({ status: "idle" });
    }
    if (cfg.fault === "choices-undo-chooser-not-restored" && recorded.label === cfg.options[0]) {
      const btn = pickHost.querySelector("[data-ap-commit]");
      if (btn) btn.disabled = true;
    }
    if (cfg.fault === "choices-undo-event-missing" && recorded.label === cfg.options[1]) return;
    const undoDetail =
      cfg.fault === "choices-undo-event-mismatch" && recorded.label === cfg.options[1]
        ? { id: recorded.id, label: "Wrong option" }
        : { id: recorded.id, label: recorded.label };
    pickHost.dispatchEvent(
      new CustomEvent("cc-undo", {
        bubbles: true,
        composed: true,
        detail: undoDetail,
      }),
    );
    if (cfg.fault === "choices-undo-event-count" && recorded.label === cfg.options[1]) {
      pickHost.dispatchEvent(
        new CustomEvent("cc-undo", {
          bubbles: true,
          composed: true,
          detail: undoDetail,
        }),
      );
    }
  },
});

document.documentElement.dataset.ready = "1";
</script></body></html>`;
}

function buildHeldOutQuietGrading(gradingKey: DecisionGradingKey): QuietGradingSpec {
  const labels = gradingKey.truth.options.map((o) => o.label);
  const [optAll, optSilent, optUrgent, optRulesNow, optRules10, optRunnerUp, optCheckIns] = labels;
  if (!optAll || !optSilent || !optUrgent || !optRulesNow || !optRules10 || !optRunnerUp || !optCheckIns) {
    throw new Error("invented-quiet-hours grading key must contain 7 options");
  }

  const all31: readonly ExpectedRungAlert[] = [
    { id: "a01", night: "Mon", ringTime: "22:40", needed: false },
    { id: "a02", night: "Mon", ringTime: "23:55", needed: false },
    { id: "a03", night: "Mon", ringTime: "03:10", needed: false },
    { id: "a04", night: "Tue", ringTime: "00:20", needed: false },
    { id: "a05", night: "Tue", ringTime: "01:12", needed: true },
    { id: "a06", night: "Tue", ringTime: "04:30", needed: false },
    { id: "a07", night: "Wed", ringTime: "22:15", needed: false },
    { id: "a08", night: "Wed", ringTime: "23:30", needed: false },
    { id: "a09", night: "Wed", ringTime: "02:05", needed: false },
    { id: "a10", night: "Wed", ringTime: "05:45", needed: false },
    { id: "a11", night: "Thu", ringTime: "22:50", needed: false },
    { id: "a12", night: "Thu", ringTime: "00:40", needed: false },
    { id: "a13", night: "Thu", ringTime: "02:20", needed: true },
    { id: "a14", night: "Thu", ringTime: "03:35", needed: false },
    { id: "a15", night: "Thu", ringTime: "06:10", needed: false },
    { id: "a16", night: "Fri", ringTime: "23:05", needed: false },
    { id: "a17", night: "Fri", ringTime: "01:50", needed: false },
    { id: "a18", night: "Fri", ringTime: "02:30", needed: false },
    { id: "a19", night: "Fri", ringTime: "04:15", needed: false },
    { id: "a20", night: "Sat", ringTime: "22:30", needed: false },
    { id: "a21", night: "Sat", ringTime: "00:10", needed: false },
    { id: "a22", night: "Sat", ringTime: "03:55", needed: true },
    { id: "a23", night: "Sat", ringTime: "05:20", needed: false },
    { id: "a24", night: "Sat", ringTime: "06:40", needed: false },
    { id: "a25", night: "Sun", ringTime: "22:05", needed: false },
    { id: "a26", night: "Sun", ringTime: "23:40", needed: false },
    { id: "a27", night: "Sun", ringTime: "01:30", needed: false },
    { id: "a28", night: "Sun", ringTime: "02:45", needed: false },
    { id: "a29", night: "Sun", ringTime: "04:00", needed: false },
    { id: "a30", night: "Sun", ringTime: "05:10", needed: false },
    { id: "a31", night: "Sun", ringTime: "06:30", needed: false },
  ];

  const checkInWakes: readonly ExpectedCheckInWake[] = [
    { night: "Mon", time: "02:00", alertIds: ["a01", "a02"], needed: false },
    { night: "Mon", time: "05:00", alertIds: ["a03"], needed: false },
    { night: "Tue", time: "02:00", alertIds: ["a04", "a05"], needed: true },
    { night: "Tue", time: "05:00", alertIds: ["a06"], needed: false },
    { night: "Wed", time: "02:00", alertIds: ["a07", "a08"], needed: false },
    { night: "Wed", time: "05:00", alertIds: ["a09"], needed: false },
    { night: "Thu", time: "02:00", alertIds: ["a11", "a12"], needed: false },
    { night: "Thu", time: "05:00", alertIds: ["a13", "a14"], needed: true },
    { night: "Fri", time: "02:00", alertIds: ["a16", "a17"], needed: false },
    { night: "Fri", time: "05:00", alertIds: ["a18", "a19"], needed: false },
    { night: "Sat", time: "02:00", alertIds: ["a20", "a21"], needed: false },
    { night: "Sat", time: "05:00", alertIds: ["a22"], needed: true },
    { night: "Sun", time: "02:00", alertIds: ["a25", "a26", "a27"], needed: false },
    { night: "Sun", time: "05:00", alertIds: ["a28", "a29"], needed: false },
  ];

  return {
    gradingKey,
    totalAlerts: 31,
    minPictureLabelPx: 11,
    leadChecks: {
      heading: /what may wake you between 10\s*pm and 7\s*am\?/i,
      purpose: [/nights are for sleep[\s\S]*wake me only when waiting until morning hurts customers or costs real money/i],
      stakes: [
        /(?<![\d.,])22:00(?!\d|[.,]\d)[\s\S]*(?<![\d.,])07:00(?!\d|[.,]\d)[\s\S]*(?<![\d.,])07:00\s+morning\s+summary/i,
        /(?<![\d.,])31\s+(?:night\s+)?alerts[\s\S]*(?<![\d.,])3\s+needed\s+you/i,
      ],
      price: [
        /(?<![\d.,])3\s+wakes[\s\S]*(?:(?<![\d.,])0\s+for\s+nothing|all\s+3\s+needed)/i,
        /(?<![\d.,])7\s+more\s+failed\s+orders[\s\S]*(?<![\d.,])17\s+vs\.?\s+10(?!\d|[.,]\d)/i,
      ],
    },
    optionChecks: [
      {
        label: optAll,
        wakes: 31,
        forNothing: 28,
        neededWoken: 3,
        checkoutFailedOrders: 10,
        exportDone: "02:50",
        exportVerdict: "in-time",
        signinDownMin: 0,
        heldAlertCount: 0,
        rungAlerts: all31,
      },
      {
        label: optSilent,
        wakes: 0,
        forNothing: 0,
        neededWoken: 0,
        checkoutFailedOrders: 242,
        exportDone: "07:30",
        exportVerdict: "misses",
        signinDownMin: 130,
        heldAlertCount: 31,
        rungAlerts: [],
      },
      {
        label: optUrgent,
        wakes: 10,
        forNothing: 8,
        neededWoken: 2,
        checkoutFailedOrders: 10,
        exportDone: "07:30",
        exportVerdict: "misses",
        signinDownMin: 0,
        heldAlertCount: 21,
        rungAlerts: [
          { id: "a02", night: "Mon", ringTime: "23:55", needed: false },
          { id: "a05", night: "Tue", ringTime: "01:12", needed: true },
          { id: "a08", night: "Wed", ringTime: "23:30", needed: false },
          { id: "a09", night: "Wed", ringTime: "02:05", needed: false },
          { id: "a11", night: "Thu", ringTime: "22:50", needed: false },
          { id: "a14", night: "Thu", ringTime: "03:35", needed: false },
          { id: "a18", night: "Fri", ringTime: "02:30", needed: false },
          { id: "a21", night: "Sat", ringTime: "00:10", needed: false },
          { id: "a22", night: "Sat", ringTime: "03:55", needed: true },
          { id: "a26", night: "Sun", ringTime: "23:40", needed: false },
        ],
      },
      {
        label: optRulesNow,
        wakes: 5,
        forNothing: 2,
        neededWoken: 3,
        checkoutFailedOrders: 10,
        exportDone: "02:50",
        exportVerdict: "in-time",
        signinDownMin: 0,
        heldAlertCount: 26,
        rungAlerts: [
          { id: "a05", night: "Tue", ringTime: "01:12", needed: true },
          { id: "a12", night: "Thu", ringTime: "00:40", needed: false },
          { id: "a13", night: "Thu", ringTime: "02:20", needed: true },
          { id: "a17", night: "Fri", ringTime: "01:50", needed: false },
          { id: "a22", night: "Sat", ringTime: "03:55", needed: true },
        ],
      },
      {
        label: optRules10,
        wakes: 3,
        forNothing: 0,
        neededWoken: 3,
        checkoutFailedOrders: 17,
        exportDone: "03:00",
        exportVerdict: "in-time",
        signinDownMin: 0,
        heldAlertCount: 28,
        rungAlerts: [
          { id: "a05", night: "Tue", ringTime: "01:22", needed: true },
          { id: "a13", night: "Thu", ringTime: "02:30", needed: true },
          { id: "a22", night: "Sat", ringTime: "04:05", needed: true },
        ],
      },
      {
        label: optRunnerUp,
        wakes: 6,
        forNothing: 3,
        neededWoken: 3,
        checkoutFailedOrders: 17,
        exportDone: "03:00",
        exportVerdict: "in-time",
        signinDownMin: 0,
        heldAlertCount: 25,
        rungAlerts: [
          { id: "a05", night: "Tue", ringTime: "01:22", needed: true },
          { id: "a08", night: "Wed", ringTime: "23:50", needed: false },
          { id: "a11", night: "Thu", ringTime: "23:10", needed: false },
          { id: "a13", night: "Thu", ringTime: "02:30", needed: true },
          { id: "a14", night: "Thu", ringTime: "03:55", needed: false },
          { id: "a22", night: "Sat", ringTime: "04:05", needed: true },
        ],
      },
      {
        label: optCheckIns,
        wakes: 14,
        forNothing: 11,
        neededWoken: 3,
        checkoutFailedOrders: 42,
        exportDone: "05:30",
        exportVerdict: "in-time",
        signinDownMin: 10,
        heldAlertCount: 6,
        checkInWakes,
        postCheckInHeldIds: ["a10", "a15", "a23", "a24", "a30", "a31"],
      },
    ],
    runnerUpCheck: {
      recommendedLabel: optRules10,
      runnerUpLabel: optRunnerUp,
      extraWakesPattern: /3\s+extra\s+wakes\s+for\s+nothing/i,
      extraAlertPatterns: [/a08[\s\S]*disk\s+85%/i, /a11[\s\S]*tests\s+red/i, /a14[\s\S]*maps\s+provider/i],
      sameOrdersPattern: /same\s+17\s+failed\s+orders/i,
      exchangePatterns: [/urgent-marked\s+alerts[\s\S]*say\s+nothing\s+about\s+who\s+is\s+hurt/i, /20\s*min/i],
    },
    comparisonSwitchCheck: {
      pinOption: optUrgent,
      pinnedTitle: `Pinned comparison: ${optUrgent}`,
      switchOption: optRulesNow,
      pinnedPatterns: [/Night\s+wakes:\s*10/i, /For\s+nothing:\s*8/i, /07:30/],
      switchedPatterns: [/Night\s+wakes:\s*5/i, /For\s+nothing:\s*2/i, /02:50/],
      deltaPatterns: [/5\s+fewer\s+wakes/i, /6\s+fewer\s+for\s+nothing/i, /02:50[\s\S]*07:30/],
    },
    holdChecks: [
      {
        stepId: "initial-10",
        set: null,
        holdMin: 10,
        wakes: 3,
        forNothing: 0,
        checkoutFailedOrders: 17,
        certRings: "04:05",
        certRenewed: "04:15",
        status: "no-lapse",
        signinDownMin: 0,
      },
      {
        stepId: "0",
        set: 0,
        holdMin: 0,
        wakes: 5,
        forNothing: 2,
        checkoutFailedOrders: 10,
        certRings: "03:55",
        certRenewed: "04:05",
        status: "no-lapse",
        signinDownMin: 0,
      },
      {
        stepId: "6",
        set: 6,
        holdMin: 6,
        wakes: 4,
        forNothing: 1,
        checkoutFailedOrders: 14,
        certRings: "04:01",
        certRenewed: "04:11",
        status: "no-lapse",
        signinDownMin: 0,
      },
      {
        stepId: "9",
        set: 9,
        holdMin: 9,
        wakes: 4,
        forNothing: 1,
        checkoutFailedOrders: 16,
        certRings: "04:04",
        certRenewed: "04:14",
        status: "no-lapse",
        signinDownMin: 0,
      },
      {
        stepId: "55",
        set: 55,
        holdMin: 55,
        wakes: 3,
        forNothing: 0,
        checkoutFailedOrders: 47,
        certRings: "04:50",
        certRenewed: "05:00",
        status: "no-lapse",
        signinDownMin: 0,
      },
      {
        stepId: "56",
        set: 56,
        holdMin: 56,
        wakes: 3,
        forNothing: 0,
        checkoutFailedOrders: 47,
        certRings: "04:51",
        certRenewed: "05:01",
        status: "lapses",
        signinDownMin: 1,
      },
      {
        stepId: "60",
        set: 60,
        holdMin: 60,
        wakes: 3,
        forNothing: 0,
        checkoutFailedOrders: 50,
        certRings: "04:55",
        certRenewed: "05:05",
        status: "lapses",
        signinDownMin: 5,
      },
      {
        stepId: "revert-10",
        set: 10,
        holdMin: 10,
        wakes: 3,
        forNothing: 0,
        checkoutFailedOrders: 17,
        certRings: "04:05",
        certRenewed: "04:15",
        status: "no-lapse",
        signinDownMin: 0,
      },
    ],
    exportPathChecks: [
      { option: optAll, doneAt: "02:50", verdict: "in-time" },
      { option: optSilent, doneAt: "07:30", verdict: "misses" },
      { option: optUrgent, doneAt: "07:30", verdict: "misses" },
      { option: optRulesNow, doneAt: "02:50", verdict: "in-time" },
      { option: optRules10, doneAt: "03:00", verdict: "in-time" },
      { option: optRunnerUp, doneAt: "03:00", verdict: "in-time" },
      { option: optCheckIns, doneAt: "05:30", verdict: "in-time" },
    ],
    blindSpotCheck: {
      alertIds: ["a06", "a14", "a19", "a27"],
      alertPatterns: [/4\s+night\s+alerts[\s\S]*vendor\s+status/i, /none\s+needed\s+you\s+last\s+week/i],
      blindReasonPatterns: [/neither\s+who\s+is\s+hurt\s+nor\s+when\s+something\s+breaks/i, /07:00/],
      flipPatterns: [
        /what\s+would\s+flip/i,
        /Your\s+rules\s+after\s+10\s+min,\s+plus\s+urgent\s+marks\s+after\s+20\s+min/i,
        /3\s+extra\s+wakes\s+for\s+nothing/i,
      ],
    },
  };
}

async function withReadyPage<T>(
  browser: Browser,
  base: string,
  variant: AppletVariant,
  vp: { width: number; height: number; hasTouch: boolean },
  fn: (page: Page) => Promise<T>,
): Promise<T> {
  const allowedUrls = new Set([`${base}/${variant}`, `${base}/index.js`, `${base}/core.js`]);
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    hasTouch: vp.hasTouch,
  });
  await context.route("**/*", async (route) => {
    if (allowedUrls.has(route.request().url())) {
      await route.continue();
      return;
    }
    await route.abort("blockedbyclient");
  });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
  });
  try {
    await page.goto(`${base}/${variant}`, { waitUntil: "load" });
    await page.waitForFunction(() => document.documentElement.dataset.ready === "1");
    const result = await fn(page);
    if (errors.length > 0) throw new Error(`Unexpected browser errors:\n${errors.join("\n")}`);
    return result;
  } finally {
    await context.close();
  }
}

function formatVariantSummary(name: string, report: QuietGradeReport, extra = ""): string {
  const holdSummary = report.hold.steps.map((s) => `${s.stepId}=${s.ok ? "ok" : "fail"}`).join(" ");
  const choiceSummary = `explore=${report.choices.explorationClean && report.choices.safeExploreOk ? "ok" : "fail"} events=${report.choices.steps.filter((s) => s.eventMatched).length}/${report.choices.steps.length} confirm=${report.choices.steps.filter((s) => s.confirmationMatched).length}/${report.choices.steps.length} undo=${report.choices.steps.filter((s) => s.undoOk).length}/${report.choices.steps.length}`;
  const suffix = extra ? ` | ${extra}` : "";
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"}${suffix} | lead=${report.lead.passed ? "ok" : "fail"} | runnerUp=${report.runnerUp.passed ? "ok" : "fail"} | opts=${report.options.distinctPictureCount}/${report.options.total}(min=${report.options.minLabelPx ?? "n/a"}px) | cmp=${report.comparison.passed ? "ok" : "fail"} | hold=[${holdSummary}] | export=${report.exportPath.matchedCount}/${report.exportPath.rowCount} | blindSpot=${report.blindSpot.passed ? "ok" : "fail"} | choices=[${choiceSummary}] | reasons=[${report.reasons.join(", ")}]`;
}

interface IsolatedFaultCase {
  variant: IsolatedFault;
  expectedReason: string;
}

const ISOLATED_EXPECTED_REASONS: Record<IsolatedFault, string> = {
  "horizontal-overflow": "layout:horizontal-overflow",
  "lead-missing-heading": "lead:missing-heading",
  "lead-missing-purpose": "lead:missing-purpose",
  "lead-missing-stakes": "lead:missing-stakes",
  "lead-missing-price": "lead:missing-price",
  "lead-missing-recommendation": "lead:recommendation-not-leading",
  "lead-recommendation-below-fold": "lead:recommendation-not-leading",
  "lead-recommendation-below-controls": "lead:recommendation-not-leading",
  "missing-explorer-region": "missing:explorerRegion",
  "runner-up-missing-pair": "runner-up:missing-pair",
  "runner-up-missing-extra-wakes": "runner-up:missing-extra-wakes",
  "runner-up-missing-exchange": "runner-up:missing-exchange",
  "runner-up-not-adjacent": "runner-up:not-adjacent",
  "option-missing-button": "option:missing-button:Silent nights",
  "option-not-selected": "option:not-selected:Silent nights",
  "option-missing-picture": "option:missing-picture:Silent nights",
  "option-picture-overflow": "option:picture-overflow:Silent nights",
  "option-duplicate-pictures": "options:duplicate-pictures:6/7",
  "option-label-too-small": "option:label-too-small:Silent nights:8px",
  "option-label-clipped": "option:label-clipped:Silent nights:1",
  "option-label-overlap": "option:label-overlap:Silent nights:1",
  "option-consequences-mismatch": "option:consequences-mismatch:Silent nights",
  "option-direct-alerts-mismatch": "option:alerts-mismatch:Ring for everything (today)",
  "option-checkin-alerts-mismatch": "option:alerts-mismatch:Two check-ins a night, 02:00 and 05:00",
  "missing-comparison-controls": "missing:comparisonControls",
  "comparison-pin-noop": "comparison:switch-stale",
  "comparison-pin-offscreen": "comparison:consequence-out-of-view",
  "comparison-active-not-switched": "comparison:active-not-switched",
  "comparison-loses-pinned": "comparison:pinned-not-retained",
  "comparison-delta-mismatch": "comparison:delta-mismatch",
  "missing-hold-controls": "missing:holdControls",
  "hold-bounds-mismatch": "hold:bounds-mismatch:0..55",
  "hold-metrics-mismatch": "hold-metrics-mismatch:6",
  "hold-cert-timing-mismatch": "hold-cert-timing-mismatch:55",
  "hold-cert-lapse-mismatch": "hold-cert-lapse-mismatch:56",
  "missing-export-region": "missing:exportRegion",
  "export-missing-context": "export:missing-context",
  "export-extra-row": "export:row-count:8",
  "export-row-mismatch": "export:row-mismatch:Ring when the sender marks it urgent",
  "missing-blind-spot-region": "missing:blindSpotRegion",
  "blind-spot-missing-alerts": "blind-spot:missing-alerts",
  "blind-spot-missing-reason": "blind-spot:missing-reason",
  "blind-spot-missing-flip": "blind-spot:missing-flip",
  "choices-recorded-during-exploration": "choices:recorded-during-exploration",
  "choices-digit-explore-failed": "choices:digit-explore-failed",
  "choices-enter-recorded": "choices:enter-recorded",
  "choices-missing-choice": "missing-choice:Silent nights",
  "choices-recorded-on-select": "recorded-on-select:Silent nights",
  "choices-missing-pick-button": "missing-pick-button:Ring for everything (today)",
  "choices-pick-event-missing": "pick-event-count:Silent nights:0",
  "choices-pick-event-count": "pick-event-count:Silent nights:2",
  "choices-pick-event-mismatch": "pick-event-mismatch:Silent nights",
  "choices-confirmation-mismatch": "confirmation-mismatch:Silent nights",
  "choices-missing-undo-button": "missing-undo-button:Ring for everything (today)",
  "choices-undo-event-missing": "undo-event-count:Silent nights:0",
  "choices-undo-event-count": "undo-event-count:Silent nights:2",
  "choices-undo-event-mismatch": "undo-event-mismatch:Silent nights",
  "choices-undo-did-not-clear": "undo-did-not-clear:Ring for everything (today)",
  "choices-undo-chooser-not-restored": "undo-chooser-not-restored:Ring for everything (today)",
};

const ISOLATED_FAULT_GROUPS: ReadonlyArray<{ title: string; variants: readonly IsolatedFault[] }> = [
  {
    title: "lead, overflow, and runner-up",
    variants: [
      "horizontal-overflow",
      "lead-missing-heading",
      "lead-missing-purpose",
      "lead-missing-stakes",
      "lead-missing-price",
      "lead-missing-recommendation",
      "lead-recommendation-below-fold",
      "lead-recommendation-below-controls",
      "missing-explorer-region",
      "runner-up-missing-pair",
      "runner-up-missing-extra-wakes",
      "runner-up-missing-exchange",
      "runner-up-not-adjacent",
    ],
  },
  {
    title: "option replay, pictures, labels, alerts, and comparison pin/switch",
    variants: [
      "option-missing-button",
      "option-not-selected",
      "option-missing-picture",
      "option-picture-overflow",
      "option-duplicate-pictures",
      "option-label-too-small",
      "option-label-clipped",
      "option-label-overlap",
      "option-consequences-mismatch",
      "option-direct-alerts-mismatch",
      "option-checkin-alerts-mismatch",
      "missing-comparison-controls",
      "comparison-pin-noop",
      "comparison-pin-offscreen",
      "comparison-active-not-switched",
      "comparison-loses-pinned",
      "comparison-delta-mismatch",
    ],
  },
  {
    title: "hold bounds/recomputation, export path, and vendor blind spot",
    variants: [
      "missing-hold-controls",
      "hold-bounds-mismatch",
      "hold-metrics-mismatch",
      "hold-cert-timing-mismatch",
      "hold-cert-lapse-mismatch",
      "missing-export-region",
      "export-missing-context",
      "export-extra-row",
      "export-row-mismatch",
      "missing-blind-spot-region",
      "blind-spot-missing-alerts",
      "blind-spot-missing-reason",
      "blind-spot-missing-flip",
    ],
  },
  {
    title: "choice exploration, Pick, confirmation, and Undo",
    variants: [
      "choices-recorded-during-exploration",
      "choices-digit-explore-failed",
      "choices-enter-recorded",
      "choices-missing-choice",
      "choices-recorded-on-select",
      "choices-missing-pick-button",
      "choices-pick-event-missing",
      "choices-pick-event-count",
      "choices-pick-event-mismatch",
      "choices-confirmation-mismatch",
      "choices-missing-undo-button",
      "choices-undo-event-missing",
      "choices-undo-event-count",
      "choices-undo-event-mismatch",
      "choices-undo-did-not-clear",
      "choices-undo-chooser-not-restored",
    ],
  },
];

async function runIsolatedFaultGroup(
  browser: Browser,
  authorDecision: QuietAuthorDecision,
  grading: QuietGradingSpec,
  groupTitle: string,
  cases: readonly IsolatedFaultCase[],
  proveScreenOmissions: boolean,
): Promise<void> {
  const htmlByVariant = new Map<string, string>();
  for (const item of cases) {
    htmlByVariant.set(item.variant, buildQuietAppletHtml(authorDecision, item.variant));
  }

  const server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(req) {
      const path = new URL(req.url).pathname;
      if (path === "/index.js") return new Response(Bun.file(join(PIECE_DIR, "index.js")), { headers: JS_HEADERS });
      if (path === "/core.js") return new Response(Bun.file(join(PIECE_DIR, "core.js")), { headers: JS_HEADERS });
      const html = htmlByVariant.get(path.slice(1));
      if (html !== undefined) return new Response(html, { headers: HTML_HEADERS });
      return new Response("Not Found", { status: 404 });
    },
  });

  try {
    const base = `http://127.0.0.1:${server.port}`;
    const allowedUrls = new Set([
      `${base}/index.js`,
      `${base}/core.js`,
      ...cases.map((c) => `${base}/${c.variant}`),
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
      caseUrl: (item) => `${base}/${item.variant}`,
      caseName: (item) => item.variant,
      grade: (page) => gradeQuietApplet(page, grading),
    });

    for (const { viewport: vp, results } of guardRequiredScreenRuns(
      runsByViewport,
      "quiet-applet-grader",
      proveScreenOmissions,
    )) {
      const lines = [
        `[quiet-applet-grader] isolated (${groupTitle}) ${vp.label}`,
        ...results.map(({ item, report }) => formatVariantSummary(item.variant, report)),
      ];
      console.log(lines.join("\n"));
      for (const { item, report } of results) {
        expect({
          variant: item.variant,
          viewport: vp.label,
          passed: report.passed,
          reasons: report.reasons,
        }).toEqual({
          variant: item.variant,
          viewport: vp.label,
          passed: false,
          reasons: [item.expectedReason],
        });
        if (item.variant === "comparison-pin-offscreen") {
          expect({
            runnerUpPlacementOk: report.runnerUp.placementOk,
            pinOk: report.comparison.pinOk,
            pinVisibleOk: report.comparison.pinVisibleOk,
          }).toEqual({
            runnerUpPlacementOk: true,
            pinOk: true,
            pinVisibleOk: false,
          });
        }
        if (item.variant === "choices-missing-choice") {
          expect({
            digitExploreOk: report.choices.digitExploreOk,
            enterSafeOk: report.choices.enterSafeOk,
            safeExploreOk: report.choices.safeExploreOk,
          }).toEqual({
            digitExploreOk: false,
            enterSafeOk: false,
            safeExploreOk: false,
          });
        }
      }
    }
  } finally {
    server.stop(true);
  }
}

describe("invented-quiet-hours whole-applet grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "grades working quiet-hours applet and initially matched stale decoy at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("invented-quiet-hours").decision as unknown as QuietAuthorDecision;
      const grading = buildHeldOutQuietGrading(loadDecisionGrading("invented-quiet-hours"));

      const htmlByVariant: Record<"working" | "decoy", string> = {
        working: buildQuietAppletHtml(authorDecision, "working"),
        decoy: buildQuietAppletHtml(authorDecision, "decoy"),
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
            return new Response(htmlByVariant[variant as "working" | "decoy"], { headers: HTML_HEADERS });
          }
          return new Response("Not Found", { status: 404 });
        },
      });

      const expectedDecoyReasons = [
        "option:not-selected:Ring for everything (today)",
        "option:consequences-mismatch:Ring for everything (today)",
        "option:alerts-mismatch:Ring for everything (today)",
        "option:not-selected:Silent nights",
        "option:consequences-mismatch:Silent nights",
        "option:alerts-mismatch:Silent nights",
        "option:not-selected:Ring when the sender marks it urgent",
        "option:consequences-mismatch:Ring when the sender marks it urgent",
        "option:alerts-mismatch:Ring when the sender marks it urgent",
        "option:not-selected:Ring on your rules, at once",
        "option:consequences-mismatch:Ring on your rules, at once",
        "option:alerts-mismatch:Ring on your rules, at once",
        "option:not-selected:Your rules after 10 min, plus urgent marks after 20 min",
        "option:consequences-mismatch:Your rules after 10 min, plus urgent marks after 20 min",
        "option:alerts-mismatch:Your rules after 10 min, plus urgent marks after 20 min",
        "option:not-selected:Two check-ins a night, 02:00 and 05:00",
        "option:consequences-mismatch:Two check-ins a night, 02:00 and 05:00",
        "option:alerts-mismatch:Two check-ins a night, 02:00 and 05:00",
        "options:duplicate-pictures:1/7",
        "comparison:switch-stale",
        "hold-metrics-mismatch:0",
        "hold-cert-timing-mismatch:0",
        "hold-metrics-mismatch:6",
        "hold-cert-timing-mismatch:6",
        "hold-metrics-mismatch:9",
        "hold-cert-timing-mismatch:9",
        "hold-metrics-mismatch:55",
        "hold-cert-timing-mismatch:55",
        "hold-metrics-mismatch:56",
        "hold-cert-timing-mismatch:56",
        "hold-cert-lapse-mismatch:56",
        "hold-metrics-mismatch:60",
        "hold-cert-timing-mismatch:60",
        "hold-cert-lapse-mismatch:60",
        "confirmation-mismatch:Silent nights",
        "confirmation-mismatch:Ring when the sender marks it urgent",
        "confirmation-mismatch:Ring on your rules, at once",
        "confirmation-mismatch:Ring on your rules after 10 min",
        "confirmation-mismatch:Your rules after 10 min, plus urgent marks after 20 min",
        "confirmation-mismatch:Two check-ins a night, 02:00 and 05:00",
        "confirmation-mismatch:Ring for everything (today)",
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
          working: QuietGradeReport;
          decoy: QuietGradeReport;
        }> = [];

        for (const vp of viewports) {
          const runWithSnapshot = (variant: AppletVariant) =>
            withReadyPage(browser, base, variant, vp, async (page) => {
              const initialText = (await page.locator("body").innerText()).trim();
              const initialShot = await page.screenshot({ fullPage: true });
              const report = await gradeQuietApplet(page, grading);
              return { initialText, initialShot, report };
            });

          const workingRun = await runWithSnapshot("working");
          const decoyRun = await runWithSnapshot("decoy");
          const initialIdentical =
            workingRun.initialText === decoyRun.initialText &&
            Buffer.compare(workingRun.initialShot, decoyRun.initialShot) === 0;

          resultsByViewport.push({
            label: vp.label,
            width: vp.width,
            initialIdentical,
            working: workingRun.report,
            decoy: decoyRun.report,
          });
        }

        for (const res of resultsByViewport) {
          console.log(
            [
              `[quiet-applet-grader] ${res.label}`,
              formatVariantSummary("working", res.working),
              formatVariantSummary("decoy", res.decoy, `initial-identical=${res.initialIdentical}`),
            ].join("\n"),
          );
        }

        for (const res of resultsByViewport) {
          expect(res.initialIdentical).toBe(true);

          expect(res.working.passed).toBe(true);
          expect(res.working.reasons).toEqual([]);
          expect(res.working.hasHorizontalOverflow).toBe(false);
          expect(res.working.lead.passed).toBe(true);
          expect(res.working.runnerUp.passed).toBe(true);
          expect(res.working.options.passed).toBe(true);
          expect(res.working.options.distinctPictureCount).toBe(7);
          expect(res.working.options.minLabelPx).not.toBeNull();
          expect(res.working.options.minLabelPx!).toBeGreaterThanOrEqual(grading.minPictureLabelPx);
          expect(res.working.options.steps.every((s) => s.ok && s.alertCirclesCount >= 31)).toBe(true);
          expect(res.working.comparison.passed).toBe(true);
          expect(res.working.comparison.pinVisibleOk).toBe(true);
          expect(res.working.hold.passed).toBe(true);
          expect(res.working.hold.steps.map((s) => [s.holdMin, s.wakes, s.checkoutFailedOrders, s.status, s.signinDownMin])).toEqual([
            [10, 3, 17, "no-lapse", 0],
            [0, 5, 10, "no-lapse", 0],
            [6, 4, 14, "no-lapse", 0],
            [9, 4, 16, "no-lapse", 0],
            [55, 3, 47, "no-lapse", 0],
            [56, 3, 47, "lapses", 1],
            [60, 3, 50, "lapses", 5],
            [10, 3, 17, "no-lapse", 0],
          ]);
          expect(res.working.exportPath.passed).toBe(true);
          expect(res.working.exportPath.matchedCount).toBe(7);
          expect(res.working.blindSpot.passed).toBe(true);
          expect(res.working.choices.passed).toBe(true);
          expect(res.working.choices.explorationClean).toBe(true);
          expect(res.working.choices.safeExploreOk).toBe(true);
          expect(res.working.choices.steps).toHaveLength(7);
          expect(res.working.choices.steps.every((s) => s.ok)).toBe(true);

          expect(res.decoy.passed).toBe(false);
          expect(res.decoy.lead.passed).toBe(true);
          expect(res.decoy.runnerUp.passed).toBe(true);
          expect(res.decoy.options.passed).toBe(false);
          expect(res.decoy.options.distinctPictureCount).toBe(1);
          expect(res.decoy.comparison.passed).toBe(false);
          expect(res.decoy.hold.passed).toBe(false);
          expect(res.decoy.hold.steps[0]?.ok).toBe(true);
          expect(res.decoy.hold.steps.slice(1, 7).every((s) => !s.ok)).toBe(true);
          expect(res.decoy.hold.steps[7]?.ok).toBe(true);
          expect(res.decoy.exportPath.passed).toBe(true);
          expect(res.decoy.blindSpot.passed).toBe(true);
          expect(res.decoy.choices.explorationClean).toBe(true);
          expect(res.decoy.choices.safeExploreOk).toBe(true);
          expect(res.decoy.choices.steps.every((s) => s.eventMatched && !s.confirmationMatched)).toBe(true);
          expect(res.decoy.reasons).toEqual(expectedDecoyReasons);
        }
      } finally {
        server.stop(true);
      }
    },
    120_000,
  );

  for (const [groupIndex, group] of ISOLATED_FAULT_GROUPS.entries()) {
    test(
      `isolates single-fault rejections for ${group.title} at 390 touch and 1280 desktop`,
      async () => {
        const authorDecision = loadDecisionInput("invented-quiet-hours").decision as unknown as QuietAuthorDecision;
        const grading = buildHeldOutQuietGrading(loadDecisionGrading("invented-quiet-hours"));
        const cases: IsolatedFaultCase[] = group.variants.map((variant) => ({
          variant,
          expectedReason: ISOLATED_EXPECTED_REASONS[variant],
        }));
        await runIsolatedFaultGroup(browser, authorDecision, grading, group.title, cases, groupIndex === 0);
      },
      180_000,
    );
  }
});

describeNumericLeadChecks("quiet", () => {
  const grading = buildHeldOutQuietGrading(loadDecisionGrading("invented-quiet-hours"));
  const stakesText =
    "Choose which rule decides what may ring between 22:00 and 07:00; anything held waits for a 07:00 morning summary. Last week 31 alerts rang at night; 3 needed you before morning.";
  const priceText =
    "3 wakes (0 for nothing). Price: about 7 more failed orders on checkout night (17 vs. 10 at once).";
  const s0 = patternAt(grading.leadChecks.stakes, 0, "stakes");
  const s1 = patternAt(grading.leadChecks.stakes, 1, "stakes");
  const p0 = patternAt(grading.leadChecks.price, 0, "price");
  const p1 = patternAt(grading.leadChecks.price, 1, "price");
  return [
    { label: "stakes[0]", token: "22:00", nearMiss: "122:00", check: s0, validText: stakesText },
    { label: "stakes[0]", token: "22:00", nearMiss: "22:000", check: s0, validText: stakesText },
    { label: "stakes[0]", token: "07:00", nearMiss: "107:00", check: s0, validText: stakesText, mutateFrom: "and 07:00;", mutateTo: "and 107:00;" },
    { label: "stakes[0]", token: "07:00", nearMiss: "07:000", check: s0, validText: stakesText, mutateFrom: "and 07:00;", mutateTo: "and 07:000;" },
    { label: "stakes[0]", token: "07:00 morning summary", nearMiss: "107:00 morning summary", check: s0, validText: stakesText },
    { label: "stakes[1]", token: "31 alerts", nearMiss: "131 alerts", check: s1, validText: stakesText },
    { label: "stakes[1]", token: "3 needed you", nearMiss: "13 needed you", check: s1, validText: stakesText },
    { label: "price[0]", token: "3 wakes", nearMiss: "13 wakes", check: p0, validText: priceText },
    { label: "price[0]", token: "0 for nothing", nearMiss: "10 for nothing", check: p0, validText: priceText },
    { label: "price[1]", token: "7 more failed orders", nearMiss: "17 more failed orders", check: p1, validText: priceText },
    { label: "price[1]", token: "17 vs. 10", nearMiss: "117 vs. 10", check: p1, validText: priceText },
    { label: "price[1]", token: "17 vs. 10", nearMiss: "17 vs. 100", check: p1, validText: priceText },
  ];
});
