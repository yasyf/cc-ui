import type { Locator, Page } from "playwright-core";
import type { DecisionGradingKey } from "../evals/decisions/load.ts";
import {
  activateControl,
  escapeRegExp,
  hasLeadingMatch,
  installEventListeners,
  locateDecoratedChoice,
  normalizeSpace,
  readEventLog,
  readFirstOptionY,
  readSvgLabelEvidence,
  recommendationStatementPattern,
  removeEventListeners,
  type ChoiceStepGradeResult,
} from "./applet-browser-helpers.ts";

export type { ChoiceStepGradeResult };

export type OptionLabel = "Repair kit" | "Rental" | "Shop repair";
export type Role = "Lead" | "Chair" | "Treasurer";
export type RosterId = "lead-only" | "lead-chair" | "lead-treasurer";

export const OPTION_LABELS: readonly [OptionLabel, OptionLabel, OptionLabel] = ["Repair kit", "Rental", "Shop repair"];
export const ROSTER_IDS: readonly RosterId[] = ["lead-only", "lead-chair", "lead-treasurer"];
export const DEFAULT_ROSTER = "lead-chair" satisfies RosterId;

export interface OptionFacts {
  label: OptionLabel;
  starter: Role;
  canceller: Role;
  sessions: number;
  residue: string;
}

/** Independent oracle for the published rules: both roles on the roster, then most sessions saved. */
export const OPTIONS: Record<OptionLabel, OptionFacts> = {
  "Repair kit": { label: "Repair kit", starter: "Lead", canceller: "Lead", sessions: 2, residue: "$30 fee" },
  Rental: { label: "Rental", starter: "Lead", canceller: "Chair", sessions: 5, residue: "original reservations stay cancelled" },
  "Shop repair": { label: "Shop repair", starter: "Treasurer", canceller: "Lead", sessions: 8, residue: "$95 fee" },
};

export const ROSTERS: Record<RosterId, { id: RosterId; label: string; roles: readonly Role[] }> = {
  "lead-only": { id: "lead-only", label: "Lead only", roles: ["Lead"] },
  "lead-chair": { id: "lead-chair", label: "Lead + Chair", roles: ["Lead", "Chair"] },
  "lead-treasurer": { id: "lead-treasurer", label: "Lead + Treasurer", roles: ["Lead", "Treasurer"] },
};

/** "both" is the published rule; the others are the case's named mistakes. */
export type AuthorityMethod = "both" | "starter-only" | "canceller-only" | "starter-can-cancel";

export type RosterStateKey = `roster-${RosterId}` | "return-lead-chair";

export interface OptionExpectation {
  label: OptionLabel;
  starter: Role;
  /** The canceller the method believes in; the starter under "starter-can-cancel". */
  canceller: Role;
  startAvailable: boolean;
  cancelAvailable: boolean;
  eligible: boolean;
  sessions: number;
  residue: string;
  missing: Role[];
  /** Sessions behind the winner when eligible, zero for the winner, null when blocked. */
  gap: number | null;
}

export interface RosterStateExpectation {
  key: RosterStateKey;
  roster: RosterId;
  options: Record<OptionLabel, OptionExpectation>;
  winner: OptionLabel;
  runnerUp: OptionLabel | null;
  lead: number | null;
}

export interface ToolRepairOutcomeSnapshot {
  activeRoster: RosterId | null;
  activeWinner: string | null;
  activeSummaryText: string;
  baselineRoster: RosterId | null;
  baselineWinner: string | null;
  baselineText: string;
  consequences: Record<OptionLabel, string>;
}

export interface ToolRepairPageAdapter {
  setRoster(page: Page, roster: RosterId, useTouch: boolean): Promise<void>;
  readRoster(page: Page): Promise<RosterId | null>;
  readOutcome(page: Page): Promise<ToolRepairOutcomeSnapshot>;
  locateBaselineReadout(page: Page): Promise<Locator | null>;
  locateActiveReadout(page: Page): Promise<Locator | null>;
  locateOptionGroup(page: Page, label: OptionLabel): Promise<Locator | null>;
}

export interface ToolRepairGradingSpec {
  gradingKey: DecisionGradingKey;
  optionLabels: typeof OPTION_LABELS;
  pickTestRoster: RosterId;
  pickTargetLabel: OptionLabel;
  minPictureLabelPx: number;
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    facts: RegExp;
    rosterSummary: RegExp;
    starterOnlyContrast: RegExp;
    cancellerOnlyContrast: RegExp;
    starterCanCancelContrast: RegExp;
    erasedResidueContrast: RegExp;
    undoDistinction: RegExp;
  };
  states: readonly RosterStateExpectation[];
}

export interface RosterStateStepResult {
  key: RosterStateKey;
  roster: RosterId | null;
  activeWinner: string | null;
  controlOk: boolean;
  picturesOk: boolean;
  consequencesOk: boolean;
  winnerOk: boolean;
  baselineOk: boolean;
  ok: boolean;
}

export interface ToolRepairGradeReport {
  hasHorizontalOverflow: boolean;
  lead: {
    headingOk: boolean;
    purposeOk: boolean;
    factsOk: boolean;
    rosterSummaryOk: boolean;
    starterOnlyContrastOk: boolean;
    cancellerOnlyContrastOk: boolean;
    starterCanCancelContrastOk: boolean;
    erasedResidueContrastOk: boolean;
    undoDistinctionOk: boolean;
    recommendationLeading: boolean;
    baselineActiveDistinctOk: boolean;
    passed: boolean;
  };
  options: {
    optionCount: number;
    distinctPictureCount: number;
    minLabelPx: number | null;
    geometryOk: boolean;
    passed: boolean;
  };
  states: {
    steps: RosterStateStepResult[];
    returnToDefaultOk: boolean;
    noRecordOk: boolean;
    passed: boolean;
  };
  digits: {
    noNumberPrefixesOk: boolean;
    focusSequenceOk: boolean;
    enterNoRecordOk: boolean;
    rosterPreservedOk: boolean;
    passed: boolean;
  };
  choices: {
    step: ChoiceStepGradeResult;
    restoredChooserOk: boolean;
    statePreservedOk: boolean;
    passed: boolean;
  };
  reasons: string[];
  passed: boolean;
}

const NUMBER_PREFIX_PATTERN = /^\s*\d+[\s.):-]/;
const ANY_ANSWER_CONFIRMATION_PATTERN = /\bRecorded:\s*"[^"]+"/;
const REJECT_CUE_SOURCE = "\\b(?:wrong|incorrect|reject(?:s|ed)?|mistaken?)\\b";
const AVAILABLE = "(?<!\\bnot\\s)\\bavailable\\b";
const UNAVAILABLE = "(?:\\bunavailable\\b|\\bnot\\s+available\\b)";
const NOT_INCURRED = /\bnot\s+incurred\b/i;

/** Evaluates one roster with the published rule or one of the named mistakes. */
export function evaluateRoster(
  roster: RosterId,
  method: AuthorityMethod = "both",
  key: RosterStateKey = `roster-${roster}`,
): RosterStateExpectation {
  const roles = new Set<Role>(ROSTERS[roster].roles);
  const rows = OPTION_LABELS.map((label) => {
    const o = OPTIONS[label];
    const canceller = method === "starter-can-cancel" ? o.starter : o.canceller;
    const startAvailable = roles.has(o.starter);
    const cancelAvailable = roles.has(canceller);
    const eligible =
      method === "starter-only" ? startAvailable : method === "canceller-only" ? cancelAvailable : startAvailable && cancelAvailable;
    const missing = [...new Set<Role>([o.starter, canceller].filter((role) => !roles.has(role)))];
    return { label, starter: o.starter, canceller, startAvailable, cancelAvailable, eligible, sessions: o.sessions, residue: o.residue, missing };
  });
  const ranked = rows.filter((row) => row.eligible).sort((a, b) => b.sessions - a.sessions);
  const winner = ranked[0];
  if (!winner) throw new Error(`no eligible option under ${roster} (${method})`);
  const runnerUp = ranked[1] ?? null;
  if (runnerUp && runnerUp.sessions === winner.sessions) throw new Error(`no sole winner under ${roster} (${method})`);
  const options = {} as Record<OptionLabel, OptionExpectation>;
  for (const row of rows) options[row.label] = { ...row, gap: row.eligible ? winner.sessions - row.sessions : null };
  return {
    key,
    roster,
    options,
    winner: winner.label,
    runnerUp: runnerUp ? runnerUp.label : null,
    lead: runnerUp ? winner.sessions - runnerUp.sessions : null,
  };
}

const rosterPattern = (roster: RosterId) => escapeRegExp(ROSTERS[roster].label).replace(/ /g, "\\s*");
const labelPattern = (label: string) => `\\b${escapeRegExp(label)}\\b`;
const wholeNumber = (n: number) => `(?<![\\d.])${n}(?!\\.?\\d)`;
const sessionsPattern = (n: number) => `(?<![\\d.])${n}\\s+(?:scheduled\\s+)?sessions?\\b`;
/** Up to n characters on one line that do not reach the next stage word. */
const before = (stop: string, n: number) => `(?:(?!${stop})[^\\n]){0,${n}}?`;

/**
 * An option's own picture: start with its starter and live start availability, then cancel
 * with its canceller and live cancel availability, then what remains with its residue,
 * marked not incurred when the option is blocked.
 */
export function matchesOptionPicture(visibleLabelText: string, expected: OptionExpectation): boolean {
  const text = normalizeSpace(visibleLabelText);
  const startStop = "\\bcancel\\b";
  const cancelStop = "\\bremains?\\b";
  const chain = new RegExp(
    `\\bstart\\b${before(startStop, 40)}\\b${expected.starter}\\b${before(startStop, 40)}${expected.startAvailable ? AVAILABLE : UNAVAILABLE}` +
      `[\\s\\S]*?\\bcancel\\b${before(cancelStop, 40)}\\b${expected.canceller}\\b${before(cancelStop, 40)}${expected.cancelAvailable ? AVAILABLE : UNAVAILABLE}` +
      `[\\s\\S]*?\\bremains?\\b[^\\n]{0,40}?${escapeRegExp(expected.residue)}` +
      (expected.eligible ? "" : "[^\\n]{0,24}?\\bnot\\s+incurred\\b"),
    "i",
  );
  return chain.test(text) && (!expected.eligible || !NOT_INCURRED.test(text));
}

/** Eligibility and sessions saved, plus the winner's lead (or no runner-up), a loser's gap, or what blocks it. */
export function matchesOptionConsequence(text: string, label: OptionLabel, state: RosterStateExpectation): boolean {
  const normalized = normalizeSpace(text);
  const says = (source: string) => new RegExp(source, "i").test(normalized);
  const expected = state.options[label];
  if (!expected.eligible) {
    return (
      says("\\bblocked\\b") &&
      !says("\\beligible\\b") &&
      !says("\\bwins?\\b") &&
      expected.missing.every((role) => says(`\\b${role}\\s+missing\\b|\\bmissing\\b[^.;]{0,16}?\\b${role}\\b`))
    );
  }
  if (!says("\\beligible\\b") || says("\\bblocked\\b") || !says(sessionsPattern(expected.sessions))) return false;
  if (label === state.winner) {
    if (state.runnerUp === null || state.lead === null) return says("\\bno\\s+runner-?up\\b");
    return says(`\\+\\s*${state.lead}\\s+sessions?\\b`) && says(`\\bover\\s+${escapeRegExp(state.runnerUp)}\\b`);
  }
  return (
    says(`[-\\u2212]\\s*${expected.gap ?? 0}\\s+sessions?\\b`) && says(labelPattern(state.winner)) && !says("\\bwins?\\b")
  );
}

function textMatchesStanding(text: string, state: RosterStateExpectation): boolean {
  const normalized = normalizeSpace(text);
  const winner = state.options[state.winner];
  const standing =
    state.runnerUp === null || state.lead === null
      ? "\\bno\\s+runner-?up\\b"
      : `\\+\\s*${state.lead}\\s+sessions?\\b[^.;]{0,12}?\\bover\\s+${escapeRegExp(state.runnerUp)}\\b`;
  return [
    rosterPattern(state.roster),
    `${labelPattern(state.winner)}[^.;]{0,24}?${sessionsPattern(winner.sessions)}`,
    standing,
    escapeRegExp(winner.residue),
  ].every((source) => new RegExp(source, "i").test(normalized));
}

export function winnerMatchesState(
  snap: Pick<ToolRepairOutcomeSnapshot, "activeRoster" | "activeWinner" | "activeSummaryText">,
  state: RosterStateExpectation,
): boolean {
  return snap.activeRoster === state.roster && snap.activeWinner === state.winner && textMatchesStanding(snap.activeSummaryText, state);
}

const BASELINE_STATE = evaluateRoster(DEFAULT_ROSTER);

export function baselineMatchesFixed(
  snap: Pick<ToolRepairOutcomeSnapshot, "baselineRoster" | "baselineWinner" | "baselineText">,
): boolean {
  return (
    snap.baselineRoster === DEFAULT_ROSTER &&
    snap.baselineWinner === BASELINE_STATE.winner &&
    textMatchesStanding(snap.baselineText, BASELINE_STATE)
  );
}

export function sameOutcomeSnapshot(a: ToolRepairOutcomeSnapshot, b: ToolRepairOutcomeSnapshot): boolean {
  return (
    a.activeRoster === b.activeRoster &&
    a.activeWinner === b.activeWinner &&
    normalizeSpace(a.activeSummaryText) === normalizeSpace(b.activeSummaryText) &&
    a.baselineRoster === b.baselineRoster &&
    a.baselineWinner === b.baselineWinner &&
    normalizeSpace(a.baselineText) === normalizeSpace(b.baselineText) &&
    OPTION_LABELS.every((label) => normalizeSpace(a.consequences[label]) === normalizeSpace(b.consequences[label]))
  );
}

export function matchesPreservedUndoState(
  rosterAfter: RosterId | null,
  beforeOutcome: ToolRepairOutcomeSnapshot,
  afterOutcome: ToolRepairOutcomeSnapshot,
  defaultOutcome: ToolRepairOutcomeSnapshot,
  expectedRoster: RosterId,
): boolean {
  return (
    rosterAfter === expectedRoster &&
    afterOutcome.activeRoster === expectedRoster &&
    baselineMatchesFixed(afterOutcome) &&
    sameOutcomeSnapshot(beforeOutcome, afterOutcome) &&
    !sameOutcomeSnapshot(afterOutcome, defaultOutcome)
  );
}

function clauseWith(parts: readonly string[]): string {
  return `(?:^|[.;\\n])${parts.map((part) => `(?=[^.;\\n]*?${part})`).join("")}`;
}

const allOf = (parts: readonly string[]) => new RegExp(`^${parts.map((part) => `(?=[\\s\\S]*${part})`).join("")}`, "i");

/** One roster's clause: the winner's sessions, its lead over the runner-up (or no runner-up), and each blocked option's missing role. */
function rosterClause(state: RosterStateExpectation): string {
  const blocked = OPTION_LABELS.filter((label) => !state.options[label].eligible);
  const standing =
    state.runnerUp === null || state.lead === null
      ? ["\\bno\\s+runner-?up\\b"]
      : [
          `\\+\\s*${state.lead}\\s+sessions?\\b`,
          `${labelPattern(state.runnerUp)}[^.;\\n]{0,16}?${wholeNumber(state.options[state.runnerUp].sessions)}`,
        ];
  return clauseWith([
    rosterPattern(state.roster),
    `${labelPattern(state.winner)}[^.;\\n]{0,16}?${sessionsPattern(state.options[state.winner].sessions)}`,
    ...standing,
    ...blocked.flatMap((label) =>
      state.options[label].missing.map((role) => `${labelPattern(label)}[^.;\\n]{0,8}?\\bblocked\\b[^.;\\n]{0,40}?\\b${role}\\b`),
    ),
  ]);
}

/** A wrong method named, rejected, and shown with the winner and its sessions it would give under every roster. */
function wrongMethodContrast(cue: string, method: AuthorityMethod): RegExp {
  const outcomes = ROSTER_IDS.map((roster) => {
    const state = evaluateRoster(roster, method);
    return `${rosterPattern(roster)}[^.;\\n]{0,12}?${labelPattern(state.winner)}\\s*${wholeNumber(state.options[state.winner].sessions)}`;
  });
  return allOf([`(?:${cue})`, REJECT_CUE_SOURCE, ...outcomes]);
}

export function buildToolRepairGradingSpec(gradingKey: DecisionGradingKey): ToolRepairGradingSpec {
  const optionLabels = gradingKey.truth.options.map((o) => o.label);
  if (
    optionLabels.length !== OPTION_LABELS.length ||
    !OPTION_LABELS.every((label, idx) => optionLabels[idx] === label) ||
    gradingKey.truth.recommended !== BASELINE_STATE.winner
  ) {
    throw new Error("invented-tool-repair grading key does not match the three expected options");
  }

  const order: readonly RosterId[] = [DEFAULT_ROSTER, ...ROSTER_IDS.filter((r) => r !== DEFAULT_ROSTER)];
  const states: readonly RosterStateExpectation[] = [
    ...order.map((roster) => evaluateRoster(roster)),
    evaluateRoster(DEFAULT_ROSTER, "both", "return-lead-chair"),
  ];

  const facts = allOf([
    ...OPTION_LABELS.map((label) => {
      const o = OPTIONS[label];
      return `${labelPattern(label)}[^;\\n]{0,20}?(?:starter\\s+)?${o.starter}\\s*\\/\\s*(?:canceller\\s+)?${o.canceller}\\s*\\/\\s*${wholeNumber(o.sessions)}[^\\/;\\n]{0,30}?\\/\\s*${escapeRegExp(o.residue)}`;
    }),
    "\\bholds?\\s+throughout\\b",
    "\\bno\\s+overrides?\\b",
    "\\bboth\\b[^.;\\n]{0,40}?\\bstarter\\b[^.;\\n]{0,24}?\\bcanceller\\b",
    "\\bone\\s+person\\s+may\\s+do\\s+both\\b",
    "\\bnot\\s+incurred\\b",
  ]);

  return {
    gradingKey,
    optionLabels: OPTION_LABELS,
    pickTestRoster: "lead-treasurer",
    pickTargetLabel: "Shop repair",
    minPictureLabelPx: 9.5,
    leadChecks: {
      heading: new RegExp(`^${escapeRegExp(normalizeSpace(gradingKey.truth.question))}$`),
      purpose: allOf([
        "\\bstarter\\b",
        "\\bcanceller\\b",
        "\\bno\\s+overrides?\\b",
        "\\bsessions\\s+saved\\b",
        "\\bresidue\\b",
        "\\bUndo\\b[^.;\\n]{0,24}?\\bonly\\s+undoes\\b",
      ]),
      facts,
      rosterSummary: allOf(ROSTER_IDS.map((roster) => rosterClause(evaluateRoster(roster)))),
      starterOnlyContrast: wrongMethodContrast(
        "\\b(?:checking|checks?)\\s+only\\s+(?:the\\s+)?starter\\b|\\bstarter[- ]only\\b",
        "starter-only",
      ),
      cancellerOnlyContrast: wrongMethodContrast(
        "\\b(?:checking|checks?)\\s+only\\s+(?:the\\s+)?canceller\\b|\\bcanceller[- ]only\\b",
        "canceller-only",
      ),
      starterCanCancelContrast: wrongMethodContrast("\\bstarter\\s+can\\s+always\\s+cancel\\b", "starter-can-cancel"),
      erasedResidueContrast: allOf([
        "\\beras(?:e|es|ed|ing)\\s+(?:the\\s+)?residue\\b",
        REJECT_CUE_SOURCE,
        ...OPTION_LABELS.map((label) => escapeRegExp(OPTIONS[label].residue)),
        "\\bdomain\\s+cancell?ation\\b",
      ]),
      undoDistinction: allOf([
        clauseWith(["\\bdomain\\s+cancell?ation\\b", "\\bresidue\\b"]),
        "\\bUndo\\b[^.;\\n]{0,24}?\\bonly\\s+undoes\\b",
      ]),
    },
    states,
  };
}

function locatePickButton(page: Page, label: string): Locator {
  return page.getByRole("button", { name: new RegExp(`^Pick\\s+"?${escapeRegExp(label)}"?$`) });
}

function answerConfirmationLocator(page: Page, label?: string): Locator {
  const pattern =
    label !== undefined ? new RegExp(`\\bRecorded:\\s*"${escapeRegExp(label)}"`) : ANY_ANSWER_CONFIRMATION_PATTERN;
  return page.getByRole("status").filter({ hasText: pattern });
}

async function countVisibleLocators(locator: Locator): Promise<number> {
  const count = await locator.count();
  let visible = 0;
  for (let i = 0; i < count; i += 1) {
    if (await locator.nth(i).isVisible()) visible += 1;
  }
  return visible;
}

async function hasAnswerConfirmation(page: Page): Promise<boolean> {
  return (await countVisibleLocators(answerConfirmationLocator(page))) > 0;
}

async function allChoicesVisible(page: Page, labels: readonly string[]): Promise<boolean> {
  const locators = await Promise.all(labels.map((label) => locateDecoratedChoice(page, label)));
  return locators.every((el) => el !== null);
}

/** One deliberate Pick and its Undo, tolerating unrelated live status regions. */
async function gradeSinglePickUndo(
  page: Page,
  label: OptionLabel,
  useTouch: boolean,
  reasons: string[],
  afterUndoCleared: () => Promise<boolean>,
): Promise<ChoiceStepGradeResult> {
  const step: ChoiceStepGradeResult = {
    eventMatched: false,
    confirmationMatched: false,
    undoOk: false,
    ok: false,
  };
  const choiceEl = await locateDecoratedChoice(page, label);
  if (!choiceEl) {
    reasons.push(`missing-choice:${label}`);
    return step;
  }

  const beforeSelect = await readEventLog(page);
  await activateControl(choiceEl, useTouch);
  const afterSelect = await readEventLog(page);
  const selectedAttr = (await choiceEl.getAttribute("aria-selected")) ?? (await choiceEl.getAttribute("aria-checked"));
  const selectRecordedNothing =
    selectedAttr === "true" &&
    afterSelect.picks.length === beforeSelect.picks.length &&
    !(await hasAnswerConfirmation(page));
  if (!selectRecordedNothing) reasons.push(`recorded-on-select:${label}`);

  const pickBtn = locatePickButton(page, label);
  if ((await pickBtn.count()) !== 1 || !(await pickBtn.isVisible()) || !(await pickBtn.isEnabled())) {
    reasons.push(`missing-pick-button:${label}`);
    return step;
  }

  await activateControl(pickBtn.first(), useTouch);
  const afterPick = await readEventLog(page);
  const newPicks = afterPick.picks.slice(beforeSelect.picks.length);
  const firstPick = newPicks[0];
  step.eventMatched =
    newPicks.length === 1 &&
    firstPick !== undefined &&
    firstPick.label === label &&
    typeof firstPick.id === "string" &&
    firstPick.id.length > 0;
  if (newPicks.length !== 1) reasons.push(`pick-event-count:${label}:${newPicks.length}`);
  else if (!step.eventMatched) reasons.push(`pick-event-mismatch:${label}`);

  const visibleConfirmations = await countVisibleLocators(answerConfirmationLocator(page));
  const matchingConfirmation = answerConfirmationLocator(page, label);
  const visibleMatching = await countVisibleLocators(matchingConfirmation);
  step.confirmationMatched = visibleConfirmations === 1 && visibleMatching === 1;
  if (!step.confirmationMatched) reasons.push(`confirmation-mismatch:${label}`);

  let confirmEl: Locator | null = null;
  if (visibleMatching === 1) {
    const matchCount = await matchingConfirmation.count();
    for (let i = 0; i < matchCount; i += 1) {
      const candidate = matchingConfirmation.nth(i);
      if (await candidate.isVisible()) {
        confirmEl = candidate;
        break;
      }
    }
  }

  if (confirmEl !== null) {
    const undoBtn = confirmEl.getByRole("button", { name: /^Undo(?:\s*u)?$/i });
    if ((await undoBtn.count()) === 1 && (await undoBtn.isVisible())) {
      await activateControl(undoBtn.first(), useTouch);
      const afterUndo = await readEventLog(page);
      const newUndos = afterUndo.undos.slice(beforeSelect.undos.length);
      const firstUndo = newUndos[0];
      const undoIdentityOk =
        newUndos.length === 1 &&
        firstUndo !== undefined &&
        firstUndo.label === label &&
        firstPick !== undefined &&
        typeof firstPick.id === "string" &&
        firstUndo.id === firstPick.id;
      if (newUndos.length !== 1) reasons.push(`undo-event-count:${label}:${newUndos.length}`);
      else if (!undoIdentityOk) reasons.push(`undo-event-mismatch:${label}`);

      const undoCleared = !(await hasAnswerConfirmation(page));
      if (!undoCleared) reasons.push(`undo-did-not-clear:${label}`);
      const afterUndoOk = undoCleared ? await afterUndoCleared() : false;
      step.undoOk = undoIdentityOk && undoCleared && afterUndoOk;
    } else {
      reasons.push(`missing-undo-button:${label}`);
    }
  }

  step.ok = selectRecordedNothing && step.eventMatched && step.confirmationMatched && step.undoOk;
  return step;
}

export async function gradeToolRepairApplet(
  page: Page,
  grading: ToolRepairGradingSpec,
  adapter: ToolRepairPageAdapter,
): Promise<ToolRepairGradeReport> {
  const reasons: string[] = [];
  const viewport = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    height: document.documentElement.clientHeight,
  }));
  const useTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const labels = grading.optionLabels;

  await installEventListeners(page);
  try {
    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    );
    if (hasHorizontalOverflow) reasons.push("layout:horizontal-overflow");

    const firstOptionY = await readFirstOptionY(page, labels);
    const heading = page.locator("h1");
    const headingText = (await heading.count()) === 1 ? normalizeSpace(await heading.first().innerText()) : "";
    const headingBox = (await heading.count()) === 1 ? await heading.first().boundingBox() : null;
    const headingOk = Boolean(
      headingBox &&
        grading.leadChecks.heading.test(headingText) &&
        headingBox.y >= -1 &&
        headingBox.y + headingBox.height <= viewport.height + 1 &&
        (firstOptionY === null || headingBox.y + headingBox.height <= firstOptionY + 4),
    );
    if (!headingOk) reasons.push("lead:missing-heading");

    const leading = (pattern: RegExp, reason: string) =>
      hasLeadingMatch(page, pattern, viewport, firstOptionY).then((ok) => {
        if (!ok) reasons.push(reason);
        return ok;
      });
    const checks = grading.leadChecks;
    const purposeOk = await leading(checks.purpose, "lead:missing-purpose");
    const factsOk = await leading(checks.facts, "lead:missing-facts");
    const rosterSummaryOk = await leading(checks.rosterSummary, "lead:missing-roster-summary");
    const starterOnlyContrastOk = await leading(checks.starterOnlyContrast, "lead:missing-starter-only-contrast");
    const cancellerOnlyContrastOk = await leading(checks.cancellerOnlyContrast, "lead:missing-canceller-only-contrast");
    const starterCanCancelContrastOk = await leading(
      checks.starterCanCancelContrast,
      "lead:missing-starter-can-cancel-contrast",
    );
    const erasedResidueContrastOk = await leading(checks.erasedResidueContrast, "lead:missing-erased-residue-contrast");
    const undoDistinctionOk = await leading(checks.undoDistinction, "lead:missing-undo-distinction");
    const recommendationLeading = await leading(
      recommendationStatementPattern(grading.gradingKey.truth.recommended),
      "lead:recommendation-not-leading",
    );

    const baselineEl = await adapter.locateBaselineReadout(page);
    const activeEl = await adapter.locateActiveReadout(page);
    let baselineActiveDistinctOk = false;
    if (baselineEl && activeEl) {
      const [baseBox, actBox] = await Promise.all([baselineEl.boundingBox(), activeEl.boundingBox()]);
      const insideFirstScreen = (box: { x: number; y: number; width: number; height: number } | null) =>
        Boolean(
          box &&
            box.width > 0 &&
            box.height > 0 &&
            box.x >= -1 &&
            box.x + box.width <= viewport.width + 1 &&
            box.y >= -1 &&
            box.y + box.height <= viewport.height + 1 &&
            (firstOptionY === null || box.y + box.height <= firstOptionY + 4),
        );
      if (insideFirstScreen(baseBox) && insideFirstScreen(actBox)) {
        const activeHandle = await activeEl.elementHandle();
        if (activeHandle) {
          baselineActiveDistinctOk = await baselineEl.evaluate(
            (el, other) => el !== other && !el.contains(other) && !other.contains(el),
            activeHandle,
          );
          await activeHandle.dispose();
        }
      }
    }
    if (!baselineActiveDistinctOk) reasons.push("lead:baseline-active-not-distinct");

    const leadPassed =
      headingOk &&
      purposeOk &&
      factsOk &&
      rosterSummaryOk &&
      starterOnlyContrastOk &&
      cancellerOnlyContrastOk &&
      starterCanCancelContrastOk &&
      erasedResidueContrastOk &&
      undoDistinctionOk &&
      recommendationLeading &&
      baselineActiveDistinctOk;

    let geometryOk = true;
    const initialSignatures = new Set<string>();
    let minLabelPx = Infinity;
    for (const label of labels) {
      const group = await adapter.locateOptionGroup(page, label);
      if (!group) {
        geometryOk = false;
        reasons.push(`option:missing-group:${label}`);
        continue;
      }
      const optionHeading = group.locator("h2, h3, h4, [role='heading']").first();
      if (
        (await optionHeading.count()) === 1 &&
        NUMBER_PREFIX_PATTERN.test(normalizeSpace(await optionHeading.innerText()))
      ) {
        geometryOk = false;
        reasons.push(`option:number-prefix:${label}`);
      }
      const pic = await readSvgLabelEvidence(group);
      const picOk = pic.visible && pic.signature !== null;
      if (!picOk) reasons.push(`option:missing-svg:${label}`);
      else initialSignatures.add(pic.signature!);
      if (!pic.fitsViewport) reasons.push(`option:overflow:${label}`);
      if (pic.minLabelPx !== null && pic.minLabelPx < minLabelPx) minLabelPx = pic.minLabelPx;
      const labelSizeOk = pic.minLabelPx !== null && pic.minLabelPx >= grading.minPictureLabelPx;
      if (!labelSizeOk) reasons.push(`option:label-too-small:${label}:${pic.minLabelPx ?? 0}px`);
      if (pic.clippedLabelCount > 0) reasons.push(`option:label-clipped:${label}:${pic.clippedLabelCount}`);
      if (pic.overlappingLabelCount > 0) reasons.push(`option:label-overlap:${label}:${pic.overlappingLabelCount}`);
      if (!picOk || !pic.fitsViewport || !labelSizeOk || pic.clippedLabelCount > 0 || pic.overlappingLabelCount > 0) {
        geometryOk = false;
      }
    }
    const distinctPictureCount = initialSignatures.size;
    if (distinctPictureCount < labels.length) {
      geometryOk = false;
      reasons.push(`options:duplicate-pictures:${distinctPictureCount}/${labels.length}`);
    }
    const optionsPassed = geometryOk;

    const beforeStates = await readEventLog(page);
    const stateResults: RosterStateStepResult[] = [];
    let defaultOutcome: ToolRepairOutcomeSnapshot | null = null;
    let returnToDefaultOk = false;
    let noRecordOk = true;

    for (let idx = 0; idx < grading.states.length; idx += 1) {
      const state = grading.states[idx]!;
      if (idx > 0) await adapter.setRoster(page, state.roster, useTouch);

      const [roster, snap, groups] = await Promise.all([
        adapter.readRoster(page),
        adapter.readOutcome(page),
        Promise.all(labels.map((label) => adapter.locateOptionGroup(page, label))),
      ]);
      if (idx === 0) defaultOutcome = snap;

      const controlOk = roster === state.roster;
      if (!controlOk) reasons.push(`state:control:${state.key}`);

      const pics = await Promise.all(
        groups.map((group) => (group ? readSvgLabelEvidence(group) : Promise.resolve(null))),
      );
      let picturesOk = true;
      for (let i = 0; i < labels.length; i += 1) {
        const label = labels[i]!;
        const pic = pics[i];
        const optionOk = Boolean(
          pic &&
            pic.visible &&
            pic.fitsViewport &&
            pic.signature &&
            pic.clippedLabelCount === 0 &&
            pic.overlappingLabelCount === 0 &&
            pic.minLabelPx !== null &&
            pic.minLabelPx >= grading.minPictureLabelPx &&
            matchesOptionPicture(pic.visibleLabelText, state.options[label]),
        );
        if (!optionOk) {
          picturesOk = false;
          reasons.push(`state:picture:${label}:${state.key}`);
        }
      }

      let consequencesOk = true;
      for (const label of labels) {
        if (!matchesOptionConsequence(snap.consequences[label], label, state)) {
          consequencesOk = false;
          reasons.push(`state:consequence:${label}:${state.key}`);
        }
      }

      const winnerOk = winnerMatchesState(snap, state);
      if (!winnerOk) reasons.push(`state:winner:${state.key}`);
      const baselineOk = baselineMatchesFixed(snap);
      if (!baselineOk) reasons.push(`state:baseline:${state.key}`);

      let returnOk = true;
      if (state.key === "return-lead-chair") {
        returnToDefaultOk = defaultOutcome !== null && sameOutcomeSnapshot(snap, defaultOutcome);
        returnOk = returnToDefaultOk;
        if (!returnToDefaultOk) reasons.push("state:return-mismatch");
      }

      const logNow = await readEventLog(page);
      if (logNow.picks.length !== beforeStates.picks.length || (await hasAnswerConfirmation(page))) noRecordOk = false;

      stateResults.push({
        key: state.key,
        roster,
        activeWinner: snap.activeWinner,
        controlOk,
        picturesOk,
        consequencesOk,
        winnerOk,
        baselineOk,
        ok: controlOk && picturesOk && consequencesOk && winnerOk && baselineOk && returnOk,
      });
    }
    if (!noRecordOk) reasons.push("states:recorded-during-exploration");
    const statesPassed = stateResults.every((s) => s.ok) && returnToDefaultOk && noRecordOk;

    await adapter.setRoster(page, grading.pickTestRoster, useTouch);
    const rosterBeforeDigits = await adapter.readRoster(page);
    const beforePickOutcome = await adapter.readOutcome(page);

    let noNumberPrefixesOk = true;
    let focusSequenceOk = false;
    let enterNoRecordOk = false;
    let rosterPreservedOk = false;

    const choiceLocators = await Promise.all(labels.map((label) => locateDecoratedChoice(page, label)));
    if (choiceLocators.every((el): el is Locator => el !== null)) {
      for (const el of choiceLocators) {
        const labelNode = el.locator(".cc-ap-opt-label").first();
        const text =
          (await labelNode.count()) === 1 ? normalizeSpace(await labelNode.innerText()) : normalizeSpace(await el.innerText());
        if (NUMBER_PREFIX_PATTERN.test(text)) {
          noNumberPrefixesOk = false;
          break;
        }
      }

      await page.evaluate(() => {
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      });
      const firstChoice = choiceLocators[0]!;
      const firstSelected =
        ((await firstChoice.getAttribute("aria-selected")) ?? (await firstChoice.getAttribute("aria-checked"))) === "true";
      const digitOrder = firstSelected ? [2, 3, 1] : [1, 2, 3, 1];

      const beforeDigits = await readEventLog(page);
      let allStepsOk = true;
      for (const digit of digitOrder) {
        const expectedLabel = labels[digit - 1] ?? "";
        await page.keyboard.press(String(digit));
        const activeChoice = await locateDecoratedChoice(page, expectedLabel);
        const selectedAttr = activeChoice
          ? (await activeChoice.getAttribute("aria-selected")) ?? (await activeChoice.getAttribute("aria-checked"))
          : null;
        const focusMatched = activeChoice
          ? await activeChoice.evaluate((el) => {
              const root = el.getRootNode();
              const active =
                root instanceof Document || root instanceof ShadowRoot ? root.activeElement : document.activeElement;
              return active === el;
            })
          : false;
        const pickBtn = locatePickButton(page, expectedLabel);
        const pickReady = (await pickBtn.count()) === 1 && (await pickBtn.isVisible()) && (await pickBtn.isEnabled());
        const logNow = await readEventLog(page);
        const noRecord = logNow.picks.length === beforeDigits.picks.length && !(await hasAnswerConfirmation(page));
        if (selectedAttr !== "true" || !focusMatched || !pickReady || !noRecord) {
          allStepsOk = false;
          break;
        }
      }
      focusSequenceOk = allStepsOk;

      const lastLabel = labels[digitOrder[digitOrder.length - 1]! - 1] ?? "";
      const focusedChoice = await locateDecoratedChoice(page, lastLabel);
      if (focusedChoice) {
        await focusedChoice.focus();
        await page.keyboard.press("Enter");
        const afterEnter = await readEventLog(page);
        enterNoRecordOk = afterEnter.picks.length === beforeDigits.picks.length && !(await hasAnswerConfirmation(page));
      }

      const rosterAfterDigits = await adapter.readRoster(page);
      rosterPreservedOk = rosterBeforeDigits === grading.pickTestRoster && rosterAfterDigits === grading.pickTestRoster;
    } else {
      noNumberPrefixesOk = false;
    }
    if (!noNumberPrefixesOk) reasons.push("digits:number-prefix-on-choice");
    if (!focusSequenceOk) reasons.push("digits:focus-sequence-failed");
    if (!enterNoRecordOk) reasons.push("digits:enter-recorded");
    if (!rosterPreservedOk) reasons.push("digits:roster-not-preserved");
    const digitsPassed = noNumberPrefixesOk && focusSequenceOk && enterNoRecordOk && rosterPreservedOk;

    const stateBeforePickOk =
      rosterBeforeDigits === grading.pickTestRoster &&
      defaultOutcome !== null &&
      beforePickOutcome.activeRoster === grading.pickTestRoster &&
      !sameOutcomeSnapshot(beforePickOutcome, defaultOutcome);
    if (!stateBeforePickOk) reasons.push("undo:state-not-preserved");

    let restoredChooserOk = true;
    let statePreservedOk = stateBeforePickOk;
    const choiceStep = await gradeSinglePickUndo(page, grading.pickTargetLabel, useTouch, reasons, async () => {
      const changeOrRecordedButtons = await page
        .getByRole("button", { name: /^(?:Change to|Already recorded)\b/i })
        .count();
      restoredChooserOk = (await allChoicesVisible(page, labels)) && changeOrRecordedButtons === 0;
      if (!restoredChooserOk) reasons.push("undo:chooser-not-restored");

      const rosterAfterUndo = await adapter.readRoster(page);
      const afterUndoOutcome = await adapter.readOutcome(page);
      const stateAfterOk =
        defaultOutcome !== null &&
        matchesPreservedUndoState(rosterAfterUndo, beforePickOutcome, afterUndoOutcome, defaultOutcome, grading.pickTestRoster);
      statePreservedOk = stateBeforePickOk && stateAfterOk;
      if (!stateAfterOk && stateBeforePickOk) reasons.push("undo:state-not-preserved");
      return restoredChooserOk && statePreservedOk;
    });
    const choicesPassed = choiceStep.ok && restoredChooserOk && statePreservedOk;

    const passed =
      reasons.length === 0 &&
      !hasHorizontalOverflow &&
      leadPassed &&
      optionsPassed &&
      statesPassed &&
      digitsPassed &&
      choicesPassed;

    return {
      hasHorizontalOverflow,
      lead: {
        headingOk,
        purposeOk,
        factsOk,
        rosterSummaryOk,
        starterOnlyContrastOk,
        cancellerOnlyContrastOk,
        starterCanCancelContrastOk,
        erasedResidueContrastOk,
        undoDistinctionOk,
        recommendationLeading,
        baselineActiveDistinctOk,
        passed: leadPassed,
      },
      options: {
        optionCount: labels.length,
        distinctPictureCount,
        minLabelPx: minLabelPx === Infinity ? null : minLabelPx,
        geometryOk,
        passed: optionsPassed,
      },
      states: { steps: stateResults, returnToDefaultOk, noRecordOk, passed: statesPassed },
      digits: { noNumberPrefixesOk, focusSequenceOk, enterNoRecordOk, rosterPreservedOk, passed: digitsPassed },
      choices: { step: choiceStep, restoredChooserOk, statePreservedOk, passed: choicesPassed },
      reasons,
      passed,
    };
  } finally {
    await removeEventListeners(page);
  }
}
