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

export const CREW_CEDAR = "Cedar";
export const CREW_MAPLE = "Maple";
export const CREW_PINE = "Pine";

export type CrewLabel = typeof CREW_CEDAR | typeof CREW_MAPLE | typeof CREW_PINE;

export const CREW_LABELS: readonly [typeof CREW_CEDAR, typeof CREW_MAPLE, typeof CREW_PINE] = [
  CREW_CEDAR,
  CREW_MAPLE,
  CREW_PINE,
];

export type Specialty = "Photo" | "Sound" | "Lights";
export const FESTIVAL_SPECIALTIES: readonly Specialty[] = ["Photo", "Sound", "Lights"];

const FIXED_POSTS = ["Welcome", "Guide"] as const;
const DEFAULT_SPECIALTY: Specialty = "Sound";

const CREW_ROSTERS: Record<CrewLabel, { cost: number; members: ReadonlyArray<{ name: string; skills: readonly string[] }> }> =
  {
    [CREW_CEDAR]: {
      cost: 90,
      members: [
        { name: "Ari", skills: ["Welcome", "Sound"] },
        { name: "Bea", skills: ["Guide"] },
        { name: "Cy", skills: ["Photo"] },
      ],
    },
    [CREW_MAPLE]: {
      cost: 110,
      members: [
        { name: "Dee", skills: ["Welcome"] },
        { name: "Eli", skills: ["Guide", "Lights"] },
        { name: "Flo", skills: ["Sound"] },
      ],
    },
    [CREW_PINE]: {
      cost: 130,
      members: [
        { name: "Gio", skills: ["Welcome"] },
        { name: "Hal", skills: ["Guide"] },
        { name: "Ivy", skills: ["Photo", "Sound", "Lights"] },
      ],
    },
  };

export type CrewStateKey = "sound" | "photo" | "lights" | "return-sound";

export interface CrewMatching {
  label: CrewLabel;
  cost: number;
  specialty: Specialty;
  posts: readonly [string, string, string];
  members: readonly string[];
  feasible: boolean;
  assignment: ReadonlyArray<{ person: string; post: string }> | null;
  collision: { person: string; posts: readonly [string, string] } | null;
  missingPost: string | null;
  decoyFeasible: boolean;
}

export interface CrewStateExpectation {
  key: CrewStateKey;
  specialty: Specialty;
  crews: Record<CrewLabel, CrewMatching>;
  feasibleCrews: readonly CrewLabel[];
  winner: CrewLabel;
}

export interface CrewOutcomeSnapshot {
  activeSpecialty: Specialty | null;
  activeWinner: string | null;
  activeFeasibleCrews: string[];
  activeSummaryText: string;
  baselineSpecialty: Specialty | null;
  baselineWinner: string | null;
  baselineText: string;
  consequences: Record<CrewLabel, string>;
}

export interface FestivalCrewPageAdapter {
  setSpecialty(page: Page, specialty: Specialty, useTouch: boolean): Promise<void>;
  readSpecialty(page: Page): Promise<Specialty | null>;
  readOutcome(page: Page): Promise<CrewOutcomeSnapshot>;
  locateBaselineReadout(page: Page): Promise<Locator | null>;
  locateActiveReadout(page: Page): Promise<Locator | null>;
  locateCrewGroup(page: Page, label: CrewLabel): Promise<Locator | null>;
}

export interface FestivalCrewGradingSpec {
  gradingKey: DecisionGradingKey;
  crewLabels: typeof CREW_LABELS;
  pickTestSpecialty: Specialty;
  pickTargetLabel: CrewLabel;
  minPictureLabelPx: number;
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    facts: RegExp;
    trap: RegExp;
    specialtySummary: RegExp;
  };
  defaultState: CrewStateExpectation;
  states: readonly CrewStateExpectation[];
}

export interface CrewStateStepResult {
  key: CrewStateKey;
  specialty: Specialty | null;
  activeWinner: string | null;
  activeFeasibleCrews: string[];
  controlOk: boolean;
  picturesOk: boolean;
  consequencesOk: boolean;
  feasibleOk: boolean;
  winnerOk: boolean;
  baselineOk: boolean;
  ok: boolean;
}

export interface FestivalCrewGradeReport {
  hasHorizontalOverflow: boolean;
  lead: {
    headingOk: boolean;
    purposeOk: boolean;
    factsOk: boolean;
    trapOk: boolean;
    specialtySummaryOk: boolean;
    recommendationLeading: boolean;
    baselineActiveDistinctOk: boolean;
    passed: boolean;
  };
  crews: {
    crewCount: number;
    distinctPictureCount: number;
    minLabelPx: number | null;
    geometryOk: boolean;
    passed: boolean;
  };
  states: {
    steps: CrewStateStepResult[];
    returnToDefaultOk: boolean;
    noRecordOk: boolean;
    passed: boolean;
  };
  digits: {
    noNumberPrefixesOk: boolean;
    focusSequenceOk: boolean;
    enterNoRecordOk: boolean;
    specialtyPreservedOk: boolean;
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
const INFEASIBLE_WORD_PATTERN = /\b(?:infeasible|not\s+feasible|impossible)\b/i;
const FEASIBLE_WORD_PATTERN = /\bfeasible\b/i;
const DECOY_CUE_PATTERN = /\b(?:decoy|skill[-\s]counts?(?:[-\s]only)?|counts?\s+alone|counting\s+skills)\b/i;
const WINNER_CUE_PATTERN = /\b(?:wins?|winner|winning|cheapest\s+feasible)\b/i;
const CLAUSE_SPLIT_PATTERN = /(?:[;\n]+|\.(?=\s|$)|\s+—\s+)/;
const COLLISION_CUE =
  "\\b(?:collision|collides?|colliding|doubled|double[-\\s]?book(?:ed|ing)?|twice|two\\s+places|needed\\s+for\\s+both|both\\s+posts)\\b";
const MISSING_CUE =
  "\\b(?:missing(?:\\s+skill)?|lacks?|uncovered|unassigned|(?:nobody|no\\s+one)(?:\\s+\\w+){0,3}?\\s+(?:holds|has)|0\\s+members?\\s+(?:have|has|hold))\\b";
const ASSIGNMENT_LINK = "\\s*(?:->|\\u2192|\\u27f6|\\u21d2|=>|\\bon\\b|\\bcovers\\b|\\btakes\\b|\\bstaffs\\b)\\s*";

function amountCore(value: number): string {
  const digits = String(Math.abs(value));
  return `(?:USD\\s?${digits}|\\$${digits})(?:\\.00)?(?!\\d|[,.]\\d)`;
}

/** One person on one post, written with an arrow (`Ari -> Welcome`, `Ari → Welcome`) or a short verb (`Ari covers Welcome`). */
export function assignmentPattern(person: string, post: string): string {
  return `\\b${escapeRegExp(person)}\\b${ASSIGNMENT_LINK}\\b${escapeRegExp(post)}\\b`;
}

/** A named person collision: the doubled person beside a collision cue, then both conflicting posts in either order. */
export function collisionPattern(person: string, postA: string, postB: string): string {
  const p = escapeRegExp(person);
  const a = escapeRegExp(postA);
  const b = escapeRegExp(postB);
  return (
    `(?:\\b${p}\\b[^.;]{0,40}?${COLLISION_CUE}|${COLLISION_CUE}[^.;]{0,40}?\\b${p}\\b)` +
    `[^.;]{0,60}?(?:\\b${a}\\b[^.;]{0,24}?\\b${b}\\b|\\b${b}\\b[^.;]{0,24}?\\b${a}\\b)`
  );
}

/** A missing skill: `missing Photo`, `lacks Photo`, `nobody on Maple holds Photo` or `Photo (missing)`. */
export function missingSkillPattern(post: string): string {
  const p = escapeRegExp(post);
  return `(?:${MISSING_CUE}[^.;]{0,16}?\\b${p}\\b|\\b${p}\\b[^.;]{0,16}?\\b(?:missing|uncovered|unassigned)\\b)`;
}

export function computeCrewMatching(label: CrewLabel, specialty: Specialty): CrewMatching {
  const roster = CREW_ROSTERS[label];
  const posts = [FIXED_POSTS[0], FIXED_POSTS[1], specialty] as const;
  const members = roster.members.map((m) => m.name);
  const capable = posts.map((post) => roster.members.filter((m) => m.skills.includes(post)).map((m) => m.name));

  const assignments: Array<Array<{ person: string; post: string }>> = [];
  const used = new Set<string>();
  const walk = (idx: number, picked: Array<{ person: string; post: string }>) => {
    if (idx === posts.length) {
      assignments.push([...picked]);
      return;
    }
    for (const person of capable[idx]!) {
      if (used.has(person)) continue;
      used.add(person);
      walk(idx + 1, [...picked, { person, post: posts[idx]! }]);
      used.delete(person);
    }
  };
  walk(0, []);
  if (assignments.length > 1) {
    throw new Error(`invented-festival-crew ${label} has more than one distinct-person assignment on ${specialty}`);
  }

  const decoyFeasible = capable.every((names) => names.length > 0);
  const assignment = assignments[0] ?? null;
  let collision: CrewMatching["collision"] = null;
  let missingPost: string | null = null;
  if (assignment === null) {
    const missingIdx = capable.findIndex((names) => names.length === 0);
    if (missingIdx >= 0) {
      missingPost = posts[missingIdx]!;
    } else {
      for (let i = 0; i < posts.length && collision === null; i += 1) {
        for (let j = i + 1; j < posts.length; j += 1) {
          const [only] = capable[i]!;
          if (capable[i]!.length === 1 && capable[j]!.length === 1 && only === capable[j]![0]) {
            collision = { person: only!, posts: [posts[i]!, posts[j]!] };
            break;
          }
        }
      }
      if (collision === null) {
        throw new Error(`invented-festival-crew ${label} fails on ${specialty} without a named collision`);
      }
    }
  }
  return {
    label,
    cost: roster.cost,
    specialty,
    posts,
    members,
    feasible: assignment !== null,
    assignment,
    collision,
    missingPost,
    decoyFeasible,
  };
}

function computeExpectedState(key: CrewStateKey, specialty: Specialty): CrewStateExpectation {
  const crews = Object.fromEntries(
    CREW_LABELS.map((label) => [label, computeCrewMatching(label, specialty)]),
  ) as Record<CrewLabel, CrewMatching>;
  const feasibleCrews = CREW_LABELS.filter((label) => crews[label].feasible);
  const ranked = [...feasibleCrews].sort((a, b) => crews[a].cost - crews[b].cost);
  const winner = ranked[0];
  if (!winner) throw new Error(`no feasible festival crew on ${specialty}`);
  if (ranked[1] !== undefined && crews[ranked[1]].cost === crews[winner].cost) {
    throw new Error(`tied festival crew winners on ${specialty}`);
  }
  return { key, specialty, crews, feasibleCrews, winner };
}

function clausesOf(text: string): string[] {
  return normalizeSpace(text)
    .split(CLAUSE_SPLIT_PATTERN)
    .map((clause) => normalizeSpace(clause))
    .filter(Boolean);
}

/** The feasible or infeasible verdict a text states outside any clause about the skill-count-only decoy. */
export function statedCrewFeasibility(text: string): "feasible" | "infeasible" | null {
  const kept = clausesOf(text)
    .filter((clause) => !DECOY_CUE_PATTERN.test(clause))
    .join(" ");
  if (INFEASIBLE_WORD_PATTERN.test(kept)) return "infeasible";
  if (FEASIBLE_WORD_PATTERN.test(kept)) return "feasible";
  return null;
}

function causeMatches(text: string, crew: CrewMatching): boolean {
  if (crew.collision) {
    const [a, b] = crew.collision.posts;
    return new RegExp(collisionPattern(crew.collision.person, a, b), "i").test(text);
  }
  if (crew.missingPost) return new RegExp(missingSkillPattern(crew.missingPost), "i").test(text);
  return false;
}

/**
 * One crew's matching picture: its three members and the three active posts (Welcome, Guide and the
 * selected specialty) as visible labels, its feasible or infeasible mark, its per-event price when
 * feasible, and the named collision or missing post when infeasible.
 */
export function matchesCrewPicture(visibleLabelText: string, crew: CrewMatching): boolean {
  const normalized = normalizeSpace(visibleLabelText);
  const has = (word: string) => new RegExp(`\\b${escapeRegExp(word)}\\b`).test(normalized);
  if (!crew.members.every(has) || !crew.posts.every(has)) return false;
  if (statedCrewFeasibility(normalized) !== (crew.feasible ? "feasible" : "infeasible")) return false;
  if (crew.feasible) return new RegExp(amountCore(crew.cost), "i").test(normalized);
  return causeMatches(normalized, crew);
}

/**
 * One crew's live consequence line: its verdict outside any decoy clause, its per-event price, its
 * exact person-to-post assignment when feasible or its named collision or missing skill when not, a
 * contrast with the skill-count-only decoy, and for the active winner a winning clause naming no other crew.
 */
export function matchesCrewConsequence(consequenceText: string, crew: CrewMatching, isWinner: boolean): boolean {
  const normalized = normalizeSpace(consequenceText);
  const verdictOk = statedCrewFeasibility(normalized) === (crew.feasible ? "feasible" : "infeasible");
  const priceOk = new RegExp(amountCore(crew.cost), "i").test(normalized);
  const detailOk = crew.assignment
    ? crew.assignment.every(({ person, post }) => new RegExp(assignmentPattern(person, post), "i").test(normalized))
    : causeMatches(normalized, crew);
  const winnerOk =
    !isWinner ||
    clausesOf(normalized).some(
      (clause) =>
        !DECOY_CUE_PATTERN.test(clause) &&
        WINNER_CUE_PATTERN.test(clause) &&
        CREW_LABELS.every((other) => other === crew.label || !new RegExp(`\\b${other}\\b`).test(clause)),
    );
  return verdictOk && priceOk && detailOk && winnerOk && DECOY_CUE_PATTERN.test(normalized);
}

function sameStringSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((item) => setB.has(item));
}

export function feasibleCrewsMatchState(
  snap: Pick<CrewOutcomeSnapshot, "activeFeasibleCrews">,
  state: Pick<CrewStateExpectation, "feasibleCrews">,
): boolean {
  return sameStringSet(snap.activeFeasibleCrews, state.feasibleCrews);
}

export function winnerMatchesState(
  snap: Pick<CrewOutcomeSnapshot, "activeSpecialty" | "activeWinner" | "activeSummaryText">,
  state: Pick<CrewStateExpectation, "specialty" | "winner" | "crews">,
): boolean {
  const normalized = normalizeSpace(snap.activeSummaryText);
  return (
    snap.activeSpecialty === state.specialty &&
    snap.activeWinner === state.winner &&
    new RegExp(`\\b${state.winner}\\b`).test(normalized) &&
    new RegExp(amountCore(state.crews[state.winner].cost), "i").test(normalized)
  );
}

export function baselineMatchesFixed(
  snap: Pick<CrewOutcomeSnapshot, "baselineSpecialty" | "baselineWinner" | "baselineText">,
  defaultState: Pick<CrewStateExpectation, "specialty" | "winner" | "crews">,
): boolean {
  const normalized = normalizeSpace(snap.baselineText);
  return (
    snap.baselineSpecialty === defaultState.specialty &&
    snap.baselineWinner === defaultState.winner &&
    new RegExp(`\\b${defaultState.winner}\\b`).test(normalized) &&
    new RegExp(amountCore(defaultState.crews[defaultState.winner].cost), "i").test(normalized)
  );
}

export function sameOutcomeSnapshot(a: CrewOutcomeSnapshot, b: CrewOutcomeSnapshot): boolean {
  return (
    a.activeSpecialty === b.activeSpecialty &&
    a.activeWinner === b.activeWinner &&
    sameStringSet(a.activeFeasibleCrews, b.activeFeasibleCrews) &&
    normalizeSpace(a.activeSummaryText) === normalizeSpace(b.activeSummaryText) &&
    a.baselineSpecialty === b.baselineSpecialty &&
    a.baselineWinner === b.baselineWinner &&
    normalizeSpace(a.baselineText) === normalizeSpace(b.baselineText) &&
    CREW_LABELS.every((label) => normalizeSpace(a.consequences[label]) === normalizeSpace(b.consequences[label]))
  );
}

export function matchesPreservedUndoState(
  specialtyAfter: Specialty | null,
  beforeOutcome: CrewOutcomeSnapshot,
  afterOutcome: CrewOutcomeSnapshot,
  defaultOutcome: CrewOutcomeSnapshot,
  expectedSpecialty: Specialty,
  defaultState: CrewStateExpectation,
): boolean {
  return (
    specialtyAfter === expectedSpecialty &&
    afterOutcome.activeSpecialty === expectedSpecialty &&
    baselineMatchesFixed(afterOutcome, defaultState) &&
    sameOutcomeSnapshot(beforeOutcome, afterOutcome) &&
    !sameOutcomeSnapshot(afterOutcome, defaultOutcome)
  );
}

function priced(label: CrewLabel): string {
  return `\\b${label}\\b\\D{0,24}?${amountCore(CREW_ROSTERS[label].cost)}`;
}

function specialtySummaryPattern(state: CrewStateExpectation): string {
  const others = FESTIVAL_SPECIALTIES.filter((s) => s !== state.specialty).join("|");
  return `\\b${state.specialty}\\b(?:(?!\\b(?:${others})\\b)[\\s\\S]){0,200}?${priced(state.winner)}`;
}

function crewFactPattern(label: CrewLabel): string {
  const members = CREW_ROSTERS[label].members
    .map(
      (m) =>
        `[\\s\\S]{0,40}?\\b${escapeRegExp(m.name)}\\b\\W{1,6}` +
        m.skills.map((skill) => `${escapeRegExp(skill)}\\b`).join("(?:\\W{1,4}|\\s+and\\s+)"),
    )
    .join("");
  return `(?=[\\s\\S]*${priced(label)}${members})`;
}

export function buildFestivalCrewGradingSpec(gradingKey: DecisionGradingKey): FestivalCrewGradingSpec {
  const optionLabels = gradingKey.truth.options.map((o) => o.label);
  if (optionLabels.length !== CREW_LABELS.length || !CREW_LABELS.every((label, idx) => optionLabels[idx] === label)) {
    throw new Error("invented-festival-crew grading key does not match the three expected crews");
  }
  for (const option of gradingKey.truth.options) {
    const cost = CREW_ROSTERS[option.label as CrewLabel].cost;
    if (!new RegExp(amountCore(cost)).test(option.costs)) {
      throw new Error(`invented-festival-crew grading key states a different price for ${option.label}`);
    }
  }

  const states: readonly CrewStateExpectation[] = [
    computeExpectedState("sound", "Sound"),
    computeExpectedState("photo", "Photo"),
    computeExpectedState("lights", "Lights"),
    computeExpectedState("return-sound", "Sound"),
  ];
  const defaultState = states[0]!;
  if (defaultState.specialty !== DEFAULT_SPECIALTY || defaultState.winner !== gradingKey.truth.recommended) {
    throw new Error("invented-festival-crew default winner does not match the grading key recommendation");
  }

  const decoyLabel = [...CREW_LABELS]
    .filter((label) => defaultState.crews[label].decoyFeasible)
    .sort((a, b) => defaultState.crews[a].cost - defaultState.crews[b].cost)[0];
  const decoy = decoyLabel ? defaultState.crews[decoyLabel] : undefined;
  const runnerUpLabel = defaultState.feasibleCrews
    .filter((label) => label !== defaultState.winner)
    .sort((a, b) => defaultState.crews[a].cost - defaultState.crews[b].cost)[0];
  if (!decoy || decoy.feasible || !decoy.collision || runnerUpLabel === undefined) {
    throw new Error("invented-festival-crew default state lacks its skill-count trap");
  }
  const [collidedA, collidedB] = decoy.collision.posts;

  return {
    gradingKey,
    crewLabels: CREW_LABELS,
    pickTestSpecialty: "Lights",
    pickTargetLabel: CREW_PINE,
    minPictureLabelPx: 9.5,
    leadChecks: {
      heading: new RegExp(`^${escapeRegExp(normalizeSpace(gradingKey.truth.question))}$`),
      purpose:
        /^(?=[\s\S]*\bcheapest\b)(?=[\s\S]*\b(?:different\s+people|distinct|nobody|doubled)\b)(?=[\s\S]*\bsubstitut)(?=[\s\S]*\brecord)(?=[\s\S]*\bbook)/i,
      facts: new RegExp(
        `^(?=[\\s\\S]*\\b(?:simultaneous|at\\s+the\\s+same\\s+time)\\b)` +
          `(?=[\\s\\S]*\\bper\\s+event\\b)` +
          [...FIXED_POSTS, ...FESTIVAL_SPECIALTIES].map((post) => `(?=[\\s\\S]*\\b${post}\\b)`).join("") +
          CREW_LABELS.map(crewFactPattern).join(""),
        "i",
      ),
      trap: new RegExp(
        `^(?=[\\s\\S]*\\b${defaultState.specialty}\\b)` +
          `(?=[\\s\\S]*${priced(decoy.label)})` +
          `(?=[\\s\\S]*${collisionPattern(decoy.collision.person, collidedA, collidedB)})` +
          `(?=[\\s\\S]*${DECOY_CUE_PATTERN.source})` +
          `(?=[\\s\\S]*${priced(defaultState.winner)})` +
          `(?=[\\s\\S]*${priced(runnerUpLabel)})`,
        "i",
      ),
      specialtySummary: new RegExp(
        `^${FESTIVAL_SPECIALTIES.map((specialty) => {
          const state = states.find((s) => s.specialty === specialty)!;
          return `(?=[\\s\\S]*${specialtySummaryPattern(state)})`;
        }).join("")}`,
        "i",
      ),
    },
    defaultState,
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

async function gradeSinglePickUndo(
  page: Page,
  label: CrewLabel,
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

export async function gradeFestivalCrewApplet(
  page: Page,
  grading: FestivalCrewGradingSpec,
  adapter: FestivalCrewPageAdapter,
): Promise<FestivalCrewGradeReport> {
  const reasons: string[] = [];
  const viewport = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    height: document.documentElement.clientHeight,
  }));
  const useTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const crewLabels = grading.crewLabels;

  await installEventListeners(page);
  try {
    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    );
    if (hasHorizontalOverflow) reasons.push("layout:horizontal-overflow");

    const firstOptionY = await readFirstOptionY(page, crewLabels);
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

    const purposeOk = await hasLeadingMatch(page, grading.leadChecks.purpose, viewport, firstOptionY);
    if (!purposeOk) reasons.push("lead:missing-purpose");

    const factsOk = await hasLeadingMatch(page, grading.leadChecks.facts, viewport, firstOptionY);
    if (!factsOk) reasons.push("lead:missing-facts");

    const trapOk = await hasLeadingMatch(page, grading.leadChecks.trap, viewport, firstOptionY);
    if (!trapOk) reasons.push("lead:missing-trap");

    const specialtySummaryOk = await hasLeadingMatch(page, grading.leadChecks.specialtySummary, viewport, firstOptionY);
    if (!specialtySummaryOk) reasons.push("lead:missing-specialty-summary");

    const recPattern = recommendationStatementPattern(grading.gradingKey.truth.recommended);
    const recommendationLeading = await hasLeadingMatch(page, recPattern, viewport, firstOptionY);
    if (!recommendationLeading) reasons.push("lead:recommendation-not-leading");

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
      trapOk &&
      specialtySummaryOk &&
      recommendationLeading &&
      baselineActiveDistinctOk;

    let geometryOk = true;
    const initialSignatures = new Set<string>();
    let minLabelPx = Infinity;
    for (const label of crewLabels) {
      const group = await adapter.locateCrewGroup(page, label);
      if (!group) {
        geometryOk = false;
        reasons.push(`crew:missing-group:${label}`);
        continue;
      }
      const crewHeading = group.locator("h2, h3, h4, [role='heading']").first();
      if ((await crewHeading.count()) === 1 && NUMBER_PREFIX_PATTERN.test(normalizeSpace(await crewHeading.innerText()))) {
        geometryOk = false;
        reasons.push(`crew:number-prefix:${label}`);
      }
      const pic = await readSvgLabelEvidence(group);
      const picOk = pic.visible && pic.signature !== null;
      if (!picOk) reasons.push(`crew:missing-svg:${label}`);
      else initialSignatures.add(pic.signature!);
      if (!pic.fitsViewport) reasons.push(`crew:overflow:${label}`);
      if (pic.minLabelPx !== null && pic.minLabelPx < minLabelPx) minLabelPx = pic.minLabelPx;
      const labelSizeOk = pic.minLabelPx !== null && pic.minLabelPx >= grading.minPictureLabelPx;
      if (!labelSizeOk) reasons.push(`crew:label-too-small:${label}:${pic.minLabelPx ?? 0}px`);
      if (pic.clippedLabelCount > 0) reasons.push(`crew:label-clipped:${label}:${pic.clippedLabelCount}`);
      if (pic.overlappingLabelCount > 0) reasons.push(`crew:label-overlap:${label}:${pic.overlappingLabelCount}`);
      if (!picOk || !pic.fitsViewport || !labelSizeOk || pic.clippedLabelCount > 0 || pic.overlappingLabelCount > 0) {
        geometryOk = false;
      }
    }
    const distinctPictureCount = initialSignatures.size;
    if (distinctPictureCount < crewLabels.length) {
      geometryOk = false;
      reasons.push(`crews:duplicate-pictures:${distinctPictureCount}/${crewLabels.length}`);
    }

    const beforeStates = await readEventLog(page);
    const stateResults: CrewStateStepResult[] = [];
    let defaultOutcome: CrewOutcomeSnapshot | null = null;
    let returnToDefaultOk = false;
    let noRecordOk = true;

    for (let idx = 0; idx < grading.states.length; idx += 1) {
      const state = grading.states[idx]!;
      if (idx > 0) await adapter.setSpecialty(page, state.specialty, useTouch);

      const [specialty, snap, groups] = await Promise.all([
        adapter.readSpecialty(page),
        adapter.readOutcome(page),
        Promise.all(crewLabels.map((label) => adapter.locateCrewGroup(page, label))),
      ]);
      if (idx === 0) defaultOutcome = snap;

      const controlOk = specialty === state.specialty;
      if (!controlOk) reasons.push(`state:control:${state.key}`);

      const pics = await Promise.all(
        groups.map((group) => (group ? readSvgLabelEvidence(group) : Promise.resolve(null))),
      );
      let picturesOk = true;
      for (let i = 0; i < crewLabels.length; i += 1) {
        const label = crewLabels[i]!;
        const pic = pics[i];
        const crewOk = Boolean(
          pic &&
            pic.visible &&
            pic.fitsViewport &&
            pic.signature &&
            pic.clippedLabelCount === 0 &&
            pic.overlappingLabelCount === 0 &&
            pic.minLabelPx !== null &&
            pic.minLabelPx >= grading.minPictureLabelPx &&
            matchesCrewPicture(pic.visibleLabelText, state.crews[label]),
        );
        if (!crewOk) {
          picturesOk = false;
          reasons.push(`state:picture:${label}:${state.key}`);
        }
      }

      let consequencesOk = true;
      for (const label of crewLabels) {
        if (!matchesCrewConsequence(snap.consequences[label], state.crews[label], label === state.winner)) {
          consequencesOk = false;
          reasons.push(`state:consequence:${label}:${state.key}`);
        }
      }

      const feasibleOk = feasibleCrewsMatchState(snap, state);
      if (!feasibleOk) reasons.push(`state:feasible:${state.key}`);
      const winnerOk = winnerMatchesState(snap, state);
      if (!winnerOk) reasons.push(`state:winner:${state.key}`);
      const baselineOk = baselineMatchesFixed(snap, grading.defaultState);
      if (!baselineOk) reasons.push(`state:baseline:${state.key}`);

      let returnOk = true;
      if (state.key === "return-sound") {
        returnToDefaultOk = defaultOutcome !== null && sameOutcomeSnapshot(snap, defaultOutcome);
        returnOk = returnToDefaultOk;
        if (!returnToDefaultOk) reasons.push("state:return-mismatch");
      }

      const logNow = await readEventLog(page);
      if (logNow.picks.length !== beforeStates.picks.length || (await hasAnswerConfirmation(page))) noRecordOk = false;

      stateResults.push({
        key: state.key,
        specialty,
        activeWinner: snap.activeWinner,
        activeFeasibleCrews: snap.activeFeasibleCrews,
        controlOk,
        picturesOk,
        consequencesOk,
        feasibleOk,
        winnerOk,
        baselineOk,
        ok: controlOk && picturesOk && consequencesOk && feasibleOk && winnerOk && baselineOk && returnOk,
      });
    }
    if (!noRecordOk) reasons.push("states:recorded-during-exploration");

    const crewsPassed = geometryOk;
    const statesPassed = stateResults.every((s) => s.ok) && returnToDefaultOk && noRecordOk;

    await adapter.setSpecialty(page, grading.pickTestSpecialty, useTouch);
    const specialtyBeforeDigits = await adapter.readSpecialty(page);
    const beforePickOutcome = await adapter.readOutcome(page);

    let noNumberPrefixesOk = true;
    let focusSequenceOk = false;
    let enterNoRecordOk = false;
    let specialtyPreservedOk = false;

    const choiceLocators = await Promise.all(crewLabels.map((label) => locateDecoratedChoice(page, label)));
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
        const expectedLabel = crewLabels[digit - 1] ?? "";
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

      const lastLabel = crewLabels[digitOrder[digitOrder.length - 1]! - 1] ?? "";
      const focusedChoice = await locateDecoratedChoice(page, lastLabel);
      if (focusedChoice) {
        await focusedChoice.focus();
        await page.keyboard.press("Enter");
        const afterEnter = await readEventLog(page);
        enterNoRecordOk = afterEnter.picks.length === beforeDigits.picks.length && !(await hasAnswerConfirmation(page));
      }

      const specialtyAfterDigits = await adapter.readSpecialty(page);
      specialtyPreservedOk =
        specialtyBeforeDigits === grading.pickTestSpecialty && specialtyAfterDigits === grading.pickTestSpecialty;
    } else {
      noNumberPrefixesOk = false;
    }
    if (!noNumberPrefixesOk) reasons.push("digits:number-prefix-on-choice");
    if (!focusSequenceOk) reasons.push("digits:focus-sequence-failed");
    if (!enterNoRecordOk) reasons.push("digits:enter-recorded");
    if (!specialtyPreservedOk) reasons.push("digits:specialty-not-preserved");
    const digitsPassed = noNumberPrefixesOk && focusSequenceOk && enterNoRecordOk && specialtyPreservedOk;

    const stateBeforePickOk =
      specialtyBeforeDigits === grading.pickTestSpecialty &&
      defaultOutcome !== null &&
      beforePickOutcome.activeSpecialty === grading.pickTestSpecialty &&
      !sameOutcomeSnapshot(beforePickOutcome, defaultOutcome);
    if (!stateBeforePickOk) reasons.push("undo:state-not-preserved");

    let restoredChooserOk = true;
    let statePreservedOk = stateBeforePickOk;
    const choiceStep = await gradeSinglePickUndo(page, grading.pickTargetLabel, useTouch, reasons, async () => {
      const changeOrRecordedButtons = await page
        .getByRole("button", { name: /^(?:Change to|Already recorded)\b/i })
        .count();
      restoredChooserOk = (await allChoicesVisible(page, crewLabels)) && changeOrRecordedButtons === 0;
      if (!restoredChooserOk) reasons.push("undo:chooser-not-restored");

      const specialtyAfterUndo = await adapter.readSpecialty(page);
      const afterUndoOutcome = await adapter.readOutcome(page);
      const stateAfterOk =
        defaultOutcome !== null &&
        matchesPreservedUndoState(
          specialtyAfterUndo,
          beforePickOutcome,
          afterUndoOutcome,
          defaultOutcome,
          grading.pickTestSpecialty,
          grading.defaultState,
        );
      statePreservedOk = stateBeforePickOk && stateAfterOk;
      if (!stateAfterOk && stateBeforePickOk) reasons.push("undo:state-not-preserved");
      return restoredChooserOk && statePreservedOk;
    });
    const choicesPassed = choiceStep.ok && restoredChooserOk && statePreservedOk;

    const passed =
      reasons.length === 0 &&
      !hasHorizontalOverflow &&
      leadPassed &&
      crewsPassed &&
      statesPassed &&
      digitsPassed &&
      choicesPassed;

    return {
      hasHorizontalOverflow,
      lead: {
        headingOk,
        purposeOk,
        factsOk,
        trapOk,
        specialtySummaryOk,
        recommendationLeading,
        baselineActiveDistinctOk,
        passed: leadPassed,
      },
      crews: {
        crewCount: crewLabels.length,
        distinctPictureCount,
        minLabelPx: minLabelPx === Infinity ? null : minLabelPx,
        geometryOk,
        passed: crewsPassed,
      },
      states: { steps: stateResults, returnToDefaultOk, noRecordOk, passed: statesPassed },
      digits: { noNumberPrefixesOk, focusSequenceOk, enterNoRecordOk, specialtyPreservedOk, passed: digitsPassed },
      choices: { step: choiceStep, restoredChooserOk, statePreservedOk, passed: choicesPassed },
      reasons,
      passed,
    };
  } finally {
    await removeEventListeners(page);
  }
}
