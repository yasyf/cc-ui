import { beforeAll, describe, expect, test } from "bun:test";
import { join, resolve } from "node:path";
import type { Browser, Locator, Page } from "playwright-core";
import { loadDecisionGrading, loadDecisionInput } from "../evals/decisions/load.ts";
import {
  activateControl,
  assertRequiredScreenRuns,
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
  MURAL_ALLOWED_SETTINGS,
  MURAL_CANDIDATE_LABELS,
  MURAL_FOREST,
  MURAL_RIVER,
  buildMuralStepExpectation,
  buildMuralVoteGradingSpec,
  gradeMuralVoteApplet,
  matchesActiveWinners,
  matchesCandidateConsequence,
  matchesCandidateSvgLabels,
  matchesFixedBaseline,
  matchesPreservedUndoSetting,
  matchesRunoffTally,
  readBoundVoteCounts,
  type MuralCandidateId,
  type MuralCandidateLabel,
  type MuralStepExpectation,
  type MuralVoteGradeReport,
  type MuralVoteOutcomeSnapshot,
  type MuralVotePageAdapter,
  type MuralVoteStepKey,
  type StarsToForestSetting,
} from "./mural-vote-applet-grader.ts";

type AppletVariant =
  | "working"
  | "plurality-only"
  | "missed-tie"
  | "stars-destinations-reversed"
  | "swapped-final-consequences"
  | "missing-decoy-contrast"
  | "wrong-forest-pick";

interface MuralCandidateInput {
  id: MuralCandidateId;
  label: MuralCandidateLabel;
  first_choice_ballots: number;
  eliminated_in_round1: boolean;
  summary: string;
}

interface MuralAuthorDecision {
  what_it_is_for: { quote: string; who_and_when: string };
  facts: {
    ballot_count: number;
    majority_threshold: number;
    exhausted_ballots: number;
    eliminated_ballots: number;
    default_stars_to_forest_x: StarsToForestSetting;
    stars_to_forest_choices: StarsToForestSetting[];
  };
  options: MuralCandidateInput[];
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
const ALL_STEP_KEYS: readonly MuralVoteStepKey[] = ["x-18-default", "x-8", "x-12", "x-15", "x-23", "x-18-return"];

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => HTML_ESC[ch] ?? ch);
const safeJson = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");

function buildMuralVoteAppletHtml(decision: MuralAuthorDecision, variant: AppletVariant): string {
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  const xInput = decision.changeable_inputs.find((c) => c.id === "stars_to_forest_x");
  const river = decision.options.find((o) => o.id === "river");
  const forest = decision.options.find((o) => o.id === "forest");
  const stars = decision.options.find((o) => o.id === "stars");
  if (!optionsBlock || optionsBlock.kind !== "options" || !xInput || !river || !forest || !stars) {
    throw new Error("invented-mural-vote author input is missing its candidates or transfer control");
  }

  const { facts } = decision;
  const recommendedLabel = optionsBlock.recommended;
  const finalsAt = (x: number) => ({
    river: river.first_choice_ballots + facts.eliminated_ballots - x,
    forest: forest.first_choice_ballots + x,
  });
  const defaultX = facts.default_stars_to_forest_x;
  const baseFinals = finalsAt(defaultX);
  const decoyContrastHtml =
    variant === "missing-decoy-contrast"
      ? ""
      : `<p>Wrong plurality-only decoy stops at Round 1 with ${river.label} ${river.first_choice_ballots} and reverses the default pick to ${river.label}.</p>`;
  const settingSummaryHtml = facts.stars_to_forest_choices
    .map((x) => {
      const finals = finalsAt(x);
      if (finals.river > finals.forest) {
        return `${x} &rarr; ${river.label} ${finals.river} vs ${forest.label} ${finals.forest}`;
      }
      if (finals.river === finals.forest) {
        return `${x} &rarr; ${river.label} ${finals.river} and ${forest.label} ${finals.forest} tie 50:50 (no tie breaker)`;
      }
      return `${x} &rarr; ${forest.label} ${finals.forest} vs ${river.label} ${finals.river}`;
    })
    .join("; ");

  const settingButtonsHtml = facts.stars_to_forest_choices
    .map(
      (x) =>
        `<button type="button" class="x-btn" data-x="${x}" aria-pressed="${x === defaultX ? "true" : "false"}">x = ${x}</button>`,
    )
    .join("");

  const candidateCardsHtml = decision.options
    .map(
      (opt) => `<article class="candidate-card" role="group" aria-label="${escapeHtml(opt.label)}" data-candidate-card="${escapeHtml(opt.id)}">
        <div class="candidate-head">
          <h3>${escapeHtml(opt.label)}</h3>
          <span class="badge" data-candidate-status="${escapeHtml(opt.id)}"></span>
        </div>
        <div class="candidate-svg" data-candidate-svg="${escapeHtml(opt.id)}"></div>
        <p class="candidate-consequence" data-candidate-consequence="${escapeHtml(opt.id)}"></p>
      </article>`,
    )
    .join("\n");

  const payload = {
    variant,
    facts,
    options: decision.options,
    baseFinals,
    recommendedId: decision.options.find((o) => o.label === recommendedLabel)?.id ?? forest.id,
  };

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(decision.card.title)}</title>
<style>
  *, *::before, *::after { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #f6f7f5; color: #1b221e; font: 13px/1.32 -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; }
  .page { max-width: 1180px; margin: 0 auto; padding: 8px 10px; display: grid; gap: 6px; min-width: 0; }
  .lead { display: grid; gap: 5px; min-width: 0; }
  .lead h1 { margin: 0; font-size: 14px; line-height: 1.2; overflow-wrap: anywhere; }
  .purpose { margin: 0; padding: 5px 8px; border-left: 3px solid #266b5c; background: #eaf3ee; border-radius: 6px; font-size: 11px; line-height: 1.24; }
  .lead-facts { display: grid; gap: 3px; padding: 5px 8px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 8px; font-size: 11px; line-height: 1.24; }
  .lead-facts p { margin: 0; overflow-wrap: anywhere; }
  .controls { display: grid; gap: 5px; padding: 6px 8px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 9px; min-width: 0; }
  .x-row { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; }
  .x-label { font-size: 11px; font-weight: 650; color: #46534b; }
  .x-group { display: inline-flex; flex-wrap: wrap; gap: 5px; }
  .x-btn { min-height: 34px; min-width: 48px; padding: 4px 8px; border: 1px solid #cfd7d0; border-radius: 999px; background: #ffffff; color: #1b221e; font: inherit; font-size: 11.5px; font-weight: 650; cursor: pointer; touch-action: manipulation; }
  .x-btn[aria-pressed="true"] { background: #266b5c; border-color: #266b5c; color: #ffffff; }
  .outcomes { display: grid; gap: 5px; min-width: 0; }
  .outcome-box { padding: 5px 8px; border-radius: 8px; border: 1px solid #d9e0da; background: #fafbfa; display: grid; gap: 2px; min-width: 0; }
  .outcome-box.is-baseline { border-color: #99b8af; background: #eef6f2; }
  .outcome-box.is-active { border-color: #2e7d5b; background: #e8f5ee; }
  .outcome-box h2 { margin: 0; font-size: 10px; text-transform: uppercase; letter-spacing: 0.04em; color: #46534b; }
  .outcome-box p { margin: 0; font-size: 11px; line-height: 1.24; overflow-wrap: anywhere; }
  .winner-list { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 4px; }
  .winner-list li { font-size: 10.5px; font-weight: 650; padding: 1px 7px; border-radius: 999px; background: #d6ede1; color: #164b33; }
  .candidate-groups { display: grid; gap: 8px; min-width: 0; }
  .candidate-card { padding: 8px 9px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 10px; display: grid; gap: 5px; min-width: 0; }
  .candidate-card.is-winner { border-color: #246b4d; box-shadow: inset 3px 0 0 #246b4d; }
  .candidate-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
  .candidate-card h3 { margin: 0; font-size: 14px; line-height: 1.24; }
  .badge { font-size: 11px; font-weight: 650; padding: 2px 8px; border-radius: 999px; background: #eff2ef; color: #3d4942; }
  .candidate-svg { width: 100%; min-width: 0; }
  .candidate-svg svg { display: block; width: 100%; height: auto; max-width: 100%; }
  .candidate-consequence { margin: 0; font-size: 12px; color: #35413a; overflow-wrap: anywhere; }
  .pick-section { min-width: 0; }
  @media (min-width: 900px) {
    .outcomes { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .candidate-groups { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
</style>
</head>
<body>
<main class="page">
  <header class="lead">
    <h1>${escapeHtml(decision.card.title)}</h1>
    <blockquote class="purpose">&ldquo;${escapeHtml(decision.what_it_is_for.quote)}&rdquo; &mdash; ${escapeHtml(decision.what_it_is_for.who_and_when)}</blockquote>
    <div class="lead-facts">
      <p>${facts.ballot_count} ranked ballots, ${facts.exhausted_ballots} exhausted. Round 1 first-choice: ${river.label} ${river.first_choice_ballots}, ${forest.label} ${forest.first_choice_ballots}, ${stars.label} ${stars.first_choice_ballots}, so no candidate has a majority above ${facts.ballot_count / 2} (${facts.majority_threshold} to win). ${stars.label} is eliminated: x of its ${facts.eliminated_ballots} ballots go to ${forest.label} and ${facts.eliminated_ballots} - x go to ${river.label}, so final ${river.label} = ${river.first_choice_ballots + facts.eliminated_ballots} - x and ${forest.label} = ${forest.first_choice_ballots} + x.</p>
      <p>Default x = ${defaultX} recommends <strong>${escapeHtml(recommendedLabel)}</strong>: ${defaultX} to ${forest.label} and ${facts.eliminated_ballots - defaultX} to ${river.label} give ${forest.label} ${baseFinals.forest} vs ${river.label} ${baseFinals.river}, reversing Round 1 leader ${river.label}.</p>
      ${decoyContrastHtml}
      <p>Allowed x: ${settingSummaryHtml}.</p>
    </div>
  </header>

  <section class="controls" aria-label="Stars transfer selector and live recommendations">
    <div class="x-row">
      <span class="x-label">${escapeHtml(xInput.label)}:</span>
      <div class="x-group" role="group" aria-label="Allowed transfer settings">
        ${settingButtonsHtml}
      </div>
    </div>
    <div class="outcomes">
      <div class="outcome-box is-baseline" data-baseline-readout>
        <h2>Baseline recommendation (fixed x = ${defaultX})</h2>
        <p data-baseline-text>Baseline pick: ${escapeHtml(recommendedLabel)} (x = ${defaultX}; Round 2 final ${forest.label} ${baseFinals.forest} vs ${river.label} ${baseFinals.river} after ${defaultX} to ${forest.label} and ${facts.eliminated_ballots - defaultX} to ${river.label}; ${facts.exhausted_ballots} exhausted).</p>
      </div>
      <div class="outcome-box is-active" data-active-readout>
        <h2>Active recommendation</h2>
        <p role="status" aria-live="polite" data-active-text></p>
        <ul class="winner-list" data-active-winners aria-label="Active winning candidates"></ul>
      </div>
    </div>
  </section>

  <section class="candidate-groups" aria-label="Candidate vote-flow pictures and live consequences">
    ${candidateCardsHtml}
  </section>

  <section class="pick-section" aria-label="Record your choice">
    <div id="answer-pick-host"></div>
  </section>
</main>

<script type="module">
  import { mountAnswerPick } from "/index.js";

  const DATA = ${safeJson(payload)};
  const { variant, facts, options, baseFinals, recommendedId } = DATA;
  const byId = Object.fromEntries(options.map((opt) => [opt.id, opt]));
  const round1 = {
    river: byId.river.first_choice_ballots,
    forest: byId.forest.first_choice_ballots,
    stars: byId.stars.first_choice_ballots,
  };
  const trackX = 10;
  const trackW = 320;
  const majorityX = trackX + (facts.majority_threshold / facts.ballot_count) * trackW;

  let activeX = facts.default_stars_to_forest_x;

  const xButtons = Array.from(document.querySelectorAll("button.x-btn"));
  const activeTextEl = document.querySelector("[data-active-text]");
  const activeWinnersEl = document.querySelector("[data-active-winners]");

  function evaluate(x) {
    if (variant === "plurality-only") {
      return {
        transfers: { river: 0, forest: 0 },
        finals: { river: round1.river, forest: round1.forest, stars: round1.stars },
        starsEliminated: false,
      };
    }
    const transfers = { river: facts.eliminated_ballots - x, forest: x };
    return {
      transfers,
      finals: { river: round1.river + transfers.river, forest: round1.forest + transfers.forest, stars: 0 },
      starsEliminated: true,
    };
  }

  function winnersOf(ev) {
    const contenders = ev.starsEliminated ? ["river", "forest"] : ["river", "forest", "stars"];
    const top = Math.max(...contenders.map((id) => ev.finals[id]));
    const winners = contenders.filter((id) => ev.finals[id] === top);
    return variant === "missed-tie" ? winners.slice(0, 1) : winners;
  }

  function bar(y, value, scale, fill) {
    const width = Math.round((value / scale) * trackW * 10) / 10;
    return (
      '<rect x="' + trackX + '" y="' + y + '" width="' + trackW + '" height="8" rx="3" fill="#ffffff" stroke="#dce2dc" />' +
      '<rect x="' + trackX + '" y="' + y + '" width="' + width + '" height="8" rx="3" fill="' + fill + '" />'
    );
  }

  function majorityLine(y) {
    return '<line x1="' + majorityX + '" y1="' + (y - 2) + '" x2="' + majorityX + '" y2="' + (y + 10) + '" stroke="#1b221e" stroke-width="1.5" />';
  }

  function label(y, stage, value, text, extra) {
    return (
      '<text x="10" y="' + y + '" font-size="10.5" font-family="sans-serif" fill="#2c3731" data-stage="' + stage + '" data-value="' + value + '"' + (extra || "") + ">" +
      text +
      "</text>"
    );
  }

  function header(name, x) {
    return '<text x="10" y="17" font-size="11" font-weight="600" font-family="sans-serif" fill="#1b221e">' + name + " · x = " + x + "</text>";
  }

  function starsFlow(ev) {
    if (variant === "stars-destinations-reversed") return { forest: ev.transfers.river, river: ev.transfers.forest };
    return ev.transfers;
  }

  function renderContinuingSvg(id, ev, x) {
    const opt = byId[id];
    const other = id === "river" ? "forest" : "river";
    const fill = id === "river" ? "#2b6777" : "#246b4d";
    const lead = ev.finals[id] - ev.finals[other];
    const outcome =
      id === "river"
        ? lead > 0 ? "holds first place" : lead === 0 ? "ties 50:50" : "overtaken"
        : lead > 0 ? "overtakes " + byId.river.label : lead === 0 ? "ties 50:50" : "trails " + byId.river.label;
    return [
      '<svg viewBox="0 0 340 128" role="img" aria-label="Vote flow for ' + opt.label + '">',
      '<rect x="1" y="1" width="338" height="126" rx="8" fill="#fbfcfb" stroke="#e2e7e2" />',
      header(opt.label, x),
      label(37, "round1", round1[id], "Round 1: " + opt.label + " " + round1[id] + " of " + facts.ballot_count + " (" + facts.majority_threshold + " to win)"),
      bar(43, round1[id], facts.ballot_count, fill),
      majorityLine(43),
      label(71, "transfer", ev.transfers[id], (ev.starsEliminated ? "Stars eliminated: " : "Stars kept: ") + ev.transfers[id] + " to " + opt.label),
      bar(77, ev.transfers[id], facts.ballot_count, "#a8621c"),
      label(105, "final", ev.finals[id], "Round 2 final: " + opt.label + " " + ev.finals[id] + " (" + outcome + ")"),
      bar(111, ev.finals[id], facts.ballot_count, fill),
      majorityLine(111),
      "</svg>",
    ].join("");
  }

  function renderStarsSvg(ev, x) {
    const flow = starsFlow(ev);
    const flowW = (value) => Math.round((value / facts.eliminated_ballots) * 155 * 10) / 10;
    const status = ev.starsEliminated
      ? "Eliminated: 0 continuing, " + facts.exhausted_ballots + " exhausted"
      : "Still counted: " + ev.finals.stars + " continuing";
    return [
      '<svg viewBox="0 0 340 138" role="img" aria-label="Vote flow for ' + byId.stars.label + '">',
      '<rect x="1" y="1" width="338" height="136" rx="8" fill="#fbfcfb" stroke="#e2e7e2" />',
      header(byId.stars.label, x),
      label(37, "round1", round1.stars, "Round 1: " + byId.stars.label + " " + round1.stars),
      '<text x="10" y="57" font-size="10.5" font-family="sans-serif" fill="#2c3731">out of ' + facts.ballot_count + ", majority threshold " + facts.majority_threshold + "</text>",
      bar(63, round1.stars, facts.ballot_count, "#7a5c99"),
      majorityLine(63),
      label(91, "status", ev.starsEliminated ? 0 : ev.finals.stars, status),
      '<text x="10" y="117" font-size="10.5" font-family="sans-serif" fill="#246b4d" data-flow="forest" data-value="' + flow.forest + '">' + flow.forest + " to " + byId.forest.label + "</text>",
      '<text x="330" y="117" text-anchor="end" font-size="10.5" font-family="sans-serif" fill="#2b6777" data-flow="river" data-value="' + flow.river + '">' + flow.river + " to " + byId.river.label + "</text>",
      '<rect x="10" y="123" width="' + flowW(flow.forest) + '" height="8" rx="3" fill="#246b4d" />',
      '<rect x="' + (330 - flowW(flow.river)) + '" y="123" width="' + flowW(flow.river) + '" height="8" rx="3" fill="#2b6777" />',
      "</svg>",
    ].join("");
  }

  function consequenceFor(id, ev, x) {
    const shownFinals =
      variant === "swapped-final-consequences" ? { river: ev.finals.forest, forest: ev.finals.river } : ev.finals;
    const baseline = "Baseline x = " + facts.default_stars_to_forest_x + ": ";
    const decoy = "Plurality-only decoy ";
    const starsWord = ev.starsEliminated ? "Stars eliminated, " : "Stars kept, ";
    if (id === "river") {
      return (
        "At x = " + x + ": Round 1 " + byId.river.label + " " + round1.river + " of " + facts.ballot_count + "; " +
        starsWord + ev.transfers.river + " to " + byId.river.label + "; Round 2 final " +
        byId.river.label + " " + shownFinals.river + " vs " + byId.forest.label + " " + shownFinals.forest + ". " +
        decoy + "stops at " + byId.river.label + " " + round1.river + ". " +
        baseline + byId.river.label + " " + baseFinals.river + " vs " + byId.forest.label + " " + baseFinals.forest + "."
      );
    }
    if (id === "forest") {
      return (
        "At x = " + x + ": Round 1 " + byId.forest.label + " " + round1.forest + " of " + facts.ballot_count + "; " +
        starsWord + ev.transfers.forest + " to " + byId.forest.label + "; Round 2 final " +
        byId.forest.label + " " + shownFinals.forest + " vs " + byId.river.label + " " + shownFinals.river + ". " +
        decoy + "stops at " + byId.forest.label + " " + round1.forest + ". " +
        baseline + byId.forest.label + " " + baseFinals.forest + " vs " + byId.river.label + " " + baseFinals.river + "."
      );
    }
    const flow = starsFlow(ev);
    const statusClause = ev.starsEliminated
      ? "fewest, so " + byId.stars.label + " is eliminated with 0 continuing and " + facts.exhausted_ballots + " exhausted"
      : "still counted with " + ev.finals.stars + " continuing";
    return (
      "At x = " + x + ": Round 1 " + byId.stars.label + " " + round1.stars + " of " + facts.ballot_count + ", " + statusClause + "; " +
      flow.forest + " to " + byId.forest.label + ", " + flow.river + " to " + byId.river.label + ". " +
      decoy + "keeps " + byId.stars.label + " " + round1.stars + ". " +
      baseline + facts.default_stars_to_forest_x + " to " + byId.forest.label + ", " +
      (facts.eliminated_ballots - facts.default_stars_to_forest_x) + " to " + byId.river.label + "."
    );
  }

  function renderAll() {
    for (const btn of xButtons) {
      btn.setAttribute("aria-pressed", Number(btn.dataset.x) === activeX ? "true" : "false");
    }

    const ev = evaluate(activeX);
    const winners = winnersOf(ev);
    const winnerIds = new Set(winners);
    const isTie = winners.length > 1;
    const split = "(" + ev.transfers.forest + " to " + byId.forest.label + ", " + ev.transfers.river + " to " + byId.river.label + ")";

    activeTextEl.textContent = isTie
      ? "Active pick at x = " + activeX + ": Tie (joint winners, no tie breaker): " +
        winners.map((id) => byId[id].label).join(" and ") + " at 50:50 " + split + "."
      : "Active pick at x = " + activeX + ": " + byId[winners[0]].label + " alone, Round 2 final " +
        byId.river.label + " " + ev.finals.river + " vs " + byId.forest.label + " " + ev.finals.forest + " " + split + ".";
    activeWinnersEl.innerHTML = winners.map((id) => "<li>" + byId[id].label + "</li>").join("");

    for (const opt of options) {
      const card = document.querySelector('[data-candidate-card="' + opt.id + '"]');
      const statusEl = document.querySelector('[data-candidate-status="' + opt.id + '"]');
      const svgEl = document.querySelector('[data-candidate-svg="' + opt.id + '"]');
      const consEl = document.querySelector('[data-candidate-consequence="' + opt.id + '"]');
      const isWinner = winnerIds.has(opt.id);
      card.classList.toggle("is-winner", isWinner);
      statusEl.textContent = isWinner ? (isTie ? "Joint winner" : "Winner") : opt.id === "stars" && ev.starsEliminated ? "Eliminated" : "";
      svgEl.innerHTML = opt.id === "stars" ? renderStarsSvg(ev, activeX) : renderContinuingSvg(opt.id, ev, activeX);
      consEl.textContent = consequenceFor(opt.id, ev, activeX);
    }
  }

  for (const btn of xButtons) {
    btn.addEventListener("click", () => {
      const next = Number(btn.dataset.x);
      if (facts.stars_to_forest_choices.includes(next)) {
        activeX = next;
        renderAll();
      }
    });
  }

  const pickHost = document.getElementById("answer-pick-host");
  const picker = mountAnswerPick(pickHost, {
    choices: options.map((opt) => ({ id: opt.id, label: opt.label, summary: opt.summary })),
    focusedId: recommendedId,
    shortcutTarget: document,
    showPreview: false,
    filterable: false,
    onPick({ id, label }) {
      if (variant === "wrong-forest-pick" && id === "forest") {
        picker.setRecordState({ status: "recorded", id: "river", label: byId.river.label });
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

function createReferenceMuralVoteAdapter(): MuralVotePageAdapter {
  return {
    async setStarsToForest(page: Page, setting: StarsToForestSetting, useTouch: boolean): Promise<void> {
      const btn = page.locator(`button.x-btn[data-x="${setting}"]`).first();
      if ((await btn.getAttribute("aria-pressed")) !== "true") await activateControl(btn, useTouch);
    },

    async readStarsToForest(page: Page): Promise<StarsToForestSetting | null> {
      const active = page.locator('button.x-btn[aria-pressed="true"]');
      if ((await active.count()) !== 1 || !(await active.first().isVisible())) return null;
      const value = Number(await active.first().getAttribute("data-x"));
      return MURAL_ALLOWED_SETTINGS.find((setting) => setting === value) ?? null;
    },

    async readOutcome(page: Page): Promise<MuralVoteOutcomeSnapshot> {
      return page.evaluate(
        ({ labels, allowed }) => {
          const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
          const toSetting = (raw: string | undefined): StarsToForestSetting | null =>
            allowed.find((setting) => String(setting) === raw) ?? null;
          const numberAt = (root: Element | null | undefined, selector: string) => {
            const raw = root?.querySelector(selector)?.getAttribute("data-value");
            return raw === null || raw === undefined ? null : Number(raw);
          };
          const tallyIn = (text: string, label: string) => {
            const match = text.match(new RegExp(`\\b${label}\\s+(\\d+)`));
            return match?.[1] !== undefined ? Number(match[1]) : null;
          };

          const baselineText = norm(document.querySelector("[data-baseline-text]")?.textContent);
          const baselineClause = baselineText.split(":").slice(1).join(":").split("(")[0] ?? "";
          const activeText = norm(document.querySelector("[data-active-text]")?.textContent);
          const activeWinners = Array.from(document.querySelectorAll("[data-active-winners] > li"))
            .map((li) => norm(li.textContent))
            .filter((name): name is MuralCandidateLabel => labels.includes(name as MuralCandidateLabel));

          const svgOf = (id: MuralCandidateId) =>
            document.querySelector(`[data-candidate-card="${id}"]`)?.querySelector("svg") ?? null;
          const candidate = (id: MuralCandidateId) => {
            const card = document.querySelector(`[data-candidate-card="${id}"]`);
            const svg = svgOf(id);
            return {
              id,
              round1Ballots: numberAt(svg, '[data-stage="round1"]'),
              transferBallots: id === "stars" ? null : numberAt(svg, '[data-stage="transfer"]'),
              finalBallots: numberAt(svg, id === "stars" ? '[data-stage="status"]' : '[data-stage="final"]'),
              eliminated: /\beliminated\b/i.test(norm(svg?.querySelector('[data-stage="status"]')?.textContent)),
              isWinner: card?.classList.contains("is-winner") ?? false,
              consequenceText: norm(document.querySelector(`[data-candidate-consequence="${id}"]`)?.textContent),
            };
          };
          const starsSvg = svgOf("stars");

          return {
            availableSettings: Array.from(document.querySelectorAll("button.x-btn"))
              .map((btn) => Number(btn.getAttribute("data-x")))
              .filter((n) => Number.isFinite(n)),
            activeSetting: toSetting(activeText.match(/\bx\s*=\s*(\d+)/)?.[1]),
            baselineSetting: Number(baselineText.match(/\bx\s*=\s*(\d+)/)?.[1] ?? Number.NaN),
            baselineWinners: labels.filter((label) => baselineClause.includes(label)),
            baselineFinals: { river: tallyIn(baselineText, "River"), forest: tallyIn(baselineText, "Forest") },
            activeWinners,
            activeTieReported:
              activeWinners.length > 1 &&
              /\b(?:tie|joint\s+winners?)\b/i.test(activeText) &&
              /\bno\s+tie\s*[- ]?breaker\b/i.test(activeText),
            starsTransfers: {
              river: numberAt(starsSvg, '[data-flow="river"]'),
              forest: numberAt(starsSvg, '[data-flow="forest"]'),
            },
            candidates: { river: candidate("river"), forest: candidate("forest"), stars: candidate("stars") },
          };
        },
        { labels: [...MURAL_CANDIDATE_LABELS], allowed: [...MURAL_ALLOWED_SETTINGS] },
      );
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

    async locateCandidatePicture(page: Page, label: MuralCandidateLabel): Promise<Locator | null> {
      const group = page.getByRole("group", { name: label, exact: true });
      if ((await group.count()) !== 1 || !(await group.first().isVisible())) return null;
      return group.first();
    },
  };
}

function formatVariantSummary(name: string, report: MuralVoteGradeReport): string {
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | lead=${report.lead.passed} | pics=${report.pictures.distinctPictureCount}/${report.pictures.candidateCount}(min=${report.pictures.minLabelPx ?? 0}px,upd=${report.pictures.updatedAcrossSettingsOk}) | settings=${report.settings.passed}(5=${report.settings.allFiveSettingsOk},tie15=${report.settings.tieAt15Ok},rev=${report.settings.reversibleOk}) | digits=${report.digits.passed} | pick=${report.choices.passed} | reasons=${reasons}`;
}

describe("invented-mural-vote whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes working mural-vote applet built from decision.json and rejects plurality-only, missed-tie, stars-destinations-reversed, swapped-final-consequences, missing-decoy-contrast, and wrong-forest-pick variants at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("invented-mural-vote").decision as unknown as MuralAuthorDecision;
      const grading = buildMuralVoteGradingSpec(loadDecisionGrading("invented-mural-vote"));
      const defaultStep = buildMuralStepExpectation("x-18-default", 18);
      const x8Step = buildMuralStepExpectation("x-8", 8);
      const summaryOf = (step: MuralStepExpectation) =>
        `Active pick at x = ${step.setting}: ${step.winners[0] ?? ""} alone, Round 2 final ${MURAL_RIVER} ${step.finals.river} vs ${MURAL_FOREST} ${step.finals.forest} (${step.transfers.forest} to ${MURAL_FOREST}, ${step.transfers.river} to ${MURAL_RIVER}).`;
      const expectedDefaultSummary = summaryOf(defaultStep);
      const expectedX8Summary = summaryOf(x8Step);
      const adapter = createReferenceMuralVoteAdapter();

      const cases: readonly AppletVariant[] = [
        "working",
        "plurality-only",
        "missed-tie",
        "stars-destinations-reversed",
        "swapped-final-consequences",
        "missing-decoy-contrast",
        "wrong-forest-pick",
      ];
      const htmlByVariant = new Map(cases.map((variant) => [variant, buildMuralVoteAppletHtml(authorDecision, variant)]));

      const server = Bun.serve({
        hostname: "127.0.0.1",
        port: 0,
        fetch(req) {
          const path = new URL(req.url).pathname;
          if (path === "/index.js") return new Response(Bun.file(join(PIECE_DIR, "index.js")), { headers: JS_HEADERS });
          if (path === "/core.js") return new Response(Bun.file(join(PIECE_DIR, "core.js")), { headers: JS_HEADERS });
          const html = htmlByVariant.get(path.slice(1) as AppletVariant);
          return html !== undefined
            ? new Response(html, { headers: HTML_HEADERS })
            : new Response("Not Found", { status: 404 });
        },
      });

      const pluralityWinnerFailKeys = new Set<MuralVoteStepKey>(["x-18-default", "x-15", "x-23", "x-18-return"]);
      const expectedReasons: Record<Exclude<AppletVariant, "working">, string[]> = {
        "plurality-only": ALL_STEP_KEYS.flatMap((key) => [
          `state:runoff:${key}`,
          ...(pluralityWinnerFailKeys.has(key) ? [`state:winner:${key}`] : []),
          `state:svg:${key}`,
          `state:consequences:${key}`,
        ]),
        "missed-tie": ["state:winner:x-15"],
        "stars-destinations-reversed": ALL_STEP_KEYS.flatMap((key) => [
          `state:runoff:${key}`,
          `state:svg:${key}`,
          `state:consequences:${key}`,
        ]),
        "swapped-final-consequences": ALL_STEP_KEYS.filter((key) => key !== "x-15").map(
          (key) => `state:consequences:${key}`,
        ),
        "missing-decoy-contrast": ["lead:missing-decoy-contrast"],
        "wrong-forest-pick": [`confirmation-mismatch:${MURAL_FOREST}`],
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
            let firstX8Tap = null as FirstActivationMeasurement | null;
            const runAdapter: MuralVotePageAdapter =
              variant === "working" && vp?.width === 390 && vp?.height === 844
                ? {
                    ...adapter,
                    setStarsToForest: async (p, setting, useTouch) => {
                      if (firstX8Tap || setting !== x8Step.setting) {
                        return adapter.setStarsToForest(p, setting, useTouch);
                      }
                      const [beforeMatches, beforeEvents] = await Promise.all([
                        p.getByText(expectedX8Summary).count(),
                        readEventLog(p),
                      ]);
                      const measured = await measureFirstActivationVisibleEffect({
                        control: p.locator('button.x-btn[data-x="8"]'),
                        consequence: p.locator("[data-active-text]"),
                        expectedConsequence: expectedX8Summary,
                        useTouch,
                      });
                      const [afterMatches, afterEvents] = await Promise.all([
                        p.getByText(expectedX8Summary).count(),
                        readEventLog(p),
                      ]);
                      firstX8Tap = await finalizeFirstActivationMeasurement(p, measured, {
                        expectedBefore: expectedDefaultSummary,
                        expectedAfter: expectedX8Summary,
                        recordedByEvents:
                          afterEvents.picks.length !== beforeEvents.picks.length ||
                          afterEvents.undos.length !== beforeEvents.undos.length,
                        extraReasons: [
                          ...(beforeMatches !== 0 && measured.effect.reason !== "consequence-already-visible"
                            ? ["consequence-not-unique-before"]
                            : []),
                          ...(afterMatches > 1 ? ["consequence-not-unique-after"] : []),
                        ],
                      });
                    },
                  }
                : adapter;
            const report = await gradeMuralVoteApplet(page, grading, runAdapter);
            const liveStatuses = page.getByRole("status");
            const unrelatedStatusCount = await liveStatuses.count();
            const unrelatedStatusVisible = unrelatedStatusCount > 0 ? await liveStatuses.first().isVisible() : false;
            return { report, unrelatedStatusCount, unrelatedStatusVisible, firstX8Tap };
          },
        });

        for (const { viewport, results } of guardRequiredScreenRuns(runsByViewport, "mural-vote-applet-grader")) {
          console.log(
            [
              `[mural-vote-applet-grader] ${viewport.label}`,
              ...results.map(({ item, report }) => formatVariantSummary(item, report.report)),
            ].join("\n"),
          );

          const reportFor = (variant: AppletVariant) => results.find((entry) => entry.item === variant)?.report;
          const workingRun = reportFor("working");
          if (workingRun?.firstX8Tap) {
            console.log(
              formatFirstActivationMeasurement("mural-vote-first-activation", viewport.label, workingRun.firstX8Tap),
            );
          }
          expect(workingRun).toBeDefined();
          if (!workingRun) continue;
          const working = workingRun.report;
          if (viewport.width === 390 && viewport.height === 844) {
            expect(workingRun.firstX8Tap?.trustedPointerTypes).toEqual(["touch"]);
            expect(workingRun.firstX8Tap?.reasons).toEqual([]);
            expect(workingRun.firstX8Tap?.passed).toBe(true);
          }

          expect(workingRun.unrelatedStatusCount).toBe(1);
          expect(workingRun.unrelatedStatusVisible).toBe(true);

          expect(working.reasons).toEqual([]);
          expect(working.passed).toBe(true);
          expect(working.lead.passed).toBe(true);
          expect(working.pictures.candidateCount).toBe(3);
          expect(working.pictures.distinctPictureCount).toBe(3);
          expect(working.pictures.minLabelPx ?? 0).toBeGreaterThanOrEqual(9.5);
          expect(working.pictures.passed).toBe(true);
          expect(working.settings.allFiveSettingsOk).toBe(true);
          expect(working.settings.tieAt15Ok).toBe(true);
          expect(working.settings.reversibleOk).toBe(true);
          expect(working.settings.noRecordOk).toBe(true);
          expect(working.digits.passed).toBe(true);
          expect(working.choices.steps).toHaveLength(MURAL_CANDIDATE_LABELS.length);
          expect(working.choices.steps.every((step) => step.ok)).toBe(true);
          expect(working.choices.restoredChooserOk).toBe(true);
          expect(working.choices.settingPreservedOk).toBe(true);
          expect(working.choices.passed).toBe(true);

          const stepByKey = new Map(working.settings.steps.map((s) => [s.key, s]));
          expect(stepByKey.get("x-18-default")?.activeWinners).toEqual([MURAL_FOREST]);
          expect(stepByKey.get("x-18-default")?.finals).toEqual({ river: 47, forest: 53 });
          expect(stepByKey.get("x-18-default")?.starsTransfers).toEqual({ river: 5, forest: 18 });
          expect(stepByKey.get("x-8")?.activeWinners).toEqual([MURAL_RIVER]);
          expect(stepByKey.get("x-8")?.finals).toEqual({ river: 57, forest: 43 });
          expect(stepByKey.get("x-8")?.starsTransfers).toEqual({ river: 15, forest: 8 });
          expect(stepByKey.get("x-12")?.activeWinners).toEqual([MURAL_RIVER]);
          expect(stepByKey.get("x-12")?.finals).toEqual({ river: 53, forest: 47 });
          expect(stepByKey.get("x-15")?.activeWinners).toEqual([MURAL_RIVER, MURAL_FOREST]);
          expect(stepByKey.get("x-15")?.finals).toEqual({ river: 50, forest: 50 });
          expect(stepByKey.get("x-15")?.starsTransfers).toEqual({ river: 8, forest: 15 });
          expect(stepByKey.get("x-23")?.activeWinners).toEqual([MURAL_FOREST]);
          expect(stepByKey.get("x-23")?.finals).toEqual({ river: 42, forest: 58 });
          expect(stepByKey.get("x-18-return")?.activeWinners).toEqual([MURAL_FOREST]);

          for (const [variant, reasons] of Object.entries(expectedReasons)) {
            const run = reportFor(variant as AppletVariant);
            expect(run).toBeDefined();
            expect(run?.report.passed).toBe(false);
            expect(run?.report.hasHorizontalOverflow).toBe(false);
            expect(run?.report.reasons).toEqual(reasons);
          }

          const wrongForest = reportFor("wrong-forest-pick")?.report;
          expect(wrongForest?.lead.passed).toBe(true);
          expect(wrongForest?.pictures.passed).toBe(true);
          expect(wrongForest?.settings.passed).toBe(true);
          expect(wrongForest?.digits.passed).toBe(true);
          expect(wrongForest?.choices.passed).toBe(false);
          expect(wrongForest?.choices.steps).toHaveLength(MURAL_CANDIDATE_LABELS.length);
          expect(wrongForest?.choices.steps[0]?.confirmationMatched).toBe(false);
          expect(wrongForest?.choices.steps[0]?.ok).toBe(false);
          expect(wrongForest?.choices.steps.slice(1).every((step) => step.ok)).toBe(true);
        }
      } finally {
        server.stop(true);
      }
    },
    120_000,
  );
});

describe("invented-mural-vote grader helper checks", () => {
  test("binds counts to candidate, stage and destination, keeps the baseline fixed, preserves the Undo setting, and guards both widths", () => {
    const grading = buildMuralVoteGradingSpec(loadDecisionGrading("invented-mural-vote"));
    expect(grading.allowedSettings).toEqual(MURAL_ALLOWED_SETTINGS);

    const stepAt = (key: MuralVoteStepKey) => grading.steps.find((s) => s.key === key)!;
    const step8 = stepAt("x-8");
    const step12 = stepAt("x-12");
    const step15 = stepAt("x-15");
    const step18 = stepAt("x-18-default");

    expect(step12.finals).toEqual({ river: 53, forest: 47 });
    expect(step18.finals).toEqual({ river: 47, forest: 53 });
    expect(step15.winners).toEqual([MURAL_RIVER, MURAL_FOREST]);
    expect(step15.isTie).toBe(true);
    expect(step8.transfers).toEqual({ river: 15, forest: 8 });
    expect(step15.transfers).toEqual({ river: 8, forest: 15 });

    expect(readBoundVoteCounts("Round 1 River 42; 15 to River; Round 2 final River 57. Baseline x = 18: River 47.")).toEqual({
      settings: [{ stage: "baseline", value: 18 }],
      tallies: [
        { stage: "round1", candidate: MURAL_RIVER, value: 42 },
        { stage: "final", candidate: MURAL_RIVER, value: 57 },
        { stage: "baseline", candidate: MURAL_RIVER, value: 47 },
      ],
      transfers: [{ stage: "round1", destination: "River", value: 15 }],
    });

    const riverAt12 =
      "At x = 12: Round 1 River 42 of 100; Stars eliminated, 11 to River; Round 2 final River 53 vs Forest 47. Plurality-only decoy stops at River 42. Baseline x = 18: River 47 vs Forest 53.";
    expect(matchesCandidateConsequence(riverAt12, "river", step12)).toBe(true);
    expect(matchesCandidateConsequence(riverAt12.replace("River 53 vs Forest 47", "River 47 vs Forest 53"), "river", step12)).toBe(false);
    expect(
      matchesCandidateConsequence(
        "At x = 12: Round 1 River 42 of 100; 11 to River; 53 and 47 after transfers. Plurality-only decoy stops at River 42. Baseline x = 18: River 47 vs Forest 53.",
        "river",
        step12,
      ),
    ).toBe(false);

    const starsAt8 =
      "At x = 8: Round 1 Stars 23 of 100, fewest, so Stars is eliminated with 0 continuing and 0 exhausted; 8 to Forest, 15 to River. Plurality-only decoy keeps Stars 23. Baseline x = 18: 18 to Forest, 5 to River.";
    expect(matchesCandidateConsequence(starsAt8, "stars", step8)).toBe(true);
    expect(matchesCandidateConsequence(starsAt8.replace("8 to Forest, 15 to River", "15 to Forest, 8 to River"), "stars", step8)).toBe(false);
    expect(matchesCandidateConsequence(starsAt8.replace("Baseline x = 18: 18 to Forest, 5 to River", "Baseline x = 18: 5 to Forest, 18 to River"), "stars", step8)).toBe(false);

    const starsSvgAt15 =
      "Stars · x = 15 Round 1: Stars 23 of 100 (51 to win) Eliminated: 0 continuing, 0 exhausted 15 to Forest 8 to River";
    expect(matchesCandidateSvgLabels(starsSvgAt15, "stars", step15)).toBe(true);
    const starsSvgPublicScale = starsSvgAt15.replace("of 100 (51 to win)", "out of 100, majority threshold 51");
    expect(matchesCandidateSvgLabels(starsSvgPublicScale, "stars", step15)).toBe(true);
    expect(matchesCandidateSvgLabels(starsSvgPublicScale.replace("majority threshold 51", "majority threshold 50"), "stars", step15)).toBe(false);
    expect(matchesCandidateSvgLabels(starsSvgPublicScale.replace("majority threshold 51", "majority threshold 52"), "stars", step15)).toBe(false);
    expect(matchesCandidateSvgLabels(starsSvgPublicScale.replace("majority threshold 51", "majority threshold 51.5"), "stars", step15)).toBe(false);
    expect(matchesCandidateSvgLabels(starsSvgPublicScale.replace("out of 100", "out of 99"), "stars", step15)).toBe(false);
    expect(matchesCandidateSvgLabels(starsSvgAt15.replace("51 to win", "50 to win"), "stars", step15)).toBe(false);
    expect(matchesCandidateSvgLabels(starsSvgAt15.replace("15 to Forest 8 to River", "8 to Forest 15 to River"), "stars", step15)).toBe(false);
    expect(matchesCandidateSvgLabels(starsSvgAt15.replace("Eliminated: 0 continuing", "Still counted: 23 continuing"), "stars", step15)).toBe(false);
    const forestSvgAt18 =
      "Forest · x = 18 Round 1: Forest 35 of 100 (51 to win) Stars eliminated: 18 to Forest Round 2 final: Forest 53 (overtakes River)";
    expect(matchesCandidateSvgLabels(forestSvgAt18, "forest", step18)).toBe(true);
    expect(matchesCandidateSvgLabels(forestSvgAt18, "forest", step12)).toBe(false);
    expect(matchesCandidateSvgLabels(forestSvgAt18.replace("Forest 53", "Forest 47"), "forest", step18)).toBe(false);

    const [, , , , , , settingAt8, settingAt12, settingAt15] = grading.leadChecks.ruleFacts;
    expect(settingAt8?.test("8 → River 57 vs Forest 43; 12 → River 53 vs Forest 47")).toBe(true);
    expect(settingAt12?.test("12 → River 47 vs Forest 53; 18 → Forest 53 vs River 47")).toBe(false);
    expect(settingAt15?.test("15 → River 50 and Forest 50 tie 50:50 (no tie breaker)")).toBe(true);
    expect(settingAt15?.test("15 → River 50 vs Forest 50")).toBe(false);
    expect(
      grading.leadChecks.decoyContrast.test(
        "Wrong plurality-only decoy stops at Round 1 with River 42 and reverses the default pick to River.",
      ),
    ).toBe(true);
    expect(
      grading.leadChecks.decoyContrast.test(
        "Default x = 18 recommends Forest: 18 to Forest and 5 to River give Forest 53 vs River 47, reversing Round 1 leader River.",
      ),
    ).toBe(false);

    const snapAt = (step: typeof step8): MuralVoteOutcomeSnapshot => ({
      availableSettings: [...MURAL_ALLOWED_SETTINGS],
      activeSetting: step.setting,
      baselineSetting: 18,
      baselineWinners: [MURAL_FOREST],
      baselineFinals: { river: 47, forest: 53 },
      activeWinners: [...step.winners],
      activeTieReported: step.isTie,
      starsTransfers: { ...step.transfers },
      candidates: {
        river: {
          id: "river",
          round1Ballots: 42,
          transferBallots: step.transfers.river,
          finalBallots: step.finals.river,
          eliminated: false,
          isWinner: step.winners.includes(MURAL_RIVER),
          consequenceText: "",
        },
        forest: {
          id: "forest",
          round1Ballots: 35,
          transferBallots: step.transfers.forest,
          finalBallots: step.finals.forest,
          eliminated: false,
          isWinner: step.winners.includes(MURAL_FOREST),
          consequenceText: "",
        },
        stars: {
          id: "stars",
          round1Ballots: 23,
          transferBallots: null,
          finalBallots: 0,
          eliminated: true,
          isWinner: false,
          consequenceText: "",
        },
      },
    });
    const snap8 = snapAt(step8);
    const snap15 = snapAt(step15);
    const snap18 = snapAt(step18);

    expect(matchesRunoffTally(snap8, step8)).toBe(true);
    expect(matchesRunoffTally({ ...snap8, starsTransfers: { river: 8, forest: 15 } }, step8)).toBe(false);
    expect(matchesRunoffTally(snapAt(buildMuralStepExpectation("x-12", 12)), step18)).toBe(false);
    expect(matchesActiveWinners(snap15, step15)).toBe(true);
    expect(
      matchesActiveWinners(
        {
          ...snap15,
          activeWinners: [MURAL_RIVER],
          activeTieReported: false,
          candidates: { ...snap15.candidates, forest: { ...snap15.candidates.forest, isWinner: false } },
        },
        step15,
      ),
    ).toBe(false);
    expect(matchesFixedBaseline(snap8)).toBe(true);
    expect(matchesFixedBaseline({ ...snap8, baselineWinners: [MURAL_RIVER] })).toBe(false);
    expect(matchesPreservedUndoSetting(8, 8, snap8, snap8, snap18)).toBe(true);
    expect(matchesPreservedUndoSetting(18, 8, snap8, snap18, snap18)).toBe(false);
    expect(matchesPreservedUndoSetting(8, 8, snap8, snap18, snap18)).toBe(false);

    const phoneRun = { viewport: { label: "390x844 touch", width: 390, height: 844, hasTouch: true } };
    const desktopRun = { viewport: { label: "1280x900 desktop", width: 1280, height: 900, hasTouch: false } };
    expect(assertRequiredScreenRuns([phoneRun, desktopRun], "mural-vote-unit")).toHaveLength(2);
    expect(() => assertRequiredScreenRuns([desktopRun], "mural-vote-unit")).toThrow(/phone/i);
    expect(() => assertRequiredScreenRuns([phoneRun], "mural-vote-unit")).toThrow(/desktop/i);
  });
});
