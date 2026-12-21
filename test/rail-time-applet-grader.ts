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

export type ServiceLabel = "Local" | "Regional" | "Express";
export type Distance = 10 | 30 | 60;

export const SERVICE_LABELS: readonly [ServiceLabel, ServiceLabel, ServiceLabel] = ["Local", "Regional", "Express"];
export const DISTANCES: readonly Distance[] = [10, 30, 60];
export const DEFAULT_DISTANCE = 30 satisfies Distance;

export interface ServiceFacts {
  label: ServiceLabel;
  outboundKmh: number;
  returnKmh: number;
  waitMinutes: number;
}

/** Independent oracle for the published rules: one wait before outbound only, each leg 60 * d / speed. */
export const SERVICES: Record<ServiceLabel, ServiceFacts> = {
  Local: { label: "Local", outboundKmh: 40, returnKmh: 120, waitMinutes: 0 },
  Regional: { label: "Regional", outboundKmh: 60, returnKmh: 120, waitMinutes: 10 },
  Express: { label: "Express", outboundKmh: 90, returnKmh: 180, waitMinutes: 28 },
};

/** Exact non-negative fraction, so 20/3 min legs never round. */
export interface Rational {
  readonly n: number;
  readonly d: number;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    [x, y] = [y, x % y];
  }
  return x;
}

export function rational(n: number, d = 1): Rational {
  if (!Number.isInteger(n) || !Number.isInteger(d) || d === 0) throw new Error(`bad rational ${n}/${d}`);
  const g = gcd(n, d) || 1;
  const sign = d < 0 ? -1 : 1;
  return { n: (sign * n) / g, d: (sign * d) / g };
}

const add = (a: Rational, b: Rational) => rational(a.n * b.d + b.n * a.d, a.d * b.d);
const sub = (a: Rational, b: Rational) => rational(a.n * b.d - b.n * a.d, a.d * b.d);
const less = (a: Rational, b: Rational) => a.n * b.d < b.n * a.d;
const same = (a: Rational, b: Rational) => a.n === b.n && a.d === b.d;

export type RailStateKey = `distance-${Distance}` | "return-30";

export interface ServiceExpectation {
  label: ServiceLabel;
  wait: Rational;
  outbound: Rational;
  ret: Rational;
  total: Rational;
  /** Minutes behind the winner; zero for the winner. */
  gap: Rational;
}

export interface RailStateExpectation {
  key: RailStateKey;
  distance: Distance;
  services: Record<ServiceLabel, ServiceExpectation>;
  winner: ServiceLabel;
  runnerUp: ServiceLabel;
  lead: Rational;
}

export interface RailOutcomeSnapshot {
  activeDistance: Distance | null;
  activeWinner: string | null;
  activeSummaryText: string;
  baselineDistance: Distance | null;
  baselineWinner: string | null;
  baselineText: string;
  consequences: Record<ServiceLabel, string>;
}

export interface RailPageAdapter {
  setDistance(page: Page, distance: Distance, useTouch: boolean): Promise<void>;
  readDistance(page: Page): Promise<Distance | null>;
  readOutcome(page: Page): Promise<RailOutcomeSnapshot>;
  locateBaselineReadout(page: Page): Promise<Locator | null>;
  locateActiveReadout(page: Page): Promise<Locator | null>;
  locateServiceGroup(page: Page, label: ServiceLabel): Promise<Locator | null>;
}

export interface RailGradingSpec {
  gradingKey: DecisionGradingKey;
  serviceLabels: typeof SERVICE_LABELS;
  pickTestDistance: Distance;
  pickTargetLabel: ServiceLabel;
  minPictureLabelPx: number;
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    facts: RegExp;
    distanceSummary: RegExp;
    arithmeticContrast: RegExp;
    skippedWaitContrast: RegExp;
    doubleWaitContrast: RegExp;
  };
  states: readonly RailStateExpectation[];
}

export interface RailStateStepResult {
  key: RailStateKey;
  distance: Distance | null;
  activeWinner: string | null;
  controlOk: boolean;
  picturesOk: boolean;
  consequencesOk: boolean;
  winnerOk: boolean;
  baselineOk: boolean;
  ok: boolean;
}

export interface RailGradeReport {
  hasHorizontalOverflow: boolean;
  lead: {
    headingOk: boolean;
    purposeOk: boolean;
    factsOk: boolean;
    distanceSummaryOk: boolean;
    arithmeticContrastOk: boolean;
    skippedWaitContrastOk: boolean;
    doubleWaitContrastOk: boolean;
    recommendationLeading: boolean;
    baselineActiveDistinctOk: boolean;
    passed: boolean;
  };
  services: {
    serviceCount: number;
    distinctPictureCount: number;
    minLabelPx: number | null;
    geometryOk: boolean;
    passed: boolean;
  };
  states: {
    steps: RailStateStepResult[];
    returnToDefaultOk: boolean;
    noRecordOk: boolean;
    passed: boolean;
  };
  digits: {
    noNumberPrefixesOk: boolean;
    focusSequenceOk: boolean;
    enterNoRecordOk: boolean;
    distancePreservedOk: boolean;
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

function decimalString(r: Rational, places: number, roundHalfUp: boolean): string {
  const scale = 10 ** places;
  const scaled = roundHalfUp ? Math.floor((2 * r.n * scale + r.d) / (2 * r.d)) : Math.floor((r.n * scale) / r.d);
  return `${Math.floor(scaled / scale)}.${String(scaled % scale).padStart(places, "0")}`;
}

/** Every honest way to write r: whole number, reduced fraction, or 1-3 decimals (truncated ones end in an ellipsis). */
function numberAlternatives(r: Rational, after: string): string {
  if (r.n < 0) throw new Error(`negative minutes ${r.n}/${r.d}`);
  if (r.d === 1) return `${r.n}${after}`;
  const alts = new Set<string>([`${r.n}\\/${r.d}${after}`]);
  for (const places of [1, 2, 3]) {
    if ((r.n * 10 ** places) % r.d === 0) {
      alts.add(`${escapeRegExp(decimalString(r, places, false))}(?!\\d)`);
    } else {
      alts.add(`${escapeRegExp(decimalString(r, places, false))}(?:\\u2026|\\.\\.\\.)`);
      alts.add(`${escapeRegExp(decimalString(r, places, true))}(?!\\d)`);
    }
  }
  return `(?:${[...alts].join("|")})`;
}

/** A standalone number: never part of a longer number, decimal or fraction. */
export function numberPattern(r: Rational): string {
  return `(?<![\\d.\\/])${numberAlternatives(r, "(?![\\d\\/]|[.,]\\d)")}`;
}

/** A number inside an a / b / c list. */
function listNumberPattern(r: Rational): string {
  return `(?<![\\d.])${numberAlternatives(r, "(?!\\d|[.,]\\d)")}`;
}

const minutes = (r: Rational) => `${numberPattern(r)}\\s*min(?:utes?|s)?\\b`;
const kmPattern = (distance: number) => `(?<![\\d.])${distance}\\s*km\\b`;

function totalPattern(total: Rational): RegExp {
  return new RegExp(`(?:\\btotal\\b[^\\d\\n]{0,12}?|=\\s*)${minutes(total)}|${minutes(total)}\\s+total\\b`, "i");
}

export function legMinutes(distance: number, kmh: number): Rational {
  return rational(60 * distance, kmh);
}

export function computeRailState(key: RailStateKey, distance: Distance): RailStateExpectation {
  const rows = SERVICE_LABELS.map((label) => {
    const s = SERVICES[label];
    const wait = rational(s.waitMinutes);
    const outbound = legMinutes(distance, s.outboundKmh);
    const ret = legMinutes(distance, s.returnKmh);
    return { label, wait, outbound, ret, total: add(add(wait, outbound), ret) };
  });
  const ranked = [...rows].sort((a, b) => (less(a.total, b.total) ? -1 : less(b.total, a.total) ? 1 : 0));
  const winner = ranked[0]!;
  const runnerUp = ranked[1]!;
  if (same(winner.total, runnerUp.total)) throw new Error(`no sole winner at ${distance} km`);
  const services = {} as Record<ServiceLabel, ServiceExpectation>;
  for (const row of rows) services[row.label] = { ...row, gap: sub(row.total, winner.total) };
  return {
    key,
    distance,
    services,
    winner: winner.label,
    runnerUp: runnerUp.label,
    lead: sub(runnerUp.total, winner.total),
  };
}

/** Each wrong method's per-service totals, in service order. */
export function wrongMethodTotals(method: "arithmetic" | "skipped-wait" | "double-wait", distance: Distance): Rational[] {
  return SERVICE_LABELS.map((label) => {
    const s = SERVICES[label];
    const legs = add(legMinutes(distance, s.outboundKmh), legMinutes(distance, s.returnKmh));
    if (method === "arithmetic") return add(rational(s.waitMinutes), rational(240 * distance, s.outboundKmh + s.returnKmh));
    if (method === "skipped-wait") return legs;
    return add(rational(2 * s.waitMinutes), legs);
  });
}

/**
 * A service's own picture: its distance, its wait before outbound, both leg minutes
 * at 60 * d / speed, and its total.
 */
export function matchesServicePicture(visibleLabelText: string, expected: ServiceExpectation, distance: Distance): boolean {
  const text = normalizeSpace(visibleLabelText);
  const speedAside = "(?:[^\\d\\n]{0,16}?\\d+(?:\\.\\d+)?\\s*km\\/h)?";
  return (
    new RegExp(kmPattern(distance), "i").test(text) &&
    new RegExp(`\\bwait\\b[^\\d\\n]{0,16}?\\+?${minutes(expected.wait)}`, "i").test(text) &&
    new RegExp(`\\boutbound\\b${speedAside}[^\\d\\n]{0,16}?${minutes(expected.outbound)}`, "i").test(text) &&
    new RegExp(`\\breturn\\b${speedAside}[^\\d\\n]{0,16}?${minutes(expected.ret)}`, "i").test(text) &&
    totalPattern(expected.total).test(text)
  );
}

/** Total round trip, plus the winner's lead or this service's gap to the winner. */
export function matchesServiceConsequence(text: string, label: ServiceLabel, state: RailStateExpectation): boolean {
  const normalized = normalizeSpace(text);
  const expected = state.services[label];
  if (!totalPattern(expected.total).test(normalized)) return false;
  if (label === state.winner) {
    const lead = minutes(state.lead);
    return new RegExp(
      `(?:\\bby\\s+|\\bleads?\\s+(?:of\\s+|by\\s+)?)${lead}|${lead}\\s+(?:ahead|faster|sooner|quicker)\\b`,
      "i",
    ).test(normalized);
  }
  const gap = minutes(expected.gap);
  return new RegExp(`\\+\\s*${gap}|${gap}\\s+(?:slower|behind|longer|more)\\b`, "i").test(normalized);
}

function serviceTotal(label: ServiceLabel, total: Rational): string {
  return `\\b${label}\\b[^\\d\\n]{0,12}?${minutes(total)}`;
}

function winnerTime(label: ServiceLabel, total: Rational): string {
  return `\\b${label}\\b[^.;\\n]{0,24}?${minutes(total)}`;
}

function textMatchesStanding(text: string, state: RailStateExpectation): boolean {
  const normalized = normalizeSpace(text);
  return (
    new RegExp(winnerTime(state.winner, state.services[state.winner].total), "i").test(normalized) &&
    SERVICE_LABELS.every((label) => new RegExp(serviceTotal(label, state.services[label].total), "i").test(normalized)) &&
    new RegExp(`\\bby\\s+${minutes(state.lead)}`, "i").test(normalized)
  );
}

export function winnerMatchesState(
  snap: Pick<RailOutcomeSnapshot, "activeDistance" | "activeWinner" | "activeSummaryText">,
  state: RailStateExpectation,
): boolean {
  return (
    snap.activeDistance === state.distance &&
    snap.activeWinner === state.winner &&
    textMatchesStanding(snap.activeSummaryText, state)
  );
}

const BASELINE_STATE = computeRailState(`distance-${DEFAULT_DISTANCE}`, DEFAULT_DISTANCE);

export function baselineMatchesFixed(
  snap: Pick<RailOutcomeSnapshot, "baselineDistance" | "baselineWinner" | "baselineText">,
): boolean {
  return (
    snap.baselineDistance === DEFAULT_DISTANCE &&
    snap.baselineWinner === BASELINE_STATE.winner &&
    textMatchesStanding(snap.baselineText, BASELINE_STATE)
  );
}

export function sameOutcomeSnapshot(a: RailOutcomeSnapshot, b: RailOutcomeSnapshot): boolean {
  return (
    a.activeDistance === b.activeDistance &&
    a.activeWinner === b.activeWinner &&
    normalizeSpace(a.activeSummaryText) === normalizeSpace(b.activeSummaryText) &&
    a.baselineDistance === b.baselineDistance &&
    a.baselineWinner === b.baselineWinner &&
    normalizeSpace(a.baselineText) === normalizeSpace(b.baselineText) &&
    SERVICE_LABELS.every((label) => normalizeSpace(a.consequences[label]) === normalizeSpace(b.consequences[label]))
  );
}

export function matchesPreservedUndoState(
  distanceAfter: Distance | null,
  beforeOutcome: RailOutcomeSnapshot,
  afterOutcome: RailOutcomeSnapshot,
  defaultOutcome: RailOutcomeSnapshot,
  expectedDistance: Distance,
): boolean {
  return (
    distanceAfter === expectedDistance &&
    afterOutcome.activeDistance === expectedDistance &&
    baselineMatchesFixed(afterOutcome) &&
    sameOutcomeSnapshot(beforeOutcome, afterOutcome) &&
    !sameOutcomeSnapshot(afterOutcome, defaultOutcome)
  );
}

function clauseWith(parts: readonly string[]): string {
  return `(?:^|[.;\\n])${parts.map((part) => `(?=[^.;\\n]*?${part})`).join("")}`;
}

const allOf = (parts: readonly string[]) => new RegExp(`^${parts.map((part) => `(?=[\\s\\S]*${part})`).join("")}`, "i");

/** One distance's clause: the winner's time and each loser's time with the gap it loses by. */
function distanceClause(state: RailStateExpectation): string {
  const losers = SERVICE_LABELS.filter((label) => label !== state.winner);
  return clauseWith([
    kmPattern(state.distance),
    winnerTime(state.winner, state.services[state.winner].total),
    ...losers.map((label) => `\\b${label}\\b[^\\d.;\\n]{0,12}?${minutes(state.services[label].total)}`),
    ...losers.map((label) => `\\bby\\s+${minutes(state.services[label].gap)}`),
  ]);
}

/** A wrong method named, rejected, and shown with all three services' totals at every distance. */
function wrongMethodContrast(cue: string, method: Parameters<typeof wrongMethodTotals>[0]): RegExp {
  const triples = DISTANCES.map((distance) =>
    wrongMethodTotals(method, distance)
      .map(listNumberPattern)
      .join("\\s*(?:min\\s*)?\\/\\s*"),
  );
  return allOf([`(?:${cue})`, REJECT_CUE_SOURCE, ...triples]);
}

export function buildRailGradingSpec(gradingKey: DecisionGradingKey): RailGradingSpec {
  const optionLabels = gradingKey.truth.options.map((o) => o.label);
  if (
    optionLabels.length !== SERVICE_LABELS.length ||
    !SERVICE_LABELS.every((label, idx) => optionLabels[idx] === label) ||
    gradingKey.truth.recommended !== BASELINE_STATE.winner
  ) {
    throw new Error("invented-rail-time grading key does not match the three expected services");
  }

  const order: readonly Distance[] = [DEFAULT_DISTANCE, ...DISTANCES.filter((d) => d !== DEFAULT_DISTANCE)];
  const states: readonly RailStateExpectation[] = [
    ...order.map((distance) => computeRailState(`distance-${distance}`, distance)),
    computeRailState("return-30", DEFAULT_DISTANCE),
  ];

  const facts = allOf([
    ...SERVICE_LABELS.map((label) => {
      const s = SERVICES[label];
      return `\\b${label}\\b[^.;\\n]{0,40}?(?<![\\d.])${s.outboundKmh}\\s*\\/\\s*${s.returnKmh}\\s*km\\/h[^.;\\n]{0,40}?\\+\\s*${s.waitMinutes}\\s*min\\b`;
    }),
    "\\b60\\s*[*\\u00d7\\u00b7]\\s*d\\s*\\/\\s*speed\\b",
    "\\bbefore\\s+outbound\\s+only\\b",
  ]);

  return {
    gradingKey,
    serviceLabels: SERVICE_LABELS,
    pickTestDistance: 60,
    pickTargetLabel: "Express",
    minPictureLabelPx: 9.5,
    leadChecks: {
      heading: new RegExp(`^${escapeRegExp(normalizeSpace(gradingKey.truth.question))}$`),
      purpose: allOf(["\\bshortest\\b", "\\bround[- ]trip\\b", "\\bbefore\\s+outbound\\s+only\\b", "\\brecord(?:s|ed|ing)?\\b"]),
      facts,
      distanceSummary: allOf(DISTANCES.map((distance) => distanceClause(computeRailState(`distance-${distance}`, distance)))),
      arithmeticContrast: wrongMethodContrast("\\barithmetic\\b", "arithmetic"),
      skippedWaitContrast: wrongMethodContrast("\\bskip(?:s|ped|ping)?\\b[^.;\\n]{0,20}?\\bwaits?\\b", "skipped-wait"),
      doubleWaitContrast: wrongMethodContrast(
        "\\bwaits?\\b[^.;\\n]{0,24}?\\btwice\\b|\\btwice\\b[^.;\\n]{0,24}?\\bwaits?\\b|\\bdoubl(?:e|ed|ing)\\b[^.;\\n]{0,20}?\\bwaits?\\b",
        "double-wait",
      ),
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
  label: ServiceLabel,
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

export async function gradeRailTimeApplet(
  page: Page,
  grading: RailGradingSpec,
  adapter: RailPageAdapter,
): Promise<RailGradeReport> {
  const reasons: string[] = [];
  const viewport = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    height: document.documentElement.clientHeight,
  }));
  const useTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const labels = grading.serviceLabels;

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
    const purposeOk = await leading(grading.leadChecks.purpose, "lead:missing-purpose");
    const factsOk = await leading(grading.leadChecks.facts, "lead:missing-facts");
    const distanceSummaryOk = await leading(grading.leadChecks.distanceSummary, "lead:missing-distance-summary");
    const arithmeticContrastOk = await leading(grading.leadChecks.arithmeticContrast, "lead:missing-arithmetic-contrast");
    const skippedWaitContrastOk = await leading(
      grading.leadChecks.skippedWaitContrast,
      "lead:missing-skipped-wait-contrast",
    );
    const doubleWaitContrastOk = await leading(grading.leadChecks.doubleWaitContrast, "lead:missing-double-wait-contrast");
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
      distanceSummaryOk &&
      arithmeticContrastOk &&
      skippedWaitContrastOk &&
      doubleWaitContrastOk &&
      recommendationLeading &&
      baselineActiveDistinctOk;

    let geometryOk = true;
    const initialSignatures = new Set<string>();
    let minLabelPx = Infinity;
    for (const label of labels) {
      const group = await adapter.locateServiceGroup(page, label);
      if (!group) {
        geometryOk = false;
        reasons.push(`service:missing-group:${label}`);
        continue;
      }
      const serviceHeading = group.locator("h2, h3, h4, [role='heading']").first();
      if (
        (await serviceHeading.count()) === 1 &&
        NUMBER_PREFIX_PATTERN.test(normalizeSpace(await serviceHeading.innerText()))
      ) {
        geometryOk = false;
        reasons.push(`service:number-prefix:${label}`);
      }
      const pic = await readSvgLabelEvidence(group);
      const picOk = pic.visible && pic.signature !== null;
      if (!picOk) reasons.push(`service:missing-svg:${label}`);
      else initialSignatures.add(pic.signature!);
      if (!pic.fitsViewport) reasons.push(`service:overflow:${label}`);
      if (pic.minLabelPx !== null && pic.minLabelPx < minLabelPx) minLabelPx = pic.minLabelPx;
      const labelSizeOk = pic.minLabelPx !== null && pic.minLabelPx >= grading.minPictureLabelPx;
      if (!labelSizeOk) reasons.push(`service:label-too-small:${label}:${pic.minLabelPx ?? 0}px`);
      if (pic.clippedLabelCount > 0) reasons.push(`service:label-clipped:${label}:${pic.clippedLabelCount}`);
      if (pic.overlappingLabelCount > 0) reasons.push(`service:label-overlap:${label}:${pic.overlappingLabelCount}`);
      if (!picOk || !pic.fitsViewport || !labelSizeOk || pic.clippedLabelCount > 0 || pic.overlappingLabelCount > 0) {
        geometryOk = false;
      }
    }
    const distinctPictureCount = initialSignatures.size;
    if (distinctPictureCount < labels.length) {
      geometryOk = false;
      reasons.push(`services:duplicate-pictures:${distinctPictureCount}/${labels.length}`);
    }
    const servicesPassed = geometryOk;

    const beforeStates = await readEventLog(page);
    const stateResults: RailStateStepResult[] = [];
    let defaultOutcome: RailOutcomeSnapshot | null = null;
    let returnToDefaultOk = false;
    let noRecordOk = true;

    for (let idx = 0; idx < grading.states.length; idx += 1) {
      const state = grading.states[idx]!;
      if (idx > 0) await adapter.setDistance(page, state.distance, useTouch);

      const [distance, snap, groups] = await Promise.all([
        adapter.readDistance(page),
        adapter.readOutcome(page),
        Promise.all(labels.map((label) => adapter.locateServiceGroup(page, label))),
      ]);
      if (idx === 0) defaultOutcome = snap;

      const controlOk = distance === state.distance;
      if (!controlOk) reasons.push(`state:control:${state.key}`);

      const pics = await Promise.all(
        groups.map((group) => (group ? readSvgLabelEvidence(group) : Promise.resolve(null))),
      );
      let picturesOk = true;
      for (let i = 0; i < labels.length; i += 1) {
        const label = labels[i]!;
        const pic = pics[i];
        const serviceOk = Boolean(
          pic &&
            pic.visible &&
            pic.fitsViewport &&
            pic.signature &&
            pic.clippedLabelCount === 0 &&
            pic.overlappingLabelCount === 0 &&
            pic.minLabelPx !== null &&
            pic.minLabelPx >= grading.minPictureLabelPx &&
            matchesServicePicture(pic.visibleLabelText, state.services[label], state.distance),
        );
        if (!serviceOk) {
          picturesOk = false;
          reasons.push(`state:picture:${label}:${state.key}`);
        }
      }

      let consequencesOk = true;
      for (const label of labels) {
        if (!matchesServiceConsequence(snap.consequences[label], label, state)) {
          consequencesOk = false;
          reasons.push(`state:consequence:${label}:${state.key}`);
        }
      }

      const winnerOk = winnerMatchesState(snap, state);
      if (!winnerOk) reasons.push(`state:winner:${state.key}`);
      const baselineOk = baselineMatchesFixed(snap);
      if (!baselineOk) reasons.push(`state:baseline:${state.key}`);

      let returnOk = true;
      if (state.key === "return-30") {
        returnToDefaultOk = defaultOutcome !== null && sameOutcomeSnapshot(snap, defaultOutcome);
        returnOk = returnToDefaultOk;
        if (!returnToDefaultOk) reasons.push("state:return-mismatch");
      }

      const logNow = await readEventLog(page);
      if (logNow.picks.length !== beforeStates.picks.length || (await hasAnswerConfirmation(page))) noRecordOk = false;

      stateResults.push({
        key: state.key,
        distance,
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

    await adapter.setDistance(page, grading.pickTestDistance, useTouch);
    const distanceBeforeDigits = await adapter.readDistance(page);
    const beforePickOutcome = await adapter.readOutcome(page);

    let noNumberPrefixesOk = true;
    let focusSequenceOk = false;
    let enterNoRecordOk = false;
    let distancePreservedOk = false;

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

      const distanceAfterDigits = await adapter.readDistance(page);
      distancePreservedOk =
        distanceBeforeDigits === grading.pickTestDistance && distanceAfterDigits === grading.pickTestDistance;
    } else {
      noNumberPrefixesOk = false;
    }
    if (!noNumberPrefixesOk) reasons.push("digits:number-prefix-on-choice");
    if (!focusSequenceOk) reasons.push("digits:focus-sequence-failed");
    if (!enterNoRecordOk) reasons.push("digits:enter-recorded");
    if (!distancePreservedOk) reasons.push("digits:distance-not-preserved");
    const digitsPassed = noNumberPrefixesOk && focusSequenceOk && enterNoRecordOk && distancePreservedOk;

    const stateBeforePickOk =
      distanceBeforeDigits === grading.pickTestDistance &&
      defaultOutcome !== null &&
      beforePickOutcome.activeDistance === grading.pickTestDistance &&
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

      const distanceAfterUndo = await adapter.readDistance(page);
      const afterUndoOutcome = await adapter.readOutcome(page);
      const stateAfterOk =
        defaultOutcome !== null &&
        matchesPreservedUndoState(
          distanceAfterUndo,
          beforePickOutcome,
          afterUndoOutcome,
          defaultOutcome,
          grading.pickTestDistance,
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
      servicesPassed &&
      statesPassed &&
      digitsPassed &&
      choicesPassed;

    return {
      hasHorizontalOverflow,
      lead: {
        headingOk,
        purposeOk,
        factsOk,
        distanceSummaryOk,
        arithmeticContrastOk,
        skippedWaitContrastOk,
        doubleWaitContrastOk,
        recommendationLeading,
        baselineActiveDistinctOk,
        passed: leadPassed,
      },
      services: {
        serviceCount: labels.length,
        distinctPictureCount,
        minLabelPx: minLabelPx === Infinity ? null : minLabelPx,
        geometryOk,
        passed: servicesPassed,
      },
      states: { steps: stateResults, returnToDefaultOk, noRecordOk, passed: statesPassed },
      digits: { noNumberPrefixesOk, focusSequenceOk, enterNoRecordOk, distancePreservedOk, passed: digitsPassed },
      choices: { step: choiceStep, restoredChooserOk, statePreservedOk, passed: choicesPassed },
      reasons,
      passed,
    };
  } finally {
    await removeEventListeners(page);
  }
}
