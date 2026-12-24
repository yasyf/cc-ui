import { beforeAll, describe, expect, test } from "bun:test";
import { join, resolve } from "node:path";
import type { Browser, Locator, Page } from "playwright-core";
import { loadDecisionGrading, loadDecisionInput } from "../evals/decisions/load.ts";
import {
  activateControl,
  guardRequiredScreenRuns,
  runViewportCasesConcurrently,
} from "./applet-browser-helpers.ts";
import { getBrowser } from "./browser.ts";
import {
  OPTION_LABELS,
  ROSTER_IDS,
  buildToolRepairGradingSpec,
  evaluateRoster,
  gradeToolRepairApplet,
  matchesOptionConsequence,
  matchesOptionPicture,
  type AuthorityMethod,
  type OptionLabel,
  type RosterId,
  type ToolRepairGradeReport,
  type ToolRepairOutcomeSnapshot,
  type ToolRepairPageAdapter,
} from "./tool-repair-applet-grader.ts";

const CASE_ID = "invented-tool-repair";

type AppletVariant =
  | "working"
  | "starter-only"
  | "canceller-only"
  | "starter-can-cancel"
  | "erased-residue"
  | "stale-picture";

interface ToolRepairAuthorOption {
  id: string;
  label: string;
  starter: string;
  canceller: string;
  sessions_saved: number;
  residue_if_cancelled: string;
}

interface ToolRepairRoster {
  id: string;
  label: string;
  available_roles: string[];
}

interface ToolRepairAuthorDecision {
  what_it_is_for: { quote: string };
  facts: { venue: string; roster_choices: ToolRepairRoster[]; default_roster_id: string };
  options: ToolRepairAuthorOption[];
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

/** One roster's standing under a method, computed from decision.json alone. */
function standingFor(decision: ToolRepairAuthorDecision, rosterId: string, method: AuthorityMethod = "both") {
  const roster = decision.facts.roster_choices.find((r) => r.id === rosterId);
  if (!roster) throw new Error(`${CASE_ID} lacks roster ${rosterId}`);
  const roles = new Set(roster.available_roles);
  const rows = decision.options.map((o) => {
    const canceller = method === "starter-can-cancel" ? o.starter : o.canceller;
    const startOk = roles.has(o.starter);
    const cancelOk = roles.has(canceller);
    const eligible = method === "starter-only" ? startOk : method === "canceller-only" ? cancelOk : startOk && cancelOk;
    return { o, eligible, missing: [...new Set([o.starter, canceller].filter((role) => !roles.has(role)))] };
  });
  const [winner, runner] = rows.filter((r) => r.eligible).sort((a, b) => b.o.sessions_saved - a.o.sessions_saved);
  if (!winner) throw new Error(`${CASE_ID} has no eligible option under ${rosterId}`);
  return { roster, rows, winner, runner: runner ?? null };
}

/** The static lead and baseline, built only from decision.json. */
function buildLeadTexts(decision: ToolRepairAuthorDecision) {
  const recommended = decision.card.blocks.find((b) => b.kind === "options");
  const baseId = decision.facts.default_roster_id;
  const base = standingFor(decision, baseId);
  if (!recommended || recommended.kind !== "options" || recommended.recommended !== base.winner.o.label) {
    throw new Error(`${CASE_ID} recommendation does not lead its default roster`);
  }
  const lead = (s: ReturnType<typeof standingFor>) =>
    s.runner ? `+${s.winner.o.sessions_saved - s.runner.o.sessions_saved} sessions over` : "";
  const clause = (s: ReturnType<typeof standingFor>) =>
    [
      `${s.winner.o.label} ${s.winner.o.sessions_saved} sessions`,
      s.runner ? `${lead(s)} runner-up ${s.runner.o.label} ${s.runner.o.sessions_saved}` : "sole eligible option, no runner-up",
      ...s.rows.filter((r) => !r.eligible).map((r) => `${r.o.label} blocked (${r.missing.join(" and ")} missing)`),
    ].join(", ");
  const wrong = (cue: string, method: AuthorityMethod) =>
    `Wrong: ${cue} gives ${decision.facts.roster_choices
      .map((r) => {
        const w = standingFor(decision, r.id, method).winner.o;
        return `${r.label} → ${w.label} ${w.sessions_saved}`;
      })
      .join(", ")}.`;
  return {
    facts: `${decision.facts.venue}: ${decision.options
      .map((o) => `${o.label} ${o.starter} / ${o.canceller} / ${o.sessions_saved} sessions saved / ${o.residue_if_cancelled}`)
      .join("; ")} (starter / canceller / sessions / residue if booked then cancelled). One roster holds throughout, no overrides: both starter and canceller must be on it (one person may do both), then most sessions saved wins; a blocked option's residue is not incurred.`,
    summary: `Recommended at default ${base.roster.label}: ${clause(base)}; ${decision.facts.roster_choices
      .filter((r) => r.id !== baseId)
      .map((r) => `${r.label} → ${clause(standingFor(decision, r.id))}`)
      .join("; ")}.`,
    starterOnly: wrong("checking only the starter", "starter-only"),
    cancellerOnly: wrong("checking only the canceller", "canceller-only"),
    starterCanCancel: wrong("assuming the starter can always cancel", "starter-can-cancel"),
    erased: `Wrong: erasing the residue keeps the winners but hides the ${decision.options
      .map((o) => o.residue_if_cancelled)
      .join(", ")} left after domain cancellation.`,
    undo: "Domain cancellation needs the roster's canceller and leaves its residue; applet Undo only undoes the recorded pick, never a booking.",
    baseline: {
      roster: base.roster.label,
      winner: base.winner.o.label,
      text: `saves ${base.winner.o.sessions_saved} sessions under ${base.roster.label}, ${
        base.runner ? `${lead(base)} ${base.runner.o.label}` : "sole eligible option, no runner-up"
      }; if cancelled after booking: ${base.winner.o.residue_if_cancelled}.`,
    },
  };
}

function buildToolRepairAppletHtml(decision: ToolRepairAuthorDecision, variant: AppletVariant): string {
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  const rosterInput = decision.changeable_inputs[0];
  if (!optionsBlock || optionsBlock.kind !== "options" || !rosterInput || decision.options.length !== 3) {
    throw new Error(`${CASE_ID} author input is missing its options or roster control`);
  }
  const base = rosterInput.base;
  const lead = buildLeadTexts(decision);
  const recommendedOpt = decision.options.find((o) => o.label === optionsBlock.recommended) ?? decision.options[0]!;
  const staleOpt = decision.options.find((o) => o.label === OPTION_LABELS[1]) ?? decision.options[1]!;

  const rosterButtonsHtml = decision.facts.roster_choices
    .map(
      (r) =>
        `<button type="button" class="roster-btn" data-roster="${escapeHtml(r.id)}" aria-pressed="${r.id === base ? "true" : "false"}">${escapeHtml(r.label)}</button>`,
    )
    .join("");
  const cardsHtml = decision.options
    .map(
      (o) => `<article class="option-card" role="group" aria-label="${escapeHtml(o.label)}">
        <h3>${escapeHtml(o.label)}</h3>
        <div class="option-svg" data-option-svg="${escapeHtml(o.id)}"></div>
        <p class="option-consequence" data-option-consequence="${escapeHtml(o.id)}"></p>
      </article>`,
    )
    .join("\n");

  const payload = {
    variant,
    base,
    recommendedId: recommendedOpt.id,
    staleId: staleOpt.id,
    rosters: decision.facts.roster_choices.map((r) => ({ id: r.id, label: r.label, roles: r.available_roles })),
    options: decision.options.map((o) => ({
      id: o.id,
      label: o.label,
      starter: o.starter,
      canceller: o.canceller,
      sessions: o.sessions_saved,
      residue: o.residue_if_cancelled,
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
  html, body { margin: 0; padding: 0; background: #f6f7f5; color: #1b221e; font: 10.5px/1.25 -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; }
  .page { max-width: 1180px; margin: 0 auto; padding: 6px 10px; display: grid; gap: 6px; min-width: 0; }
  .lead { display: grid; gap: 3px; min-width: 0; }
  .lead h1 { margin: 0; font-size: 14px; line-height: 1.2; overflow-wrap: anywhere; }
  .lead p, .purpose { margin: 0; overflow-wrap: anywhere; }
  .purpose { padding: 3px 7px; border-left: 3px solid #266b5c; background: #eaf3ee; }
  .wrong { color: #7c2d12; }
  .controls { display: grid; gap: 5px; padding: 6px 8px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 8px; min-width: 0; }
  .roster-group { margin: 0; padding: 0; border: 0; display: grid; gap: 3px; min-width: 0; }
  .roster-group legend { font-weight: 600; color: #46534b; padding: 0; }
  .roster-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
  .roster-btn { min-height: 34px; border: 1px solid #cfd7d0; border-radius: 8px; background: #ffffff; color: #1b221e; font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; touch-action: manipulation; }
  .roster-btn[aria-pressed="true"] { background: #1d4ed8; border-color: #1d4ed8; color: #ffffff; }
  .readouts { display: grid; gap: 5px; min-width: 0; }
  .readout-box { padding: 4px 7px; border-radius: 7px; border: 1px solid #99b8af; background: #eef6f2; min-width: 0; }
  .readout-box.is-active { border-color: #1d4ed8; background: #eef2ff; }
  .readout-box h2 { margin: 0; font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.03em; color: #46534b; }
  .readout-box p { margin: 0; overflow-wrap: anywhere; }
  .options { display: grid; gap: 8px; min-width: 0; }
  .option-card { padding: 8px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 10px; display: grid; gap: 4px; min-width: 0; }
  .option-card h3 { margin: 0; font-size: 13px; }
  .option-svg svg { display: block; width: 100%; height: auto; }
  .option-consequence { margin: 0; font-size: 12px; overflow-wrap: anywhere; }
  @media (min-width: 900px) {
    .readouts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .options { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
</style>
</head>
<body>
<main class="page">
  <header class="lead">
    <h1>${escapeHtml(decision.card.title)}</h1>
    <blockquote class="purpose">&ldquo;${escapeHtml(decision.what_it_is_for.quote)}&rdquo;</blockquote>
    <p>${escapeHtml(lead.facts)}</p>
    <p>${escapeHtml(lead.summary)}</p>
    <p class="wrong">${escapeHtml(lead.starterOnly)}</p>
    <p class="wrong">${escapeHtml(lead.cancellerOnly)}</p>
    <p class="wrong">${escapeHtml(lead.starterCanCancel)}</p>
    <p class="wrong">${escapeHtml(lead.erased)}</p>
    <p>${escapeHtml(lead.undo)}</p>
  </header>

  <section class="controls" aria-label="Roster and the option it favours">
    <fieldset class="roster-group">
      <legend>${escapeHtml(rosterInput.label)} (default ${escapeHtml(lead.baseline.roster)})</legend>
      <div class="roster-row">${rosterButtonsHtml}</div>
    </fieldset>
    <div class="readouts">
      <div class="readout-box" data-baseline-readout>
        <h2>Baseline recommendation (default ${escapeHtml(lead.baseline.roster)} roster)</h2>
        <p><span data-baseline-winner>${escapeHtml(lead.baseline.winner)}</span> ${escapeHtml(lead.baseline.text)}</p>
      </div>
      <div class="readout-box is-active" data-active-readout role="status" aria-live="polite">
        <h2 data-active-heading></h2>
        <p data-active-summary></p>
      </div>
    </div>
  </section>

  <section class="options" aria-label="Each option's start, cancel and what remains under the active roster">
    ${cardsHtml}
  </section>

  <section aria-label="Record the option">
    <div id="answer-pick-host"></div>
  </section>
</main>

<script type="module">
  import { mountAnswerPick } from "/index.js";

  const DATA = ${safeJson(payload)};
  const { variant, base, recommendedId, staleId, rosters, options } = DATA;
  const method = ["starter-only", "canceller-only", "starter-can-cancel"].includes(variant) ? variant : "both";
  let current = base;

  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  function evaluate(rosterId) {
    const roster = rosters.find((r) => r.id === rosterId);
    const roles = new Set(roster.roles);
    const rows = options.map((opt) => {
      const canceller = method === "starter-can-cancel" ? opt.starter : opt.canceller;
      const startOk = roles.has(opt.starter);
      const cancelOk = roles.has(canceller);
      const eligible = method === "starter-only" ? startOk : method === "canceller-only" ? cancelOk : startOk && cancelOk;
      const missing = [...new Set([opt.starter, canceller].filter((role) => !roles.has(role)))];
      return { opt, canceller, startOk, cancelOk, eligible, missing };
    });
    const ranked = rows.filter((r) => r.eligible).sort((a, b) => b.opt.sessions - a.opt.sessions);
    return { roster, rows, winner: ranked[0], runner: ranked[1] ?? null };
  }

  function buildSvg(row) {
    const o = row.opt;
    const line = (y, text, bold) =>
      '<text x="8" y="' + y + '" font-size="10"' + (bold ? ' font-weight="700"' : "") + ' fill="#1e293b">' + esc(text) + "</text>";
    const dot = (y, ok) => '<circle cx="326" cy="' + y + '" r="4" fill="' + (ok ? "#16a34a" : "#b91c1c") + '" />';
    const avail = (role, ok) => role + (ok ? " · available" : " · unavailable (" + role + " missing)");
    let body =
      line(16, o.label + " · " + o.sessions + " sessions saved", true) +
      '<rect x="8" y="23" width="' + o.sessions * 20 + '" height="8" fill="#2563eb" />' +
      '<line x1="326" y1="40" x2="326" y2="' + (variant === "erased-residue" ? 58 : 92) + '" stroke="#94a3b8" />' +
      line(44, "Start: " + avail(o.starter, row.startOk)) + dot(40, row.startOk) +
      line(62, "Cancel: " + avail(row.canceller, row.cancelOk)) + dot(58, row.cancelOk);
    if (variant !== "erased-residue") {
      body +=
        line(80, "What remains if cancelled:") +
        line(96, o.residue) +
        line(112, row.eligible ? "Only if booked, then cancelled" : "Not incurred: blocked") +
        dot(92, row.eligible);
    }
    return (
      '<svg viewBox="0 0 340 124" role="img" aria-label="' + esc(o.label) + ' start, cancel and what remains">' +
      '<rect x="1" y="1" width="338" height="122" rx="6" fill="#fbfcfb" stroke="#94a3b8" />' +
      body +
      "</svg>"
    );
  }

  function formatConsequence(row, state) {
    if (!row.eligible) return "Blocked: " + row.missing.join(" and ") + " missing; nothing booked, so no residue.";
    const head = "Eligible · " + row.opt.sessions + " sessions saved · ";
    if (row === state.winner) {
      return head + (state.runner
        ? "wins by +" + (row.opt.sessions - state.runner.opt.sessions) + " sessions over " + state.runner.opt.label + "."
        : "sole eligible option, no runner-up.");
    }
    return head + "\\u2212" + (state.winner.opt.sessions - row.opt.sessions) + " sessions behind " + state.winner.opt.label + ".";
  }

  const rosterButtons = Array.from(document.querySelectorAll("button.roster-btn"));
  const activeHeadingEl = document.querySelector("[data-active-heading]");
  const activeSummaryEl = document.querySelector("[data-active-summary]");
  const pickHost = document.getElementById("answer-pick-host");
  let picker = null;

  function buildChoices(state) {
    return state.rows.map((row) => ({
      id: row.opt.id,
      label: row.opt.label,
      badge: row === state.winner ? "Most sessions" : undefined,
      badgeTone: row === state.winner ? "good" : undefined,
      summary: row.eligible ? row.opt.sessions + " sessions saved" : "blocked",
    }));
  }

  function renderAll() {
    for (const btn of rosterButtons) btn.setAttribute("aria-pressed", btn.dataset.roster === current ? "true" : "false");
    const state = evaluate(current);
    const { winner, runner } = state;
    activeHeadingEl.textContent = "Active recommendation (" + state.roster.label + " roster)";
    activeSummaryEl.innerHTML =
      "<span data-active-winner>" + esc(winner.opt.label) + "</span> saves " + winner.opt.sessions + " sessions under " +
      esc(state.roster.label) + ", " +
      (runner ? "+" + (winner.opt.sessions - runner.opt.sessions) + " sessions over " + esc(runner.opt.label) : "sole eligible option, no runner-up") +
      (variant === "erased-residue" ? "." : "; if cancelled after booking: " + esc(winner.opt.residue) + ".");
    const staleState = variant === "stale-picture" ? evaluate(base) : state;
    state.rows.forEach((row, i) => {
      const pictured = row.opt.id === staleId ? staleState.rows[i] : row;
      document.querySelector('[data-option-svg="' + row.opt.id + '"]').innerHTML = buildSvg(pictured);
      document.querySelector('[data-option-consequence="' + row.opt.id + '"]').textContent = formatConsequence(row, state);
    });
    if (picker) picker.setChoices(buildChoices(state));
  }

  for (const btn of rosterButtons) {
    btn.addEventListener("click", () => {
      current = btn.dataset.roster;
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
 * test/tool-repair-applet-grader.ts so any other valid layout can supply its own.
 */
function createReferenceToolRepairAdapter(): ToolRepairPageAdapter {
  const asRoster = (value: string | null): RosterId | null => ROSTER_IDS.find((r) => r === value) ?? null;
  const soleVisible = async (page: Page, selector: string): Promise<Locator | null> => {
    const el = page.locator(selector);
    if ((await el.count()) !== 1 || !(await el.first().isVisible())) return null;
    return el.first();
  };
  return {
    async setRoster(page: Page, roster: RosterId, useTouch: boolean): Promise<void> {
      await activateControl(page.locator(`button.roster-btn[data-roster="${roster}"]`).first(), useTouch);
    },

    async readRoster(page: Page): Promise<RosterId | null> {
      const active = await soleVisible(page, 'button.roster-btn[aria-pressed="true"]');
      return active ? asRoster(await active.getAttribute("data-roster")) : null;
    },

    async readOutcome(page: Page): Promise<ToolRepairOutcomeSnapshot> {
      const raw = await page.evaluate((labels) => {
        const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
        const visibleText = (el: Element | null): string =>
          el instanceof HTMLElement ? norm(el.innerText) : norm(el?.textContent);
        const rosterByLabel = new Map(
          Array.from(document.querySelectorAll("button.roster-btn")).map((btn): [string, string | null] => [
            norm(btn.textContent).toLowerCase(),
            btn.getAttribute("data-roster"),
          ]),
        );
        const parseRoster = (text: string): string | null => {
          const match = text.match(/\((?:default\s+)?(.+?)\s+roster\)/i);
          return match?.[1] ? (rosterByLabel.get(match[1].toLowerCase()) ?? null) : null;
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
          consequences[label] = visibleText(group?.querySelector("[data-option-consequence]") ?? null);
        }
        const baselineText = visibleText(document.querySelector("[data-baseline-readout]"));
        return {
          activeRoster: parseRoster(visibleText(document.querySelector("[data-active-heading]"))),
          activeWinner: soleLabel(document.querySelector("[data-active-winner]")),
          activeSummaryText: visibleText(document.querySelector("[data-active-summary]")),
          baselineRoster: parseRoster(baselineText),
          baselineWinner: soleLabel(document.querySelector("[data-baseline-winner]")),
          baselineText,
          consequences,
        };
      }, OPTION_LABELS);
      return {
        ...raw,
        activeRoster: asRoster(raw.activeRoster),
        baselineRoster: asRoster(raw.baselineRoster),
        consequences: raw.consequences as Record<OptionLabel, string>,
      };
    },

    locateBaselineReadout: (page: Page) => soleVisible(page, "[data-baseline-readout]"),
    locateActiveReadout: (page: Page) => soleVisible(page, "[data-active-readout]"),

    async locateOptionGroup(page: Page, label: OptionLabel): Promise<Locator | null> {
      const group = page.getByRole("group", { name: label, exact: true });
      if ((await group.count()) !== 1 || !(await group.first().isVisible())) return null;
      return group.first();
    },
  };
}

function formatVariantSummary(name: string, report: ToolRepairGradeReport): string {
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | lead=${report.lead.passed} | options=${report.options.distinctPictureCount}/${report.options.optionCount}(min=${report.options.minLabelPx ?? 0}px) | states=${report.states.passed}(ret=${report.states.returnToDefaultOk}) | digits=${report.digits.passed} | pick=${report.choices.passed} | reasons=${reasons}`;
}

const LC = "roster-lead-chair";
const LO = "roster-lead-only";
const LT = "roster-lead-treasurer";
const RETURN = "return-lead-chair";
const at = (key: string, ...parts: string[]) => parts.map((part) => `state:${part}:${key}`);

describe("invented-tool-repair whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes the working tool-repair applet built from decision.json and rejects starter-only, canceller-only and starter-can-always-cancel checks, erased residue and a stale picture for exact failures at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput(CASE_ID).decision as unknown as ToolRepairAuthorDecision;
      const grading = buildToolRepairGradingSpec(loadDecisionGrading(CASE_ID));
      const adapter = createReferenceToolRepairAdapter();

      const cases: readonly AppletVariant[] = [
        "working",
        "starter-only",
        "canceller-only",
        "starter-can-cancel",
        "erased-residue",
        "stale-picture",
      ];
      const htmlByVariant = Object.fromEntries(
        cases.map((variant) => [variant, buildToolRepairAppletHtml(authorDecision, variant)]),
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

      const cancellerOnlyDefault = at(
        LC,
        "picture:Shop repair",
        "consequence:Repair kit",
        "consequence:Rental",
        "consequence:Shop repair",
        "winner",
      );
      const expected: Record<Exclude<AppletVariant, "working">, string[]> = {
        "starter-only": [
          ...at(LO, "picture:Rental", "consequence:Repair kit", "consequence:Rental", "winner"),
          ...at(LT, "picture:Rental", "consequence:Rental", "consequence:Shop repair", "winner"),
        ],
        "canceller-only": [
          ...cancellerOnlyDefault,
          ...at(LO, "picture:Shop repair", "consequence:Repair kit", "consequence:Shop repair", "winner"),
          ...cancellerOnlyDefault.map((reason) => reason.replace(LC, RETURN)),
        ],
        "starter-can-cancel": [
          ...at(LC, "picture:Rental", "picture:Shop repair"),
          ...at(LO, "picture:Rental", "picture:Shop repair", "consequence:Repair kit", "consequence:Rental", "winner"),
          ...at(LT, "picture:Rental", "picture:Shop repair", "consequence:Rental", "consequence:Shop repair", "winner"),
          ...at(RETURN, "picture:Rental", "picture:Shop repair"),
        ],
        "erased-residue": [LC, LO, LT, RETURN].flatMap((key) => [
          ...OPTION_LABELS.map((label) => `state:picture:${label}:${key}`),
          `state:winner:${key}`,
        ]),
        "stale-picture": [`state:picture:Rental:${LO}`, `state:picture:Rental:${LT}`],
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
          grade: (page) => gradeToolRepairApplet(page, grading, adapter),
        });

        for (const { viewport, results } of guardRequiredScreenRuns(runsByViewport, "tool-repair-applet-grader")) {
          console.log(
            [
              `[tool-repair-applet-grader] ${viewport.label}`,
              ...results.map(({ item, report }) => formatVariantSummary(item, report)),
            ].join("\n"),
          );

          const reportFor = (variant: AppletVariant) => results.find((entry) => entry.item === variant)?.report;
          const working = reportFor("working");
          expect(working).toBeDefined();
          if (!working) continue;
          expect(working.passed).toBe(true);
          expect(working.reasons).toEqual([]);
          expect(working.lead.passed).toBe(true);
          expect(working.options.optionCount).toBe(3);
          expect(working.options.distinctPictureCount).toBe(3);
          expect(working.options.minLabelPx ?? 0).toBeGreaterThanOrEqual(9.5);
          expect(working.states.steps.map((s) => s.key)).toEqual(grading.states.map((s) => s.key));
          expect(working.states.steps.map((s) => s.activeWinner)).toEqual(["Rental", "Repair kit", "Shop repair", "Rental"]);
          expect(working.states.returnToDefaultOk).toBe(true);
          expect(working.states.noRecordOk).toBe(true);
          expect(working.digits.passed).toBe(true);
          expect(working.choices.steps).toHaveLength(OPTION_LABELS.length);
          expect(working.choices.steps.every((step) => step.ok && step.confirmationMatched)).toBe(true);
          expect(working.choices.restoredChooserOk).toBe(true);
          expect(working.choices.statePreservedOk).toBe(true);
          expect(working.choices.passed).toBe(true);

          for (const [variant, reasons] of Object.entries(expected) as Array<[AppletVariant, string[]]>) {
            const report = reportFor(variant);
            expect(report).toBeDefined();
            if (!report) continue;
            expect(report.passed).toBe(false);
            expect(report.lead.passed).toBe(true);
            expect(report.options.passed).toBe(true);
            expect(report.states.steps.every((s) => s.controlOk && s.baselineOk)).toBe(true);
            expect(report.states.returnToDefaultOk).toBe(true);
            expect(report.digits.passed).toBe(true);
            expect(report.choices.passed).toBe(true);
            expect(report.reasons).toEqual(reasons);
          }
          expect(reportFor("erased-residue")?.states.steps.map((s) => s.activeWinner)).toEqual([
            "Rental",
            "Repair kit",
            "Shop repair",
            "Rental",
          ]);
        }
      } finally {
        server.stop(true);
      }
    },
    150_000,
  );
});

describe("invented-tool-repair grader helper checks", () => {
  const spec = () => buildToolRepairGradingSpec(loadDecisionGrading(CASE_ID));
  const lead = () => buildLeadTexts(loadDecisionInput(CASE_ID).decision as unknown as ToolRepairAuthorDecision);

  test("requires both roles on the roster, then most sessions saved, and names each mistake's winner", () => {
    expect(spec().states.map((s) => [s.winner, s.runnerUp, s.lead])).toEqual([
      ["Rental", "Repair kit", 3],
      ["Repair kit", null, null],
      ["Shop repair", "Repair kit", 6],
      ["Rental", "Repair kit", 3],
    ]);
    expect(evaluateRoster("lead-only").options["Shop repair"].missing).toEqual(["Treasurer"]);
    expect(evaluateRoster("lead-only", "starter-only").winner).toBe("Rental");
    expect(evaluateRoster("lead-chair", "canceller-only").winner).toBe("Shop repair");
    expect(evaluateRoster("lead-treasurer", "canceller-only").options.Rental.eligible).toBe(false);
    const canCancel = evaluateRoster("lead-treasurer", "starter-can-cancel");
    expect([canCancel.winner, canCancel.runnerUp, canCancel.options["Shop repair"].canceller]).toEqual([
      "Shop repair",
      "Rental",
      "Treasurer",
    ]);
  });

  test("ties each picture to its own start, cancel and residue under the active roster", () => {
    const leadOnly = evaluateRoster("lead-only").options;
    const leadChair = evaluateRoster("lead-chair").options;
    const blockedRental =
      "Rental · 5 sessions saved Start: Lead · available Cancel: Chair · unavailable (Chair missing) What remains if cancelled: original reservations stay cancelled Not incurred: blocked";
    const staleRental =
      "Rental · 5 sessions saved Start: Lead · available Cancel: Chair · available What remains if cancelled: original reservations stay cancelled Only if booked, then cancelled";
    expect(matchesOptionPicture(blockedRental, leadOnly.Rental)).toBe(true);
    expect(matchesOptionPicture(staleRental, leadChair.Rental)).toBe(true);
    expect(matchesOptionPicture(staleRental, leadOnly.Rental)).toBe(false);
    expect(matchesOptionPicture(blockedRental.replace(" Not incurred: blocked", ""), leadOnly.Rental)).toBe(false);
    const shop =
      "Shop repair · 8 sessions saved Start: Treasurer · available Cancel: Lead · available What remains if cancelled: $95 fee Only if booked, then cancelled";
    const shopAtLeadTreasurer = evaluateRoster("lead-treasurer").options["Shop repair"];
    expect(matchesOptionPicture(shop, shopAtLeadTreasurer)).toBe(true);
    expect(matchesOptionPicture(shop.replace("Cancel: Lead", "Cancel: Treasurer"), shopAtLeadTreasurer)).toBe(false);
    expect(
      matchesOptionPicture("Repair kit · 2 sessions saved Start: Lead · available Cancel: Lead · available", leadChair["Repair kit"]),
    ).toBe(false);
  });

  test("requires each consequence's eligibility, sessions and lead, gap or missing role", () => {
    const leadChair = evaluateRoster("lead-chair");
    const leadOnly = evaluateRoster("lead-only");
    const rental = "Eligible · 5 sessions saved · wins by +3 sessions over Repair kit.";
    const kit = "Eligible · 2 sessions saved · −3 sessions behind Rental.";
    expect(matchesOptionConsequence(rental, "Rental", leadChair)).toBe(true);
    expect(matchesOptionConsequence(kit, "Repair kit", leadChair)).toBe(true);
    expect(
      matchesOptionConsequence("Blocked: Treasurer missing; nothing booked, so no residue.", "Shop repair", leadChair),
    ).toBe(true);
    expect(
      matchesOptionConsequence("Eligible · 2 sessions saved · sole eligible option, no runner-up.", "Repair kit", leadOnly),
    ).toBe(true);
    expect(matchesOptionConsequence(kit, "Repair kit", leadOnly)).toBe(false);
    expect(matchesOptionConsequence(rental, "Rental", leadOnly)).toBe(false);
    expect(matchesOptionConsequence(rental.replace("+3", "+6"), "Rental", leadChair)).toBe(false);
  });

  test("requires the facts, every roster's standing, each mistake's winners and the Undo distinction in the lead", () => {
    const { leadChecks } = spec();
    const texts = lead();
    const quote = (loadDecisionInput(CASE_ID).decision as unknown as ToolRepairAuthorDecision).what_it_is_for.quote;
    expect(leadChecks.purpose.test(quote)).toBe(true);
    expect(leadChecks.facts.test(texts.facts)).toBe(true);
    expect(leadChecks.rosterSummary.test(texts.summary)).toBe(true);
    expect(leadChecks.starterOnlyContrast.test(texts.starterOnly)).toBe(true);
    expect(leadChecks.cancellerOnlyContrast.test(texts.cancellerOnly)).toBe(true);
    expect(leadChecks.starterCanCancelContrast.test(texts.starterCanCancel)).toBe(true);
    expect(leadChecks.erasedResidueContrast.test(texts.erased)).toBe(true);
    expect(leadChecks.undoDistinction.test(texts.undo)).toBe(true);

    expect(leadChecks.facts.test(texts.facts.replace("$95 fee", "$90 fee"))).toBe(false);
    expect(leadChecks.rosterSummary.test(texts.summary.replace("+3 sessions", "+2 sessions"))).toBe(false);
    expect(leadChecks.rosterSummary.test(texts.summary.slice(0, texts.summary.lastIndexOf(";")))).toBe(false);
    expect(leadChecks.starterOnlyContrast.test(texts.starterCanCancel)).toBe(false);
    expect(leadChecks.cancellerOnlyContrast.test(texts.cancellerOnly.replace("Wrong: ", ""))).toBe(false);
    expect(
      leadChecks.starterCanCancelContrast.test(texts.starterCanCancel.replace("Lead only → Rental 5", "Lead only → Repair kit 2")),
    ).toBe(false);
    expect(leadChecks.erasedResidueContrast.test(texts.erased.replace("$95 fee", ""))).toBe(false);
    expect(leadChecks.undoDistinction.test(texts.undo.replace("Domain cancellation", "Cancelling"))).toBe(false);
  });
});
