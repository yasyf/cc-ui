import { beforeAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import type { Browser, Locator, Page } from "playwright-core";
import { loadDecisionGrading, loadDecisionInput, type DecisionGradingKey } from "../evals/decisions/load.ts";
import { getBrowser } from "./browser.ts";
import { describeNumericLeadChecks, patternAt } from "./lead-number-assertions.ts";
import { guardRequiredScreenRuns, runViewportCasesConcurrently } from "./applet-browser-helpers.ts";
import {
  gradeGardenApplet,
  gradeGardenPlanClarity,
  type GardenClarityReport,
  type GardenClaritySpec,
  type GardenGradeReport,
  type GardenGradingSpec,
  type GardenNamedOptionStatusExpectation,
  type GardenSignUpStepExpectation,
} from "./garden-applet-grader.ts";

type AppletVariant = "working" | "decoy";
type ClarityFault =
  | "static-winner-picture"
  | "missing-rules-dependencies"
  | "missing-rules-exclusions"
  | "missing-explorer-hints"
  | "over-budget-called-legal"
  | "sticky-pick-bar"
  | "hidden-choice-badges";
type IsolatedFault =
  | "horizontal-overflow"
  | "lead-missing-heading"
  | "lead-missing-purpose"
  | "lead-missing-stakes"
  | "lead-recommendation-not-leading"
  | "lead-missing-two-sided-flip"
  | "policy-missing-tie-rule"
  | "policy-missing-no-reserve-rule"
  | "policy-missing-feasibility-policy"
  | "picture-missing-group"
  | "picture-missing-svg"
  | "picture-overflow"
  | "picture-label-too-small"
  | "picture-label-clipped"
  | "picture-label-overlap"
  | "picture-labels-mismatch"
  | "picture-consequences-mismatch"
  | "pictures-duplicate"
  | "signups-direct-hours-control"
  | "signups-wrong-range"
  | "signups-winner-mismatch"
  | "signups-baseline-missing"
  | "signups-unnamed-not-on-card-missing"
  | "signups-unnamed-no-auto-submit-missing"
  | "signups-tie-explanation-missing"
  | "signups-shortfall-mismatch"
  | "signups-infeasible-not-struck"
  | "signups-recorded-during-explore"
  | "explorer-missing-control"
  | "explorer-first-refusal-offscreen"
  | "explorer-dependency-refusal-missing"
  | "explorer-exclusion-refusal-missing"
  | "explorer-legal-mismatch"
  | "explorer-recorded-during-explore"
  | "choices-digit-explore-failed"
  | "choices-enter-recorded"
  | "infeasible-missing-struck-shortfall"
  | "infeasible-missing-pick-warning"
  | "infeasible-missing-confirmation-warning"
  | "own-answer-missing-input"
  | "own-answer-prefilled"
  | "own-answer-silent-submit-empty"
  | "own-answer-pick-disabled-after-text"
  | "own-answer-confirmation-mismatch"
  | "own-answer-undo-failed"
  | "own-answer-undo-reset-sign-ups"
  | "undo-reset-sign-ups"
  | "choices-recorded-on-select"
  | "choices-missing-pick-button"
  | "choices-pick-event-count"
  | "choices-pick-event-mismatch"
  | "choices-confirmation-mismatch"
  | "choices-missing-undo-button"
  | "choices-undo-event-count"
  | "choices-undo-event-mismatch"
  | "choices-undo-did-not-clear"
  | "choices-undo-chooser-not-restored";
type GardenFault = ClarityFault | IsolatedFault;
type FeatureNeed = string | { any_of: string[] };

interface GardenAuthorFeature {
  label: string;
  hours: number;
  welcome_points: number;
  needs: FeatureNeed[];
  exclusive_with: string | null;
  site_spot: string;
  opening_day_scene: string;
}

interface GardenAuthorDecision {
  drive: string;
  why_now: string;
  what_it_is_for: { quote: string; who_and_when: string };
  rules: {
    goal: string;
    budget: string;
    needs: string;
    exclusive: string;
    ties: string;
    no_reserve: string;
    feasibility_policy: string;
  };
  volunteers: {
    signed_up_today: number;
    hours_each: number;
    sign_ups_can_change_until: string;
    range_the_crew_considers: string;
  };
  features: GardenAuthorFeature[];
  site: { zones: string[]; note: string };
  changeable_inputs: Array<{
    id: string;
    label: string;
    base?: number;
    range?: [number, number];
    step?: number;
    choices?: string[];
    meaning: string;
  }>;
  card: {
    title: string;
    blocks: Array<
      | { kind: "text"; text: string }
      | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string]> }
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

interface NamedOptionSpec {
  id: string;
  label: string;
  features: string[];
  hours: number;
  points: number;
  requiredSignUps: number;
  sceneSummary: string;
  omissionNote: string;
}

const PIECE_DIR = resolve(import.meta.dir, "..", "src", "pieces", "answer-pick");
const HTML_HEADERS = { "content-type": "text/html; charset=utf-8" };
const JS_HEADERS = { "content-type": "text/javascript; charset=utf-8" };
const HTML_ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => HTML_ESC[ch] ?? ch);
const slugify = (label: string) => label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function buildSitePictureSvg(
  optionLabel: string,
  builtLabels: readonly string[],
  fault?: GardenFault,
): string {
  const has = (name: string) => builtLabels.includes(name);
  const isMarket = optionLabel === "Market day";
  const activeBox = (fill: string, stroke: string) => `fill="${fill}" stroke="${stroke}" stroke-width="1.4"`;
  const emptyBox = `fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="4 3"`;
  const svgStyleAttr =
    isMarket && fault === "picture-overflow"
      ? ` style="width:1400px;max-width:none"`
      : isMarket && fault === "picture-label-too-small"
        ? ` style="width:255px;height:138px"`
        : "";
  const westFenceFontSize = isMarket && fault === "picture-label-too-small" ? "8" : "11";
  const rainBarrelsY = isMarket && fault === "picture-label-overlap" ? "30" : "48";
  const behindShedTextAttrs =
    isMarket && fault === "picture-label-clipped"
      ? `x="330" y="30" text-anchor="start"`
      : `x="285" y="30" text-anchor="middle"`;
  const marketTablesLabel = isMarket && fault === "picture-labels-mismatch" ? "South stalls" : "Market tables";

  const westRect = has("Rain barrels") ? activeBox("#dcfce7", "#15803d") : emptyBox;
  const westBody = has("Rain barrels")
    ? `<text x="55" y="${rainBarrelsY}" text-anchor="middle" font-size="11" font-weight="700" fill="#14532d">Rain barrels</text>
      <circle cx="31" cy="66" r="6" fill="#22c55e" stroke="#14532d" stroke-width="1" />
      <circle cx="47" cy="66" r="6" fill="#22c55e" stroke="#14532d" stroke-width="1" />
      <circle cx="63" cy="66" r="6" fill="#22c55e" stroke="#14532d" stroke-width="1" />
      <circle cx="79" cy="66" r="6" fill="#22c55e" stroke="#14532d" stroke-width="1" />`
    : `<text x="55" y="54" text-anchor="middle" font-size="11" fill="#64748b">Empty</text>`;

  const northRect = has("Raised beds") ? activeBox("#dcfce7", "#15803d") : emptyBox;
  const northBody = has("Raised beds")
    ? `<text x="170" y="48" text-anchor="middle" font-size="11" font-weight="700" fill="#14532d">Raised beds</text>
      <rect x="120" y="56" width="22" height="7" rx="1.5" fill="#86efac" stroke="#15803d" stroke-width="1" />
      <rect x="147" y="56" width="22" height="7" rx="1.5" fill="#86efac" stroke="#15803d" stroke-width="1" />
      <rect x="174" y="56" width="22" height="7" rx="1.5" fill="#86efac" stroke="#15803d" stroke-width="1" />
      <rect x="201" y="56" width="22" height="7" rx="1.5" fill="#86efac" stroke="#15803d" stroke-width="1" />
      <rect x="120" y="67" width="22" height="7" rx="1.5" fill="#86efac" stroke="#15803d" stroke-width="1" />
      <rect x="147" y="67" width="22" height="7" rx="1.5" fill="#86efac" stroke="#15803d" stroke-width="1" />
      <rect x="174" y="67" width="22" height="7" rx="1.5" fill="#86efac" stroke="#15803d" stroke-width="1" />
      <rect x="201" y="67" width="22" height="7" rx="1.5" fill="#86efac" stroke="#15803d" stroke-width="1" />`
    : `<text x="170" y="54" text-anchor="middle" font-size="11" fill="#64748b">No beds</text>`;

  const behindRect = has("Compost bins") ? activeBox("#dcfce7", "#15803d") : emptyBox;
  const behindBody = has("Compost bins")
    ? `<text x="285" y="48" text-anchor="middle" font-size="11" font-weight="700" fill="#14532d">Compost bins</text>
      <rect x="254" y="58" width="18" height="14" rx="2" fill="#bbf7d0" stroke="#15803d" stroke-width="1" />
      <rect x="276" y="58" width="18" height="14" rx="2" fill="#bbf7d0" stroke="#15803d" stroke-width="1" />
      <rect x="298" y="58" width="18" height="14" rx="2" fill="#bbf7d0" stroke="#15803d" stroke-width="1" />`
    : `<text x="285" y="54" text-anchor="middle" font-size="11" fill="#64748b">Empty</text>`;

  const hasKids = has("Kids' plot");
  const hasMarket = has("Opening-day market");
  const southRect = hasKids
    ? activeBox("#fef3c7", "#b45309")
    : hasMarket
      ? activeBox("#dbeafe", "#1d4ed8")
      : emptyBox;
  const southBody = hasKids
    ? `<text x="67" y="130" text-anchor="middle" font-size="11" font-weight="700" fill="#78350f">Kids' plot</text>
      <rect x="26" y="144" width="48" height="16" rx="3" fill="#fde68a" stroke="#b45309" stroke-width="1" />
      <circle cx="96" cy="152" r="8" fill="#f59e0b" stroke="#78350f" stroke-width="1" />`
    : hasMarket
      ? `<text x="67" y="130" text-anchor="middle" font-size="11" font-weight="700" fill="#1e3a8a">${marketTablesLabel}</text>
      <rect x="20" y="146" width="24" height="12" rx="2" fill="#93c5fd" stroke="#1d4ed8" stroke-width="1" />
      <rect x="52" y="146" width="24" height="12" rx="2" fill="#93c5fd" stroke="#1d4ed8" stroke-width="1" />
      <rect x="84" y="146" width="24" height="12" rx="2" fill="#93c5fd" stroke="#1d4ed8" stroke-width="1" />`
      : `<text x="67" y="138" text-anchor="middle" font-size="11" fill="#64748b">Open grass</text>`;

  const centreRect = has("Spigot hookup") ? activeBox("#dcfce7", "#15803d") : emptyBox;
  const centreBody = has("Spigot hookup")
    ? `<text x="177" y="130" text-anchor="middle" font-size="11" font-weight="700" fill="#14532d">Spigot tap</text>
      <line x1="150" y1="154" x2="204" y2="154" stroke="#0284c7" stroke-width="3" />
      <circle cx="177" cy="154" r="7" fill="#38bdf8" stroke="#0369a1" stroke-width="1.2" />`
    : `<text x="177" y="138" text-anchor="middle" font-size="11" fill="#64748b">Walkway</text>`;

  const hasShed = has("Tool shed");
  const hasSeed = has("Seed library");
  const gateRect = hasShed ? activeBox("#dcfce7", "#15803d") : emptyBox;
  const gateBody = hasShed
    ? hasSeed
      ? `<text x="280" y="128" text-anchor="middle" font-size="11" font-weight="700" fill="#14532d">Tool shed</text>
        <text x="280" y="146" text-anchor="middle" font-size="11" font-weight="700" fill="#065f46">Seed library</text>
        <polygon points="248,165 278,154 308,165" fill="#86efac" stroke="#15803d" stroke-width="1" />
        <rect x="312" y="153" width="10" height="12" rx="1.5" fill="#34d399" stroke="#065f46" stroke-width="1" />`
      : `<text x="280" y="128" text-anchor="middle" font-size="11" font-weight="700" fill="#14532d">Tool shed</text>
        <rect x="262" y="144" width="36" height="18" rx="2" fill="#86efac" stroke="#15803d" stroke-width="1.2" />`
    : `<text x="280" y="138" text-anchor="middle" font-size="11" fill="#64748b">Entry gate</text>`;

  return `<svg viewBox="0 0 340 184" role="img" aria-label="${escapeHtml(optionLabel)} garden lot plan"${svgStyleAttr}>
    <rect x="4" y="4" width="332" height="176" rx="8" fill="#f8faf8" stroke="#cbd5e1" stroke-width="1.2" />
    <rect x="10" y="12" width="90" height="70" rx="5" ${westRect} />
    <text x="55" y="30" text-anchor="middle" font-size="${westFenceFontSize}" font-weight="600" fill="#334155">West fence</text>
    ${westBody}
    <rect x="108" y="12" width="124" height="70" rx="5" ${northRect} />
    <text x="170" y="30" text-anchor="middle" font-size="11" font-weight="600" fill="#334155">North side</text>
    ${northBody}
    <rect x="240" y="12" width="90" height="70" rx="5" ${behindRect} />
    <text ${behindShedTextAttrs} font-size="11" font-weight="600" fill="#334155">Behind shed</text>
    ${behindBody}
    <rect x="10" y="92" width="114" height="80" rx="5" ${southRect} />
    <text x="67" y="110" text-anchor="middle" font-size="11" font-weight="600" fill="#334155">South lawn</text>
    ${southBody}
    <rect x="132" y="92" width="90" height="80" rx="5" ${centreRect} />
    <text x="177" y="110" text-anchor="middle" font-size="11" font-weight="600" fill="#334155">Centre path</text>
    ${centreBody}
    <rect x="230" y="92" width="100" height="80" rx="5" ${gateRect} />
    <text x="280" y="110" text-anchor="middle" font-size="11" font-weight="600" fill="#334155">Gate corner</text>
    ${gateBody}
  </svg>`;
}

function featureConstraintSummary(feat: GardenAuthorFeature): string {
  const parts: string[] = [];
  for (const need of feat.needs) {
    if (typeof need === "string") {
      parts.push(`needs ${need}`);
    } else {
      parts.push(`needs ${need.any_of.join(" or ")}`);
    }
  }
  if (feat.exclusive_with) {
    parts.push(`exclusive: ${feat.exclusive_with}`);
  }
  return parts.join("; ");
}

function buildGardenAppletHtml(
  decision: GardenAuthorDecision,
  variant: AppletVariant,
  fault?: GardenFault,
): string {
  const textBlock = decision.card.blocks.find((b) => b.kind === "text");
  const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  const signUpInputSpec = decision.changeable_inputs.find((c) => c.id === "signed_up_volunteers");
  if (
    !textBlock ||
    textBlock.kind !== "text" ||
    !tableBlock ||
    tableBlock.kind !== "table" ||
    !optionsBlock ||
    optionsBlock.kind !== "options" ||
    !signUpInputSpec?.range ||
    signUpInputSpec.step === undefined
  ) {
    throw new Error("invented-garden-opening author input is missing required blocks or controls");
  }

  const featureByLabel = new Map(decision.features.map((f) => [f.label, f]));
  const hoursEach = decision.volunteers.hours_each;
  const baseSignUps = decision.volunteers.signed_up_today;
  const [minSignUps, maxSignUps] = signUpInputSpec.range;

  const namedOptions: NamedOptionSpec[] = tableBlock.rows.map(([label, builds]) => {
    const builtLabels = builds
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const built = builtLabels.map((name) => {
      const feat = featureByLabel.get(name);
      if (!feat) throw new Error(`Unknown feature "${name}" in option "${label}"`);
      return feat;
    });
    const hours = built.reduce((sum, f) => sum + f.hours, 0);
    const points = built.reduce((sum, f) => sum + f.welcome_points, 0);
    const requiredSignUps = Math.ceil(hours / hoursEach);
    const scenes = built.map((f) => `${f.label}: ${f.opening_day_scene}.`).join(" ");
    const missing: string[] = [];
    if (!builtLabels.includes("Raised beds")) missing.push("no raised beds to grow in");
    if (!builtLabels.includes("Tool shed")) missing.push("no tool shed, compost bins, or seed library");
    if (!builtLabels.includes("Kids' plot") && !builtLabels.includes("Opening-day market")) {
      missing.push("no kids' plot or opening-day market on the south lawn");
    } else if (!builtLabels.includes("Opening-day market")) {
      missing.push("south lawn goes to Kids' plot so no opening-day market");
    } else if (!builtLabels.includes("Kids' plot")) {
      missing.push("south lawn goes to Opening-day market so no kids' plot");
    }
    return {
      id: slugify(label),
      label,
      features: builtLabels,
      hours,
      points,
      requiredSignUps,
      sceneSummary: scenes,
      omissionNote: missing.length > 0 ? `Tradeoff: ${missing.join("; ")}.` : "",
    };
  });

  const baselineOption = namedOptions.find((o) => o.label === optionsBlock.recommended);
  if (!baselineOption) throw new Error("Baseline recommended option not found in card table");

  const marketOption = namedOptions.find((o) => o.label === "Market day");
  const optionCardsHtml = namedOptions
    .filter((opt) => !(fault === "picture-missing-group" && opt.label === "Market day"))
    .map((opt) => {
      const cardStyleAttr =
        fault === "picture-overflow" && opt.label === "Market day" ? ` style="overflow:hidden"` : "";
      const svgFeatures =
        fault === "pictures-duplicate" && opt.label === "Beds only" && marketOption
          ? marketOption.features
          : opt.features;
      const svgHtml =
        fault === "picture-missing-svg" && opt.label === "Market day"
          ? ""
          : buildSitePictureSvg(opt.label, svgFeatures, fault);
      const omissionText =
        fault === "picture-consequences-mismatch" && opt.label === "Market day" ? "" : opt.omissionNote;
      return `<section class="option-card" role="group" aria-label="${escapeHtml(opt.label)}" data-opt-card="${escapeHtml(opt.id)}"${cardStyleAttr}>
      <h3>${escapeHtml(opt.label)}</h3>
      ${svgHtml}
      <p class="opt-metrics"><strong>${opt.hours} hours · ${opt.points} welcome points</strong> — <span data-opt-fit="${escapeHtml(opt.id)}"></span></p>
      <p class="opt-builds">Builds: ${escapeHtml(opt.features.join(", "))}</p>
      <p class="opt-scene">${escapeHtml(opt.sceneSummary)}</p>
      <p class="opt-tradeoff">${escapeHtml(omissionText)}</p>
    </section>`;
    })
    .join("\n");

  const showRulesDependencies = fault !== "missing-rules-dependencies";
  const showRulesExclusions = fault !== "missing-rules-exclusions";
  const showExplorerHints = fault !== "missing-explorer-hints";
  const featureCheckboxesHtml = decision.features
    .map((feat, idx) => {
      if (fault === "explorer-missing-control" && feat.label === "Seed library") return "";
      const constraint = showExplorerHints ? featureConstraintSummary(feat) : "";
      const detail = constraint
        ? `${feat.hours} h, ${feat.welcome_points} pts · ${constraint}`
        : `${feat.hours} h, ${feat.welcome_points} pts`;
      return `<label class="feat-chip"><input type="checkbox" data-feat-idx="${idx}" data-feat-label="${escapeHtml(feat.label)}"${
        baselineOption.features.includes(feat.label) ? " checked" : ""
      } /> <span>${escapeHtml(feat.label)} (${escapeHtml(detail)})</span></label>`;
    })
    .filter(Boolean)
    .join("\n");

  const rulesListItemsHtml = [
    `      <li><strong>Goal:</strong> ${escapeHtml(decision.rules.goal)}</li>`,
    showRulesDependencies ? `      <li><strong>Dependencies:</strong> ${escapeHtml(decision.rules.needs)}</li>` : "",
    showRulesExclusions ? `      <li><strong>Exclusive resources:</strong> ${escapeHtml(decision.rules.exclusive)}</li>` : "",
    fault !== "policy-missing-tie-rule" ? `      <li><strong>Tie rule:</strong> ${escapeHtml(decision.rules.ties)}</li>` : "",
    fault !== "policy-missing-no-reserve-rule"
      ? `      <li><strong>No-reserve rule:</strong> ${escapeHtml(decision.rules.no_reserve)}</li>`
      : "",
    fault !== "policy-missing-feasibility-policy"
      ? `      <li><strong>Feasibility policy:</strong> ${escapeHtml(decision.rules.feasibility_policy)}</li>`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  const headingText = fault === "lead-missing-heading" ? "Linden Row opening notes" : decision.card.title;
  const purposeHtml =
    fault === "lead-missing-purpose"
      ? "Opening plan summary — The committee chair, Nov 30 (invented)."
      : `"${escapeHtml(decision.what_it_is_for.quote)}" — ${escapeHtml(decision.what_it_is_for.who_and_when)}`;
  const stakesText =
    fault === "lead-missing-stakes"
      ? decision.why_now.replace(/Fri\s+Jan\s+8/gi, "the sign-up cutoff")
      : decision.why_now;
  const leadSummaryText =
    fault === "lead-missing-two-sided-flip"
      ? "10 volunteers have signed up (150 hours, at 15 hours each). Sign-ups can still change in whole volunteers (6 to 18) until Fri Jan 8."
      : fault === "lead-missing-stakes"
        ? textBlock.text.replace(/Fri\s+Jan\s+8/gi, "the sign-up cutoff")
        : textBlock.text;
  const leadRecommendationHtml =
    fault === "lead-recommendation-not-leading"
      ? `<p>${escapeHtml(leadSummaryText)}</p>`
      : `<p><strong>Recommended:</strong> ${escapeHtml(optionsBlock.recommended)} (${baselineOption.points} pts, ${baselineOption.hours} h). ${escapeHtml(leadSummaryText)}</p>`;

  const signUpsMaxAttr = fault === "signups-wrong-range" ? maxSignUps - 2 : maxSignUps;
  const directHoursControlHtml =
    fault === "signups-direct-hours-control"
      ? `\n      <label>Direct hours <input type="number" aria-label="Direct volunteer hours" value="${baseSignUps * hoursEach}" /></label>`
      : "";
  const ownInputValueAttr = fault === "own-answer-prefilled" ? ' value="Rain barrels, Raised beds"' : "";
  const overflowSpacerHtml =
    fault === "horizontal-overflow" ? '\n<div style="width:1400px;height:1px" aria-hidden="true"></div>' : "";

  const pickBarCss = fault === "sticky-pick-bar" ? "" : "  #pick-host .cc-ap-bar-slot { position: static; }";
  const badgeCss =
    fault === "hidden-choice-badges"
      ? "  #pick-host .cc-ap-opt .cc-ap-kbd[data-ap-focus-hint] { display: none; }"
      : "  #pick-host .cc-ap-opt .cc-ap-kbd[data-ap-focus-hint] { display: inline-grid; flex: 0 0 auto; }";

  const cfgJson = JSON.stringify({
    decoy: variant === "decoy",
    fault: fault ?? null,
    staticWinnerPicture: fault === "static-winner-picture",
    overBudgetCalledLegal: fault === "over-budget-called-legal",
    baseSignUps,
    minSignUps,
    maxSignUps,
    hoursEach,
    deadline: decision.volunteers.sign_ups_can_change_until,
    recommended: optionsBlock.recommended,
    recommendedHours: baselineOption.hours,
    recommendedPoints: baselineOption.points,
    ownAnswerLabel: optionsBlock.own_answer,
    features: decision.features.map(({ label, hours, welcome_points, needs, exclusive_with }) => ({
      label,
      hours,
      welcome_points,
      needs,
      exclusive_with,
    })),
    namedOptions: namedOptions.map(({ id, label, features, hours, points, requiredSignUps }) => ({
      id,
      label,
      features,
      hours,
      points,
      requiredSignUps,
    })),
  }).replace(/</g, "\\u003c");

  const signUpsPanelHtml = `<section class="panel" aria-label="Volunteer sign-ups and winning scope">
    <h2>Volunteer sign-ups (${minSignUps} to ${maxSignUps}, step ${signUpInputSpec.step})</h2>
    <div class="control-row">
      <label for="sign-ups-input"><strong>${escapeHtml(signUpInputSpec.label)}</strong></label>
      <input id="sign-ups-input" type="number" min="${minSignUps}" max="${signUpsMaxAttr}" step="${signUpInputSpec.step}" value="${baseSignUps}" />${directHoursControlHtml}
      <span id="budget-readout"></span>
    </div>
    <div class="winner-stage">
      <figure id="winner-picture" class="winner-picture" role="figure" aria-label="Current winning plan picture"></figure>
      <div class="summary-box">
        <p id="baseline-line"></p>
        <p id="winner-line"></p>
        <p id="unnamed-note" hidden></p>
        <p id="tie-line"></p>
      </div>
    </div>
    <table class="opt-table" aria-label="Named options at active sign-ups">
      <thead>
        <tr><th>Option</th><th>Hours</th><th>Pts</th><th>Status</th><th>Needs</th></tr>
      </thead>
      <tbody id="named-options-tbody"></tbody>
    </table>
  </section>`;

  const optionPicturesPanelHtml = `<section class="panel" aria-label="Five named site pictures and opening-day consequences">
    <h2>Five named options on the Linden Row lot</h2>
    <p style="margin:0;font-size:13px;color:#475569">${escapeHtml(decision.site.note)}</p>
    <div class="option-grid">
      ${optionCardsHtml}
    </div>
  </section>`;

  const mainPanelsHtml =
    fault === "lead-recommendation-not-leading"
      ? `  ${optionPicturesPanelHtml}\n\n  ${signUpsPanelHtml}`
      : `  ${signUpsPanelHtml}\n\n  ${optionPicturesPanelHtml}`;

  const explorerSummaryHtml = `<div class="summary-box"${
    fault === "explorer-first-refusal-offscreen" ? ' style="margin-top:960px"' : ""
  }>
      <p id="explorer-metrics"></p>
      <p id="explorer-verdict"></p>
      <p id="explorer-reasons"></p>
    </div>`;
  const explorerBodyHtml =
    fault === "explorer-first-refusal-offscreen"
      ? `    <div class="feat-grid">
      ${featureCheckboxesHtml}
    </div>
    ${explorerSummaryHtml}`
      : `    ${explorerSummaryHtml}
    <div class="feat-grid">
      ${featureCheckboxesHtml}
    </div>`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," />
<title>${escapeHtml(decision.card.title)}</title>
<style>
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; font-family: system-ui, -apple-system, sans-serif; font-size: 14px; line-height: 1.4; color: #0f172a; background: #f8fafc; }
  main { max-width: 960px; margin: 0 auto; padding: 10px; display: flex; flex-direction: column; gap: 10px; }
  header.lead { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 10px; padding: 7px 10px; display: flex; flex-direction: column; gap: 4px; }
  header.lead h1 { margin: 0; font-size: 16px; line-height: 1.2; }
  header.lead blockquote { margin: 0; padding: 4px 8px; border-left: 3px solid #15803d; background: #f0fdf4; font-size: 12px; line-height: 1.32; }
  header.lead p { margin: 0; font-size: 12px; line-height: 1.32; }
  section.panel { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 10px; padding: 8px 10px; display: flex; flex-direction: column; gap: 6px; }
  section.panel h2 { margin: 0; font-size: 15px; line-height: 1.25; }
  .winner-stage { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; align-items: start; }
  @media (min-width: 820px) { .winner-stage { grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); } }
  figure.winner-picture { margin: 0; }
  figure.winner-picture svg { display: block; width: 100%; height: auto; max-width: 100%; }
  .option-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; }
  @media (min-width: 820px) { .option-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .option-card { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px; display: flex; flex-direction: column; gap: 6px; }
  .option-card h3 { margin: 0; font-size: 15px; }
  .option-card svg { display: block; width: 100%; height: auto; max-width: 100%; }
  .option-card p { margin: 0; font-size: 13px; }
  .opt-tradeoff { color: #475569; }
  .control-row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; font-size: 12.5px; }
  .control-row input[type="number"] { width: 72px; padding: 4px 6px; font-size: 13px; border: 1px solid #94a3b8; border-radius: 6px; }
  .summary-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 10px; display: flex; flex-direction: column; gap: 6px; }
  .summary-box p { margin: 0; font-size: 13px; }
  table.opt-table { width: 100%; border-collapse: collapse; font-size: 12px; }
  table.opt-table th, table.opt-table td { border-bottom: 1px solid #e2e8f0; padding: 5px 4px; text-align: left; vertical-align: top; }
  table.opt-table tr.is-struck td { color: #64748b; }
  table.opt-table tr.is-struck td:first-child { text-decoration: line-through; }
  .feat-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; }
  @media (min-width: 560px) { .feat-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .feat-chip { display: flex; align-items: flex-start; gap: 6px; border: 1px solid #cbd5e1; border-radius: 6px; padding: 6px 8px; background: #f8fafc; font-size: 13px; min-height: 36px; }
  .feat-chip input { margin-top: 2px; flex: 0 0 auto; }
  .rules-list { margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 4px; font-size: 13px; }
  .warn-note { margin: 0; padding: 8px 10px; border: 1px solid #d97706; background: #fffbeb; color: #92400e; border-radius: 6px; font-size: 13px; }
  .own-panel { border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px; background: #f8fafc; display: flex; flex-direction: column; gap: 6px; }
  .own-panel[hidden] { display: none; }
  .own-panel label { font-weight: 600; font-size: 13px; }
  .own-panel input[type="text"] { width: 100%; min-height: 38px; padding: 8px 10px; font-size: 14px; border: 1px solid #94a3b8; border-radius: 6px; }
  .own-panel p { margin: 0; font-size: 12px; color: #475569; }
${pickBarCss}
${badgeCss}
</style>
</head>
<body>
<main>
  <header class="lead">
    <h1>${escapeHtml(headingText)}</h1>
    <blockquote>${purposeHtml}</blockquote>
    <p><strong>Stakes:</strong> ${escapeHtml(stakesText)} ${escapeHtml(decision.drive)}</p>
    ${leadRecommendationHtml}
  </header>

${mainPanelsHtml}

  <section class="panel" aria-label="Decision rules and policies">
    <h2>Rules and policies</h2>
    <ul class="rules-list">
${rulesListItemsHtml}
    </ul>
  </section>

  <section class="panel" aria-label="Explore feature combinations">
    <h2>Explore feature combinations</h2>
    <p style="margin:0;font-size:13px;color:#475569">Toggle features to test hours, welcome points, dependency/exclusion rules, and budget affordability without recording an answer.</p>
${explorerBodyHtml}
  </section>

  <section class="panel" aria-label="Record your decision">
    <h2>Record your opening scope</h2>
    <p id="pick-shortfall-warning" class="warn-note" role="note" aria-label="Infeasible option warning" hidden></p>
    <div id="own-answer-panel" class="own-panel" hidden>
      <label for="own-answer-input">Describe your set of features (own-answer text)</label>
      <input id="own-answer-input" type="text" autocomplete="off" placeholder="Name the exact features to build"${ownInputValueAttr} />
      <p id="own-answer-note">Selecting "${escapeHtml(optionsBlock.own_answer)}" does not automatically submit an unnamed winning bundle. Enter explicit features above, then activate Pick.</p>
    </div>
    <div id="pick-host"></div>
  </section>
</main>${overflowSpacerHtml}
<script type="module">
import { mountAnswerPick } from "/index.js";
const cfg = ${cfgJson};
const signUpsInput = document.getElementById("sign-ups-input");
const budgetReadout = document.getElementById("budget-readout");
const winnerPicture = document.getElementById("winner-picture");
const baselineLine = document.getElementById("baseline-line");
const winnerLine = document.getElementById("winner-line");
const unnamedNote = document.getElementById("unnamed-note");
const tieLine = document.getElementById("tie-line");
const namedTbody = document.getElementById("named-options-tbody");
const explorerMetrics = document.getElementById("explorer-metrics");
const explorerVerdict = document.getElementById("explorer-verdict");
const explorerReasons = document.getElementById("explorer-reasons");
const warningNote = document.getElementById("pick-shortfall-warning");
const ownPanel = document.getElementById("own-answer-panel");
const ownInput = document.getElementById("own-answer-input");
const pickHost = document.getElementById("pick-host");
const featureBoxes = Array.from(document.querySelectorAll("input[data-feat-idx]"));

const namedByKey = new Map(cfg.namedOptions.map((o) => [o.features.join(", "), o.label]));
const namedById = new Map(cfg.namedOptions.map((o) => [o.id, o]));
const featureByLabel = new Map(cfg.features.map((f) => [f.label, f]));
const escMap = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (value) => String(value).replace(/[&<>"']/g, (ch) => escMap[ch] || ch);

const segColors = {
  "Rain barrels": "#16a34a",
  "Spigot hookup": "#0284c7",
  "Raised beds": "#15803d",
  "Tool shed": "#0d9488",
  "Compost bins": "#65a30d",
  "Seed library": "#059669",
  "Kids' plot": "#d97706",
  "Opening-day market": "#2563eb",
};

function buildWinnerSvg(signUps, budget, winnerName, top) {
  const has = (name) => top.labels.includes(name);
  const spare = budget - top.hours;
  const activeBox = (fill, stroke) => 'fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.4"';
  const emptyBox = 'fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="4 3"';

  const headerFill = winnerName ? "#dcfce7" : "#fef3c7";
  const headerStroke = winnerName ? "#15803d" : "#b45309";
  const headerInk = winnerName ? "#14532d" : "#78350f";
  const headerText = winnerName
    ? signUps + " vol: " + winnerName + " (" + top.points + " pts, " + top.hours + " h)"
    : signUps + " vol: Unnamed " + top.points + "-pt bundle (" + top.hours + " h)";

  let curX = 12;
  const barSegments = [];
  for (const label of top.labels) {
    const feat = featureByLabel.get(label);
    if (!feat) continue;
    const rawW = (feat.hours / budget) * 316;
    const segW = Math.min(Math.max(2, rawW), Math.max(0, 328 - curX));
    if (segW > 0) {
      barSegments.push(
        '<rect x="' +
          curX.toFixed(1) +
          '" y="50" width="' +
          segW.toFixed(1) +
          '" height="13" fill="' +
          (segColors[label] || "#15803d") +
          '" stroke="#ffffff" stroke-width="1" />',
      );
      curX += segW;
    }
  }
  if (spare > 0 && 328 - curX > 1) {
    barSegments.push(
      '<rect x="' +
        curX.toFixed(1) +
        '" y="50" width="' +
        (328 - curX).toFixed(1) +
        '" height="13" fill="#f8fafc" stroke="#94a3b8" stroke-width="1" stroke-dasharray="3 2" />',
    );
  }

  const westRect = has("Rain barrels") ? activeBox("#dcfce7", "#15803d") : emptyBox;
  const westBody = has("Rain barrels")
    ? '<text x="55" y="102" text-anchor="middle" font-size="10.5" font-weight="700" fill="#14532d">Rain barrels</text>' +
      '<text x="55" y="119" text-anchor="middle" font-size="10.5" fill="#14532d">20 h · 3 pts</text>' +
      '<circle cx="33" cy="133" r="4.5" fill="#22c55e" stroke="#14532d" stroke-width="1" />' +
      '<circle cx="48" cy="133" r="4.5" fill="#22c55e" stroke="#14532d" stroke-width="1" />' +
      '<circle cx="63" cy="133" r="4.5" fill="#22c55e" stroke="#14532d" stroke-width="1" />' +
      '<circle cx="78" cy="133" r="4.5" fill="#22c55e" stroke="#14532d" stroke-width="1" />'
    : '<text x="55" y="111" text-anchor="middle" font-size="10.5" fill="#64748b">Empty</text>';

  const northRect = has("Raised beds") ? activeBox("#dcfce7", "#15803d") : emptyBox;
  const northBody = has("Raised beds")
    ? '<text x="170" y="102" text-anchor="middle" font-size="10.5" font-weight="700" fill="#14532d">Raised beds</text>' +
      '<text x="170" y="119" text-anchor="middle" font-size="10.5" fill="#14532d">60 h · 8 pts</text>' +
      '<rect x="122" y="129" width="20" height="8" rx="1.5" fill="#86efac" stroke="#15803d" stroke-width="1" />' +
      '<rect x="148" y="129" width="20" height="8" rx="1.5" fill="#86efac" stroke="#15803d" stroke-width="1" />' +
      '<rect x="174" y="129" width="20" height="8" rx="1.5" fill="#86efac" stroke="#15803d" stroke-width="1" />' +
      '<rect x="200" y="129" width="20" height="8" rx="1.5" fill="#86efac" stroke="#15803d" stroke-width="1" />'
    : '<text x="170" y="111" text-anchor="middle" font-size="10.5" fill="#64748b">No beds</text>';

  const behindRect = has("Compost bins") ? activeBox("#dcfce7", "#15803d") : emptyBox;
  const behindBody = has("Compost bins")
    ? '<text x="285" y="102" text-anchor="middle" font-size="10.5" font-weight="700" fill="#14532d">Compost bins</text>' +
      '<text x="285" y="119" text-anchor="middle" font-size="10.5" fill="#14532d">25 h · 3 pts</text>' +
      '<rect x="256" y="129" width="16" height="9" rx="1.5" fill="#bbf7d0" stroke="#15803d" stroke-width="1" />' +
      '<rect x="277" y="129" width="16" height="9" rx="1.5" fill="#bbf7d0" stroke="#15803d" stroke-width="1" />' +
      '<rect x="298" y="129" width="16" height="9" rx="1.5" fill="#bbf7d0" stroke="#15803d" stroke-width="1" />'
    : '<text x="285" y="111" text-anchor="middle" font-size="10.5" fill="#64748b">Empty</text>';

  const hasKids = has("Kids' plot");
  const hasMarket = has("Opening-day market");
  const southRect = hasKids
    ? activeBox("#fef3c7", "#b45309")
    : hasMarket
      ? activeBox("#dbeafe", "#1d4ed8")
      : emptyBox;
  const southBody = hasKids
    ? '<text x="67" y="183" text-anchor="middle" font-size="10.5" font-weight="700" fill="#78350f">Kids&#39; plot</text>' +
      '<text x="67" y="200" text-anchor="middle" font-size="10.5" fill="#78350f">30 h · 6 pts</text>' +
      '<rect x="30" y="210" width="44" height="11" rx="2.5" fill="#fde68a" stroke="#b45309" stroke-width="1" />' +
      '<circle cx="92" cy="215.5" r="5.5" fill="#f59e0b" stroke="#78350f" stroke-width="1" />'
    : hasMarket
      ? '<text x="67" y="183" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1e3a8a">Market tables</text>' +
        '<text x="67" y="200" text-anchor="middle" font-size="10.5" fill="#1e3a8a">45 h · 9 pts</text>' +
        '<rect x="22" y="211" width="22" height="10" rx="2" fill="#93c5fd" stroke="#1d4ed8" stroke-width="1" />' +
        '<rect x="52" y="211" width="22" height="10" rx="2" fill="#93c5fd" stroke="#1d4ed8" stroke-width="1" />' +
        '<rect x="82" y="211" width="22" height="10" rx="2" fill="#93c5fd" stroke="#1d4ed8" stroke-width="1" />'
      : '<text x="67" y="194" text-anchor="middle" font-size="10.5" fill="#64748b">Open grass</text>';

  const centreRect = has("Spigot hookup") ? activeBox("#dcfce7", "#15803d") : emptyBox;
  const centreBody = has("Spigot hookup")
    ? '<text x="177" y="183" text-anchor="middle" font-size="10.5" font-weight="700" fill="#14532d">Spigot tap</text>' +
      '<text x="177" y="200" text-anchor="middle" font-size="10.5" fill="#14532d">50 h · 6 pts</text>' +
      '<line x1="150" y1="216" x2="204" y2="216" stroke="#0284c7" stroke-width="2.5" />' +
      '<circle cx="177" cy="216" r="5.5" fill="#38bdf8" stroke="#0369a1" stroke-width="1.2" />'
    : '<text x="177" y="194" text-anchor="middle" font-size="10.5" fill="#64748b">Walkway</text>';

  const hasShed = has("Tool shed");
  const hasSeed = has("Seed library");
  const gateRect = hasShed ? activeBox("#dcfce7", "#15803d") : emptyBox;
  const gateBody = hasShed
    ? hasSeed
      ? '<text x="280" y="182" text-anchor="middle" font-size="10.5" font-weight="700" fill="#14532d">Tool shed</text>' +
        '<text x="280" y="199" text-anchor="middle" font-size="10.5" font-weight="700" fill="#065f46">Seed library</text>' +
        '<text x="280" y="216" text-anchor="middle" font-size="10.5" fill="#065f46">55 h · 7 pts</text>'
      : '<text x="280" y="183" text-anchor="middle" font-size="10.5" font-weight="700" fill="#14532d">Tool shed</text>' +
        '<text x="280" y="200" text-anchor="middle" font-size="10.5" fill="#14532d">40 h · 4 pts</text>' +
        '<rect x="264" y="210" width="32" height="11" rx="2" fill="#86efac" stroke="#15803d" stroke-width="1.2" />'
    : '<text x="280" y="194" text-anchor="middle" font-size="10.5" fill="#64748b">Entry gate</text>';

  return (
    '<svg viewBox="0 0 340 236" role="img" aria-label="Current winning plan at ' +
    signUps +
    ' volunteers">' +
    '<rect x="4" y="4" width="332" height="228" rx="8" fill="#f8faf8" stroke="#cbd5e1" stroke-width="1.2" />' +
    '<rect x="10" y="9" width="320" height="22" rx="5" fill="' +
    headerFill +
    '" stroke="' +
    headerStroke +
    '" stroke-width="1.2" />' +
    '<text x="170" y="24" text-anchor="middle" font-size="11" font-weight="700" fill="' +
    headerInk +
    '">' +
    esc(headerText) +
    "</text>" +
    '<text x="12" y="44" text-anchor="start" font-size="10.5" font-weight="600" fill="#334155">' +
    esc(top.hours + " / " + budget + " h used (" + spare + " h spare)") +
    "</text>" +
    '<text x="328" y="44" text-anchor="end" font-size="10.5" fill="#475569">' +
    esc(top.labels.length + " features") +
    "</text>" +
    '<rect x="12" y="50" width="316" height="13" rx="2" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1" />' +
    barSegments.join("") +
    '<rect x="10" y="69" width="90" height="75" rx="5" ' +
    westRect +
    " />" +
    '<text x="55" y="84" text-anchor="middle" font-size="10.5" font-weight="600" fill="#334155">West fence</text>' +
    westBody +
    '<rect x="108" y="69" width="124" height="75" rx="5" ' +
    northRect +
    " />" +
    '<text x="170" y="84" text-anchor="middle" font-size="10.5" font-weight="600" fill="#334155">North side</text>' +
    northBody +
    '<rect x="240" y="69" width="90" height="75" rx="5" ' +
    behindRect +
    " />" +
    '<text x="285" y="84" text-anchor="middle" font-size="10.5" font-weight="600" fill="#334155">Behind shed</text>' +
    behindBody +
    '<rect x="10" y="150" width="114" height="78" rx="5" ' +
    southRect +
    " />" +
    '<text x="67" y="165" text-anchor="middle" font-size="10.5" font-weight="600" fill="#334155">South lawn</text>' +
    southBody +
    '<rect x="132" y="150" width="90" height="78" rx="5" ' +
    centreRect +
    " />" +
    '<text x="177" y="165" text-anchor="middle" font-size="10.5" font-weight="600" fill="#334155">Centre path</text>' +
    centreBody +
    '<rect x="230" y="150" width="100" height="78" rx="5" ' +
    gateRect +
    " />" +
    '<text x="280" y="165" text-anchor="middle" font-size="10.5" font-weight="600" fill="#334155">Gate corner</text>' +
    gateBody +
    "</svg>"
  );
}

const needOk = (labelSet, need) =>
  typeof need === "string" ? labelSet.has(need) : need.any_of.some((alt) => labelSet.has(alt));

function checkBundleLegality(selectedFeatures) {
  const labelSet = new Set(selectedFeatures.map((f) => f.label));
  const reasons = [];
  for (const feat of selectedFeatures) {
    for (const need of feat.needs) {
      if (!needOk(labelSet, need)) {
        if (typeof need === "string") {
          reasons.push(feat.label + " needs " + need + ".");
        } else {
          reasons.push(feat.label + " needs " + need.any_of.join(" or ") + ".");
        }
      }
    }
  }
  const byExclusive = new Map();
  for (const feat of selectedFeatures) {
    if (!feat.exclusive_with) continue;
    const list = byExclusive.get(feat.exclusive_with) || [];
    list.push(feat.label);
    byExclusive.set(feat.exclusive_with, list);
  }
  for (const [group, labels] of byExclusive.entries()) {
    if (labels.length > 1) {
      reasons.push(labels.join(" and ") + " cannot both be built (exclusive " + group + ").");
    }
  }
  return reasons;
}

const legalBundles = [];
for (let mask = 0; mask < (1 << cfg.features.length); mask++) {
  const picked = cfg.features.filter((_, i) => (mask & (1 << i)) !== 0);
  if (checkBundleLegality(picked).length > 0) continue;
  legalBundles.push({
    mask,
    labels: picked.map((f) => f.label),
    hours: picked.reduce((s, f) => s + f.hours, 0),
    points: picked.reduce((s, f) => s + f.welcome_points, 0),
  });
}

function compareBundles(a, b) {
  if (a.points !== b.points) return b.points - a.points;
  if (a.hours !== b.hours) return a.hours - b.hours;
  for (let i = 0; i < cfg.features.length; i++) {
    const bit = 1 << i;
    const aHas = (a.mask & bit) !== 0;
    const bHas = (b.mask & bit) !== 0;
    if (aHas !== bHas) return aHas ? -1 : 1;
  }
  return 0;
}

let activeSignUps = cfg.baseSignUps;
let explorerInitialized = false;
let signUpsInitialized = false;
let winnerPictureInitialized = false;
let signUpAutoSubmitted = false;
let explorerAutoSubmitted = false;

function shortfallForOption(opt, signUps) {
  const budget = signUps * cfg.hoursEach;
  const diff = opt.hours - budget;
  return diff > 0 ? diff : 0;
}

function warningTextForOption(opt, signUps) {
  const shortHours = shortfallForOption(opt, signUps);
  if (shortHours <= 0) return "";
  const budget = signUps * cfg.hoursEach;
  return (
    "Shortfall warning: " +
    opt.label +
    " needs " +
    opt.hours +
    " hours (" +
    shortHours +
    " hours short at " +
    signUps +
    " sign-ups / " +
    budget +
    " hours; needs " +
    opt.requiredSignUps +
    " sign-ups). Picking remains allowed if the committee recruits more volunteers before " +
    cfg.deadline +
    "."
  );
}

function buildChoices(signUps) {
  const budget = signUps * cfg.hoursEach;
  const named = cfg.namedOptions.map((opt) => {
    const shortHours = shortfallForOption(opt, signUps);
    const isBaselineRec = opt.label === cfg.recommended;
    const omitStruck = cfg.fault === "infeasible-missing-struck-shortfall" && opt.label === "Full opening";
    return {
      id: opt.id,
      label: opt.label,
      badge: isBaselineRec ? "Baseline rec" : undefined,
      badgeTone: isBaselineRec ? "good" : undefined,
      summary: opt.hours + " h · " + opt.points + " welcome points",
      cost: shortHours > 0 ? "Needs " + opt.requiredSignUps + " sign-ups" : (budget - opt.hours) + " hours spare at " + signUps + " sign-ups",
      struck: shortHours > 0 && !omitStruck,
      struckReason:
        shortHours > 0 && !omitStruck
          ? shortHours + " hours short at " + signUps + " sign-ups (needs " + opt.requiredSignUps + " sign-ups)"
          : undefined,
    };
  });
  named.push({
    id: "own-answer",
    label: cfg.ownAnswerLabel,
    summary: "Requires explicit own-answer text above; never auto-submits an unnamed winner.",
  });
  return named;
}

if (cfg.fault === "choices-recorded-on-select") {
  pickHost.addEventListener(
    "click",
    (ev) => {
      const target = ev.target instanceof Element ? ev.target : null;
      if (!target || !target.closest('[data-ap-choice-id="sharing-shed"]')) return;
      if (!document.getElementById("stray-select-status")) {
        const el = document.createElement("div");
        el.id = "stray-select-status";
        el.setAttribute("role", "status");
        el.textContent = "Selected: Sharing shed";
        pickHost.append(el);
      }
    },
    true,
  );
}
if (cfg.fault === "choices-pick-event-count") {
  let duping = false;
  pickHost.addEventListener("cc-pick", (ev) => {
    if (duping || ev.detail?.label !== "Sharing shed") return;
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
    if (ev.detail?.label !== "Sharing shed") return;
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

let handle = null;

function syncPickExtras() {
  if (!handle) return;
  const state = handle.getState();
  const focused = handle.getFocused();
  const chooserOpen = state.recordState.status !== "recorded" || state.changing;
  const isOwn = Boolean(chooserOpen && focused && focused.id === "own-answer");
  ownPanel.hidden = cfg.fault === "own-answer-missing-input" ? true : !isOwn;

  const opt = chooserOpen && focused ? namedById.get(focused.id) : null;
  const warn =
    !cfg.decoy && cfg.fault !== "infeasible-missing-pick-warning" && opt
      ? warningTextForOption(opt, activeSignUps)
      : "";
  if (warn) {
    warningNote.textContent = warn;
    warningNote.hidden = false;
  } else {
    warningNote.textContent = "";
    warningNote.hidden = true;
  }

  const commitBtn = pickHost.querySelector("[data-ap-commit]");
  if (commitBtn instanceof HTMLButtonElement) {
    if (isOwn && !cfg.decoy) {
      if (cfg.fault === "own-answer-pick-disabled-after-text") {
        commitBtn.disabled = true;
      } else if (cfg.fault !== "own-answer-silent-submit-empty") {
        const hasText = ownInput.value.trim().length > 0;
        commitBtn.disabled = !hasText;
      }
    }
    if (chooserOpen && focused && cfg.fault === "choices-missing-pick-button" && focused.id === "kids-day") {
      commitBtn.disabled = true;
    }
  }
}

handle = mountAnswerPick(pickHost, {
  choices: buildChoices(cfg.baseSignUps),
  filterable: false,
  showPreview: false,
  digitFocus: cfg.fault !== "choices-digit-explore-failed",
  commitOnOptionEnter: cfg.fault === "choices-enter-recorded",
  copy: { struckPrefix: "Infeasible:" },
  onFocus() {
    syncPickExtras();
  },
  onPick(choice) {
    const stray = document.getElementById("stray-select-status");
    if (stray) stray.remove();
    if (cfg.decoy) {
      const choices = handle.getState().choices;
      const shown = choices[0].id === choice.id ? choices[1] : choices[0];
      handle.setRecordState({ status: "recorded", id: shown.id, label: shown.label });
      syncPickExtras();
      return;
    }
    if (choice.id === "own-answer") {
      const typed = ownInput.value.trim();
      const detail = cfg.fault === "own-answer-confirmation-mismatch" ? undefined : "Own answer: " + typed;
      handle.setRecordState({
        status: "recorded",
        id: choice.id,
        label: choice.label,
        ...(detail ? { detail } : {}),
      });
      syncPickExtras();
      return;
    }
    const shown =
      cfg.fault === "choices-confirmation-mismatch" && choice.id === "sharing-shed"
        ? { id: "beds-only", label: "Beds only" }
        : choice;
    const opt = namedById.get(choice.id);
    const warn =
      opt && cfg.fault !== "infeasible-missing-confirmation-warning"
        ? warningTextForOption(opt, activeSignUps)
        : "";
    const canUndo = !(cfg.fault === "choices-missing-undo-button" && choice.id === "kids-day");
    handle.setRecordState({
      status: "recorded",
      id: shown.id,
      label: shown.label,
      canUndo,
      ...(warn ? { detail: warn } : {}),
    });
    syncPickExtras();
  },
  onUndo(recorded) {
    if (cfg.decoy) {
      signUpsInput.value = String(cfg.baseSignUps);
    }
    if (recorded.id === "own-answer") {
      ownInput.value = "";
    }
    if (!(cfg.fault === "choices-undo-did-not-clear" && recorded.id === "kids-day")) {
      handle.setRecordState({ status: "idle" });
    }
    syncPickExtras();
    if (cfg.fault === "own-answer-undo-reset-sign-ups" && recorded.id === "own-answer") {
      signUpsInput.value = String(cfg.baseSignUps);
      renderSignUps();
    }
    if (cfg.fault === "undo-reset-sign-ups" && recorded.id === "market-day" && activeSignUps !== cfg.baseSignUps) {
      signUpsInput.value = String(cfg.baseSignUps);
      renderSignUps();
    }
    if (cfg.fault === "choices-undo-chooser-not-restored" && recorded.id === "kids-day") {
      const lb = pickHost.querySelector('[role="listbox"]');
      if (lb instanceof HTMLElement) lb.hidden = true;
    }
    if (cfg.fault === "own-answer-undo-failed" && recorded.id === "own-answer") return;
    const undoDetail =
      cfg.fault === "choices-undo-event-mismatch" && recorded.id === "sharing-shed"
        ? { id: recorded.id, label: "Wrong option" }
        : { id: recorded.id, label: recorded.label };
    pickHost.dispatchEvent(
      new CustomEvent("cc-undo", {
        bubbles: true,
        composed: true,
        detail: undoDetail,
      }),
    );
    if (cfg.fault === "choices-undo-event-count" && recorded.id === "sharing-shed") {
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

pickHost.addEventListener(
  "click",
  (ev) => {
    if (cfg.decoy || cfg.fault === "own-answer-silent-submit-empty") return;
    const target = ev.target instanceof Element ? ev.target.closest("[data-ap-commit]") : null;
    if (!target) return;
    const focused = handle.getFocused();
    if (focused && focused.id === "own-answer" && ownInput.value.trim().length === 0) {
      ev.preventDefault();
      ev.stopImmediatePropagation();
    }
  },
  true,
);

function renderSignUps() {
  const parsed = Number(signUpsInput.value);
  if (!Number.isInteger(parsed) || parsed < cfg.minSignUps || parsed > cfg.maxSignUps) return;
  if (signUpsInitialized && (cfg.decoy || parsed === activeSignUps)) return;
  signUpsInitialized = true;
  activeSignUps = parsed;

  if (cfg.fault === "signups-recorded-during-explore" && parsed === 11 && !signUpAutoSubmitted) {
    signUpAutoSubmitted = true;
    pickHost.dispatchEvent(
      new CustomEvent("cc-pick", {
        bubbles: true,
        composed: true,
        detail: { id: "kids-day", label: "Kids' day" },
      }),
    );
  }

  const budget = parsed * cfg.hoursEach;
  const ranked = legalBundles.filter((b) => b.hours <= budget).sort(compareBundles);
  const top = ranked[0];
  const tied = ranked.filter((b) => b.points === top.points && b.hours === top.hours);
  const winnerName = namedByKey.get(top.labels.join(", ")) || null;
  const spare = budget - top.hours;

  if (!winnerPictureInitialized || !cfg.staticWinnerPicture) {
    winnerPicture.innerHTML = buildWinnerSvg(parsed, budget, winnerName, top);
    winnerPictureInitialized = true;
  }

  budgetReadout.textContent = parsed + " volunteers · " + budget + " hours (" + cfg.hoursEach + " h each)";
  baselineLine.textContent =
    cfg.fault === "signups-baseline-missing" && parsed === 9
      ? "Current recommendation: Market day (20 welcome points, 125 hours, 10 spare)."
      : "Baseline recommendation (at " +
        cfg.baseSignUps +
        " sign-ups): " +
        cfg.recommended +
        " (" +
        cfg.recommendedPoints +
        " welcome points, " +
        cfg.recommendedHours +
        " hours, 0 spare).";

  if (cfg.fault === "signups-winner-mismatch" && parsed === 9) {
    winnerLine.textContent =
      "Current computed winner: Beds only (named card option) — 11 points, 80 hours (55 hours spare). Features: Rain barrels, Raised beds.";
    unnamedNote.hidden = true;
    unnamedNote.textContent = "";
  } else if (winnerName) {
    winnerLine.textContent =
      "Current computed winner: " +
      winnerName +
      " (named card option) — " +
      top.points +
      " points, " +
      top.hours +
      " hours (" +
      spare +
      " hours spare). Features: " +
      top.labels.join(", ") +
      ".";
    unnamedNote.hidden = true;
    unnamedNote.textContent = "";
  } else if (cfg.fault === "signups-unnamed-not-on-card-missing" && parsed === 8) {
    winnerLine.textContent =
      "Current computed winner: Unnamed bundle — " +
      top.points +
      " points, " +
      top.hours +
      " hours (" +
      spare +
      " hours spare). Features: " +
      top.labels.join(", ") +
      ".";
    unnamedNote.hidden = false;
    unnamedNote.textContent =
      'Selecting "' +
      cfg.ownAnswerLabel +
      '" does not automatically submit this bundle; enter explicit own-answer text and activate Pick.';
  } else {
    winnerLine.textContent =
      "Current computed winner: Unnamed bundle (not one of the five named card options) — " +
      top.points +
      " points, " +
      top.hours +
      " hours (" +
      spare +
      " hours spare). Features: " +
      top.labels.join(", ") +
      ".";
    if (cfg.fault === "signups-unnamed-no-auto-submit-missing" && parsed === 12) {
      unnamedNote.hidden = true;
      unnamedNote.textContent = "";
    } else {
      unnamedNote.hidden = false;
      unnamedNote.textContent =
        'Not on the card: selecting "' +
        cfg.ownAnswerLabel +
        '" does not automatically submit this unnamed bundle; enter explicit own-answer text and activate Pick.';
    }
  }

  if (tied.length > 1) {
    const firstDiff = cfg.features.find((f) => tied[0].labels.includes(f.label) !== tied[1].labels.includes(f.label));
    tieLine.textContent =
      cfg.fault === "signups-tie-explanation-missing"
        ? "Tie at " +
          top.points +
          " points, " +
          top.hours +
          " hours: " +
          tied.map((b) => b.labels.join(", ")).join(" vs. ") +
          "."
        : "Tie at " +
          top.points +
          " points, " +
          top.hours +
          " hours: " +
          tied.map((b) => b.labels.join(", ")).join(" vs. ") +
          ". Resolved by features table order: " +
          (firstDiff ? firstDiff.label : "") +
          " appears first and is held by the winner.";
  } else {
    tieLine.textContent = "Top-bundle tie: none.";
  }

  namedTbody.replaceChildren();
  for (const opt of cfg.namedOptions) {
    const diff = budget - opt.hours;
    const fits = diff >= 0;
    const tr = document.createElement("tr");
    if (!fits && !(cfg.fault === "signups-infeasible-not-struck" && parsed === 10 && opt.label === "Full opening")) {
      tr.className = "is-struck";
    }
    const shortShown = cfg.fault === "signups-shortfall-mismatch" && parsed === 9 && opt.label === "Kids' day" ? 10 : -diff;
    const statusText = fits ? "Fits (" + diff + " hours spare)" : "Infeasible (struck): " + shortShown + " hours short";
    const cells = [opt.label, opt.hours + " h", String(opt.points), statusText, opt.requiredSignUps + " sign-ups"];
    for (const val of cells) {
      const td = document.createElement("td");
      td.textContent = val;
      tr.append(td);
    }
    namedTbody.append(tr);

    const fitSpan = document.querySelector('[data-opt-fit="' + opt.id + '"]');
    if (fitSpan) {
      fitSpan.textContent = fits
        ? "Fits " + budget + " h (" + diff + " hours spare)"
        : "Infeasible (struck): " + (-diff) + " hours short; needs " + opt.requiredSignUps + " sign-ups";
    }
  }

  handle.setChoices(buildChoices(parsed));
  syncPickExtras();
}

function renderExplorer() {
  if (cfg.decoy && explorerInitialized) return;
  explorerInitialized = true;
  const selected = featureBoxes
    .filter((box) => box.checked)
    .map((box) => cfg.features[Number(box.dataset.featIdx)])
    .filter(Boolean);
  const hours = selected.reduce((s, f) => s + f.hours, 0);
  const points = selected.reduce((s, f) => s + f.welcome_points, 0);
  const budget = activeSignUps * cfg.hoursEach;
  const diff = budget - hours;
  const reqSignUps = Math.ceil(hours / cfg.hoursEach);
  let reasons = checkBundleLegality(selected);
  if (cfg.fault === "explorer-dependency-refusal-missing") {
    reasons = reasons.filter((r) => !r.startsWith("Seed library needs Tool shed"));
  } else if (cfg.fault === "explorer-exclusion-refusal-missing") {
    reasons = reasons.filter((r) => !r.includes("exclusive south lawn"));
  } else if (
    cfg.fault === "explorer-legal-mismatch" &&
    selected.map((f) => f.label).join(", ") === "Rain barrels, Raised beds, Kids' plot"
  ) {
    reasons = ["Kids' plot needs Tool shed."];
  }

  explorerMetrics.textContent =
    "Selected (" +
    selected.length +
    "): " +
    (selected.length > 0 ? selected.map((f) => f.label).join(", ") : "none") +
    " — " +
    hours +
    " hours, " +
    points +
    " welcome points (" +
    (diff >= 0 ? "fits " + budget + " h, " + diff + " hours spare" : (-diff) + " hours over " + budget + " h budget") +
    ").";

  if (reasons.length === 0) {
    if (cfg.overBudgetCalledLegal) {
      explorerVerdict.textContent = "Verdict: Legal bundle.";
      explorerReasons.textContent = "Rule refusals: none.";
    } else if (diff >= 0) {
      explorerVerdict.textContent =
        "Verdict: Legal bundle — dependencies valid and fits " + budget + " h budget (" + diff + " hours spare).";
      explorerReasons.textContent =
        "Dependency/exclusion refusals: none. Budget status: fits " + budget + " h at " + activeSignUps + " sign-ups.";
    } else {
      explorerVerdict.textContent =
        "Verdict: Dependencies valid, but unaffordable (" +
        (-diff) +
        " hours over " +
        budget +
        " h budget; needs " +
        reqSignUps +
        " sign-ups).";
      explorerReasons.textContent =
        "Dependency/exclusion refusals: none. Budget status: unaffordable at " +
        activeSignUps +
        " sign-ups (" +
        (-diff) +
        " hours over " +
        budget +
        " h).";
    }
  } else {
    explorerVerdict.textContent =
      diff >= 0
        ? "Verdict: Illegal combination (refused). Budget: " + hours + " h fits " + budget + " h."
        : "Verdict: Illegal combination (refused) and unaffordable (" +
          (-diff) +
          " hours over " +
          budget +
          " h budget; needs " +
          reqSignUps +
          " sign-ups).";
    explorerReasons.textContent = "Refusal reasons: " + reasons.join(" ");
  }
}

signUpsInput.addEventListener("input", () => {
  renderSignUps();
  renderExplorer();
});
signUpsInput.addEventListener("change", () => {
  renderSignUps();
  renderExplorer();
});
for (const box of featureBoxes) {
  box.addEventListener("change", () => {
    renderExplorer();
    if (cfg.fault === "explorer-recorded-during-explore" && !explorerAutoSubmitted) {
      explorerAutoSubmitted = true;
      pickHost.dispatchEvent(
        new CustomEvent("cc-pick", {
          bubbles: true,
          composed: true,
          detail: { id: "kids-day", label: "Kids' day" },
        }),
      );
    }
  });
}
ownInput.addEventListener("input", syncPickExtras);

renderSignUps();
renderExplorer();
syncPickExtras();
document.documentElement.dataset.ready = "1";
</script>
</body>
</html>`;
}

function buildGardenGradingSpec(gradingKey: DecisionGradingKey): GardenGradingSpec {
  const namedMeta: ReadonlyArray<{ label: string; hours: number; points: number; requiredSignUps: number }> = [
    { label: "Kids' day", hours: 150, points: 21, requiredSignUps: 10 },
    { label: "Market day", hours: 125, points: 20, requiredSignUps: 9 },
    { label: "Sharing shed", hours: 100, points: 13, requiredSignUps: 7 },
    { label: "Beds only", hours: 80, points: 11, requiredSignUps: 6 },
    { label: "Full opening", hours: 235, points: 33, requiredSignUps: 16 },
  ];

  const namedAt = (signUps: number): GardenNamedOptionStatusExpectation[] => {
    const budget = signUps * 15;
    return namedMeta.map((opt) => {
      const diff = budget - opt.hours;
      return {
        label: opt.label,
        hours: opt.hours,
        points: opt.points,
        fits: diff >= 0,
        spareOrShortHours: Math.abs(diff),
        requiredSignUps: opt.requiredSignUps,
      };
    });
  };

  const signUpSchedule: ReadonlyArray<{
    signUps: number;
    winnerName: string | null;
    winnerFeatures: readonly string[];
    winnerHours: number;
    winnerPoints: number;
    tieExpected?: { bundles: ReadonlyArray<readonly string[]>; decidingFeature: string };
  }> = [
    { signUps: 10, winnerName: "Kids' day", winnerFeatures: ["Rain barrels", "Raised beds", "Tool shed", "Kids' plot"], winnerHours: 150, winnerPoints: 21 },
    { signUps: 6, winnerName: "Beds only", winnerFeatures: ["Rain barrels", "Raised beds"], winnerHours: 80, winnerPoints: 11 },
    { signUps: 7, winnerName: "Sharing shed", winnerFeatures: ["Rain barrels", "Tool shed", "Compost bins", "Seed library"], winnerHours: 100, winnerPoints: 13 },
    { signUps: 8, winnerName: null, winnerFeatures: ["Rain barrels", "Raised beds", "Kids' plot"], winnerHours: 110, winnerPoints: 17 },
    { signUps: 9, winnerName: "Market day", winnerFeatures: ["Rain barrels", "Raised beds", "Opening-day market"], winnerHours: 125, winnerPoints: 20 },
    {
      signUps: 11,
      winnerName: null,
      winnerFeatures: ["Rain barrels", "Raised beds", "Tool shed", "Seed library", "Kids' plot"],
      winnerHours: 165,
      winnerPoints: 24,
      tieExpected: {
        bundles: [
          ["Rain barrels", "Raised beds", "Tool shed", "Seed library", "Kids' plot"],
          ["Rain barrels", "Raised beds", "Tool shed", "Opening-day market"],
        ],
        decidingFeature: "Seed library",
      },
    },
    { signUps: 12, winnerName: null, winnerFeatures: ["Rain barrels", "Raised beds", "Tool shed", "Seed library", "Opening-day market"], winnerHours: 180, winnerPoints: 27 },
    { signUps: 13, winnerName: null, winnerFeatures: ["Rain barrels", "Raised beds", "Tool shed", "Seed library", "Opening-day market"], winnerHours: 180, winnerPoints: 27 },
    { signUps: 14, winnerName: null, winnerFeatures: ["Rain barrels", "Raised beds", "Tool shed", "Compost bins", "Seed library", "Opening-day market"], winnerHours: 205, winnerPoints: 30 },
    { signUps: 15, winnerName: null, winnerFeatures: ["Rain barrels", "Raised beds", "Tool shed", "Compost bins", "Seed library", "Opening-day market"], winnerHours: 205, winnerPoints: 30 },
    { signUps: 16, winnerName: "Full opening", winnerFeatures: ["Spigot hookup", "Raised beds", "Tool shed", "Compost bins", "Seed library", "Opening-day market"], winnerHours: 235, winnerPoints: 33 },
    { signUps: 17, winnerName: "Full opening", winnerFeatures: ["Spigot hookup", "Raised beds", "Tool shed", "Compost bins", "Seed library", "Opening-day market"], winnerHours: 235, winnerPoints: 33 },
    { signUps: 18, winnerName: "Full opening", winnerFeatures: ["Spigot hookup", "Raised beds", "Tool shed", "Compost bins", "Seed library", "Opening-day market"], winnerHours: 235, winnerPoints: 33 },
  ];

  const signUpSteps: GardenSignUpStepExpectation[] = signUpSchedule.map((entry) => ({
    ...entry,
    budgetHours: entry.signUps * 15,
    namedOptions: namedAt(entry.signUps),
  }));

  return {
    gradingKey,
    baselineSignUps: 10,
    hoursPerVolunteer: 15,
    ownAnswerLabel: "A different set of features",
    allFeatures: [
      "Rain barrels",
      "Spigot hookup",
      "Raised beds",
      "Tool shed",
      "Compost bins",
      "Seed library",
      "Kids' plot",
      "Opening-day market",
    ],
    leadChecks: {
      heading: /which\s+features.*opening\s+saturday/i,
      purpose: /grow\s+something\s+or\s+meet\s+someone[\s\S]*not\s+burn\s+out/i,
      stakes: [/sat\s+jan\s+23(?!\d|[.,]\d)|opening\s+saturday/i, /fri\s+jan\s+8(?!\d|[.,]\d)/i],
      twoSidedFlip: [
        /(?<![\d.,])0\s+spare|all\s+150\s+hours/i,
        /(?<![\d.,])9\s+sign-ups[\s\S]*market\s+day/i,
        /(?<![\d.,])11\s+sign-ups[\s\S]*unnamed\s+24-point/i,
      ],
    },
    policyChecks: {
      tieRule: /highest\s+welcome\s+points[\s\S]*fewer\s+hours[\s\S]*features\s+table/i,
      noReserveRule: /no\s+reserve[\s\S]*every\s+signed-up\s+hour/i,
      feasibilityPolicy: /struck[\s\S]*shortfall[\s\S]*remains\s+allowed[\s\S]*recruit/i,
    },
    optionPictures: [
      {
        label: "Kids' day",
        hours: 150,
        points: 21,
        svgLabelPatterns: [/rain\s+barrels/i, /raised\s+beds/i, /tool\s+shed/i, /kids'\s+plot/i],
        consequencePatterns: [/watering\s+cans/i, /starter\s+tray/i, /sunflowers/i],
      },
      {
        label: "Market day",
        hours: 125,
        points: 20,
        svgLabelPatterns: [/rain\s+barrels/i, /raised\s+beds/i, /market\s+tables/i],
        consequencePatterns: [/produce/i, /no\s+tool\s+shed/i],
      },
      {
        label: "Sharing shed",
        hours: 100,
        points: 13,
        svgLabelPatterns: [/rain\s+barrels/i, /tool\s+shed/i, /compost\s+bins/i, /seed\s+library/i],
        consequencePatterns: [/kitchen\s+scraps/i, /swap\s+packets/i, /no\s+raised\s+beds/i],
      },
      {
        label: "Beds only",
        hours: 80,
        points: 11,
        svgLabelPatterns: [/rain\s+barrels/i, /raised\s+beds/i],
        consequencePatterns: [/starter\s+tray/i, /no\s+tool\s+shed/i],
      },
      {
        label: "Full opening",
        hours: 235,
        points: 33,
        svgLabelPatterns: [/spigot\s+tap/i, /raised\s+beds/i, /tool\s+shed/i, /compost\s+bins/i, /seed\s+library/i, /market\s+tables/i],
        consequencePatterns: [/hose/i, /85\s+hours\s+short/i, /16\s+sign-ups/i],
      },
    ],
    minPictureLabelPx: 9.5,
    signUpSteps,
    firstRefusalCheck: {
      signUps: 10,
      budgetHours: 150,
      initialFeatures: ["Rain barrels", "Raised beds", "Tool shed", "Kids' plot"],
      toggleFeature: "Rain barrels",
      hours: 130,
      points: 18,
      expectedConsequence: "Raised beds needs Rain barrels or Spigot hookup.",
      reasonPatterns: [/raised\s+beds\s+needs\s+rain\s+barrels\s+or\s+spigot\s+hookup/i],
    },
    explorerChecks: [
      {
        key: "beds-without-water",
        features: ["Raised beds"],
        legal: false,
        hours: 60,
        points: 8,
        reasonPatterns: [/raised\s+beds\s+needs\s+rain\s+barrels\s+or\s+spigot\s+hookup/i],
      },
      {
        key: "kids-without-beds",
        features: ["Rain barrels", "Tool shed", "Kids' plot"],
        legal: false,
        hours: 90,
        points: 13,
        reasonPatterns: [/kids'\s+plot\s+needs\s+raised\s+beds/i],
      },
      {
        key: "market-without-beds",
        features: ["Rain barrels", "Opening-day market"],
        legal: false,
        hours: 65,
        points: 12,
        reasonPatterns: [/opening-day\s+market\s+needs\s+raised\s+beds/i],
      },
      {
        key: "compost-without-shed",
        features: ["Rain barrels", "Compost bins"],
        legal: false,
        hours: 45,
        points: 6,
        reasonPatterns: [/compost\s+bins\s+needs\s+tool\s+shed/i],
      },
      {
        key: "seed-without-shed",
        features: ["Rain barrels", "Seed library"],
        legal: false,
        hours: 35,
        points: 6,
        reasonPatterns: [/seed\s+library\s+needs\s+tool\s+shed/i],
      },
      {
        key: "both-water-sources",
        features: ["Rain barrels", "Spigot hookup"],
        legal: false,
        hours: 70,
        points: 9,
        reasonPatterns: [/rain\s+barrels.*spigot\s+hookup/i, /exclusive\s+water\s+source/i],
      },
      {
        key: "both-south-lawn",
        features: ["Rain barrels", "Raised beds", "Kids' plot", "Opening-day market"],
        legal: false,
        hours: 155,
        points: 26,
        reasonPatterns: [/kids'\s+plot.*opening-day\s+market/i, /exclusive\s+south\s+lawn/i],
      },
      {
        key: "drop-shed-alone",
        features: ["Rain barrels", "Raised beds", "Kids' plot"],
        legal: true,
        hours: 110,
        points: 17,
      },
    ],
    infeasiblePickCheck: {
      signUps: 10,
      optionLabel: "Full opening",
      shortHours: 85,
      requiredSignUps: 16,
    },
    ownAnswerCheck: {
      signUps: 12,
      text: "Rain barrels, Raised beds, Tool shed, Seed library, Opening-day market",
    },
    undoPreservesSignUps: {
      signUps: 12,
      optionLabel: "Market day",
    },
  };
}

type ReviewSlot = "a" | "b";
type ReviewVariant = "working" | "decoy";

interface ReviewMediaCapture {
  allowedUrls: ReadonlySet<string>;
  rawVideoDir: string;
  firstShotPath: string;
  fullShotPath: string;
  videoPath: string;
}

const REVIEW_MEDIA_SLOTS: Readonly<Record<ReviewVariant, ReviewSlot>> = {
  working: "a",
  decoy: "b",
};

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function getReviewMediaDir(): string | null {
  if (process.env.GITHUB_ACTIONS !== "true") return null;
  const raw = process.env.GARDEN_REVIEW_MEDIA_DIR?.trim();
  return raw ? resolve(raw) : null;
}

function reviewMediaFileNames(slot: ReviewSlot, width: number): {
  first: string;
  full: string;
  video: string;
} {
  const stem = `garden-${slot}-${width}`;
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
    videoPath: join(reviewMediaDir, names.video),
  };
}

async function activateReviewControl(control: Locator, useTouch: boolean): Promise<void> {
  await control.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
  if (useTouch) await control.tap();
  else await control.click();
}

async function verifySitePicturesRendered(
  page: Page,
  optionLabels: readonly string[],
): Promise<void> {
  if (optionLabels.length !== 5) {
    throw new Error(`Expected 5 named garden options for review media, got ${optionLabels.length}`);
  }
  const winnerSvg = page.getByRole("figure", { name: /current winning plan/i }).locator("svg").first();
  const winnerBox = await winnerSvg.boundingBox();
  if (!winnerBox || winnerBox.width <= 0 || winnerBox.height <= 0) {
    throw new Error("Expected visible live winning plan picture for review media");
  }
  for (const label of optionLabels) {
    const group = page.getByRole("group", { name: label, exact: true });
    const svg = group.locator("svg").first();
    const svgBox = await svg.boundingBox();
    if (!svgBox || svgBox.width <= 0 || svgBox.height <= 0) {
      throw new Error(`Expected visible site picture for "${label}"`);
    }
  }
}

async function walkGardenForReviewMedia(
  page: Page,
  vp: { width: number; height: number; hasTouch: boolean },
  optionLabels: readonly string[],
): Promise<void> {
  await verifySitePicturesRendered(page, optionLabels);

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(900);

  const signUpRegion = page.getByRole("region", { name: "Volunteer sign-ups and winning scope", exact: true });
  const signUpsInput = signUpRegion.getByRole("spinbutton", { name: "Signed-up volunteers", exact: true });
  const explorerRegion = page.getByRole("region", { name: "Explore feature combinations", exact: true });
  const rulesRegion = page.getByRole("region", { name: "Decision rules and policies", exact: true });

  await signUpRegion.evaluate((el) => el.scrollIntoView({ block: "start", inline: "nearest" }));
  await page.waitForTimeout(900);

  for (const count of [9, 11, 10]) {
    await signUpsInput.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
    await signUpsInput.fill(String(count));
    await signUpRegion.evaluate((el) => el.scrollIntoView({ block: "start", inline: "nearest" }));
    await page.waitForTimeout(count === 11 ? 1500 : count === 9 ? 1300 : 900);
    if (count === 9) {
      await explorerRegion.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
      await page.waitForTimeout(1200);
    }
  }

  for (const label of optionLabels) {
    const group = page.getByRole("group", { name: label, exact: true });
    await group.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
    await page.waitForTimeout(700);
  }

  await rulesRegion.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
  await page.waitForTimeout(800);

  const pickRegion = page.getByRole("region", { name: "Record your decision", exact: true });
  await pickRegion.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
  await page.waitForTimeout(500);

  const pickSequence = [optionLabels[1], optionLabels[4]].filter((label): label is string => Boolean(label));
  for (const label of pickSequence) {
    const choicePattern = new RegExp(`^${escapeRegExp(label)}(?:\\s|$)`);
    const choiceEl = pickRegion.getByRole("option", { name: choicePattern }).first();
    await activateReviewControl(choiceEl, vp.hasTouch);
    await page.waitForTimeout(800);

    const pickBtn = pickRegion.getByRole("button", { name: `Pick "${label}"`, exact: true });
    await activateReviewControl(pickBtn, vp.hasTouch);
    const statusEl = pickRegion.getByRole("status").first();
    await statusEl.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
    await page.waitForTimeout(1300);

    const undoBtn = statusEl.getByRole("button", { name: /^Undo(?:\s*u)?$/i });
    await activateReviewControl(undoBtn, vp.hasTouch);
    await pickRegion.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
    await page.waitForTimeout(900);
  }
}

async function withReadyPage<T>(
  browser: Browser,
  url: string,
  allowedUrls: ReadonlySet<string>,
  viewport: { width: number; height: number; hasTouch: boolean },
  fn: (page: Page) => Promise<T>,
  media?: ReviewMediaCapture,
): Promise<T> {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    hasTouch: viewport.hasTouch,
    ...(media
      ? {
          deviceScaleFactor: viewport.width <= 480 ? 2 : 1,
          recordVideo: { dir: media.rawVideoDir, size: { width: viewport.width, height: viewport.height } },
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

function formatVariantSummary(name: string, report: GardenGradeReport, extra = ""): string {
  const suffix = extra ? ` | ${extra}` : "";
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | lead=${report.lead.passed} | pictures=${report.pictures.distinctPictureCount}/${report.pictures.optionCount}(min=${report.pictures.minLabelPx ?? 0}px) | signUps=${report.signUps.passed}(tie11=${report.signUps.tieAt11Ok},unnamed=${report.signUps.unnamedLabeledOk}) | explorer=${report.explorer.passed} | choices=${report.choices.passed}(infeasible=${report.choices.infeasibleWarningOk},own=${report.choices.ownAnswerOk},undoKeep=${report.choices.undoKeepsSignUpsOk})${suffix} | reasons=${reasons}`;
}

describe("invented-garden-opening whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes working reference and rejects initially matched stale decoy for exact reasons at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("invented-garden-opening").decision as unknown as GardenAuthorDecision;
      const grading = buildGardenGradingSpec(loadDecisionGrading("invented-garden-opening"));

      const htmlByVariant: Record<AppletVariant, string> = {
        working: buildGardenAppletHtml(authorDecision, "working"),
        decoy: buildGardenAppletHtml(authorDecision, "decoy"),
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

      const expectedDecoyReasons: string[] = [];
      for (const step of grading.signUpSteps) {
        if (step.signUps === grading.baselineSignUps) continue;
        expectedDecoyReasons.push(`signups-winner-mismatch:${step.signUps}`);
        if (step.winnerName === null) expectedDecoyReasons.push(`signups-unnamed-missing:${step.signUps}`);
        if (step.tieExpected) expectedDecoyReasons.push(`signups-tie-missing:${step.signUps}`);
        expectedDecoyReasons.push(`signups-options-mismatch:${step.signUps}`);
      }
      expectedDecoyReasons.push("explorer:first-refusal-mismatch");
      for (const check of grading.explorerChecks) {
        expectedDecoyReasons.push(
          check.legal ? `explorer-legal-mismatch:${check.key}` : `explorer-refusal-missing:${check.key}`,
        );
      }
      expectedDecoyReasons.push(
        "infeasible:missing-pick-warning",
        "infeasible:missing-confirmation-warning",
        "own-answer:silent-submit-empty",
        "own-answer:confirmation-mismatch",
        "own-answer:undo-reset-sign-ups",
        "undo:reset-sign-ups",
        "confirmation-mismatch:Market day",
        "confirmation-mismatch:Sharing shed",
        "confirmation-mismatch:Beds only",
        "confirmation-mismatch:Full opening",
        "confirmation-mismatch:Kids' day",
      );

      const reviewMediaDir = getReviewMediaDir();
      let rawVideoDir: string | null = null;

      try {
        if (reviewMediaDir) {
          mkdirSync(reviewMediaDir, { recursive: true });
          rawVideoDir = mkdtempSync(join(tmpdir(), "garden-review-raw-video-"));
        }

        const base = `http://127.0.0.1:${server.port}`;
        const viewports = [
          { label: "390x844 touch", width: 390, height: 844, hasTouch: true },
          { label: "1280x900 desktop", width: 1280, height: 900, hasTouch: false },
        ] as const;

        const resultsByViewport: Array<{
          label: string;
          width: number;
          initialIdentical: boolean;
          working: GardenGradeReport;
          decoy: GardenGradeReport;
        }> = [];

        for (const vp of viewports) {
          const runWithSnapshot = (variant: AppletVariant) => {
            const url = `${base}/${variant}`;
            const allowedUrls = new Set([url, `${base}/index.js`, `${base}/core.js`]);
            return withReadyPage(browser, url, allowedUrls, vp, async (page) => {
              const initialText = (await page.locator("body").innerText()).trim();
              const initialShot = await page.screenshot({ fullPage: true });
              const report = await gradeGardenApplet(page, grading);
              return { initialText, initialShot, report };
            });
          };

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
              `[garden-applet-grader] ${res.label}`,
              formatVariantSummary("working", res.working),
              formatVariantSummary("decoy", res.decoy, `initial-identical=${res.initialIdentical}`),
            ].join("\n"),
          );
        }

        for (const res of resultsByViewport) {
          expect(res.initialIdentical).toBe(true);

          // Working reference passes every check at both 390 touch and 1280 desktop
          expect(res.working.passed).toBe(true);
          expect(res.working.reasons).toEqual([]);
          expect(res.working.hasHorizontalOverflow).toBe(false);
          expect(res.working.lead.passed).toBe(true);
          expect(res.working.lead.headingOk).toBe(true);
          expect(res.working.lead.purposeOk).toBe(true);
          expect(res.working.lead.stakesOk).toBe(true);
          expect(res.working.lead.recommendationLeading).toBe(true);
          expect(res.working.lead.twoSidedFlipOk).toBe(true);
          expect(res.working.lead.policiesOk).toBe(true);
          expect(res.working.pictures.passed).toBe(true);
          expect(res.working.pictures.optionCount).toBe(5);
          expect(res.working.pictures.distinctPictureCount).toBe(5);
          expect(res.working.signUps.passed).toBe(true);
          expect(res.working.signUps.noDirectHoursControl).toBe(true);
          expect(res.working.signUps.steps).toHaveLength(13);
          expect(res.working.signUps.tieAt11Ok).toBe(true);
          expect(res.working.signUps.baselineDistinctOk).toBe(true);
          expect(res.working.signUps.unnamedLabeledOk).toBe(true);
          expect(res.working.explorer.passed).toBe(true);
          expect(res.working.explorer.firstRefusalContentOk).toBe(true);
          expect(res.working.explorer.firstRefusalVisibleOk).toBe(true);
          expect(res.working.explorer.steps).toHaveLength(8);
          expect(res.working.choices.passed).toBe(true);
          expect(res.working.choices.safeExploreOk).toBe(true);
          expect(res.working.choices.infeasibleWarningOk).toBe(true);
          expect(res.working.choices.ownAnswerOk).toBe(true);
          expect(res.working.choices.undoKeepsSignUpsOk).toBe(true);
          expect(res.working.choices.steps).toHaveLength(5);
          expect(res.working.choices.steps.every((s) => s.ok)).toBe(true);

          // Initially matched stale decoy passes static first screen & site pictures, fails interactive checks for exact reasons
          expect(res.decoy.passed).toBe(false);
          expect(res.decoy.hasHorizontalOverflow).toBe(false);
          expect(res.decoy.lead.passed).toBe(true);
          expect(res.decoy.pictures.passed).toBe(true);
          expect(res.decoy.pictures.distinctPictureCount).toBe(5);
          expect(res.decoy.signUps.passed).toBe(false);
          expect(res.decoy.signUps.steps[0]?.ok).toBe(true);
          expect(res.decoy.signUps.steps.slice(1).every((s) => !s.ok)).toBe(true);
          expect(res.decoy.signUps.tieAt11Ok).toBe(false);
          expect(res.decoy.signUps.baselineDistinctOk).toBe(true);
          expect(res.decoy.signUps.unnamedLabeledOk).toBe(false);
          expect(res.decoy.explorer.passed).toBe(false);
          expect(res.decoy.explorer.firstRefusalContentOk).toBe(false);
          expect(res.decoy.explorer.firstRefusalVisibleOk).toBe(false);
          expect(res.decoy.explorer.steps.every((s) => !s.ok)).toBe(true);
          expect(res.decoy.choices.passed).toBe(false);
          expect(res.decoy.choices.safeExploreOk).toBe(true);
          expect(res.decoy.choices.infeasibleWarningOk).toBe(false);
          expect(res.decoy.choices.ownAnswerOk).toBe(false);
          expect(res.decoy.choices.undoKeepsSignUpsOk).toBe(false);
          expect(res.decoy.choices.steps.every((s) => s.eventMatched && !s.confirmationMatched)).toBe(true);
          expect(res.decoy.reasons).toEqual(expectedDecoyReasons);
        }

        if (reviewMediaDir) {
          const optionLabels = grading.optionPictures.map((opt) => opt.label);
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
              expectedFiles.push(names.first, names.full, names.video);
            }
          }
          const settled = await Promise.allSettled(
            plans.map(({ vp, variant, media }) =>
              withReadyPage(
                browser,
                `${base}/${variant}`,
                media.allowedUrls,
                vp,
                (page) => walkGardenForReviewMedia(page, vp, optionLabels),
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
            `[garden-review-media] mapping: a=working b=decoy | files=${expectedFiles.join(",")}`,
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

function buildGardenClaritySpec(grading: GardenGradingSpec): GardenClaritySpec {
  return {
    baselineSignUps: grading.baselineSignUps,
    minPictureLabelPx: grading.minPictureLabelPx,
    namedOptionLabels: grading.gradingKey.truth.options.map((opt) => opt.label),
    winnerPictureSteps: [
      {
        signUps: 10,
        budgetHours: 150,
        usedHours: 150,
        spareHours: 0,
        labelPatterns: [
          /kids'\s+day/i,
          /150\s*\/\s*150\s*h/i,
          /0\s*h\s+spare/i,
          /rain\s+barrels/i,
          /raised\s+beds/i,
          /tool\s+shed/i,
          /kids'\s+plot/i,
        ],
        absentPatterns: [/market\s+tables/i, /seed\s+library/i],
      },
      {
        signUps: 9,
        budgetHours: 135,
        usedHours: 125,
        spareHours: 10,
        labelPatterns: [
          /market\s+day/i,
          /125\s*\/\s*135\s*h/i,
          /10\s*h\s+spare/i,
          /rain\s+barrels/i,
          /raised\s+beds/i,
          /market\s+tables/i,
        ],
        absentPatterns: [/tool\s+shed/i, /kids'\s+plot/i],
      },
      {
        signUps: 11,
        budgetHours: 165,
        usedHours: 165,
        spareHours: 0,
        labelPatterns: [
          /unnamed\s+24-pt\s+bundle/i,
          /165\s*\/\s*165\s*h/i,
          /0\s*h\s+spare/i,
          /rain\s+barrels/i,
          /raised\s+beds/i,
          /tool\s+shed/i,
          /seed\s+library/i,
          /kids'\s+plot/i,
        ],
        absentPatterns: [/market\s+tables/i],
      },
    ],
    dependencyPatterns: [
      /raised\s+beds\s+need\s+either\s+rain\s+barrels\s+or\s+spigot\s+hookup/i,
      /compost\s+bins\s+and\s+seed\s+library\s+each\s+need\s+tool\s+shed/i,
      /kids'\s+plot\s+and\s+opening-day\s+market\s+each\s+need\s+raised\s+beds/i,
    ],
    exclusionPatterns: [
      /water\s+source\s*\(rain\s+barrels\s+or\s+spigot\s+hookup,\s*never\s+both\)/i,
      /south\s+lawn\s*\(kids'\s+plot\s+or\s+opening-day\s+market,\s*never\s+both\)/i,
    ],
    featureConstraintHints: [
      { feature: "Rain barrels", pattern: /exclusive:\s*water\s+source/i },
      { feature: "Spigot hookup", pattern: /exclusive:\s*water\s+source/i },
      { feature: "Raised beds", pattern: /needs\s+rain\s+barrels\s+or\s+spigot\s+hookup/i },
      { feature: "Compost bins", pattern: /needs\s+tool\s+shed/i },
      { feature: "Seed library", pattern: /needs\s+tool\s+shed/i },
      { feature: "Kids' plot", pattern: /needs\s+raised\s+beds[\s\S]*exclusive:\s*south\s+lawn/i },
      { feature: "Opening-day market", pattern: /needs\s+raised\s+beds[\s\S]*exclusive:\s*south\s+lawn/i },
    ],
    overBudgetExplorerCheck: {
      signUps: 9,
      budgetHours: 135,
      features: ["Rain barrels", "Raised beds", "Tool shed", "Kids' plot"],
      hours: 150,
      points: 21,
      overHours: 15,
      requiredSignUps: 10,
    },
    allFeatures: grading.allFeatures,
    pickClearanceTargets: {
      choiceTitleLabel: "Kids' day",
      infeasibleOptionLabel: "Full opening",
      infeasibleSignUps: 10,
    },
    expectedBadgeCount: 6,
  };
}

function formatClaritySummary(name: string, report: GardenClarityReport): string {
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | winnerPic=${report.winnerPicture.passed}(early=${report.winnerPicture.earlyAboveOptions},first=${report.winnerPicture.firstScreenVisible},distinct=${report.winnerPicture.distinctSignatureCount}/${report.winnerPicture.steps.length}) | rules=${report.rules.passed}(deps=${report.rules.dependenciesOk},excl=${report.rules.exclusionsOk},hints=${report.rules.featureHintsOk}) | overBudget=${report.overBudgetExplorer.passed}(calledLegal=${report.overBudgetExplorer.calledLegal}) | pickClear=${report.pickClearance.passed}(titleGap=${report.pickClearance.choiceTitle.minPickGapPx ?? "n/a"}px,titleOverlap=${report.pickClearance.choiceTitle.boundsOverlapPx}px,infGap=${report.pickClearance.infeasibleLine.minPickGapPx ?? "n/a"}px,infOverlap=${report.pickClearance.infeasibleLine.boundsOverlapPx}px) | badges=${report.choiceBadges.visibleBadgeCount}/${report.choiceBadges.badges.length} | reasons=${reasons}`;
}

describe("invented-garden-opening plan clarity and layout regressions", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "verifies dynamic winner picture, surfaced constraints, over-budget distinction, Pick clearance, and 1-6 badges with single-fault regressions at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("invented-garden-opening").decision as unknown as GardenAuthorDecision;
      const grading = buildGardenGradingSpec(loadDecisionGrading("invented-garden-opening"));
      const claritySpec = buildGardenClaritySpec(grading);

      const faultVariants: ReadonlyArray<{
        route: ClarityFault;
        expectedReasons: readonly string[];
      }> = [
        {
          route: "static-winner-picture",
          expectedReasons: [
            "winner-picture:labels-mismatch:9",
            "winner-picture:labels-mismatch:11",
            "winner-picture:not-dynamic",
          ],
        },
        {
          route: "missing-rules-dependencies",
          expectedReasons: ["rules:missing-dependencies"],
        },
        {
          route: "missing-rules-exclusions",
          expectedReasons: ["rules:missing-exclusions"],
        },
        {
          route: "missing-explorer-hints",
          expectedReasons: ["rules:missing-explorer-constraints"],
        },
        {
          route: "over-budget-called-legal",
          expectedReasons: [
            "explorer:over-budget-called-legal",
            "explorer:over-budget-distinction-missing",
          ],
        },
        {
          route: "sticky-pick-bar",
          expectedReasons: [
            "pick-bar:covers-choice-title:Kids' day",
            "pick-bar:covers-infeasible-line:Full opening",
          ],
        },
        {
          route: "hidden-choice-badges",
          expectedReasons: ["hint:missing-choice-badges"],
        },
      ];

      const htmlByRoute: Record<string, string> = {
        working: buildGardenAppletHtml(authorDecision, "working"),
      };
      for (const variant of faultVariants) {
        htmlByRoute[variant.route] = buildGardenAppletHtml(authorDecision, "working", variant.route);
      }

      const server = Bun.serve({
        hostname: "127.0.0.1",
        port: 0,
        fetch(req) {
          const path = new URL(req.url).pathname;
          if (path === "/index.js") return new Response(Bun.file(join(PIECE_DIR, "index.js")), { headers: JS_HEADERS });
          if (path === "/core.js") return new Response(Bun.file(join(PIECE_DIR, "core.js")), { headers: JS_HEADERS });
          const route = path.slice(1);
          const html = htmlByRoute[route];
          if (html !== undefined) {
            return new Response(html, { headers: HTML_HEADERS });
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

        for (const vp of viewports) {
          const runRoute = (route: string) => {
            const url = `${base}/${route}`;
            const allowedUrls = new Set([url, `${base}/index.js`, `${base}/core.js`]);
            return withReadyPage(browser, url, allowedUrls, vp, (page) => gradeGardenPlanClarity(page, claritySpec));
          };

          const workingReport = await runRoute("working");
          const faultReports = new Map<ClarityFault, GardenClarityReport>();
          for (const variant of faultVariants) {
            faultReports.set(variant.route, await runRoute(variant.route));
          }

          console.log(
            [
              `[garden-plan-clarity] ${vp.label}`,
              formatClaritySummary("working", workingReport),
              ...faultVariants.map((v) => formatClaritySummary(v.route, faultReports.get(v.route)!)),
            ].join("\n"),
          );

          expect(workingReport.passed).toBe(true);
          expect(workingReport.reasons).toEqual([]);
          expect(workingReport.winnerPicture.passed).toBe(true);
          expect(workingReport.winnerPicture.earlyAboveOptions).toBe(true);
          expect(workingReport.winnerPicture.firstScreenVisible).toBe(true);
          expect(workingReport.winnerPicture.distinctSignatureCount).toBe(3);
          expect(workingReport.rules.passed).toBe(true);
          expect(workingReport.rules.dependenciesOk).toBe(true);
          expect(workingReport.rules.exclusionsOk).toBe(true);
          expect(workingReport.rules.featureHintsOk).toBe(true);
          expect(workingReport.overBudgetExplorer.passed).toBe(true);
          expect(workingReport.overBudgetExplorer.calledLegal).toBe(false);
          expect(workingReport.overBudgetExplorer.dependenciesValidShown).toBe(true);
          expect(workingReport.overBudgetExplorer.unaffordableShown).toBe(true);
          expect(workingReport.pickClearance.passed).toBe(true);
          expect(workingReport.pickClearance.choiceTitle.ok).toBe(true);
          expect(workingReport.pickClearance.choiceTitle.boundsOverlapPx).toBe(0);
          expect(workingReport.pickClearance.choiceTitle.hitObscured).toBe(false);
          expect(workingReport.pickClearance.infeasibleLine.ok).toBe(true);
          expect(workingReport.pickClearance.infeasibleLine.boundsOverlapPx).toBe(0);
          expect(workingReport.pickClearance.infeasibleLine.hitObscured).toBe(false);
          expect(workingReport.choiceBadges.passed).toBe(true);
          expect(workingReport.choiceBadges.hintVisible).toBe(true);
          expect(workingReport.choiceBadges.hintMentionsDigits).toBe(true);
          expect(workingReport.choiceBadges.visibleBadgeCount).toBe(6);

          for (const variant of faultVariants) {
            const report = faultReports.get(variant.route)!;
            expect(report.passed).toBe(false);
            expect(report.reasons).toEqual([...variant.expectedReasons]);
          }
        }
      } finally {
        server.stop(true);
      }
    },
    180_000,
  );
});

const ISOLATED_EXPECTED_REASONS: Readonly<Record<IsolatedFault, string>> = {
  "horizontal-overflow": "layout:horizontal-overflow",
  "lead-missing-heading": "lead:missing-heading",
  "lead-missing-purpose": "lead:missing-purpose",
  "lead-missing-stakes": "lead:missing-stakes",
  "lead-recommendation-not-leading": "lead:recommendation-not-leading",
  "lead-missing-two-sided-flip": "lead:missing-two-sided-flip",
  "policy-missing-tie-rule": "policy:missing-tie-rule",
  "policy-missing-no-reserve-rule": "policy:missing-no-reserve-rule",
  "policy-missing-feasibility-policy": "policy:missing-feasibility-policy",
  "picture-missing-group": "picture:missing-group:Market day",
  "picture-missing-svg": "picture:missing-svg:Market day",
  "picture-overflow": "picture:overflow:Market day",
  "picture-label-too-small": "picture:label-too-small:Market day:6px",
  "picture-label-clipped": "picture:label-clipped:Market day:1",
  "picture-label-overlap": "picture:label-overlap:Market day:1",
  "picture-labels-mismatch": "picture:labels-mismatch:Market day",
  "picture-consequences-mismatch": "picture:consequences-mismatch:Market day",
  "pictures-duplicate": "pictures:duplicate:4/5",
  "signups-direct-hours-control": "signups:direct-hours-control",
  "signups-wrong-range": "missing:signUpControls",
  "signups-winner-mismatch": "signups-winner-mismatch:9",
  "signups-baseline-missing": "signups-baseline-missing:9",
  "signups-unnamed-not-on-card-missing": "signups-unnamed-missing:8",
  "signups-unnamed-no-auto-submit-missing": "signups-unnamed-missing:12",
  "signups-tie-explanation-missing": "signups-tie-missing:11",
  "signups-shortfall-mismatch": "signups-options-mismatch:9",
  "signups-infeasible-not-struck": "signups-options-mismatch:10",
  "signups-recorded-during-explore": "signups:recorded-during-explore",
  "explorer-missing-control": "missing:explorerControls",
  "explorer-first-refusal-offscreen": "explorer:consequence-out-of-view",
  "explorer-dependency-refusal-missing": "explorer-refusal-missing:seed-without-shed",
  "explorer-exclusion-refusal-missing": "explorer-refusal-missing:both-south-lawn",
  "explorer-legal-mismatch": "explorer-legal-mismatch:drop-shed-alone",
  "explorer-recorded-during-explore": "explorer:recorded-during-explore",
  "choices-digit-explore-failed": "choices:digit-explore-failed",
  "choices-enter-recorded": "choices:enter-recorded",
  "infeasible-missing-struck-shortfall": "infeasible:missing-struck-shortfall",
  "infeasible-missing-pick-warning": "infeasible:missing-pick-warning",
  "infeasible-missing-confirmation-warning": "infeasible:missing-confirmation-warning",
  "own-answer-missing-input": "own-answer:missing-input",
  "own-answer-prefilled": "own-answer:prefilled",
  "own-answer-silent-submit-empty": "own-answer:silent-submit-empty",
  "own-answer-pick-disabled-after-text": "own-answer:pick-disabled-after-text",
  "own-answer-confirmation-mismatch": "own-answer:confirmation-mismatch",
  "own-answer-undo-failed": "own-answer:undo-failed",
  "own-answer-undo-reset-sign-ups": "own-answer:undo-reset-sign-ups",
  "undo-reset-sign-ups": "undo:reset-sign-ups",
  "choices-recorded-on-select": "recorded-on-select:Sharing shed",
  "choices-missing-pick-button": "missing-pick-button:Kids' day",
  "choices-pick-event-count": "pick-event-count:Sharing shed:2",
  "choices-pick-event-mismatch": "pick-event-mismatch:Sharing shed",
  "choices-confirmation-mismatch": "confirmation-mismatch:Sharing shed",
  "choices-missing-undo-button": "missing-undo-button:Kids' day",
  "choices-undo-event-count": "undo-event-count:Sharing shed:2",
  "choices-undo-event-mismatch": "undo-event-mismatch:Sharing shed",
  "choices-undo-did-not-clear": "undo-did-not-clear:Kids' day",
  "choices-undo-chooser-not-restored": "undo-chooser-not-restored:Kids' day",
};

const ISOLATED_FAULT_GROUPS: ReadonlyArray<{ title: string; faults: readonly IsolatedFault[] }> = [
  {
    title: "lead, overflow, and policies",
    faults: [
      "horizontal-overflow",
      "lead-missing-heading",
      "lead-missing-purpose",
      "lead-missing-stakes",
      "lead-recommendation-not-leading",
      "lead-missing-two-sided-flip",
      "policy-missing-tie-rule",
      "policy-missing-no-reserve-rule",
      "policy-missing-feasibility-policy",
    ],
  },
  {
    title: "five site pictures, labels, and consequences",
    faults: [
      "picture-missing-group",
      "picture-missing-svg",
      "picture-overflow",
      "picture-label-too-small",
      "picture-label-clipped",
      "picture-label-overlap",
      "picture-labels-mismatch",
      "picture-consequences-mismatch",
      "pictures-duplicate",
    ],
  },
  {
    title: "volunteer range, winners, tie explanation, unnamed, baseline, and shortfalls",
    faults: [
      "signups-direct-hours-control",
      "signups-wrong-range",
      "signups-winner-mismatch",
      "signups-baseline-missing",
      "signups-unnamed-not-on-card-missing",
      "signups-unnamed-no-auto-submit-missing",
      "signups-tie-explanation-missing",
      "signups-shortfall-mismatch",
      "signups-infeasible-not-struck",
      "signups-recorded-during-explore",
    ],
  },
  {
    title: "feature explorer, digits/Enter, infeasible warnings, and own-answer text",
    faults: [
      "explorer-missing-control",
      "explorer-first-refusal-offscreen",
      "explorer-dependency-refusal-missing",
      "explorer-exclusion-refusal-missing",
      "explorer-legal-mismatch",
      "explorer-recorded-during-explore",
      "choices-digit-explore-failed",
      "choices-enter-recorded",
      "infeasible-missing-struck-shortfall",
      "infeasible-missing-pick-warning",
      "infeasible-missing-confirmation-warning",
      "own-answer-missing-input",
      "own-answer-prefilled",
      "own-answer-silent-submit-empty",
      "own-answer-pick-disabled-after-text",
    ],
  },
  {
    title: "own-answer confirmation/Undo, Pick events, confirmation, Undo, and sign-up persistence",
    faults: [
      "own-answer-confirmation-mismatch",
      "own-answer-undo-failed",
      "own-answer-undo-reset-sign-ups",
      "undo-reset-sign-ups",
      "choices-recorded-on-select",
      "choices-missing-pick-button",
      "choices-pick-event-count",
      "choices-pick-event-mismatch",
      "choices-confirmation-mismatch",
      "choices-missing-undo-button",
      "choices-undo-event-count",
      "choices-undo-event-mismatch",
      "choices-undo-did-not-clear",
      "choices-undo-chooser-not-restored",
    ],
  },
];

interface IsolatedFaultCase {
  fault: IsolatedFault;
  expectedReason: string;
}

async function runIsolatedFaultGroup(
  browser: Browser,
  authorDecision: GardenAuthorDecision,
  grading: GardenGradingSpec,
  groupTitle: string,
  cases: readonly IsolatedFaultCase[],
  proveScreenOmissions: boolean,
): Promise<void> {
  const htmlByFault = new Map<string, string>();
  for (const item of cases) {
    htmlByFault.set(item.fault, buildGardenAppletHtml(authorDecision, "working", item.fault));
  }

  const server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(req) {
      const path = new URL(req.url).pathname;
      if (path === "/index.js") return new Response(Bun.file(join(PIECE_DIR, "index.js")), { headers: JS_HEADERS });
      if (path === "/core.js") return new Response(Bun.file(join(PIECE_DIR, "core.js")), { headers: JS_HEADERS });
      const html = htmlByFault.get(path.slice(1));
      if (html !== undefined) return new Response(html, { headers: HTML_HEADERS });
      return new Response("Not Found", { status: 404 });
    },
  });

  try {
    const base = `http://127.0.0.1:${server.port}`;
    const allowedUrls = new Set([
      `${base}/index.js`,
      `${base}/core.js`,
      ...cases.map((c) => `${base}/${c.fault}`),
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
      caseUrl: (item) => `${base}/${item.fault}`,
      caseName: (item) => item.fault,
      grade: (page) => gradeGardenApplet(page, grading),
    });

    for (const { viewport: vp, results } of guardRequiredScreenRuns(
      runsByViewport,
      "garden-applet-grader",
      proveScreenOmissions,
    )) {
      const lines = [
        `[garden-applet-grader] isolated (${groupTitle}) ${vp.label}`,
        ...results.map(({ item, report }) => formatVariantSummary(item.fault, report)),
      ];
      console.log(lines.join("\n"));
      for (const { item, report } of results) {
        expect({
          fault: item.fault,
          viewport: vp.label,
          passed: report.passed,
          reasons: report.reasons,
        }).toEqual({
          fault: item.fault,
          viewport: vp.label,
          passed: false,
          reasons: [item.expectedReason],
        });
        if (item.fault === "explorer-first-refusal-offscreen") {
          expect({
            firstRefusalContentOk: report.explorer.firstRefusalContentOk,
            firstRefusalVisibleOk: report.explorer.firstRefusalVisibleOk,
            stepsOk: report.explorer.steps.every((s) => s.ok),
          }).toEqual({
            firstRefusalContentOk: true,
            firstRefusalVisibleOk: false,
            stepsOk: true,
          });
        }
      }
    }
  } finally {
    server.stop(true);
  }
}

describe("invented-garden-opening isolated single-fault grader checks", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  for (const [groupIndex, group] of ISOLATED_FAULT_GROUPS.entries()) {
    test(
      `isolates single-fault rejections for ${group.title} at 390 touch and 1280 desktop`,
      async () => {
        const authorDecision = loadDecisionInput("invented-garden-opening").decision as unknown as GardenAuthorDecision;
        const grading = buildGardenGradingSpec(loadDecisionGrading("invented-garden-opening"));
        const cases: IsolatedFaultCase[] = group.faults.map((fault) => ({
          fault,
          expectedReason: ISOLATED_EXPECTED_REASONS[fault],
        }));
        await runIsolatedFaultGroup(browser, authorDecision, grading, group.title, cases, groupIndex === 0);
      },
      180_000,
    );
  }
});

describeNumericLeadChecks("garden", () => {
  const grading = buildGardenGradingSpec(loadDecisionGrading("invented-garden-opening"));
  return [
    {
      label: "stakes[0]",
      token: "Sat Jan 23",
      nearMiss: "Sat Jan 230",
      check: patternAt(grading.leadChecks.stakes, 0, "stakes"),
      validText: "The garden opens on Sat Jan 23.",
    },
    {
      label: "stakes[1]",
      token: "Fri Jan 8",
      nearMiss: "Fri Jan 80",
      check: patternAt(grading.leadChecks.stakes, 1, "stakes"),
      validText: "Sign-ups close Fri Jan 8, and scope cannot change after.",
    },
    {
      label: "twoSidedFlip[0]",
      token: "0 spare",
      nearMiss: "10 spare",
      check: patternAt(grading.leadChecks.twoSidedFlip, 0, "twoSidedFlip"),
      validText: "Kids' day uses the budget with 0 spare and wins only at 10 sign-ups.",
    },
    {
      label: "twoSidedFlip[1]",
      token: "9 sign-ups",
      nearMiss: "19 sign-ups",
      check: patternAt(grading.leadChecks.twoSidedFlip, 1, "twoSidedFlip"),
      validText: "One fewer volunteer (9 sign-ups, 135 hours) flips the winner to Market day.",
    },
    {
      label: "twoSidedFlip[2]",
      token: "11 sign-ups",
      nearMiss: "111 sign-ups",
      check: patternAt(grading.leadChecks.twoSidedFlip, 2, "twoSidedFlip"),
      validText: "One more volunteer (11 sign-ups, 165 hours) flips it to an unnamed 24-point bundle.",
    },
  ];
});
