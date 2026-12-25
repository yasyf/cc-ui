import { beforeAll, describe, expect, test } from "bun:test";
import { join, resolve } from "node:path";
import type { Browser, Locator, Page } from "playwright-core";
import { loadDecisionGrading, loadDecisionInput } from "../evals/decisions/load.ts";
import {
  activateControl,
  formatFirstActivationMeasurement,
  guardRequiredScreenRuns,
  measureFirstActivationVisibleEffect,
  runViewportCasesConcurrently,
  type FirstActivationMeasurement,
} from "./applet-browser-helpers.ts";
import { getBrowser } from "./browser.ts";
import {
  CREW_CEDAR,
  CREW_LABELS,
  CREW_MAPLE,
  CREW_PINE,
  assignmentPattern,
  baselineMatchesFixed,
  buildFestivalCrewGradingSpec,
  collisionPattern,
  computeCrewMatching,
  gradeFestivalCrewApplet,
  matchesCrewConsequence,
  matchesCrewPicture,
  matchesPreservedUndoState,
  missingSkillPattern,
  statedCrewFeasibility,
  winnerMatchesState,
  type CrewLabel,
  type CrewOutcomeSnapshot,
  type FestivalCrewGradeReport,
  type FestivalCrewPageAdapter,
  type Specialty,
} from "./festival-crew-applet-grader.ts";

type AppletVariant = "working" | "double-booking" | "stale-diagram" | "missing-skill-covered" | "wrong-winner";

interface FestivalAuthorOption {
  id: string;
  label: string;
  cost_usd: number;
  members: Array<{ name: string; skills: string[] }>;
}

interface FestivalAuthorDecision {
  what_it_is_for: { quote: string; who_and_when: string };
  facts: { fixed_posts: string[]; default_specialty: Specialty };
  options: FestivalAuthorOption[];
  changeable_inputs: Array<{ id: string; label: string; base: Specialty; choices: Specialty[] }>;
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

function buildFestivalCrewAppletHtml(decision: FestivalAuthorDecision, variant: AppletVariant): string {
  const textBlock = decision.card.blocks.find((b) => b.kind === "text");
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  const specialtyInput = decision.changeable_inputs[0];
  if (
    !textBlock ||
    textBlock.kind !== "text" ||
    !optionsBlock ||
    optionsBlock.kind !== "options" ||
    !specialtyInput ||
    decision.options.length !== 3
  ) {
    throw new Error("invented-festival-crew author input is missing its facts, options or specialty control");
  }
  const defaultSpecialty = specialtyInput.base;
  const recommendedLabel = optionsBlock.recommended;
  const recommendedOpt = decision.options.find((o) => o.label === recommendedLabel) ?? decision.options[0]!;

  const specialtyButtonsHtml = specialtyInput.choices
    .map(
      (sp) =>
        `<button type="button" class="specialty-btn" data-specialty="${escapeHtml(sp)}" aria-pressed="${sp === defaultSpecialty ? "true" : "false"}">${escapeHtml(sp)}${sp === defaultSpecialty ? " (default)" : ""}</button>`,
    )
    .join("");

  const crewCardsHtml = decision.options
    .map(
      (opt) => `<article class="crew-card" role="group" aria-label="${escapeHtml(opt.label)}">
        <h3>${escapeHtml(opt.label)}</h3>
        <div class="crew-svg" data-crew-svg="${escapeHtml(opt.id)}"></div>
        <p class="crew-consequence" data-crew-consequence="${escapeHtml(opt.id)}"></p>
      </article>`,
    )
    .join("\n");

  const payload = {
    variant,
    defaultSpecialty,
    specialties: specialtyInput.choices,
    fixedPosts: decision.facts.fixed_posts,
    recommendedId: recommendedOpt.id,
    recommendedLabel,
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
  .page { max-width: 1180px; margin: 0 auto; padding: 8px 10px; display: grid; gap: 7px; min-width: 0; }
  .lead { display: grid; gap: 5px; min-width: 0; }
  .lead h1 { margin: 0; font-size: 14px; line-height: 1.22; overflow-wrap: anywhere; }
  .purpose { margin: 0; padding: 4px 8px; border-left: 3px solid #266b5c; background: #eaf3ee; border-radius: 6px; font-size: 11px; line-height: 1.28; }
  .lead-facts { margin: 0; padding: 5px 8px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 8px; font-size: 11px; line-height: 1.28; }
  .controls { display: grid; gap: 6px; padding: 7px 9px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 10px; min-width: 0; }
  .specialty-group { margin: 0; padding: 0; border: 0; display: grid; gap: 4px; min-width: 0; }
  .specialty-group legend { font-size: 11px; font-weight: 600; color: #46534b; padding: 0; }
  .specialty-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
  .specialty-btn { min-height: 36px; padding: 4px 6px; border: 1px solid #cfd7d0; border-radius: 8px; background: #ffffff; color: #1b221e; font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; touch-action: manipulation; }
  .specialty-btn[aria-pressed="true"] { background: #266b5c; border-color: #266b5c; color: #ffffff; }
  .readouts { display: grid; gap: 6px; min-width: 0; }
  .readout-box { padding: 5px 8px; border-radius: 8px; border: 1px solid #d9e0da; background: #fafbfa; display: grid; gap: 2px; min-width: 0; }
  .readout-box.is-baseline { border-color: #99b8af; background: #eef6f2; }
  .readout-box.is-active { border-color: #2e7d5b; background: #e8f5ee; }
  .readout-box h2 { margin: 0; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; color: #46534b; }
  .readout-box p { margin: 0; font-size: 11.5px; line-height: 1.3; overflow-wrap: anywhere; }
  .feasible-list { margin: 2px 0 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 4px 10px; font-size: 11.5px; font-weight: 600; }
  .crews { display: grid; gap: 8px; min-width: 0; }
  .crew-card { padding: 9px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 10px; display: grid; gap: 5px; min-width: 0; }
  .crew-card h3 { margin: 0; font-size: 13.5px; line-height: 1.25; overflow-wrap: anywhere; }
  .crew-svg { width: 100%; min-width: 0; }
  .crew-svg svg { display: block; width: 100%; height: auto; max-width: 100%; }
  .crew-consequence { margin: 0; font-size: 12px; line-height: 1.32; overflow-wrap: anywhere; }
  .pick-section { min-width: 0; }
  @media (min-width: 900px) {
    .readouts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .crews { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
</style>
</head>
<body>
<main class="page">
  <header class="lead">
    <h1>${escapeHtml(decision.card.title)}</h1>
    <blockquote class="purpose">&ldquo;${escapeHtml(decision.what_it_is_for.quote)}&rdquo; &mdash; ${escapeHtml(decision.what_it_is_for.who_and_when)}</blockquote>
    <p class="lead-facts" data-facts>${escapeHtml(textBlock.text)}</p>
    <p class="lead-facts" data-trap></p>
    <p class="lead-facts" data-specialty-summary></p>
  </header>

  <section class="controls" aria-label="Selected specialty and the crew it favours">
    <fieldset class="specialty-group">
      <legend>${escapeHtml(specialtyInput.label)}</legend>
      <div class="specialty-row">${specialtyButtonsHtml}</div>
    </fieldset>
    <div class="readouts">
      <div class="readout-box is-baseline" data-baseline-readout>
        <h2>Fixed baseline (specialty ${escapeHtml(defaultSpecialty)}, the default)</h2>
        <p data-baseline-summary></p>
      </div>
      <div class="readout-box is-active" data-active-readout role="status" aria-live="polite">
        <h2 data-active-heading></h2>
        <p data-active-summary></p>
        <ul class="feasible-list" data-active-feasible></ul>
      </div>
    </div>
  </section>

  <p class="lead-facts" data-robust-contrast></p>

  <section class="crews" aria-label="Each crew's person-to-post matching and consequence">
    ${crewCardsHtml}
  </section>

  <section class="pick-section" aria-label="Record your crew choice">
    <div id="answer-pick-host"></div>
  </section>
</main>

<script type="module">
  import { mountAnswerPick } from "/index.js";

  const DATA = ${safeJson(payload)};
  const { variant, defaultSpecialty, specialties, fixedPosts, recommendedId, recommendedLabel, options } = DATA;
  let currentSpecialty = defaultSpecialty;

  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const usd = (n) => "USD " + n;
  const SKILL_COLORS = { Welcome: "#0f766e", Guide: "#7c3aed", Photo: "#c2410c", Sound: "#1d4ed8", Lights: "#a16207" };

  function evaluate(opt, specialty, mode) {
    const posts = fixedPosts.concat([specialty]);
    const capable = posts.map((post) => opt.members.filter((m) => m.skills.indexOf(post) >= 0).map((m) => m.name));
    const allowDouble = mode === "double-booking";
    const allowSubstitute = mode === "missing-skill-covered";
    const used = [];
    let assignment = null;
    function walk(idx, picked) {
      if (assignment !== null) return;
      if (idx === posts.length) {
        assignment = picked;
        return;
      }
      if (capable[idx].length === 0 && allowSubstitute) {
        walk(idx + 1, picked.concat([{ person: "substitute", post: posts[idx] }]));
        return;
      }
      for (const name of capable[idx]) {
        if (!allowDouble && used.indexOf(name) >= 0) continue;
        used.push(name);
        walk(idx + 1, picked.concat([{ person: name, post: posts[idx] }]));
        used.pop();
      }
    }
    walk(0, []);
    const decoyFeasible = capable.every((names) => names.length > 0);
    let missingPost = null;
    let collision = null;
    if (assignment === null) {
      const missingIdx = capable.findIndex((names) => names.length === 0);
      if (missingIdx >= 0) {
        missingPost = posts[missingIdx];
      } else {
        for (let i = 0; i < posts.length && collision === null; i += 1) {
          for (let j = i + 1; j < posts.length; j += 1) {
            if (capable[i].length === 1 && capable[j].length === 1 && capable[i][0] === capable[j][0]) {
              collision = { person: capable[i][0], posts: [posts[i], posts[j]] };
              break;
            }
          }
        }
      }
    }
    return { opt, specialty, posts, assignment, feasible: assignment !== null, decoyFeasible, missingPost, collision };
  }

  const evaluateAll = (specialty, mode) => options.map((opt) => evaluate(opt, specialty, mode));
  const cheapest = (pool) => pool.reduce((best, cur) => (best === null || cur.opt.cost_usd < best.opt.cost_usd ? cur : best), null);
  const robustIds = options
    .filter((opt) => specialties.every((sp) => evaluate(opt, sp, "true").feasible))
    .map((opt) => opt.id);

  function pickWinner(evaluated) {
    if (variant === "wrong-winner") return cheapest(evaluated.filter((e) => robustIds.indexOf(e.opt.id) >= 0));
    return cheapest(evaluated.filter((e) => e.feasible));
  }

  const assignmentText = (ev) => ev.assignment.map((a) => a.person + " -> " + a.post).join(", ");
  const othersText = (ev) =>
    ev.opt.members
      .filter((m) => m.name !== ev.collision.person)
      .map((m) => m.name + " has only " + m.skills.join(" and "))
      .join(", ");
  const causeText = (ev) =>
    ev.collision
      ? ev.collision.person + " collision: needed for both " + ev.collision.posts[0] + " and " + ev.collision.posts[1] + " at once (" + othersText(ev) + ")"
      : "missing " + ev.missingPost + ": nobody on " + ev.opt.label + " holds it";
  const shortCause = (ev) =>
    ev.collision ? ev.collision.person + " collision on " + ev.opt.label : ev.opt.label + " missing " + ev.missingPost;

  function decoyClause(ev) {
    if (ev.decoyFeasible) {
      return ev.feasible ? "skill-count-only decoy agrees it is feasible" : "skill-count-only decoy wrongly calls it feasible";
    }
    return ev.feasible ? "skill-count-only decoy calls it infeasible" : "skill-count-only decoy agrees it fails";
  }

  function formatConsequence(ev, isWinner) {
    const price = usd(ev.opt.cost_usd) + " per event";
    if (!ev.feasible) return "Infeasible — " + causeText(ev) + "; " + price + "; " + decoyClause(ev);
    return (
      (isWinner ? "Feasible — active winner at " : "Feasible backup at ") + price + ": " + assignmentText(ev) + "; " + decoyClause(ev)
    );
  }

  function buildCrewSvg(ev, isWinner) {
    const rowY = [50, 84, 118];
    const price = usd(ev.opt.cost_usd) + " per event";
    const status = ev.feasible
      ? isWinner
        ? "Feasible · active winner · " + price
        : "Feasible backup · " + price
      : ev.collision
        ? "Infeasible — " + ev.collision.person + " collision: " + ev.collision.posts[0] + " + " + ev.collision.posts[1]
        : "Infeasible — missing " + ev.missingPost;
    const callout = ev.feasible
      ? assignmentText(ev)
      : ev.collision
        ? ev.collision.person + " needed for both " + ev.collision.posts[0] + " and " + ev.collision.posts[1] + " at once"
        : "Nobody on " + ev.opt.label + " holds " + ev.missingPost;
    const badgeColor = ev.feasible ? (isWinner ? "#dcfce7" : "#e0f2fe") : "#fee2e2";
    const badgeWidth = Math.min(330, Math.round(status.length * 5.9 + 14));
    const substituted = ev.feasible ? ev.assignment.filter((a) => a.person === "substitute").map((a) => a.post) : [];
    const memberIdx = (name) => ev.opt.members.findIndex((m) => m.name === name);

    let out =
      '<svg viewBox="0 0 340 160" role="img" font-family="sans-serif" aria-label="' + esc(ev.opt.label) + ' matching for ' + esc(ev.specialty) + '">' +
      '<rect x="1" y="1" width="338" height="158" rx="6" fill="#fbfcfb" stroke="#94a3b8" stroke-width="1" />' +
      '<rect x="4" y="5" width="' + badgeWidth + '" height="17" rx="4" fill="' + badgeColor + '" />' +
      '<text x="10" y="17" font-size="10.5" fill="#1e293b">' + esc(status) + "</text>";

    ev.opt.members.forEach((m, k) => {
      m.skills.forEach((skill, s) => {
        out += '<circle cx="' + (40 + 8 * s) + '" cy="' + (rowY[k] - 4) + '" r="3" fill="' + (SKILL_COLORS[skill] || "#64748b") + '" />';
      });
      ev.posts.forEach((post, p) => {
        if (m.skills.indexOf(post) < 0) return;
        out += '<line x1="66" y1="' + (rowY[k] - 4) + '" x2="236" y2="' + (rowY[p] - 4) + '" stroke="#cbd5e1" stroke-width="1" />';
      });
    });

    if (ev.feasible) {
      for (const a of ev.assignment) {
        const k = memberIdx(a.person);
        if (k < 0) continue;
        const p = ev.posts.indexOf(a.post);
        out += '<line x1="66" y1="' + (rowY[k] - 4) + '" x2="236" y2="' + (rowY[p] - 4) + '" stroke="#2563eb" stroke-width="2.5" />';
      }
    } else if (ev.collision) {
      const k = memberIdx(ev.collision.person);
      out += '<circle cx="20" cy="' + (rowY[k] - 4) + '" r="14" fill="none" stroke="#dc2626" stroke-width="2" />';
      for (const post of ev.collision.posts) {
        const p = ev.posts.indexOf(post);
        out += '<line x1="66" y1="' + (rowY[k] - 4) + '" x2="236" y2="' + (rowY[p] - 4) + '" stroke="#dc2626" stroke-width="2" stroke-dasharray="4 3" />';
      }
    } else {
      const p = ev.posts.indexOf(ev.missingPost);
      out += '<rect x="240" y="' + (rowY[p] - 15) + '" width="96" height="16" rx="3" fill="none" stroke="#dc2626" stroke-dasharray="3 2" />';
    }

    ev.opt.members.forEach((m, k) => {
      out += '<text x="10" y="' + rowY[k] + '" font-size="11" fill="#1e293b">' + esc(m.name) + "</text>";
    });
    ev.posts.forEach((post, p) => {
      const suffix = !ev.feasible && post === ev.missingPost ? " (missing)" : substituted.indexOf(post) >= 0 ? " (substitute)" : "";
      out += '<text x="332" y="' + rowY[p] + '" font-size="11" text-anchor="end" fill="#1e293b">' + esc(post + suffix) + "</text>";
    });
    out += '<text x="10" y="148" font-size="10.5" fill="' + (ev.feasible ? "#1e3a8a" : "#b91c1c") + '">' + esc(callout) + "</text>";
    return out + "</svg>";
  }

  const specialtyLabel = (sp) => sp + (sp === defaultSpecialty ? " (default)" : "");
  const trueDefault = evaluateAll(defaultSpecialty, "true");
  const trueDefaultWinner = cheapest(trueDefault.filter((e) => e.feasible));

  const decoy = cheapest(trueDefault.filter((e) => e.decoyFeasible));
  const runnerUp = cheapest(trueDefault.filter((e) => e.feasible && e !== trueDefaultWinner));
  const trapEl = document.querySelector("[data-trap]");
  trapEl.replaceChildren();
  trapEl.append(
    "Trap on default " + defaultSpecialty + ": " + decoy.opt.label + " (" + usd(decoy.opt.cost_usd) + ") shows every skill, but " +
      decoy.collision.person + " is needed for both " + decoy.collision.posts[0] + " and " + decoy.collision.posts[1] +
      " (" + othersText(decoy) + "), so the skill-count-only decoy is wrong; ",
  );
  const strong = document.createElement("strong");
  strong.textContent = recommendedLabel;
  trapEl.append(
    strong,
    " (" + usd(trueDefaultWinner.opt.cost_usd) + ") is recommended over feasible " + runnerUp.opt.label + " (" + usd(runnerUp.opt.cost_usd) + ").",
  );

  const trueBySpecialty = specialties.map((sp) => ({ sp, evaluated: evaluateAll(sp, "true") }));
  document.querySelector("[data-specialty-summary]").textContent = trueBySpecialty
    .map(({ sp, evaluated }) => {
      const feasible = evaluated.filter((e) => e.feasible);
      const winner = cheapest(feasible);
      const causes = evaluated.filter((e) => !e.feasible).map(shortCause);
      return (
        specialtyLabel(sp) + ": feasible " + feasible.map((e) => e.opt.label).join(", ") + "; " + winner.opt.label +
        " wins at " + usd(winner.opt.cost_usd) + (causes.length > 0 ? " (" + causes.join(", ") + ")" : "") + "."
      );
    })
    .join(" ");

  const robust = cheapest(trueDefault.filter((e) => robustIds.indexOf(e.opt.id) >= 0));
  const robustDays = trueBySpecialty
    .filter(({ evaluated }) => cheapest(evaluated.filter((e) => e.feasible)).opt.id === robust.opt.id)
    .map(({ sp }) => sp);
  document.querySelector("[data-robust-contrast]").textContent =
    "Requiring one crew to cover every specialty picks " + robust.opt.label + " (" + usd(robust.opt.cost_usd) +
    ") every time and matches the selected-specialty winner only on " + robustDays.join(" and ") + ".";

  const specialtyButtons = Array.from(document.querySelectorAll("button.specialty-btn"));
  const activeHeadingEl = document.querySelector("[data-active-heading]");
  const activeSummaryEl = document.querySelector("[data-active-summary]");
  const activeFeasibleEl = document.querySelector("[data-active-feasible]");
  const pickHost = document.getElementById("answer-pick-host");
  let picker = null;

  document.querySelector("[data-baseline-summary]").textContent =
    trueDefaultWinner.opt.label + ", " + usd(trueDefaultWinner.opt.cost_usd) + " per event: " + assignmentText(trueDefaultWinner);

  function buildChoices(evaluated, winner) {
    return evaluated.map((ev) => ({
      id: ev.opt.id,
      label: ev.opt.label,
      badge: winner && ev.opt.id === winner.opt.id ? "Cheapest feasible" : undefined,
      badgeTone: winner && ev.opt.id === winner.opt.id ? "good" : undefined,
      summary: usd(ev.opt.cost_usd) + " per event · " + (ev.feasible ? "Feasible" : "Infeasible"),
    }));
  }

  function renderAll() {
    for (const btn of specialtyButtons) {
      btn.setAttribute("aria-pressed", btn.dataset.specialty === currentSpecialty ? "true" : "false");
    }
    const evaluated = evaluateAll(currentSpecialty, variant);
    const winner = pickWinner(evaluated);
    const pictureSpecialty = variant === "stale-diagram" ? defaultSpecialty : currentSpecialty;
    const pictured = pictureSpecialty === currentSpecialty ? evaluated : evaluateAll(pictureSpecialty, variant);
    const picturedWinner = pictureSpecialty === currentSpecialty ? winner : pickWinner(pictured);

    activeHeadingEl.textContent = "Active (specialty " + currentSpecialty + ")";
    activeSummaryEl.textContent = winner
      ? winner.opt.label + " wins at " + usd(winner.opt.cost_usd) + " per event: " + assignmentText(winner)
      : "No crew staffs all three posts with different people.";
    activeFeasibleEl.replaceChildren();
    for (const ev of evaluated.filter((e) => e.feasible)) {
      const li = document.createElement("li");
      li.textContent = ev.opt.label;
      activeFeasibleEl.append(li);
    }

    evaluated.forEach((ev, idx) => {
      const pic = pictured[idx];
      document.querySelector('[data-crew-svg="' + ev.opt.id + '"]').innerHTML = buildCrewSvg(
        pic,
        Boolean(picturedWinner && picturedWinner.opt.id === pic.opt.id),
      );
      document.querySelector('[data-crew-consequence="' + ev.opt.id + '"]').textContent = formatConsequence(
        ev,
        Boolean(winner && winner.opt.id === ev.opt.id),
      );
    });

    if (picker) picker.setChoices(buildChoices(evaluated, winner));
  }

  for (const btn of specialtyButtons) {
    btn.addEventListener("click", () => {
      currentSpecialty = btn.dataset.specialty;
      renderAll();
    });
  }

  const defaultEvaluated = evaluateAll(defaultSpecialty, variant);
  picker = mountAnswerPick(pickHost, {
    choices: buildChoices(defaultEvaluated, pickWinner(defaultEvaluated)),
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
 * Reference-page interaction and readout adapter.
 * Kept separate from the outcome checks in test/festival-crew-applet-grader.ts so any
 * other valid layout can be graded by supplying its own adapter.
 */
function createReferenceFestivalCrewAdapter(): FestivalCrewPageAdapter {
  const parseSpecialty = (value: string | null | undefined): Specialty | null =>
    value === "Photo" || value === "Sound" || value === "Lights" ? value : null;
  return {
    async setSpecialty(page: Page, specialty: Specialty, useTouch: boolean): Promise<void> {
      await activateControl(page.locator(`button.specialty-btn[data-specialty="${specialty}"]`).first(), useTouch);
    },

    async readSpecialty(page: Page): Promise<Specialty | null> {
      const active = page.locator('button.specialty-btn[aria-pressed="true"]');
      if ((await active.count()) !== 1 || !(await active.first().isVisible())) return null;
      return parseSpecialty(await active.first().getAttribute("data-specialty"));
    },

    async readOutcome(page: Page): Promise<CrewOutcomeSnapshot> {
      const raw = await page.evaluate((labels) => {
        const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
        const visibleText = (el: Element | null): string =>
          el instanceof HTMLElement ? norm(el.innerText) : norm(el?.textContent);
        // innerText applies CSS text-transform (e.g. uppercase headings), so restore canonical case.
        const specialtyIn = (text: string) => {
          const found = text.match(/\bspecialty\s+(Photo|Sound|Lights)\b/i)?.[1];
          return found ? found.charAt(0).toUpperCase() + found.slice(1).toLowerCase() : null;
        };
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
          consequences[label] = visibleText(group?.querySelector("[data-crew-consequence]") ?? null);
        }

        return {
          activeSpecialty: specialtyIn(visibleText(document.querySelector("[data-active-heading]"))),
          activeWinner: soleLabelIn(activeSummaryText),
          activeFeasibleCrews: Array.from(document.querySelectorAll("[data-active-feasible] > li"))
            .map((li) => visibleText(li))
            .filter(Boolean),
          activeSummaryText,
          baselineSpecialty: specialtyIn(baselineText),
          baselineWinner: soleLabelIn(visibleText(document.querySelector("[data-baseline-summary]"))),
          baselineText,
          consequences,
        };
      }, CREW_LABELS);
      return {
        ...raw,
        activeSpecialty: parseSpecialty(raw.activeSpecialty),
        baselineSpecialty: parseSpecialty(raw.baselineSpecialty),
        consequences: raw.consequences as Record<CrewLabel, string>,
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

    async locateCrewGroup(page: Page, label: CrewLabel): Promise<Locator | null> {
      const group = page.getByRole("group", { name: label, exact: true });
      if ((await group.count()) !== 1 || !(await group.first().isVisible())) return null;
      return group.first();
    },
  };
}

function formatVariantSummary(name: string, report: FestivalCrewGradeReport): string {
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | lead=${report.lead.passed} | crews=${report.crews.distinctPictureCount}/${report.crews.crewCount}(min=${report.crews.minLabelPx ?? 0}px) | states=${report.states.passed}(ret=${report.states.returnToDefaultOk}) | digits=${report.digits.passed} | pick=${report.choices.passed} | reasons=${reasons}`;
}

describe("invented-festival-crew whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes the working festival-crew applet built from decision.json and rejects double-booking, a stale diagram, a missing skill treated as covered and a wrong winner for exact failures at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("invented-festival-crew").decision as unknown as FestivalAuthorDecision;
      const authoredLabels = authorDecision.options.map((opt) => opt.label);
      const expectedChoiceOrder = [...authoredLabels.slice(1), ...authoredLabels.slice(0, 1)];
      const grading = buildFestivalCrewGradingSpec(loadDecisionGrading("invented-festival-crew"));
      const photoState = grading.states.find((state) => state.key === "photo")!;
      const expectedPhotoConsequence = `${photoState.winner} wins at USD ${photoState.crews[photoState.winner].cost} per event`;
      const adapter = createReferenceFestivalCrewAdapter();

      const cases: readonly AppletVariant[] = [
        "working",
        "double-booking",
        "stale-diagram",
        "missing-skill-covered",
        "wrong-winner",
      ];
      const htmlByVariant = Object.fromEntries(
        cases.map((variant) => [variant, buildFestivalCrewAppletHtml(authorDecision, variant)]),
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

      const doubleBookingAtSound = (key: string) => [
        `state:picture:${CREW_CEDAR}:${key}`,
        `state:consequence:${CREW_CEDAR}:${key}`,
        `state:consequence:${CREW_MAPLE}:${key}`,
        `state:feasible:${key}`,
        `state:winner:${key}`,
      ];
      const expectedReasons: Record<AppletVariant, string[]> = {
        working: [],
        "double-booking": [
          ...doubleBookingAtSound("sound"),
          `state:picture:${CREW_MAPLE}:lights`,
          `state:consequence:${CREW_MAPLE}:lights`,
          `state:consequence:${CREW_PINE}:lights`,
          "state:feasible:lights",
          "state:winner:lights",
          ...doubleBookingAtSound("return-sound"),
        ],
        "stale-diagram": ["photo", "lights"].flatMap((key) => CREW_LABELS.map((label) => `state:picture:${label}:${key}`)),
        "missing-skill-covered": [
          `state:picture:${CREW_MAPLE}:photo`,
          `state:consequence:${CREW_MAPLE}:photo`,
          "state:feasible:photo",
          `state:picture:${CREW_CEDAR}:lights`,
          `state:consequence:${CREW_CEDAR}:lights`,
          `state:consequence:${CREW_PINE}:lights`,
          "state:feasible:lights",
          "state:winner:lights",
        ],
        "wrong-winner": [
          `state:consequence:${CREW_MAPLE}:sound`,
          "state:winner:sound",
          `state:consequence:${CREW_CEDAR}:photo`,
          "state:winner:photo",
          `state:consequence:${CREW_MAPLE}:return-sound`,
          "state:winner:return-sound",
        ],
      };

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
          grade: async (page, variant) => {
            const vp = page.viewportSize();
            let firstPhotoTap = null as FirstActivationMeasurement | null;
            const runAdapter: FestivalCrewPageAdapter =
              variant === "working" && vp?.width === 390 && vp?.height === 844
                ? {
                    ...adapter,
                    setSpecialty: async (p, sp, useTouch) => {
                      if (firstPhotoTap || sp !== photoState.specialty) return adapter.setSpecialty(p, sp, useTouch);
                      firstPhotoTap = await measureFirstActivationVisibleEffect({
                        control: p.locator(`button.specialty-btn[data-specialty="${sp}"]`).first(),
                        consequence: p.locator("[data-active-summary]"),
                        expectedConsequence: expectedPhotoConsequence,
                        useTouch,
                      });
                    },
                  }
                : adapter;
            const report = await gradeFestivalCrewApplet(page, grading, runAdapter);
            const liveStatuses = page.getByRole("status");
            const unrelatedStatusCount = await liveStatuses.count();
            const unrelatedStatusVisible = unrelatedStatusCount > 0 ? await liveStatuses.first().isVisible() : false;
            return { report, unrelatedStatusCount, unrelatedStatusVisible, firstPhotoTap };
          },
        });

        for (const { viewport, results } of guardRequiredScreenRuns(runsByViewport, "festival-crew-applet-grader")) {
          console.log(
            [
              `[festival-crew-applet-grader] ${viewport.label}`,
              ...results.map(({ item, report }) => formatVariantSummary(item, report.report)),
            ].join("\n"),
          );

          const runFor = (variant: AppletVariant) => results.find((entry) => entry.item === variant)?.report;
          const workingRun = runFor("working");
          if (workingRun?.firstPhotoTap) {
            console.log(formatFirstActivationMeasurement("festival-crew-first-activation", viewport.label, workingRun.firstPhotoTap));
          }
          expect(workingRun).toBeDefined();
          if (!workingRun) continue;
          const working = workingRun.report;
          if (viewport.width === 390 && viewport.height === 844) {
            expect(workingRun.firstPhotoTap?.trustedPointerTypes).toEqual(["touch"]);
            expect(workingRun.firstPhotoTap?.reasons).toEqual([]);
            expect(workingRun.firstPhotoTap?.passed).toBe(true);
          }

          expect(workingRun.unrelatedStatusCount).toBe(1);
          expect(workingRun.unrelatedStatusVisible).toBe(true);
          expect(working.passed).toBe(true);
          expect(working.reasons).toEqual([]);
          expect(working.lead.passed).toBe(true);
          expect(working.crews.crewCount).toBe(3);
          expect(working.crews.distinctPictureCount).toBe(3);
          expect(working.crews.minLabelPx ?? 0).toBeGreaterThanOrEqual(9.5);
          const stepByKey = new Map(working.states.steps.map((s) => [s.key, s]));
          expect(stepByKey.get("sound")?.activeWinner).toBe(CREW_MAPLE);
          expect(stepByKey.get("sound")?.activeFeasibleCrews).toEqual([CREW_MAPLE, CREW_PINE]);
          expect(stepByKey.get("photo")?.activeWinner).toBe(CREW_CEDAR);
          expect(stepByKey.get("photo")?.activeFeasibleCrews).toEqual([CREW_CEDAR, CREW_PINE]);
          expect(stepByKey.get("lights")?.activeWinner).toBe(CREW_PINE);
          expect(stepByKey.get("lights")?.activeFeasibleCrews).toEqual([CREW_PINE]);
          expect(stepByKey.get("return-sound")?.activeWinner).toBe(CREW_MAPLE);
          expect(working.states.returnToDefaultOk).toBe(true);
          expect(working.states.noRecordOk).toBe(true);
          expect(working.digits.passed).toBe(true);
          expect(working.choices.steps).toHaveLength(authoredLabels.length);
          expect(working.choices.steps.every((step) => step.ok)).toBe(true);
          expect(working.choices.labels).toEqual(expectedChoiceOrder);
          expect(working.choices.restoredChooserOk).toBe(true);
          expect(working.choices.statePreservedOk).toBe(true);
          expect(working.choices.passed).toBe(true);

          for (const variant of cases.filter((v) => v !== "working")) {
            const run = runFor(variant);
            expect(run).toBeDefined();
            if (!run) continue;
            expect(run.report.passed).toBe(false);
            expect(run.report.lead.passed).toBe(true);
            expect(run.report.crews.passed).toBe(true);
            expect(run.report.digits.passed).toBe(true);
            expect(run.report.choices.passed).toBe(true);
            expect(run.report.reasons).toEqual(expectedReasons[variant]);
          }
        }
      } finally {
        server.stop(true);
      }
    },
    120_000,
  );
});

describe("invented-festival-crew grader helper checks", () => {
  const grading = buildFestivalCrewGradingSpec(loadDecisionGrading("invented-festival-crew"));
  const stateFor = (key: string) => grading.states.find((s) => s.key === key)!;

  test("matches distinct people to posts and names each collision or missing skill", () => {
    const cedarSound = computeCrewMatching(CREW_CEDAR, "Sound");
    expect(cedarSound.feasible).toBe(false);
    expect(cedarSound.decoyFeasible).toBe(true);
    expect(cedarSound.collision).toEqual({ person: "Ari", posts: ["Welcome", "Sound"] });
    expect(computeCrewMatching(CREW_CEDAR, "Lights").missingPost).toBe("Lights");
    expect(computeCrewMatching(CREW_MAPLE, "Photo").missingPost).toBe("Photo");
    expect(computeCrewMatching(CREW_MAPLE, "Lights").collision).toEqual({ person: "Eli", posts: ["Guide", "Lights"] });
    expect(computeCrewMatching(CREW_PINE, "Lights").assignment).toEqual([
      { person: "Gio", post: "Welcome" },
      { person: "Hal", post: "Guide" },
      { person: "Ivy", post: "Lights" },
    ]);
    expect(stateFor("photo").feasibleCrews).toEqual([CREW_CEDAR, CREW_PINE]);
    expect(stateFor("photo").winner).toBe(CREW_CEDAR);
    expect(stateFor("sound").feasibleCrews).toEqual([CREW_MAPLE, CREW_PINE]);
    expect(stateFor("sound").winner).toBe(CREW_MAPLE);
    expect(stateFor("lights").feasibleCrews).toEqual([CREW_PINE]);
    expect(stateFor("lights").winner).toBe(CREW_PINE);
  });

  test("reads assignments, collisions and missing skills and rejects near-misses", () => {
    const assigned = new RegExp(assignmentPattern("Dee", "Welcome"), "i");
    expect(assigned.test("Dee -> Welcome")).toBe(true);
    expect(assigned.test("Dee → Welcome")).toBe(true);
    expect(assigned.test("Dee covers Welcome")).toBe(true);
    expect(assigned.test("Dee, Welcome")).toBe(false);
    const collided = new RegExp(collisionPattern("Ari", "Welcome", "Sound"), "i");
    expect(collided.test("Ari collision: needed for both Welcome and Sound")).toBe(true);
    expect(collided.test("Ari is double-booked on Sound and Welcome")).toBe(true);
    expect(collided.test("Ari -> Welcome, Bea -> Guide, Ari -> Sound")).toBe(false);
    const missing = new RegExp(missingSkillPattern("Lights"), "i");
    expect(missing.test("missing Lights")).toBe(true);
    expect(missing.test("nobody on Cedar holds Lights")).toBe(true);
    expect(missing.test("Lights (missing)")).toBe(true);
    expect(missing.test("substitute -> Lights")).toBe(false);
  });

  test("ties pictures and consequences to the selected specialty and rejects stale, doubled or decoy-only text", () => {
    const cedarSound = stateFor("sound").crews[CREW_CEDAR];
    const mapleSound = stateFor("sound").crews[CREW_MAPLE];
    expect(
      matchesCrewPicture("Infeasible — Ari collision: Welcome + Sound Ari Bea Cy Welcome Guide Sound", cedarSound),
    ).toBe(true);
    expect(
      matchesCrewPicture("Feasible · active winner · USD 90 per event Ari Bea Cy Welcome Guide Sound", cedarSound),
    ).toBe(false);
    expect(
      matchesCrewPicture("Feasible · active winner · USD 110 per event Dee Eli Flo Welcome Guide Photo", mapleSound),
    ).toBe(false);

    const good =
      "Feasible — active winner at USD 110 per event: Dee -> Welcome, Eli -> Guide, Flo -> Sound; skill-count-only decoy agrees it is feasible";
    expect(matchesCrewConsequence(good, mapleSound, true)).toBe(true);
    expect(
      matchesCrewConsequence(
        "Feasible backup at USD 110 per event: Dee -> Welcome, Eli -> Guide, Flo -> Sound; skill-count-only decoy agrees it is feasible",
        mapleSound,
        true,
      ),
    ).toBe(false);
    expect(matchesCrewConsequence("Feasible — active winner at USD 110 per event: Dee -> Welcome, Eli -> Guide, Flo -> Sound", mapleSound, true)).toBe(false);
    expect(statedCrewFeasibility("Infeasible — Ari collision; skill-count-only decoy wrongly calls it feasible")).toBe(
      "infeasible",
    );
    expect(
      matchesCrewConsequence(
        "Feasible backup at USD 90 per event: Ari -> Welcome, Bea -> Guide, Ari -> Sound; skill-count-only decoy agrees it is feasible",
        cedarSound,
        false,
      ),
    ).toBe(false);
  });

  test("checks the active winner, the fixed baseline and that Undo keeps the Lights setting", () => {
    const lights = stateFor("lights");
    expect(
      winnerMatchesState(
        { activeSpecialty: "Lights", activeWinner: CREW_PINE, activeSummaryText: "Pine wins at USD 130 per event" },
        lights,
      ),
    ).toBe(true);
    expect(
      winnerMatchesState(
        { activeSpecialty: "Lights", activeWinner: CREW_MAPLE, activeSummaryText: "Maple wins at USD 110 per event" },
        lights,
      ),
    ).toBe(false);
    expect(
      baselineMatchesFixed(
        { baselineSpecialty: "Sound", baselineWinner: CREW_MAPLE, baselineText: "Specialty Sound: Maple, USD 110 per event" },
        grading.defaultState,
      ),
    ).toBe(true);
    expect(
      baselineMatchesFixed(
        { baselineSpecialty: "Lights", baselineWinner: CREW_PINE, baselineText: "Specialty Lights: Pine, USD 130 per event" },
        grading.defaultState,
      ),
    ).toBe(false);

    const outcome = (specialty: Specialty, winner: CrewLabel, cost: number): CrewOutcomeSnapshot => ({
      activeSpecialty: specialty,
      activeWinner: winner,
      activeFeasibleCrews: [winner],
      activeSummaryText: `${winner} wins at USD ${cost} per event`,
      baselineSpecialty: "Sound",
      baselineWinner: CREW_MAPLE,
      baselineText: "Fixed baseline (specialty Sound, the default) Maple, USD 110 per event",
      consequences: {
        [CREW_CEDAR]: specialty,
        [CREW_MAPLE]: specialty,
        [CREW_PINE]: specialty,
      },
    });
    const atLights = outcome("Lights", CREW_PINE, 130);
    const atSound = outcome("Sound", CREW_MAPLE, 110);
    expect(matchesPreservedUndoState("Lights", atLights, atLights, atSound, "Lights", grading.defaultState)).toBe(true);
    expect(matchesPreservedUndoState("Sound", atLights, atSound, atSound, "Lights", grading.defaultState)).toBe(false);
  });
});
