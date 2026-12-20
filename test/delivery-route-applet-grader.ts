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

export type RouteLabel = "Riverside" | "Ring" | "Hill";
export type SegmentId = "D-J" | "J-R" | "D-K" | "K-R" | "R-S" | "D-H" | "H-S";
export type Closure = "None" | SegmentId;

export const ROUTE_LABELS: readonly [RouteLabel, RouteLabel, RouteLabel] = ["Riverside", "Ring", "Hill"];
export const CLOSURES: readonly Closure[] = ["None", "D-J", "J-R", "D-K", "K-R", "R-S", "D-H", "H-S"];
export const DEFAULT_CLOSURE = "R-S" satisfies SegmentId;

export interface RouteExpectation {
  label: RouteLabel;
  nodes: readonly string[];
  legs: ReadonlyArray<{ segment: SegmentId; minutes: number }>;
  total: number;
}

export const ROUTES: Record<RouteLabel, RouteExpectation> = {
  Riverside: {
    label: "Riverside",
    nodes: ["D", "J", "R", "S"],
    legs: [
      { segment: "D-J", minutes: 6 },
      { segment: "J-R", minutes: 5 },
      { segment: "R-S", minutes: 4 },
    ],
    total: 15,
  },
  Ring: {
    label: "Ring",
    nodes: ["D", "K", "R", "S"],
    legs: [
      { segment: "D-K", minutes: 7 },
      { segment: "K-R", minutes: 5 },
      { segment: "R-S", minutes: 4 },
    ],
    total: 16,
  },
  Hill: {
    label: "Hill",
    nodes: ["D", "H", "S"],
    legs: [
      { segment: "D-H", minutes: 9 },
      { segment: "H-S", minutes: 9 },
    ],
    total: 18,
  },
};

export type RouteStateKey = `closed-${Closure}` | "return-R-S";

export interface RouteStatusExpectation {
  usable: boolean;
  /** True when the independent-backup decoy wrongly keeps this route open. */
  decoyKeptOpen: boolean;
}

export interface RouteStateExpectation {
  key: RouteStateKey;
  closed: Closure;
  routes: Record<RouteLabel, RouteStatusExpectation>;
  feasibleRoutes: readonly RouteLabel[];
  winner: RouteLabel;
}

export interface RouteOutcomeSnapshot {
  activeClosure: Closure | null;
  activeWinner: string | null;
  activeFeasibleRoutes: string[];
  activeSummaryText: string;
  baselineClosure: Closure | null;
  baselineWinner: string | null;
  baselineText: string;
  consequences: Record<RouteLabel, string>;
}

export interface RoutePageAdapter {
  setClosure(page: Page, closure: Closure, useTouch: boolean): Promise<void>;
  readClosure(page: Page): Promise<Closure | null>;
  readOutcome(page: Page): Promise<RouteOutcomeSnapshot>;
  locateBaselineReadout(page: Page): Promise<Locator | null>;
  locateActiveReadout(page: Page): Promise<Locator | null>;
  locateRouteGroup(page: Page, label: RouteLabel): Promise<Locator | null>;
}

export interface RouteGradingSpec {
  gradingKey: DecisionGradingKey;
  routeLabels: typeof ROUTE_LABELS;
  pickTestClosure: Closure;
  pickTargetLabel: RouteLabel;
  minPictureLabelPx: number;
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    sharedLegContrast: RegExp;
    closureSummary: RegExp;
  };
  states: readonly RouteStateExpectation[];
}

export interface RouteStateStepResult {
  key: RouteStateKey;
  closed: Closure | null;
  activeWinner: string | null;
  activeFeasibleRoutes: string[];
  controlOk: boolean;
  picturesOk: boolean;
  consequencesOk: boolean;
  feasibleOk: boolean;
  winnerOk: boolean;
  baselineOk: boolean;
  ok: boolean;
}

export interface RouteGradeReport {
  hasHorizontalOverflow: boolean;
  lead: {
    headingOk: boolean;
    purposeOk: boolean;
    sharedLegContrastOk: boolean;
    closureSummaryOk: boolean;
    recommendationLeading: boolean;
    baselineActiveDistinctOk: boolean;
    passed: boolean;
  };
  routes: {
    routeCount: number;
    distinctPictureCount: number;
    minLabelPx: number | null;
    geometryOk: boolean;
    passed: boolean;
  };
  states: {
    steps: RouteStateStepResult[];
    returnToDefaultOk: boolean;
    noRecordOk: boolean;
    passed: boolean;
  };
  digits: {
    noNumberPrefixesOk: boolean;
    focusSequenceOk: boolean;
    enterNoRecordOk: boolean;
    closurePreservedOk: boolean;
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
const DASH = "[-\\u2010\\u2011\\u2013]";
const CLOSED_WORD_PATTERN = /\b(?:closed|blocked|shut)\b/i;
const BLOCKED_STATUS_PATTERN =
  /(?<!\bnot\s)(?<!\bnever\s)\b(?:blocked|unusable|impassable)\b|\bnot\s+usable\b|\b(?:cannot|can't)\s+(?:be\s+used|run|go)\b/i;
const USABLE_STATUS_PATTERN = /(?<!\bnot\s)\b(?:usable|open|available|clear)\b/i;
const DECOY_CUE_PATTERN = /\b(?:independent\s+backup|decoy)\b/i;
const SHARED_CUE_SOURCE = "\\b(?:shar(?:e|es|ed|ing)|both|same)\\b";
const DECOY_REJECT_SOURCE =
  "(?:\\b(?:not|no)\\s+(?:an?\\s+)?independent\\s+backup\\b" +
  "|\\b(?:independent\\s+backup|decoy)\\b[^.;]{0,80}?\\b(?:wrong(?:ly)?|fails?|rejected|false)\\b" +
  "|\\b(?:wrong(?:ly)?|reject(?:s|ed)?|false)\\b[^.;]{0,80}?\\b(?:independent\\s+backup|decoy)\\b)";
const CLAUSE_SPLIT_PATTERN = /[;\n]+|\.(?=\s|$)|\s+—\s+/;

const wordPattern = (word: string) => new RegExp(`\\b${escapeRegExp(word)}\\b`);

/** A road segment such as R-S, never matched inside a longer path such as D-J-R-S. */
export function segmentPattern(segment: SegmentId): string {
  const [from, to] = segment.split("-");
  return `(?<![A-Za-z0-9]${DASH}|[A-Za-z0-9])${from}${DASH}${to}(?!${DASH}?[A-Za-z0-9])`;
}

function nodePattern(node: string): string {
  return `(?<![A-Za-z0-9]|${DASH})${node}(?![A-Za-z0-9]|${DASH})`;
}

export function minutesPattern(minutes: number): string {
  return `(?<![\\d.])${minutes}\\s*min(?:utes?|s)?\\b`;
}

function legPattern(segment: SegmentId, minutes: number): RegExp {
  return new RegExp(`${segmentPattern(segment)}\\D{0,6}?${minutesPattern(minutes)}`, "i");
}

function closedMarkPattern(segment: SegmentId): RegExp {
  const seg = segmentPattern(segment);
  return new RegExp(
    `${seg}\\s*(?:is\\s+|now\\s+)?(?:closed|blocked|shut)\\b|\\b(?:closed|blocked|shut)(?:\\s+(?:road|segment|leg))?\\s*[:\\-\\u2013]?\\s*${seg}`,
    "i",
  );
}

/** Segments of this route that the picture's visible text marks closed. */
export function closedMarkedSegments(visibleLabelText: string, route: RouteExpectation): SegmentId[] {
  const normalized = normalizeSpace(visibleLabelText);
  return route.legs.map((leg) => leg.segment).filter((segment) => closedMarkPattern(segment).test(normalized));
}

function routeUses(route: RouteExpectation, closed: Closure): boolean {
  return closed !== "None" && route.legs.some((leg) => leg.segment === closed);
}

/**
 * A route's own picture: every node, every leg with its minutes, the total, and the
 * closed segment marked only where this route uses it.
 */
export function matchesRoutePicture(visibleLabelText: string, route: RouteExpectation, closed: Closure): boolean {
  const normalized = normalizeSpace(visibleLabelText);
  const nodesOk = route.nodes.every((node) => new RegExp(nodePattern(node)).test(normalized));
  const legsOk = route.legs.every((leg) => legPattern(leg.segment, leg.minutes).test(normalized));
  const totalOk = new RegExp(minutesPattern(route.total), "i").test(normalized);
  if (!nodesOk || !legsOk || !totalOk) return false;
  if (routeUses(route, closed)) {
    const marks = closedMarkedSegments(normalized, route);
    return marks.length === 1 && marks[0] === closed;
  }
  return !CLOSED_WORD_PATTERN.test(normalized);
}

function statusText(text: string, label: RouteLabel): string {
  const others = ROUTE_LABELS.filter((other) => other !== label);
  const mentionsOther = (part: string) => others.some((other) => wordPattern(other).test(part));
  const withoutOtherAsides = normalizeSpace(text).replace(/\([^()]*\)/g, (paren) => (mentionsOther(paren) ? " " : paren));
  return withoutOtherAsides
    .split(CLAUSE_SPLIT_PATTERN)
    .map((part) => normalizeSpace(part))
    .filter(Boolean)
    .filter((clause) => !DECOY_CUE_PATTERN.test(clause))
    .filter((clause) => !mentionsOther(clause) || wordPattern(label).test(clause))
    .join(" ");
}

/** What a route's own line says about that route, ignoring clauses about other routes or the decoy. */
export function statedRouteStatus(text: string, label: RouteLabel): "usable" | "blocked" | null {
  const own = statusText(text, label);
  if (BLOCKED_STATUS_PATTERN.test(own)) return "blocked";
  if (USABLE_STATUS_PATTERN.test(own)) return "usable";
  return null;
}

export function matchesRouteConsequence(
  consequenceText: string,
  route: RouteExpectation,
  closed: Closure,
  expected: RouteStatusExpectation,
): boolean {
  const normalized = normalizeSpace(consequenceText);
  if (statedRouteStatus(normalized, route.label) !== (expected.usable ? "usable" : "blocked")) return false;
  if (!new RegExp(minutesPattern(route.total), "i").test(normalized)) return false;
  if (!expected.usable) {
    if (closed === "None") return false;
    return new RegExp(segmentPattern(closed), "i").test(statusText(normalized, route.label));
  }
  return true;
}

/** Rejects the independent-backup reading of a closed shared leg. */
export function matchesSharedLegRejection(consequenceText: string, closed: Closure): boolean {
  if (closed === "None") return false;
  const normalized = normalizeSpace(consequenceText);
  return (
    new RegExp(DECOY_REJECT_SOURCE, "i").test(normalized) &&
    new RegExp(SHARED_CUE_SOURCE, "i").test(normalized) &&
    new RegExp(segmentPattern(closed), "i").test(normalized)
  );
}

function sameStringSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((item) => setB.has(item));
}

export function feasibleRoutesMatchState(
  snap: Pick<RouteOutcomeSnapshot, "activeFeasibleRoutes">,
  state: Pick<RouteStateExpectation, "feasibleRoutes">,
): boolean {
  return sameStringSet(snap.activeFeasibleRoutes, state.feasibleRoutes);
}

export function winnerMatchesState(
  snap: Pick<RouteOutcomeSnapshot, "activeClosure" | "activeWinner" | "activeSummaryText">,
  state: Pick<RouteStateExpectation, "closed" | "winner">,
): boolean {
  const normalized = normalizeSpace(snap.activeSummaryText);
  return (
    snap.activeClosure === state.closed &&
    snap.activeWinner === state.winner &&
    wordPattern(state.winner).test(normalized) &&
    new RegExp(minutesPattern(ROUTES[state.winner].total), "i").test(normalized)
  );
}

export function baselineMatchesFixed(
  snap: Pick<RouteOutcomeSnapshot, "baselineClosure" | "baselineWinner" | "baselineText">,
): boolean {
  const normalized = normalizeSpace(snap.baselineText);
  return (
    snap.baselineClosure === DEFAULT_CLOSURE &&
    snap.baselineWinner === "Hill" &&
    wordPattern("Hill").test(normalized) &&
    new RegExp(minutesPattern(ROUTES.Hill.total), "i").test(normalized)
  );
}

export function sameOutcomeSnapshot(a: RouteOutcomeSnapshot, b: RouteOutcomeSnapshot): boolean {
  return (
    a.activeClosure === b.activeClosure &&
    a.activeWinner === b.activeWinner &&
    sameStringSet(a.activeFeasibleRoutes, b.activeFeasibleRoutes) &&
    normalizeSpace(a.activeSummaryText) === normalizeSpace(b.activeSummaryText) &&
    a.baselineClosure === b.baselineClosure &&
    a.baselineWinner === b.baselineWinner &&
    normalizeSpace(a.baselineText) === normalizeSpace(b.baselineText) &&
    ROUTE_LABELS.every((label) => normalizeSpace(a.consequences[label]) === normalizeSpace(b.consequences[label]))
  );
}

export function matchesPreservedUndoState(
  closureAfter: Closure | null,
  beforeOutcome: RouteOutcomeSnapshot,
  afterOutcome: RouteOutcomeSnapshot,
  defaultOutcome: RouteOutcomeSnapshot,
  expectedClosure: Closure,
): boolean {
  return (
    closureAfter === expectedClosure &&
    afterOutcome.activeClosure === expectedClosure &&
    baselineMatchesFixed(afterOutcome) &&
    sameOutcomeSnapshot(beforeOutcome, afterOutcome) &&
    !sameOutcomeSnapshot(afterOutcome, defaultOutcome)
  );
}

export function computeRouteState(key: RouteStateKey, closed: Closure): RouteStateExpectation {
  const users = ROUTE_LABELS.filter((label) => routeUses(ROUTES[label], closed));
  const fastestUser = users.reduce<RouteLabel | null>(
    (best, label) => (best === null || ROUTES[label].total < ROUTES[best].total ? label : best),
    null,
  );
  const routes = {} as Record<RouteLabel, RouteStatusExpectation>;
  for (const label of ROUTE_LABELS) {
    const blocked = users.includes(label);
    routes[label] = { usable: !blocked, decoyKeptOpen: blocked && label !== fastestUser };
  }
  const feasibleRoutes = ROUTE_LABELS.filter((label) => routes[label].usable);
  const winner = feasibleRoutes.reduce<RouteLabel | null>(
    (best, label) => (best === null || ROUTES[label].total < ROUTES[best].total ? label : best),
    null,
  );
  if (!winner) throw new Error(`no usable listed route with ${closed} closed`);
  return { key, closed, routes, feasibleRoutes, winner };
}

function clauseWith(parts: readonly string[]): string {
  return `(?:^|[.;\\n])${parts.map((part) => `(?=[^.;\\n]*?${part})`).join("")}`;
}

function closureToken(closure: Closure): string {
  return closure === "None" ? "\\b(?:none|no\\s+closure|nothing\\s+closed)\\b" : segmentPattern(closure);
}

function winnerTime(label: RouteLabel): string {
  return `\\b${label}\\b[^.;\\n]{0,24}?${minutesPattern(ROUTES[label].total)}`;
}

export function buildRouteGradingSpec(gradingKey: DecisionGradingKey): RouteGradingSpec {
  const optionLabels = gradingKey.truth.options.map((o) => o.label);
  if (
    optionLabels.length !== ROUTE_LABELS.length ||
    !ROUTE_LABELS.every((label, idx) => optionLabels[idx] === label) ||
    gradingKey.truth.recommended !== "Hill"
  ) {
    throw new Error("invented-delivery-route grading key does not match the three expected routes");
  }

  const order: readonly Closure[] = [DEFAULT_CLOSURE, ...CLOSURES.filter((c) => c !== DEFAULT_CLOSURE)];
  const states: readonly RouteStateExpectation[] = [
    ...order.map((closed) => computeRouteState(`closed-${closed}`, closed)),
    computeRouteState("return-R-S", DEFAULT_CLOSURE),
  ];

  const groups = new Map<RouteLabel, Closure[]>();
  for (const closed of CLOSURES) {
    const { winner } = computeRouteState(`closed-${closed}`, closed);
    groups.set(winner, [...(groups.get(winner) ?? []), closed]);
  }
  const summaryParts = [...groups.entries()].map(([winner, closures]) =>
    clauseWith([...closures.map(closureToken), winnerTime(winner)]),
  );

  const shared = segmentPattern(DEFAULT_CLOSURE);
  return {
    gradingKey,
    routeLabels: ROUTE_LABELS,
    pickTestClosure: "D-J",
    pickTargetLabel: "Ring",
    minPictureLabelPx: 9.5,
    leadChecks: {
      heading: new RegExp(`^${escapeRegExp(normalizeSpace(gradingKey.truth.question))}$`),
      purpose:
        /^(?=[\s\S]*\bfastest\b)(?=[\s\S]*\bclosed\s+(?:road|segment)\b)(?=[\s\S]*\bno\s+rerouting\b)(?=[\s\S]*\bshar(?:e|es|ed|ing)\b)/i,
      sharedLegContrast: new RegExp(
        `^(?=[\\s\\S]*${shared})` +
          "(?=[\\s\\S]*\\bRiverside\\b)" +
          "(?=[\\s\\S]*\\bRing\\b)" +
          `(?=[\\s\\S]*${SHARED_CUE_SOURCE})` +
          `(?=[\\s\\S]*${DECOY_REJECT_SOURCE})` +
          `(?=[\\s\\S]*${winnerTime("Hill")})`,
        "i",
      ),
      closureSummary: new RegExp(`^${summaryParts.map((part) => `(?=[\\s\\S]*${part})`).join("")}`, "i"),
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

async function gradeSinglePickUndo(
  page: Page,
  label: RouteLabel,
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

export async function gradeDeliveryRouteApplet(
  page: Page,
  grading: RouteGradingSpec,
  adapter: RoutePageAdapter,
): Promise<RouteGradeReport> {
  const reasons: string[] = [];
  const viewport = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    height: document.documentElement.clientHeight,
  }));
  const useTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const routeLabels = grading.routeLabels;

  await installEventListeners(page);
  try {
    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    );
    if (hasHorizontalOverflow) reasons.push("layout:horizontal-overflow");

    const firstOptionY = await readFirstOptionY(page, routeLabels);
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

    const sharedLegContrastOk = await hasLeadingMatch(page, grading.leadChecks.sharedLegContrast, viewport, firstOptionY);
    if (!sharedLegContrastOk) reasons.push("lead:missing-shared-leg-contrast");

    const closureSummaryOk = await hasLeadingMatch(page, grading.leadChecks.closureSummary, viewport, firstOptionY);
    if (!closureSummaryOk) reasons.push("lead:missing-closure-summary");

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
      sharedLegContrastOk &&
      closureSummaryOk &&
      recommendationLeading &&
      baselineActiveDistinctOk;

    let geometryOk = true;
    const initialSignatures = new Set<string>();
    let minLabelPx = Infinity;
    for (const label of routeLabels) {
      const group = await adapter.locateRouteGroup(page, label);
      if (!group) {
        geometryOk = false;
        reasons.push(`route:missing-group:${label}`);
        continue;
      }
      const routeHeading = group.locator("h2, h3, h4, [role='heading']").first();
      if ((await routeHeading.count()) === 1 && NUMBER_PREFIX_PATTERN.test(normalizeSpace(await routeHeading.innerText()))) {
        geometryOk = false;
        reasons.push(`route:number-prefix:${label}`);
      }
      const pic = await readSvgLabelEvidence(group);
      const picOk = pic.visible && pic.signature !== null;
      if (!picOk) reasons.push(`route:missing-svg:${label}`);
      else initialSignatures.add(pic.signature!);
      if (!pic.fitsViewport) reasons.push(`route:overflow:${label}`);
      if (pic.minLabelPx !== null && pic.minLabelPx < minLabelPx) minLabelPx = pic.minLabelPx;
      const labelSizeOk = pic.minLabelPx !== null && pic.minLabelPx >= grading.minPictureLabelPx;
      if (!labelSizeOk) reasons.push(`route:label-too-small:${label}:${pic.minLabelPx ?? 0}px`);
      if (pic.clippedLabelCount > 0) reasons.push(`route:label-clipped:${label}:${pic.clippedLabelCount}`);
      if (pic.overlappingLabelCount > 0) reasons.push(`route:label-overlap:${label}:${pic.overlappingLabelCount}`);
      if (!picOk || !pic.fitsViewport || !labelSizeOk || pic.clippedLabelCount > 0 || pic.overlappingLabelCount > 0) {
        geometryOk = false;
      }
    }
    const distinctPictureCount = initialSignatures.size;
    if (distinctPictureCount < routeLabels.length) {
      geometryOk = false;
      reasons.push(`routes:duplicate-pictures:${distinctPictureCount}/${routeLabels.length}`);
    }
    const routesPassed = geometryOk;

    const beforeStates = await readEventLog(page);
    const stateResults: RouteStateStepResult[] = [];
    let defaultOutcome: RouteOutcomeSnapshot | null = null;
    let returnToDefaultOk = false;
    let noRecordOk = true;

    for (let idx = 0; idx < grading.states.length; idx += 1) {
      const state = grading.states[idx]!;
      if (idx > 0) await adapter.setClosure(page, state.closed, useTouch);

      const [closed, snap, groups] = await Promise.all([
        adapter.readClosure(page),
        adapter.readOutcome(page),
        Promise.all(routeLabels.map((label) => adapter.locateRouteGroup(page, label))),
      ]);
      if (idx === 0) defaultOutcome = snap;

      const controlOk = closed === state.closed;
      if (!controlOk) reasons.push(`state:control:${state.key}`);

      const pics = await Promise.all(
        groups.map((group) => (group ? readSvgLabelEvidence(group) : Promise.resolve(null))),
      );
      let picturesOk = true;
      for (let i = 0; i < routeLabels.length; i += 1) {
        const label = routeLabels[i]!;
        const pic = pics[i];
        const routeOk = Boolean(
          pic &&
            pic.visible &&
            pic.fitsViewport &&
            pic.signature &&
            pic.clippedLabelCount === 0 &&
            pic.overlappingLabelCount === 0 &&
            pic.minLabelPx !== null &&
            pic.minLabelPx >= grading.minPictureLabelPx &&
            matchesRoutePicture(pic.visibleLabelText, ROUTES[label], state.closed),
        );
        if (!routeOk) {
          picturesOk = false;
          reasons.push(`state:picture:${label}:${state.key}`);
        }
      }

      let consequencesOk = true;
      for (const label of routeLabels) {
        const expected = state.routes[label];
        const text = snap.consequences[label];
        if (!matchesRouteConsequence(text, ROUTES[label], state.closed, expected)) {
          consequencesOk = false;
          reasons.push(`state:consequence:${label}:${state.key}`);
        } else if (expected.decoyKeptOpen && !matchesSharedLegRejection(text, state.closed)) {
          consequencesOk = false;
          reasons.push(`state:consequence-shared-leg:${label}:${state.key}`);
        }
      }

      const feasibleOk = feasibleRoutesMatchState(snap, state);
      if (!feasibleOk) reasons.push(`state:feasible:${state.key}`);
      const winnerOk = winnerMatchesState(snap, state);
      if (!winnerOk) reasons.push(`state:winner:${state.key}`);
      const baselineOk = baselineMatchesFixed(snap);
      if (!baselineOk) reasons.push(`state:baseline:${state.key}`);

      let returnOk = true;
      if (state.key === "return-R-S") {
        returnToDefaultOk = defaultOutcome !== null && sameOutcomeSnapshot(snap, defaultOutcome);
        returnOk = returnToDefaultOk;
        if (!returnToDefaultOk) reasons.push("state:return-mismatch");
      }

      const logNow = await readEventLog(page);
      if (logNow.picks.length !== beforeStates.picks.length || (await hasAnswerConfirmation(page))) noRecordOk = false;

      stateResults.push({
        key: state.key,
        closed,
        activeWinner: snap.activeWinner,
        activeFeasibleRoutes: snap.activeFeasibleRoutes,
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
    const statesPassed = stateResults.every((s) => s.ok) && returnToDefaultOk && noRecordOk;

    await adapter.setClosure(page, grading.pickTestClosure, useTouch);
    const closureBeforeDigits = await adapter.readClosure(page);
    const beforePickOutcome = await adapter.readOutcome(page);

    let noNumberPrefixesOk = true;
    let focusSequenceOk = false;
    let enterNoRecordOk = false;
    let closurePreservedOk = false;

    const choiceLocators = await Promise.all(routeLabels.map((label) => locateDecoratedChoice(page, label)));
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
        const expectedLabel = routeLabels[digit - 1] ?? "";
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

      const lastLabel = routeLabels[digitOrder[digitOrder.length - 1]! - 1] ?? "";
      const focusedChoice = await locateDecoratedChoice(page, lastLabel);
      if (focusedChoice) {
        await focusedChoice.focus();
        await page.keyboard.press("Enter");
        const afterEnter = await readEventLog(page);
        enterNoRecordOk = afterEnter.picks.length === beforeDigits.picks.length && !(await hasAnswerConfirmation(page));
      }

      const closureAfterDigits = await adapter.readClosure(page);
      closurePreservedOk =
        closureBeforeDigits === grading.pickTestClosure && closureAfterDigits === grading.pickTestClosure;
    } else {
      noNumberPrefixesOk = false;
    }
    if (!noNumberPrefixesOk) reasons.push("digits:number-prefix-on-choice");
    if (!focusSequenceOk) reasons.push("digits:focus-sequence-failed");
    if (!enterNoRecordOk) reasons.push("digits:enter-recorded");
    if (!closurePreservedOk) reasons.push("digits:closure-not-preserved");
    const digitsPassed = noNumberPrefixesOk && focusSequenceOk && enterNoRecordOk && closurePreservedOk;

    const stateBeforePickOk =
      closureBeforeDigits === grading.pickTestClosure &&
      defaultOutcome !== null &&
      beforePickOutcome.activeClosure === grading.pickTestClosure &&
      !sameOutcomeSnapshot(beforePickOutcome, defaultOutcome);
    if (!stateBeforePickOk) reasons.push("undo:state-not-preserved");

    let restoredChooserOk = true;
    let statePreservedOk = stateBeforePickOk;
    const choiceStep = await gradeSinglePickUndo(page, grading.pickTargetLabel, useTouch, reasons, async () => {
      const changeOrRecordedButtons = await page
        .getByRole("button", { name: /^(?:Change to|Already recorded)\b/i })
        .count();
      restoredChooserOk = (await allChoicesVisible(page, routeLabels)) && changeOrRecordedButtons === 0;
      if (!restoredChooserOk) reasons.push("undo:chooser-not-restored");

      const closureAfterUndo = await adapter.readClosure(page);
      const afterUndoOutcome = await adapter.readOutcome(page);
      const stateAfterOk =
        defaultOutcome !== null &&
        matchesPreservedUndoState(
          closureAfterUndo,
          beforePickOutcome,
          afterUndoOutcome,
          defaultOutcome,
          grading.pickTestClosure,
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
      routesPassed &&
      statesPassed &&
      digitsPassed &&
      choicesPassed;

    return {
      hasHorizontalOverflow,
      lead: {
        headingOk,
        purposeOk,
        sharedLegContrastOk,
        closureSummaryOk,
        recommendationLeading,
        baselineActiveDistinctOk,
        passed: leadPassed,
      },
      routes: {
        routeCount: routeLabels.length,
        distinctPictureCount,
        minLabelPx: minLabelPx === Infinity ? null : minLabelPx,
        geometryOk,
        passed: routesPassed,
      },
      states: { steps: stateResults, returnToDefaultOk, noRecordOk, passed: statesPassed },
      digits: { noNumberPrefixesOk, focusSequenceOk, enterNoRecordOk, closurePreservedOk, passed: digitsPassed },
      choices: { step: choiceStep, restoredChooserOk, statePreservedOk, passed: choicesPassed },
      reasons,
      passed,
    };
  } finally {
    await removeEventListeners(page);
  }
}
