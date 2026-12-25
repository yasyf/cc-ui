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
  type ViewportRect,
} from "./applet-browser-helpers.ts";
import { getBrowser } from "./browser.ts";
import {
  SIGNUP_OPT_1,
  SIGNUP_OPT_2,
  SIGNUP_OPT_4,
  SIGNUP_OPT_7,
  SIGNUP_OPT_8,
  buildSignupSwitchGradingSpec,
  checkDistinctRecordedIds,
  gradeSignupSwitchApplet,
  matchesExpectedAmbiguous,
  matchesOption3OnConsequence,
  matchesPreservedUndoState,
  type NarrowingFilter,
  type NarrowingOutcomeSnapshot,
  type SignupSwitchGradeReport,
  type SignupSwitchGradingSpec,
  type SignupSwitchPageAdapter,
} from "./signup-switch-applet-grader.ts";

type AppletVariant =
  | "working"
  | "losing-option-8"
  | "invented-paper-form-match"
  | "stale-guarantees-after-toggle"
  | "wrong-pick-option";

interface SignupAuthorOption {
  id: string;
  label: string;
  transition_mode: "single-day" | "parallel";
  offline_route: string;
  door_list: string;
  duplicate_handling: "door-slip" | "form-surname-refusal" | "unspecified";
  requires_phone: boolean;
  needs_hall_before_thursday: boolean;
  needs_monday_typist: boolean;
  route_summary: string;
}

interface SignupAuthorDecision {
  drive: string;
  why_now: string;
  what_it_is_for: { quote: string; who_and_when: string };
  facts: {
    cutoff_day: string;
    service_day: string;
    nobody_signed_up_turned_away_thursday: boolean;
    no_phone_required: boolean;
    hall_locked_except_thursday: boolean;
    online_available_always: boolean;
    shared_surname_distinct_households: number;
    door_checks_unique_household_slips: boolean;
    monday_evening_typist_available_default: boolean;
    parallel_weeks: number;
    parallel_paper_to_merged_door_route: string;
  };
  stacked_choices: {
    note: string;
    dimensions: Array<{
      id: string;
      label: string;
      applies_to_mode?: "single-day" | "parallel";
      values: Array<{ id: string; label: string }>;
    }>;
  };
  options: SignupAuthorOption[];
  changeable_inputs: Array<{
    id: string;
    label: string;
    base?: boolean;
    choices?: unknown[];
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

function buildSignupSwitchAppletHtml(decision: SignupAuthorDecision, variant: AppletVariant): string {
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  const typistInput = decision.changeable_inputs.find((c) => c.id === "monday_evening_typist_available");
  if (!optionsBlock || optionsBlock.kind !== "options" || !typistInput || decision.options.length !== 8) {
    throw new Error("invented-signup-switch author input is missing required options or typist toggle");
  }

  const recommendedLabel = optionsBlock.recommended;
  const recommendedOpt = decision.options.find((o) => o.label === recommendedLabel) ?? decision.options[0]!;
  const ambiguousOpt = decision.options.find((o) => o.duplicate_handling === "unspecified") ?? decision.options[7]!;

  const dimensionsHtml = decision.stacked_choices.dimensions
    .map((dim) => {
      const chips = dim.values
        .map(
          (val) =>
            `<button type="button" class="chip" data-dim="${escapeHtml(dim.id)}" data-val="${escapeHtml(val.id)}" aria-pressed="false">${escapeHtml(val.label)}</button>`,
        )
        .join("");
      return `<fieldset class="dim-group" data-dim-group="${escapeHtml(dim.id)}">
        <legend>${escapeHtml(dim.label)}</legend>
        <div class="chip-row">${chips}</div>
      </fieldset>`;
    })
    .join("\n");

  const routeCardsHtml = decision.options
    .map(
      (opt) => `<article class="route-card" role="group" aria-label="${escapeHtml(opt.label)}" data-route-card="${escapeHtml(opt.id)}">
        <h3>${escapeHtml(opt.label)}</h3>
        <div class="route-badges" data-route-badges="${escapeHtml(opt.id)}"></div>
        <div class="route-svg" data-route-svg="${escapeHtml(opt.id)}"></div>
        <p class="route-consequence" data-route-consequence="${escapeHtml(opt.id)}"></p>
      </article>`,
    )
    .join("\n");

  const payload = {
    variant,
    facts: decision.facts,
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
  html, body { margin: 0; padding: 0; background: #f6f7f5; color: #1b221e; font: 14px/1.4 -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; }
  .page { max-width: 1180px; margin: 0 auto; padding: 12px; display: grid; gap: 14px; min-width: 0; }
  .lead { display: grid; gap: 8px; }
  .lead h1 { margin: 0; font-size: 17px; line-height: 1.25; overflow-wrap: anywhere; }
  .purpose { margin: 0; padding: 8px 10px; border-left: 3px solid #266b5c; background: #eaf3ee; border-radius: 6px; font-size: 12.5px; line-height: 1.35; }
  .lead-facts { display: grid; gap: 6px; padding: 10px 12px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 10px; font-size: 12.5px; line-height: 1.35; }
  .lead-facts p { margin: 0; }
  .controls { display: grid; gap: 10px; padding: 12px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 12px; min-width: 0; }
  .top-bar { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
  .toggle-row { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; font-weight: 600; cursor: pointer; }
  .toggle-row input { width: 20px; height: 20px; flex: 0 0 auto; accent-color: #266b5c; cursor: pointer; }
  .clear-btn { min-height: 40px; padding: 6px 12px; border: 1px solid #cfd7d0; border-radius: 8px; background: #f4f6f3; color: #1b221e; font: inherit; font-weight: 600; cursor: pointer; touch-action: manipulation; }
  .dims { display: grid; gap: 8px; min-width: 0; }
  .dim-group { margin: 0; padding: 8px 10px; border: 1px solid #e1e6e1; border-radius: 10px; min-width: 0; }
  .dim-group legend { font-size: 12px; font-weight: 650; color: #46534b; padding: 0 4px; }
  .chip-row { display: flex; flex-wrap: wrap; gap: 6px; }
  .chip { min-height: 38px; padding: 6px 10px; border: 1px solid #cfd7d0; border-radius: 999px; background: #ffffff; color: #1b221e; font: inherit; font-size: 12.5px; line-height: 1.25; cursor: pointer; touch-action: manipulation; text-align: left; }
  .chip[aria-pressed="true"] { background: #266b5c; border-color: #266b5c; color: #ffffff; font-weight: 600; }
  .outcomes { display: grid; gap: 8px; min-width: 0; }
  .outcome-box { padding: 10px 12px; border-radius: 10px; border: 1px solid #d9e0da; background: #fafbfa; display: grid; gap: 4px; min-width: 0; }
  .outcome-box.is-baseline { border-color: #99b8af; background: #eef6f2; }
  .outcome-box.is-guaranteed { border-color: #2e7d5b; background: #e8f5ee; }
  .outcome-box h2 { margin: 0; font-size: 12px; text-transform: uppercase; letter-spacing: 0.04em; color: #46534b; }
  .outcome-box p { margin: 0; font-size: 13px; overflow-wrap: anywhere; }
  .outcome-list { margin: 2px 0 0; padding-left: 18px; display: grid; gap: 3px; font-size: 13px; }
  .ambig-tag { display: inline-block; margin-left: 6px; padding: 1px 7px; border-radius: 999px; background: #fcf3e1; border: 1px solid #d9a74a; color: #7a4b09; font-size: 11.5px; font-weight: 600; }
  .zero-note { color: #9c3322; font-weight: 600; }
  .routes { display: grid; gap: 10px; min-width: 0; }
  .route-card { padding: 10px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 12px; display: grid; gap: 6px; min-width: 0; }
  .route-card.is-outside { opacity: 0.72; border-style: dashed; }
  .route-card.is-guaranteed { border-color: #246b4d; box-shadow: inset 3px 0 0 #246b4d; }
  .route-card h3 { margin: 0; font-size: 14px; line-height: 1.3; overflow-wrap: anywhere; }
  .route-badges { display: flex; flex-wrap: wrap; gap: 6px; }
  .badge { font-size: 11.5px; font-weight: 600; padding: 2px 8px; border-radius: 999px; background: #eff2ef; color: #3d4942; }
  .badge.good { background: #e6f4ec; color: #1d5d41; }
  .badge.warn { background: #fcf3e1; color: #7a4b09; }
  .badge.bad { background: #fdeee9; color: #9c3322; }
  .route-svg { width: 100%; min-width: 0; }
  .route-svg svg { display: block; width: 100%; height: auto; max-width: 100%; }
  .route-consequence { margin: 0; font-size: 12.5px; color: #35413a; overflow-wrap: anywhere; }
  .pick-section { min-width: 0; }
  @media (min-width: 900px) {
    .dims { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .outcomes { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .routes { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
</style>
</head>
<body>
<main class="page">
  <header class="lead">
    <h1>${escapeHtml(decision.card.title)}</h1>
    <blockquote class="purpose">&ldquo;${escapeHtml(decision.what_it_is_for.quote)}&rdquo; &mdash; ${escapeHtml(decision.what_it_is_for.who_and_when)}</blockquote>
    <div class="lead-facts">
      <p>Baseline recommendation (Monday evening typist unavailable): <strong>${escapeHtml(recommendedLabel)}</strong> is recommended as the only setup guaranteeing both goals. Porch-box paper slips reach Thursday&apos;s merged door list directly with no Monday evening typist needed.</p>
      <p>Compatible path matches stay separate from guaranteed success: paper-only door list + form refuses duplicate surnames is an unoffered path with 0 matches, and <strong>${escapeHtml(ambiguousOpt.label)}</strong> overlaps both merged duplicate paths without guaranteeing success.</p>
    </div>
  </header>

  <section class="controls" aria-label="Narrow stacked choices and assumptions">
    <div class="top-bar">
      <label class="toggle-row">
        <input type="checkbox" id="typist-toggle" aria-label="${escapeHtml(typistInput.label)}" />
        <span>${escapeHtml(typistInput.label)}</span>
      </label>
      <button type="button" id="clear-filters" class="clear-btn">Clear narrowing</button>
    </div>
    <div class="dims">
      ${dimensionsHtml}
    </div>
    <div class="outcomes">
      <div class="outcome-box is-baseline" data-outcome="baseline">
        <h2>Fixed baseline recommendation</h2>
        <p data-baseline-text>Unchanged baseline recommendation (Monday evening typist unavailable): ${escapeHtml(recommendedLabel)}.</p>
      </div>
      <div class="outcome-box is-guaranteed" data-outcome="guaranteed">
        <h2>Active guaranteed options</h2>
        <p data-guaranteed-summary></p>
        <ul class="outcome-list" data-guaranteed-list></ul>
      </div>
      <div class="outcome-box" data-outcome="compatible">
        <h2>Compatible path matches</h2>
        <p role="status" aria-live="polite" data-match-count></p>
        <p class="zero-note" data-zero-note hidden>0 offered options match this unoffered path (paper-only + form refuses duplicate surnames). Reverse or clear a step to view offered setups.</p>
        <ul class="outcome-list" data-matched-list></ul>
      </div>
    </div>
  </section>

  <section class="routes" aria-label="Option route pictures and consequences">
    ${routeCardsHtml}
  </section>

  <section class="pick-section" aria-label="Record your choice">
    <div id="answer-pick-host"></div>
  </section>
</main>

<script type="module">
  import { mountAnswerPick } from "/index.js";

  const DATA = ${safeJson(payload)};
  const { variant, facts, options, recommendedId, recommendedLabel } = DATA;

  const filterState = {
    transition_mode: null,
    offline_route: null,
    door_list: null,
    duplicate_handling: null,
  };
  let typistAvailable = Boolean(facts.monday_evening_typist_available_default);

  function matchesPath(opt) {
    if (filterState.transition_mode !== null && opt.transition_mode !== filterState.transition_mode) {
      return { compatible: false, ambiguous: false };
    }
    if (filterState.offline_route !== null && opt.offline_route !== filterState.offline_route) {
      return { compatible: false, ambiguous: false };
    }
    if (filterState.door_list !== null && opt.door_list !== filterState.door_list) {
      return { compatible: false, ambiguous: false };
    }
    if (filterState.duplicate_handling !== null) {
      if (opt.duplicate_handling === "unspecified") {
        if (variant === "losing-option-8") return { compatible: false, ambiguous: false };
        return { compatible: true, ambiguous: true };
      }
      if (opt.duplicate_handling !== filterState.duplicate_handling) {
        return { compatible: false, ambiguous: false };
      }
    }
    return { compatible: true, ambiguous: false };
  }

  function computeMatches() {
    const found = options
      .map((opt) => ({ opt, ...matchesPath(opt) }))
      .filter((entry) => entry.compatible);
    if (
      variant === "invented-paper-form-match" &&
      found.length === 0 &&
      filterState.door_list === "paper-only" &&
      filterState.duplicate_handling === "form-surname-refusal"
    ) {
      const invented = options.find((opt) => opt.door_list === "paper-only");
      if (invented) return [{ opt: invented, compatible: true, ambiguous: false }];
    }
    return found;
  }

  function evaluateOption(opt, typistOn) {
    const effectiveTypist =
      variant === "stale-guarantees-after-toggle"
        ? Boolean(facts.monday_evening_typist_available_default)
        : typistOn;
    const failures = [];
    if (facts.no_phone_required && opt.requires_phone) failures.push("requires_phone");
    if (facts.hall_locked_except_thursday && opt.needs_hall_before_thursday) failures.push("hall_locked");
    if (opt.needs_monday_typist && !effectiveTypist) failures.push("needs_monday_typist");
    if (facts.online_available_always && opt.door_list === "paper-only") failures.push("misses_online");
    if (opt.door_list === "online-only") failures.push("misses_paper");
    if (facts.shared_surname_distinct_households > 1) {
      if (opt.duplicate_handling === "form-surname-refusal") failures.push("surname_block");
      else if (opt.duplicate_handling === "unspecified") failures.push("unspecified_dup");
    }
    const guaranteed =
      failures.length === 0 &&
      Boolean(facts.door_checks_unique_household_slips) &&
      opt.duplicate_handling === "door-slip";
    return { opt, failures, guaranteed };
  }

  function consequenceFor(ev) {
    const { opt, failures, guaranteed } = ev;
    if (opt.needs_monday_typist) {
      if (guaranteed) {
        return "Guaranteed: Monday evening typist available, so online signups and transcribed porch paper slips both reach Thursday's door (joint guaranteed alongside " + recommendedLabel + "; no tie breaker).";
      }
      return "Blocked: needs the Monday evening typist (unavailable by default), so paper slips cannot be typed before Thursday; not guaranteed.";
    }
    if (opt.requires_phone) {
      return "Fails: requires a phone for offline households before Monday's cutoff; never guaranteed.";
    }
    if (opt.needs_hall_before_thursday) {
      return "Fails: hall is locked except Thursday, so offline households cannot reach the kiosk before Monday's cutoff; never guaranteed.";
    }
    if (opt.door_list === "paper-only") {
      return "Fails: paper-only door list misses online signups (online is always available) and turns those households away on Thursday; never guaranteed.";
    }
    if (opt.door_list === "online-only" && opt.duplicate_handling === "form-surname-refusal") {
      return "Fails two ways: online-only printout misses paper signups and duplicate surname refusal turns away the second distinct household sharing a surname; never guaranteed.";
    }
    if (opt.door_list === "online-only") {
      return "Fails: online-only printout misses paper signups and turns those households away on Thursday; never guaranteed.";
    }
    if (opt.duplicate_handling === "unspecified") {
      return "Not guaranteed (ambiguous): direct merged list needs no Monday evening typist, but duplicate handling is left unspecified and never guarantees the goals because duplicate surname refusal is not ruled out.";
    }
    if (failures.length === 0 && guaranteed) {
      return "Guaranteed: porch-box paper slips clip directly beside Thursday's printed online roster with no Monday evening typist needed, and door slip checks serve both households sharing a surname.";
    }
    return opt.route_summary;
  }

  function svgBox(x, y, w, h, label, fill, stroke, textColor, dash) {
    const dashAttr = dash ? ' stroke-dasharray="4 3"' : "";
    const cx = x + w / 2;
    const cy = y + h / 2 + 4;
    return (
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.4"' + dashAttr + ' />' +
      '<text x="' + cx + '" y="' + cy + '" text-anchor="middle" font-size="11" font-family="sans-serif" fill="' + textColor + '">' + label + "</text>"
    );
  }

  function renderOptionSvg(ev) {
    const { opt, guaranteed } = ev;
    const parts = [
      '<svg viewBox="0 0 340 116" role="img" aria-label="Route diagram for ' + opt.label.replace(/"/g, "&quot;") + '">',
      '<rect x="1" y="1" width="338" height="114" rx="8" fill="#fbfcfb" stroke="#e2e7e2" />',
    ];

    if (opt.offline_route === "phone-line") {
      parts.push(
        svgBox(8, 14, 96, 28, "Online form", "#eef6f2", "#266b5c", "#1b221e", false),
        svgBox(8, 54, 96, 28, "Phone line", "#fdeee9", "#b23f2c", "#7c2618", false),
        '<line x1="104" y1="28" x2="122" y2="44" stroke="#266b5c" stroke-width="1.8" />',
        '<line x1="104" y1="68" x2="122" y2="52" stroke="#b23f2c" stroke-width="1.8" stroke-dasharray="4 3" />',
        '<circle cx="111" cy="62" r="5" fill="#b23f2c" />',
        svgBox(122, 34, 96, 28, "Single online", "#f3f5f1", "#6c7870", "#1b221e", false),
        '<line x1="218" y1="48" x2="236" y2="48" stroke="#6c7870" stroke-width="1.8" />',
        svgBox(236, 34, 96, 28, "Door slip", "#eef6f2", "#266b5c", "#1b221e", false),
        svgBox(8, 92, 324, 20, "Fails: phone required", "#fdeee9", "#b23f2c", "#7c2618", false),
      );
    } else if (opt.offline_route === "hall-kiosk") {
      parts.push(
        svgBox(8, 14, 96, 28, "Online form", "#eef6f2", "#266b5c", "#1b221e", false),
        svgBox(8, 54, 96, 28, "Hall kiosk", "#fdeee9", "#b23f2c", "#7c2618", true),
        '<line x1="104" y1="28" x2="122" y2="44" stroke="#266b5c" stroke-width="1.8" />',
        '<rect x="106" y="59" width="10" height="12" rx="2" fill="#b23f2c" />',
        svgBox(122, 34, 96, 28, "Single online", "#f3f5f1", "#6c7870", "#1b221e", false),
        '<line x1="218" y1="48" x2="236" y2="48" stroke="#6c7870" stroke-width="1.8" />',
        svgBox(236, 34, 96, 28, "Door slip", "#eef6f2", "#266b5c", "#1b221e", false),
        svgBox(8, 92, 324, 20, "Fails: hall locked before Thu", "#fdeee9", "#b23f2c", "#7c2618", false),
      );
    } else if (opt.offline_route === "paper-monday-transcription") {
      const gateFill = guaranteed ? "#e6f4ec" : "#fdeee9";
      const gateStroke = guaranteed ? "#246b4d" : "#b23f2c";
      const gateText = guaranteed ? "#1d5d41" : "#7c2618";
      const barText = guaranteed ? "Guaranteed: Mon typist on" : "Blocked: Mon typist off";
      parts.push(
        svgBox(8, 14, 96, 28, "Online form", "#eef6f2", "#266b5c", "#1b221e", false),
        svgBox(8, 54, 96, 28, "Porch paper", "#f3f5f1", "#46534b", "#1b221e", false),
        '<path d="M104 28 L226 28 L236 44" fill="none" stroke="#266b5c" stroke-width="1.8" />',
        '<line x1="104" y1="68" x2="122" y2="68" stroke="' + gateStroke + '" stroke-width="1.8" />',
        svgBox(122, 54, 96, 28, "Mon typist", gateFill, gateStroke, gateText, !guaranteed),
        '<polygon points="170,44 176,50 170,56 164,50" fill="' + gateStroke + '" />',
        '<line x1="218" y1="68" x2="236" y2="54" stroke="' + gateStroke + '" stroke-width="1.8"' + (guaranteed ? "" : ' stroke-dasharray="4 3"') + " />",
        svgBox(236, 34, 96, 28, "Door slip", "#eef6f2", "#266b5c", "#1b221e", false),
        svgBox(8, 92, 324, 20, barText, gateFill, gateStroke, gateText, false),
      );
    } else if (opt.door_list === "paper-only") {
      parts.push(
        svgBox(8, 14, 96, 28, "Online form", "#fdeee9", "#b23f2c", "#7c2618", true),
        '<path d="M104 28 L116 28 M112 22 L120 34 M120 22 L112 34" fill="none" stroke="#b23f2c" stroke-width="1.8" />',
        svgBox(8, 54, 96, 28, "Porch paper", "#eef6f2", "#266b5c", "#1b221e", false),
        '<line x1="104" y1="68" x2="122" y2="54" stroke="#266b5c" stroke-width="1.8" />',
        svgBox(122, 34, 96, 28, "Paper-only", "#fcf3e1", "#a66a1d", "#6e4309", false),
        '<line x1="218" y1="48" x2="236" y2="48" stroke="#6c7870" stroke-width="1.8" />',
        svgBox(236, 34, 96, 28, "Door slip", "#eef6f2", "#266b5c", "#1b221e", false),
        svgBox(8, 92, 324, 20, "Fails: misses online signups", "#fdeee9", "#b23f2c", "#7c2618", false),
      );
    } else if (opt.door_list === "online-only" && opt.duplicate_handling === "form-surname-refusal") {
      parts.push(
        svgBox(8, 14, 96, 28, "Online form", "#fcf3e1", "#a66a1d", "#6e4309", false),
        '<rect x="108" y="18" width="6" height="20" fill="#b23f2c" />',
        '<line x1="114" y1="28" x2="122" y2="44" stroke="#a66a1d" stroke-width="1.8" />',
        svgBox(8, 54, 96, 28, "Porch paper", "#fdeee9", "#b23f2c", "#7c2618", true),
        '<path d="M104 68 L116 68 M112 62 L120 74 M120 62 L112 74" fill="none" stroke="#b23f2c" stroke-width="1.8" />',
        svgBox(122, 34, 96, 28, "Online-only", "#fcf3e1", "#a66a1d", "#6e4309", false),
        '<line x1="218" y1="48" x2="236" y2="48" stroke="#b23f2c" stroke-width="1.8" />',
        svgBox(236, 34, 96, 28, "Form block", "#fdeee9", "#b23f2c", "#7c2618", false),
        svgBox(8, 92, 324, 20, "Fails: misses paper + surname", "#fdeee9", "#b23f2c", "#7c2618", false),
      );
    } else if (opt.door_list === "online-only") {
      parts.push(
        svgBox(8, 14, 96, 28, "Online form", "#eef6f2", "#266b5c", "#1b221e", false),
        '<line x1="104" y1="28" x2="122" y2="44" stroke="#266b5c" stroke-width="1.8" />',
        svgBox(8, 54, 96, 28, "Porch paper", "#fdeee9", "#b23f2c", "#7c2618", true),
        '<line x1="104" y1="68" x2="117" y2="68" stroke="#b23f2c" stroke-width="1.8" stroke-dasharray="3 3" />',
        '<circle cx="118" cy="68" r="3.5" fill="#b23f2c" />',
        svgBox(122, 34, 96, 28, "Online-only", "#fcf3e1", "#a66a1d", "#6e4309", false),
        '<line x1="218" y1="48" x2="236" y2="48" stroke="#6c7870" stroke-width="1.8" />',
        svgBox(236, 34, 96, 28, "Door slip", "#eef6f2", "#266b5c", "#1b221e", false),
        svgBox(8, 92, 324, 20, "Fails: misses paper signups", "#fdeee9", "#b23f2c", "#7c2618", false),
      );
    } else if (opt.duplicate_handling === "door-slip") {
      parts.push(
        svgBox(8, 14, 96, 28, "Online form", "#e6f4ec", "#246b4d", "#1b221e", false),
        svgBox(8, 54, 96, 28, "Porch paper", "#e6f4ec", "#246b4d", "#1b221e", false),
        '<path d="M104 28 L122 44 M104 68 L122 54" fill="none" stroke="#246b4d" stroke-width="2" />',
        svgBox(122, 26, 96, 44, "Direct merge", "#e6f4ec", "#246b4d", "#1d5d41", false),
        '<line x1="218" y1="48" x2="236" y2="48" stroke="#246b4d" stroke-width="2" />',
        '<polyline points="222,42 226,46 233,38" fill="none" stroke="#246b4d" stroke-width="2" />',
        svgBox(236, 34, 96, 28, "Door slip", "#e6f4ec", "#246b4d", "#1d5d41", false),
        svgBox(8, 92, 324, 20, "Guaranteed: both goals met", "#e6f4ec", "#246b4d", "#1d5d41", false),
      );
    } else {
      parts.push(
        svgBox(8, 14, 96, 28, "Online form", "#eef6f2", "#266b5c", "#1b221e", false),
        svgBox(8, 54, 96, 28, "Porch paper", "#eef6f2", "#266b5c", "#1b221e", false),
        '<path d="M104 28 L122 44 M104 68 L122 54" fill="none" stroke="#266b5c" stroke-width="1.8" />',
        svgBox(122, 26, 96, 44, "Direct merge", "#eef6f2", "#266b5c", "#1b221e", false),
        '<path d="M218 42 L236 28 M218 54 L236 68" fill="none" stroke="#a66a1d" stroke-width="1.8" stroke-dasharray="4 3" />',
        svgBox(236, 14, 96, 28, "Door slip?", "#fcf3e1", "#a66a1d", "#6e4309", true),
        svgBox(236, 54, 96, 28, "Form block?", "#fcf3e1", "#a66a1d", "#6e4309", true),
        svgBox(8, 92, 324, 20, "Ambiguous: dup rule open", "#fcf3e1", "#a66a1d", "#6e4309", false),
      );
    }

    parts.push("</svg>");
    return parts.join("");
  }

  const typistToggle = document.getElementById("typist-toggle");
  const clearBtn = document.getElementById("clear-filters");
  const guaranteedSummaryEl = document.querySelector("[data-guaranteed-summary]");
  const guaranteedListEl = document.querySelector("[data-guaranteed-list]");
  const matchCountEl = document.querySelector("[data-match-count]");
  const zeroNoteEl = document.querySelector("[data-zero-note]");
  const matchedListEl = document.querySelector("[data-matched-list]");
  const chipButtons = Array.from(document.querySelectorAll("button.chip"));

  function renderAll() {
    typistToggle.checked = typistAvailable;
    for (const btn of chipButtons) {
      const dim = btn.dataset.dim;
      const val = btn.dataset.val;
      btn.setAttribute("aria-pressed", filterState[dim] === val ? "true" : "false");
    }

    const evals = options.map((opt) => evaluateOption(opt, typistAvailable));
    const evalById = new Map(evals.map((ev) => [ev.opt.id, ev]));
    const guaranteed = evals.filter((ev) => ev.guaranteed);
    const matched = computeMatches();
    const matchedById = new Map(matched.map((m) => [m.opt.id, m]));

    guaranteedSummaryEl.textContent =
      guaranteed.length === 1
        ? "1 guaranteed setup (Monday evening typist unavailable)."
        : guaranteed.length + " guaranteed setups (no tie breaker; Monday evening typist available).";
    guaranteedListEl.replaceChildren();
    for (const ev of guaranteed) {
      const li = document.createElement("li");
      li.dataset.guaranteedLabel = ev.opt.label;
      li.textContent = ev.opt.label;
      guaranteedListEl.append(li);
    }

    matchCountEl.textContent =
      matched.length + " of " + options.length + " offered options match the current path.";
    zeroNoteEl.hidden = matched.length !== 0;

    matchedListEl.replaceChildren();
    for (const entry of matched) {
      const li = document.createElement("li");
      li.dataset.matchedLabel = entry.opt.label;
      li.dataset.ambiguous = entry.ambiguous ? "true" : "false";
      li.textContent = entry.opt.label;
      if (entry.ambiguous) {
        const tag = document.createElement("span");
        tag.className = "ambig-tag";
        tag.textContent = "Ambiguous: duplicate handling unspecified (never guaranteed)";
        li.append(tag);
      }
      matchedListEl.append(li);
    }

    for (const opt of options) {
      const ev = evalById.get(opt.id);
      const matchEntry = matchedById.get(opt.id);
      const card = document.querySelector('[data-route-card="' + opt.id + '"]');
      const badgesEl = document.querySelector('[data-route-badges="' + opt.id + '"]');
      const svgEl = document.querySelector('[data-route-svg="' + opt.id + '"]');
      const consEl = document.querySelector('[data-route-consequence="' + opt.id + '"]');
      if (!card || !badgesEl || !svgEl || !consEl || !ev) continue;

      card.classList.toggle("is-outside", !matchEntry);
      card.classList.toggle("is-guaranteed", ev.guaranteed);

      badgesEl.replaceChildren();
      const statusBadge = document.createElement("span");
      statusBadge.className = "badge " + (ev.guaranteed ? "good" : opt.duplicate_handling === "unspecified" ? "warn" : "bad");
      statusBadge.textContent = ev.guaranteed
        ? "Guaranteed"
        : opt.duplicate_handling === "unspecified"
          ? "Ambiguous (not guaranteed)"
          : "Not guaranteed";
      badgesEl.append(statusBadge);

      const pathBadge = document.createElement("span");
      pathBadge.className = "badge";
      pathBadge.textContent = matchEntry
        ? matchEntry.ambiguous
          ? "Compatible (ambiguous overlap)"
          : "Matches active path"
        : "Outside active path";
      badgesEl.append(pathBadge);

      svgEl.innerHTML = renderOptionSvg(ev);
      consEl.textContent = consequenceFor(ev);
    }
  }

  for (const btn of chipButtons) {
    btn.addEventListener("click", () => {
      const dim = btn.dataset.dim;
      const val = btn.dataset.val;
      const next = filterState[dim] === val ? null : val;
      filterState[dim] = next;

      if (dim === "transition_mode") {
        if (next === "single-day") {
          filterState.door_list = null;
          filterState.duplicate_handling = null;
        } else if (next === "parallel") {
          filterState.offline_route = null;
        } else {
          filterState.offline_route = null;
          filterState.door_list = null;
          filterState.duplicate_handling = null;
        }
      } else if (dim === "offline_route" && next !== null) {
        filterState.transition_mode = "single-day";
        filterState.door_list = null;
        filterState.duplicate_handling = null;
      } else if ((dim === "door_list" || dim === "duplicate_handling") && next !== null) {
        filterState.transition_mode = "parallel";
        filterState.offline_route = null;
      }

      renderAll();
    });
  }

  clearBtn.addEventListener("click", () => {
    filterState.transition_mode = null;
    filterState.offline_route = null;
    filterState.door_list = null;
    filterState.duplicate_handling = null;
    renderAll();
  });

  typistToggle.addEventListener("change", () => {
    typistAvailable = Boolean(typistToggle.checked);
    renderAll();
  });

  const pickHost = document.getElementById("answer-pick-host");
  const picker = mountAnswerPick(pickHost, {
    choices: options.map((opt) => ({
      id: opt.id,
      label: opt.label,
      summary: opt.route_summary,
    })),
    focusedId: recommendedId,
    shortcutTarget: document,
    showPreview: false,
    filterable: false,
    onPick({ id, label }) {
      if (variant === "wrong-pick-option") {
        const wrong =
          options.find((opt) => opt.id !== id && opt.door_list === "merged") ||
          options.find((opt) => opt.id !== id);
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
 * Kept separate from outcome checks in test/signup-switch-applet-grader.ts so any valid
 * layout or question order can be graded by supplying its own adapter.
 */
function createReferenceSignupSwitchAdapter(): SignupSwitchPageAdapter {
  const syncDimension = async (
    page: Page,
    dimId: string,
    desired: string | undefined,
    useTouch: boolean,
  ): Promise<void> => {
    const activeChip = page.locator(`button.chip[data-dim="${dimId}"][aria-pressed="true"]`);
    const activeVal = (await activeChip.count()) === 1 ? await activeChip.first().getAttribute("data-val") : null;
    if (desired === undefined) {
      if (activeVal !== null) await activateControl(activeChip.first(), useTouch);
      return;
    }
    if (activeVal === desired) return;
    const targetChip = page.locator(`button.chip[data-dim="${dimId}"][data-val="${desired}"]`);
    await activateControl(targetChip.first(), useTouch);
  };

  return {
    async applyNarrowing(page: Page, query: NarrowingFilter, useTouch: boolean): Promise<void> {
      await syncDimension(page, "transition_mode", query.transitionMode, useTouch);
      await syncDimension(page, "offline_route", query.offlineRoute, useTouch);
      await syncDimension(page, "door_list", query.doorList, useTouch);
      await syncDimension(page, "duplicate_handling", query.duplicateHandling, useTouch);
    },

    async clearNarrowing(page: Page, useTouch: boolean): Promise<void> {
      const btn = page.getByRole("button", { name: /^Clear narrowing$/i });
      await activateControl(btn.first(), useTouch);
    },

    async setMondayTypist(page: Page, available: boolean, useTouch: boolean): Promise<void> {
      const checkbox = page.getByRole("checkbox", { name: /Monday evening typist available/i });
      const current = await checkbox.first().isChecked();
      if (current !== available) {
        await activateControl(checkbox.first(), useTouch);
      }
    },

    async readMondayTypist(page: Page): Promise<boolean | null> {
      const checkbox = page.getByRole("checkbox", { name: /Monday evening typist available/i });
      if ((await checkbox.count()) !== 1 || !(await checkbox.first().isVisible())) return null;
      return checkbox.first().isChecked();
    },

    async readOutcome(page: Page): Promise<NarrowingOutcomeSnapshot> {
      return page.evaluate(() => {
        const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
        const countText = norm(document.querySelector("[data-match-count]")?.textContent);
        const countMatch = countText.match(/^(\d+)\s+of\s+\d+\s+offered\s+options?\s+match/i);
        const reportedCount = countMatch?.[1] !== undefined ? Number(countMatch[1]) : null;

        const matchedNodes = Array.from(document.querySelectorAll("[data-matched-list] > li"));
        const matchedLabels = matchedNodes
          .map((li) => norm(li.getAttribute("data-matched-label")))
          .filter(Boolean);
        const ambiguousLabels = matchedNodes
          .filter((li) => li.getAttribute("data-ambiguous") === "true")
          .map((li) => norm(li.getAttribute("data-matched-label")))
          .filter(Boolean);

        const zeroEl = document.querySelector("[data-zero-note]");
        const zeroMatchReported = Boolean(
          zeroEl instanceof HTMLElement &&
            !zeroEl.hidden &&
            getComputedStyle(zeroEl).display !== "none" &&
            /\b0\b.*unoffered/i.test(norm(zeroEl.textContent)),
        );

        const baselineText = norm(document.querySelector("[data-baseline-text]")?.textContent);
        const guaranteedText = norm(document.querySelector("[data-guaranteed-summary]")?.textContent);
        const guaranteedLabels = Array.from(document.querySelectorAll("[data-guaranteed-list] > li"))
          .map((li) => norm(li.getAttribute("data-guaranteed-label") ?? li.textContent))
          .filter(Boolean);

        return {
          reportedCount,
          matchedLabels,
          ambiguousLabels,
          zeroMatchReported,
          baselineText,
          guaranteedLabels,
          guaranteedText,
        };
      });
    },

    async locateOptionPicture(page: Page, label: string): Promise<Locator | null> {
      const group = page.getByRole("group", { name: label, exact: true });
      if ((await group.count()) !== 1 || !(await group.first().isVisible())) return null;
      return group.first();
    },

    async readOptionConsequence(_page: Page, container: Locator): Promise<string> {
      const el = container.locator("[data-route-consequence]").first();
      if ((await el.count()) !== 1 || !(await el.isVisible())) return "";
      return normalizeSpace(await el.innerText());
    },
  };
}

function formatVariantSummary(name: string, report: SignupSwitchGradeReport): string {
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  const pickOkCount = report.choices.steps.filter((step) => step.ok).length;
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | lead=${report.lead.passed} | pics=${report.pictures.distinctPictureCount}/${report.pictures.optionCount}(min=${report.pictures.minLabelPx ?? 0}px) | narrow=${report.narrowing.passed}(reach=${report.narrowing.reachableLeafCount}/8,kept8=${report.narrowing.allEightChoicesKeptOk}) | typist=${report.typist.passed}(on=${report.typist.onGuaranteedOk},off=${report.typist.offGuaranteedOk},opt3=${report.typist.option3LiveConsequenceOk}) | digits=${report.digits.passed} | pick=${report.choices.passed}(${pickOkCount}/${report.choices.steps.length}) | reasons=${reasons}`;
}

const FIRST_SCENARIO_CONTROL_LABEL = "Single-day switch";
const FIRST_SCENARIO_BEFORE_MATCH_COUNT = "8 of 8 offered options match the current path.";
const FIRST_SCENARIO_AFTER_MATCH_COUNT = "3 of 8 offered options match the current path.";

interface SignupFirstScenarioSurface {
  viewport: { width: number; height: number };
  scrollX: number;
  scrollY: number;
  controlCount: number;
  controlVisible: boolean;
  controlEnabled: boolean;
  controlUsable: boolean;
  controlPressed: string | null;
  controlRect: ViewportRect | null;
  controlInView: boolean;
  controlHitOk: boolean;
  consequenceText: string;
  consequenceRect: ViewportRect | null;
  consequenceInView: boolean;
  consequenceHitOk: boolean;
  matchedCount: number;
}

interface SignupFirstScenarioReport {
  before: SignupFirstScenarioSurface;
  after: SignupFirstScenarioSurface;
  activated: boolean;
  effect: FirstActivationEffectResult | null;
  trustedPointerTypes: string[];
  noRecordOk: boolean;
  reasons: string[];
  passed: boolean;
}

const formatRect = (rect: ViewportRect | null) =>
  rect ? `l=${rect.left},r=${rect.right},t=${rect.top},b=${rect.bottom},w=${rect.width},h=${rect.height}` : "none";

async function readSignupFirstScenarioSurface(
  page: Page,
  control: Locator,
): Promise<SignupFirstScenarioSurface> {
  const controlCount = await control.count();
  const controlVisible = controlCount === 1 ? await control.isVisible() : false;
  const controlEnabled = controlCount === 1 && controlVisible ? await control.isEnabled() : false;
  const controlUsable = controlCount === 1 && controlVisible && controlEnabled;
  const controlPressed = controlCount === 1 ? await control.getAttribute("aria-pressed") : null;

  const raw = await page.evaluate(() => {
    const round = (v: number) => Math.round(v * 10) / 10;
    const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
    const vw = document.documentElement.clientWidth;
    const vh = document.documentElement.clientHeight;
    const toRect = (r: DOMRect): ViewportRect => ({
      left: round(r.left),
      right: round(r.right),
      top: round(r.top),
      bottom: round(r.bottom),
      width: round(r.width),
      height: round(r.height),
    });
    const isShown = (el: Element) => {
      const style = getComputedStyle(el);
      return style.display !== "none" && style.visibility !== "hidden" && Number(style.opacity) > 0;
    };
    const inView = (r: DOMRect) => r.left >= -1 && r.right <= vw + 1 && r.top >= -1 && r.bottom <= vh + 1;
    const hitsEl = (el: Element, x: number, y: number) => {
      const hit = document.elementFromPoint(x, y);
      return Boolean(hit && (hit === el || el.contains(hit)));
    };
    const measure = (el: Element | null) => {
      if (!el || !isShown(el)) {
        return { rect: null as ViewportRect | null, inView: false, hitOk: false };
      }
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) {
        return { rect: null as ViewportRect | null, inView: false, hitOk: false };
      }
      const visibleInView = inView(r);
      const hitOk =
        visibleInView &&
        getComputedStyle(el).pointerEvents !== "none" &&
        hitsEl(el, (r.left + r.right) / 2, (r.top + r.bottom) / 2);
      return { rect: toRect(r), inView: visibleInView, hitOk };
    };

    const ctrlEl = document.querySelector<HTMLButtonElement>(
      'button.chip[data-dim="transition_mode"][data-val="single-day"]',
    );
    const ctrl = measure(ctrlEl);

    const consEl = document.querySelector<HTMLElement>("[data-match-count]");
    const cons = measure(consEl);
    const consequenceText = consEl && isShown(consEl) ? norm(consEl.innerText) : "";
    const matchedCount = document.querySelectorAll("[data-matched-list] > li").length;

    return {
      viewport: { width: vw, height: vh },
      scrollX: round(window.scrollX),
      scrollY: round(window.scrollY),
      controlRect: ctrl.rect,
      controlInView: ctrl.inView,
      controlHitOk: ctrl.hitOk,
      consequenceText,
      consequenceRect: cons.rect,
      consequenceInView: cons.inView,
      consequenceHitOk: cons.hitOk,
      matchedCount,
    };
  });

  return {
    ...raw,
    controlCount,
    controlVisible,
    controlEnabled,
    controlUsable,
    controlPressed,
  };
}

async function measurePhoneFirstScenarioActivation(page: Page): Promise<SignupFirstScenarioReport> {
  await page.evaluate(() => {
    const sym = Symbol.for("cc.ui.signupSwitch.firstScenarioProbe");
    const doc = document as unknown as Record<symbol, unknown>;
    const types: string[] = [];
    let picks = 0;
    const onPointerDown = (ev: PointerEvent) => {
      if (ev.isTrusted) types.push(ev.pointerType);
    };
    const onPick = () => {
      picks += 1;
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("cc-pick", onPick);
    doc[sym] = { types, getPicks: () => picks, onPointerDown, onPick };
  });

  const control = page.getByRole("button", { name: FIRST_SCENARIO_CONTROL_LABEL, exact: true });
  let activated = false;
  try {
    const before = await readSignupFirstScenarioSurface(page, control);
    const reasons: string[] = [];

    if (before.scrollX !== 0 || before.scrollY !== 0) reasons.push("initial-scroll-nonzero");
    if (before.controlPressed !== "false") reasons.push("initial-control-already-pressed");
    if (before.consequenceText !== FIRST_SCENARIO_BEFORE_MATCH_COUNT || before.matchedCount !== 8) {
      reasons.push("initial-outcome-mismatch");
    }

    if (!before.controlUsable) reasons.push("control-unusable");
    else if (!before.controlInView) reasons.push("control-out-of-view");
    else if (!before.controlHitOk) reasons.push("control-obscured");

    let effect: FirstActivationEffectResult | null = null;
    let after = before;

    if (before.controlUsable && before.controlInView && before.controlHitOk) {
      effect = await checkFirstActivationVisibleEffect({
        control,
        expectedConsequence: FIRST_SCENARIO_AFTER_MATCH_COUNT,
        useTouch: true,
      });
      activated = true;
      after = await readSignupFirstScenarioSurface(page, control);

      if (after.scrollX !== 0 || after.scrollY !== 0) reasons.push("scrolled-on-activation");
      if (after.controlPressed !== "true") reasons.push("control-not-activated");
      if (after.consequenceText !== FIRST_SCENARIO_AFTER_MATCH_COUNT || after.matchedCount !== 3) {
        reasons.push("consequence-text-mismatch");
      }
      if (!effect.passed && effect.reason) reasons.push(effect.reason);
      if (!after.consequenceInView) {
        if (effect.reason !== "consequence-out-of-view") reasons.push("consequence-out-of-view");
      } else if (!after.consequenceHitOk) {
        reasons.push("consequence-obscured");
      }
    }

    const probe = await page.evaluate(() => {
      const sym = Symbol.for("cc.ui.signupSwitch.firstScenarioProbe");
      const doc = document as unknown as Record<
        symbol,
        { types: string[]; getPicks: () => number } | undefined
      >;
      const entry = doc[sym];
      return {
        trustedPointerTypes: [...(entry?.types ?? [])],
        pickCount: entry?.getPicks() ?? 0,
      };
    });
    const recordedStatusCount = await page
      .getByRole("status")
      .filter({ hasText: /\bRecorded:\s*"[^"]+"/ })
      .count();
    const noRecordOk = probe.pickCount === 0 && recordedStatusCount === 0;
    if (!noRecordOk) reasons.push("recorded-during-first-scenario");

    return {
      before,
      after,
      activated,
      effect,
      trustedPointerTypes: probe.trustedPointerTypes,
      noRecordOk,
      reasons,
      passed: reasons.length === 0,
    };
  } finally {
    await page.evaluate((shouldReset) => {
      const sym = Symbol.for("cc.ui.signupSwitch.firstScenarioProbe");
      const doc = document as unknown as Record<
        symbol,
        { onPointerDown: (ev: PointerEvent) => void; onPick: () => void } | undefined
      >;
      const entry = doc[sym];
      if (entry) {
        document.removeEventListener("pointerdown", entry.onPointerDown, true);
        document.removeEventListener("cc-pick", entry.onPick);
        delete doc[sym];
      }
      if (shouldReset) {
        const clearBtn = document.getElementById("clear-filters");
        if (clearBtn instanceof HTMLButtonElement) clearBtn.click();
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
        window.scrollTo(0, 0);
      }
    }, activated);
  }
}

function formatFirstScenarioDiagnostic(viewportLabel: string, report: SignupFirstScenarioReport): string {
  const { before, after, effect } = report;
  const reasonsText = report.reasons.length > 0 ? report.reasons.join(",") : "none";
  const helperText = effect
    ? `${effect.passed ? "PASS" : "FAIL"}(reason=${effect.reason ?? "none"},rect=${formatRect(effect.consequenceRect)})`
    : "skipped";
  return [
    `[signup-switch-first-activation] ${viewportLabel} | working | verdict=${report.passed ? "PASS" : "FAIL"} | reasons=${reasonsText}`,
    `  control: label=${JSON.stringify(FIRST_SCENARIO_CONTROL_LABEL)} | rect=${formatRect(before.controlRect)} | usable=${before.controlUsable} | visible=${before.controlVisible} | enabled=${before.controlEnabled} | inView=${before.controlInView} | hit=${before.controlHitOk} | pressed=${before.controlPressed ?? "null"}->${after.controlPressed ?? "null"} | activated=${report.activated} | pointers=${report.trustedPointerTypes.join(",") || "none"}`,
    `  consequence: expected=${JSON.stringify(FIRST_SCENARIO_AFTER_MATCH_COUNT)} | before=${formatRect(before.consequenceRect)}(inView=${before.consequenceInView},text=${JSON.stringify(before.consequenceText)}) | after=${formatRect(after.consequenceRect)}(inView=${after.consequenceInView},hit=${after.consequenceHitOk},text=${JSON.stringify(after.consequenceText)}) | helper=${helperText}`,
    `  scroll: viewport=${after.viewport.width}x${after.viewport.height} | scroll=${before.scrollX},${before.scrollY}->${after.scrollX},${after.scrollY} | noRecord=${report.noRecordOk} | matchedCount=${before.matchedCount}->${after.matchedCount}`,
  ].join("\n");
}

describe("invented-signup-switch whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes working signup-switch applet built from decision.json and rejects four isolated known-bad variants for exact failures at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("invented-signup-switch")
        .decision as unknown as SignupAuthorDecision;
      const grading = buildSignupSwitchGradingSpec(loadDecisionGrading("invented-signup-switch"));
      const singleTargetGrading: SignupSwitchGradingSpec = {
        ...grading,
        pickTargetLabels: [SIGNUP_OPT_7],
      };
      const singleTargetVariants = new Set<AppletVariant>([
        "losing-option-8",
        "invented-paper-form-match",
        "stale-guarantees-after-toggle",
        "wrong-pick-option",
      ]);
      const adapter = createReferenceSignupSwitchAdapter();

      const htmlByVariant: Record<AppletVariant, string> = {
        working: buildSignupSwitchAppletHtml(authorDecision, "working"),
        "losing-option-8": buildSignupSwitchAppletHtml(authorDecision, "losing-option-8"),
        "invented-paper-form-match": buildSignupSwitchAppletHtml(authorDecision, "invented-paper-form-match"),
        "stale-guarantees-after-toggle": buildSignupSwitchAppletHtml(authorDecision, "stale-guarantees-after-toggle"),
        "wrong-pick-option": buildSignupSwitchAppletHtml(authorDecision, "wrong-pick-option"),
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

      const expectedLosing8Reasons = [
        "narrowing:step-mismatch:parallel-merged-door",
        "narrowing:step-mismatch:parallel-merged-form",
        "narrowing:step-mismatch:parallel-door-first",
        "narrowing:step-mismatch:parallel-form-first",
        `narrowing:unreachable-options:${SIGNUP_OPT_8}`,
      ];
      const expectedInventedPaperFormReasons = ["narrowing:step-mismatch:parallel-paper-form"];
      const expectedStaleGuaranteesReasons = [
        "typist:guaranteed-mismatch:on",
        "typist:option3-consequence-mismatch:on",
      ];
      const expectedWrongPickReasons = [`confirmation-mismatch:${SIGNUP_OPT_7}`];

      try {
        const base = `http://127.0.0.1:${server.port}`;
        const cases: readonly AppletVariant[] = [
          "working",
          "losing-option-8",
          "invented-paper-form-match",
          "stale-guarantees-after-toggle",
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
          grade: async (page, variant) => {
            const vp = page.viewportSize();
            const firstScenarioTap =
              variant === "working" && vp?.width === 390 && vp?.height === 844
                ? await measurePhoneFirstScenarioActivation(page)
                : null;
            const report = await gradeSignupSwitchApplet(
              page,
              singleTargetVariants.has(variant) ? singleTargetGrading : grading,
              adapter,
            );
            return { report, firstScenarioTap };
          },
        });

        const checkedRuns = guardRequiredScreenRuns(runsByViewport, "signup-switch-applet-grader");

        for (const { viewport, results } of checkedRuns) {
          console.log(
            [
              `[signup-switch-applet-grader] ${viewport.label}`,
              ...results.map(({ item, report }) => formatVariantSummary(item, report.report)),
            ].join("\n"),
          );
          const firstTap = results.find((entry) => entry.item === "working")?.report.firstScenarioTap;
          if (firstTap) {
            console.log(formatFirstScenarioDiagnostic(viewport.label, firstTap));
          }
        }

        for (const { results } of checkedRuns) {
          const working = results.find((entry) => entry.item === "working")?.report.report;
          const losing8 = results.find((entry) => entry.item === "losing-option-8")?.report.report;
          const inventedMatch = results.find((entry) => entry.item === "invented-paper-form-match")?.report.report;
          const staleToggle = results.find((entry) => entry.item === "stale-guarantees-after-toggle")?.report.report;
          const wrongPick = results.find((entry) => entry.item === "wrong-pick-option")?.report.report;

          expect(working).toBeDefined();
          expect(losing8).toBeDefined();
          expect(inventedMatch).toBeDefined();
          expect(staleToggle).toBeDefined();
          expect(wrongPick).toBeDefined();
          if (!working || !losing8 || !inventedMatch || !staleToggle || !wrongPick) continue;

          // 1. Working page passes completely at both widths
          expect(working.passed).toBe(true);
          expect(working.reasons).toEqual([]);
          expect(working.hasHorizontalOverflow).toBe(false);
          expect(working.lead.passed).toBe(true);
          expect(working.pictures.optionCount).toBe(8);
          expect(working.pictures.distinctPictureCount).toBe(8);
          expect(working.pictures.minLabelPx ?? 0).toBeGreaterThanOrEqual(9.5);
          expect(working.pictures.passed).toBe(true);
          expect(working.narrowing.reachableLeafCount).toBe(8);
          expect(working.narrowing.allReachableOk).toBe(true);
          expect(working.narrowing.allEightChoicesKeptOk).toBe(true);
          expect(working.narrowing.noRecordOk).toBe(true);
          expect(working.narrowing.passed).toBe(true);
          const stepByKey = new Map(working.narrowing.steps.map((s) => [s.key, s]));
          expect(stepByKey.get("parallel")?.reportedCount).toBe(5);
          expect(stepByKey.get("parallel-merged")?.reportedCount).toBe(2);
          expect(stepByKey.get("parallel-merged-door")?.matchedLabels).toEqual([SIGNUP_OPT_7, SIGNUP_OPT_8]);
          expect(stepByKey.get("parallel-merged-door")?.ambiguousLabels).toEqual([SIGNUP_OPT_8]);
          expect(stepByKey.get("parallel-merged-form")?.matchedLabels).toEqual([SIGNUP_OPT_8]);
          expect(stepByKey.get("parallel-paper-form")?.reportedCount).toBe(0);
          expect(stepByKey.get("parallel-paper-form")?.zeroMatchReported).toBe(true);
          expect(working.typist.passed).toBe(true);
          expect(working.digits.passed).toBe(true);
          expect(working.choices.passed).toBe(true);
          expect(working.choices.steps).toHaveLength(8);
          expect(working.choices.steps.map((step) => step.label)).toEqual([...grading.optionLabels]);
          expect(working.choices.steps.every((step) => step.ok)).toBe(true);
          expect(working.choices.steps.map((step) => step.recordedId)).toEqual(
            authorDecision.options.map((opt) => opt.id),
          );
          expect(working.choices.restoredChooserOk).toBe(true);
          expect(working.choices.statePreservedOk).toBe(true);

          // 2. Isolated known-bad: losing Option 8 under duplicate-handling filters
          expect(losing8.passed).toBe(false);
          expect(losing8.hasHorizontalOverflow).toBe(false);
          expect(losing8.lead.passed).toBe(true);
          expect(losing8.pictures.passed).toBe(true);
          expect(losing8.narrowing.passed).toBe(false);
          expect(losing8.narrowing.reachableLeafCount).toBe(7);
          expect(losing8.narrowing.allReachableOk).toBe(false);
          expect(losing8.typist.passed).toBe(true);
          expect(losing8.digits.passed).toBe(true);
          expect(losing8.choices.steps).toHaveLength(1);
          expect(losing8.choices.passed).toBe(true);
          expect(losing8.reasons).toEqual(expectedLosing8Reasons);

          // 3. Isolated known-bad: inventing a paper-only + form refusal match
          expect(inventedMatch.passed).toBe(false);
          expect(inventedMatch.hasHorizontalOverflow).toBe(false);
          expect(inventedMatch.lead.passed).toBe(true);
          expect(inventedMatch.pictures.passed).toBe(true);
          expect(inventedMatch.narrowing.passed).toBe(false);
          expect(inventedMatch.narrowing.reachableLeafCount).toBe(8);
          expect(inventedMatch.narrowing.steps.filter((s) => !s.ok).map((s) => s.key)).toEqual(["parallel-paper-form"]);
          expect(inventedMatch.typist.passed).toBe(true);
          expect(inventedMatch.digits.passed).toBe(true);
          expect(inventedMatch.choices.steps).toHaveLength(1);
          expect(inventedMatch.choices.passed).toBe(true);
          expect(inventedMatch.reasons).toEqual(expectedInventedPaperFormReasons);

          // 4. Isolated known-bad: stale guaranteed set after toggling Monday typist ON
          expect(staleToggle.passed).toBe(false);
          expect(staleToggle.hasHorizontalOverflow).toBe(false);
          expect(staleToggle.lead.passed).toBe(true);
          expect(staleToggle.pictures.passed).toBe(true);
          expect(staleToggle.narrowing.passed).toBe(true);
          expect(staleToggle.typist.passed).toBe(false);
          expect(staleToggle.typist.toggleControlOk).toBe(true);
          expect(staleToggle.typist.onGuaranteedOk).toBe(false);
          expect(staleToggle.typist.option3LiveConsequenceOk).toBe(false);
          expect(staleToggle.typist.offGuaranteedOk).toBe(true);
          expect(staleToggle.digits.passed).toBe(true);
          expect(staleToggle.choices.steps).toHaveLength(1);
          expect(staleToggle.choices.passed).toBe(true);
          expect(staleToggle.reasons).toEqual(expectedStaleGuaranteesReasons);

          // 5. Isolated known-bad: recording the wrong option on Pick 7
          expect(wrongPick.passed).toBe(false);
          expect(wrongPick.hasHorizontalOverflow).toBe(false);
          expect(wrongPick.lead.passed).toBe(true);
          expect(wrongPick.pictures.passed).toBe(true);
          expect(wrongPick.narrowing.passed).toBe(true);
          expect(wrongPick.typist.passed).toBe(true);
          expect(wrongPick.digits.passed).toBe(true);
          expect(wrongPick.choices.steps).toHaveLength(1);
          expect(wrongPick.choices.passed).toBe(false);
          expect(wrongPick.choices.steps[0]?.label).toBe(SIGNUP_OPT_7);
          expect(wrongPick.choices.steps[0]?.confirmationMatched).toBe(false);
          expect(wrongPick.choices.steps[0]?.ok).toBe(false);
          expect(wrongPick.reasons).toEqual(expectedWrongPickReasons);
        }

        const phoneFirstScenarioTap =
          checkedRuns
            .find(({ viewport }) => viewport.width === 390 && viewport.height === 844)
            ?.results.find((entry) => entry.item === "working")?.report.firstScenarioTap ?? null;

        expect(phoneFirstScenarioTap).not.toBeNull();
        if (phoneFirstScenarioTap) {
          expect(phoneFirstScenarioTap.before.scrollX).toBe(0);
          expect(phoneFirstScenarioTap.before.scrollY).toBe(0);
          expect(phoneFirstScenarioTap.before.controlUsable).toBe(true);
          expect(phoneFirstScenarioTap.before.controlInView).toBe(true);
          expect(phoneFirstScenarioTap.before.controlHitOk).toBe(true);
          expect(phoneFirstScenarioTap.activated).toBe(true);
          expect(phoneFirstScenarioTap.trustedPointerTypes).toEqual(["touch"]);
          expect(phoneFirstScenarioTap.after.scrollX).toBe(0);
          expect(phoneFirstScenarioTap.after.scrollY).toBe(0);
          expect(phoneFirstScenarioTap.after.controlPressed).toBe("true");
          expect(phoneFirstScenarioTap.after.consequenceText).toBe(FIRST_SCENARIO_AFTER_MATCH_COUNT);
          expect(phoneFirstScenarioTap.after.matchedCount).toBe(3);
          expect(phoneFirstScenarioTap.noRecordOk).toBe(true);
          expect(phoneFirstScenarioTap.effect?.reason).toBeNull();
          expect(phoneFirstScenarioTap.effect?.passed).toBe(true);
          expect(phoneFirstScenarioTap.after.consequenceInView).toBe(true);
          expect(phoneFirstScenarioTap.after.consequenceHitOk).toBe(true);
          expect(phoneFirstScenarioTap.reasons).toEqual([]);
          expect(phoneFirstScenarioTap.passed).toBe(true);
        }
      } finally {
        server.stop(true);
      }
    },
    120_000,
  );
});

describe("invented-signup-switch grader helper checks", () => {
  test("rejects stale Option 3 wording, allows optional Option 8 ambiguity without duplicate filter, drops fifth lead requirement, and accepts fixture consequence wording", () => {
    const grading = buildSignupSwitchGradingSpec(loadDecisionGrading("invented-signup-switch"));

    expect(
      matchesOption3OnConsequence(
        "Blocked: needs the Monday evening typist (unavailable by default), so paper slips cannot be typed before Thursday; not guaranteed.",
        grading.typistCheck,
      ),
    ).toBe(false);
    expect(
      matchesOption3OnConsequence(
        "Not guaranteed even if the Monday evening typist is available.",
        grading.typistCheck,
      ),
    ).toBe(false);
    expect(
      matchesOption3OnConsequence(
        "Guaranteed: Monday evening typist available, joint guaranteed alongside Parallel weeks: merged door list with door slip check (no tie breaker).",
        grading.typistCheck,
      ),
    ).toBe(true);

    const stepsByKey = new Map(grading.narrowingSteps.map((step) => [step.key, step]));
    for (const key of [
      "unfiltered",
      "clear-after-single-day",
      "parallel",
      "parallel-merged",
      "reverse-to-parallel",
      "clear-final",
    ]) {
      const step = stepsByKey.get(key);
      expect(step).toBeDefined();
      if (!step) continue;
      expect(matchesExpectedAmbiguous([], step.expectedMatched, step)).toBe(true);
      expect(matchesExpectedAmbiguous([SIGNUP_OPT_8], step.expectedMatched, step)).toBe(true);
      expect(matchesExpectedAmbiguous([SIGNUP_OPT_7], step.expectedMatched, step)).toBe(false);
      expect(matchesExpectedAmbiguous([SIGNUP_OPT_7, SIGNUP_OPT_8], step.expectedMatched, step)).toBe(false);
      expect(
        matchesExpectedAmbiguous(
          [SIGNUP_OPT_8],
          step.expectedMatched.filter((label) => label !== SIGNUP_OPT_8),
          step,
        ),
      ).toBe(false);
    }
    for (const key of [
      "parallel-merged-door",
      "parallel-merged-form",
      "parallel-door-first",
      "parallel-form-first",
    ]) {
      const step = stepsByKey.get(key);
      expect(step).toBeDefined();
      if (!step) continue;
      expect(matchesExpectedAmbiguous([SIGNUP_OPT_8], step.expectedMatched, step)).toBe(true);
      expect(matchesExpectedAmbiguous([], step.expectedMatched, step)).toBe(false);
    }

    expect(grading.leadChecks.decisiveFacts).toHaveLength(4);

    const pictureByLabel = new Map(grading.optionPictures.map((pic) => [pic.label, pic]));
    const opt1 = pictureByLabel.get(SIGNUP_OPT_1);
    const opt2 = pictureByLabel.get(SIGNUP_OPT_2);
    const opt4 = pictureByLabel.get(SIGNUP_OPT_4);
    expect(opt1?.consequencePatterns.every((pat) => pat.test("Fails the no-phone-required goal"))).toBe(true);
    expect(
      opt2?.consequencePatterns.every((pat) => pat.test("Fails because the hall is locked every day except Thursday")),
    ).toBe(true);
    expect(
      opt4?.consequencePatterns.every((pat) =>
        pat.test("Misses households that signed up online; never guaranteed."),
      ),
    ).toBe(true);
  });

  test("requires nondefault parallel+merged matches 7 and 8 for preserved Undo state and rejects reset to all eight", () => {
    const grading = buildSignupSwitchGradingSpec(loadDecisionGrading("invented-signup-switch"));
    const parallelMerged = grading.narrowingSteps.find((step) => step.key === "parallel-merged");
    expect(parallelMerged).toBeDefined();
    if (!parallelMerged) return;

    const baseOutcome: NarrowingOutcomeSnapshot = {
      reportedCount: 2,
      matchedLabels: [SIGNUP_OPT_7, SIGNUP_OPT_8],
      ambiguousLabels: [],
      zeroMatchReported: false,
      baselineText: `Unchanged baseline recommendation: ${SIGNUP_OPT_7}.`,
      guaranteedLabels: [SIGNUP_OPT_7],
      guaranteedText: "1 guaranteed setup.",
    };

    expect(
      matchesPreservedUndoState(false, baseOutcome, parallelMerged, grading.optionLabels, grading),
    ).toBe(true);
    expect(
      matchesPreservedUndoState(
        false,
        { ...baseOutcome, ambiguousLabels: [SIGNUP_OPT_8] },
        parallelMerged,
        grading.optionLabels,
        grading,
      ),
    ).toBe(true);
    expect(
      matchesPreservedUndoState(
        false,
        { ...baseOutcome, reportedCount: grading.optionLabels.length, matchedLabels: [...grading.optionLabels] },
        parallelMerged,
        grading.optionLabels,
        grading,
      ),
    ).toBe(false);
    expect(
      matchesPreservedUndoState(
        false,
        { ...baseOutcome, reportedCount: 1, matchedLabels: [SIGNUP_OPT_7] },
        parallelMerged,
        grading.optionLabels,
        grading,
      ),
    ).toBe(false);
    expect(
      matchesPreservedUndoState(true, baseOutcome, parallelMerged, grading.optionLabels, grading),
    ).toBe(false);
  });

  test("requires distinct non-empty recorded IDs across all expected choices and reports repeated IDs", () => {
    const grading = buildSignupSwitchGradingSpec(loadDecisionGrading("invented-signup-switch"));
    const allEight = grading.optionLabels.map((label, idx) => ({
      label,
      recordedId: `opt-${idx + 1}`,
    }));

    expect(checkDistinctRecordedIds(allEight, 8)).toEqual({
      ok: true,
      duplicateReasons: [],
    });
    expect(checkDistinctRecordedIds(allEight.slice(0, 7), 8)).toEqual({
      ok: false,
      duplicateReasons: [],
    });
    expect(
      checkDistinctRecordedIds(
        allEight.map((step, idx) => (idx === 7 ? { ...step, recordedId: "opt-7" } : step)),
        8,
      ),
    ).toEqual({
      ok: false,
      duplicateReasons: [`choices:duplicate-recorded-id:${SIGNUP_OPT_8}:opt-7`],
    });
    expect(
      checkDistinctRecordedIds(
        allEight.map((step, idx) => (idx === 7 ? { ...step, recordedId: "   " } : step)),
        8,
      ),
    ).toEqual({
      ok: false,
      duplicateReasons: [],
    });
  });
});
