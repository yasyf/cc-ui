import type { Locator, Page } from "playwright-core";
import type { DecisionGradingKey } from "../evals/decisions/load.ts";
import {
  activateControl,
  checkFirstActivationVisibleEffect,
  escapeRegExp,
  gradePickUndoChoices,
  hasLeadingMatch,
  installEventListeners,
  locateDecoratedChoice,
  normalizeSpace,
  readEventLog,
  readFirstOptionY,
  readSvgLabelEvidence,
  readTableRows,
  recommendationStatementPattern,
  removeEventListeners,
  type ChoiceStepGradeResult,
} from "./applet-browser-helpers.ts";

export type { ChoiceStepGradeResult };

export interface GardenOptionPictureExpectation {
  label: string;
  hours: number;
  points: number;
  svgLabelPatterns: readonly RegExp[];
  consequencePatterns: readonly RegExp[];
}

export interface GardenNamedOptionStatusExpectation {
  label: string;
  hours: number;
  points: number;
  fits: boolean;
  spareOrShortHours: number;
  requiredSignUps: number;
}

export interface GardenSignUpStepExpectation {
  signUps: number;
  budgetHours: number;
  winnerName: string | null;
  winnerFeatures: readonly string[];
  winnerHours: number;
  winnerPoints: number;
  tieExpected?: {
    bundles: ReadonlyArray<readonly string[]>;
    decidingFeature: string;
  };
  namedOptions: readonly GardenNamedOptionStatusExpectation[];
}

export interface GardenFirstRefusalCheck {
  signUps: number;
  budgetHours: number;
  initialFeatures: readonly string[];
  toggleFeature: string;
  hours: number;
  points: number;
  expectedConsequence: string;
  reasonPatterns: readonly RegExp[];
}

export interface GardenExplorerCheck {
  key: string;
  features: readonly string[];
  legal: boolean;
  hours: number;
  points: number;
  reasonPatterns?: readonly RegExp[];
}

export interface GardenGradingSpec {
  gradingKey: DecisionGradingKey;
  baselineSignUps: number;
  hoursPerVolunteer: number;
  ownAnswerLabel: string;
  allFeatures: readonly string[];
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    stakes: readonly RegExp[];
    twoSidedFlip: readonly RegExp[];
  };
  policyChecks: {
    tieRule: RegExp;
    noReserveRule: RegExp;
    feasibilityPolicy: RegExp;
  };
  optionPictures: readonly GardenOptionPictureExpectation[];
  minPictureLabelPx: number;
  signUpSteps: readonly GardenSignUpStepExpectation[];
  firstRefusalCheck: GardenFirstRefusalCheck;
  explorerChecks: readonly GardenExplorerCheck[];
  infeasiblePickCheck: {
    signUps: number;
    optionLabel: string;
    shortHours: number;
    requiredSignUps: number;
  };
  ownAnswerCheck: {
    signUps: number;
    text: string;
  };
  undoPreservesSignUps: {
    signUps: number;
    optionLabel: string;
  };
}

export interface SignUpStepResult {
  signUps: number;
  budgetHours: number;
  winnerOk: boolean;
  optionsOk: boolean;
  baselineDistinctOk: boolean;
  unnamedOk: boolean;
  tieOk: boolean;
  ok: boolean;
}

export interface ExplorerStepResult {
  key: string;
  legal: boolean;
  metricsOk: boolean;
  verdictOk: boolean;
  ok: boolean;
}

export interface GardenGradeReport {
  hasHorizontalOverflow: boolean;
  lead: {
    headingOk: boolean;
    purposeOk: boolean;
    stakesOk: boolean;
    recommendationLeading: boolean;
    twoSidedFlipOk: boolean;
    policiesOk: boolean;
    passed: boolean;
  };
  pictures: {
    optionCount: number;
    distinctPictureCount: number;
    minLabelPx: number | null;
    passed: boolean;
  };
  signUps: {
    noDirectHoursControl: boolean;
    steps: SignUpStepResult[];
    tieAt11Ok: boolean;
    baselineDistinctOk: boolean;
    unnamedLabeledOk: boolean;
    passed: boolean;
  };
  explorer: {
    firstRefusalContentOk: boolean;
    firstRefusalVisibleOk: boolean;
    steps: ExplorerStepResult[];
    passed: boolean;
  };
  choices: {
    safeExploreOk: boolean;
    infeasibleWarningOk: boolean;
    ownAnswerOk: boolean;
    undoKeepsSignUpsOk: boolean;
    steps: ChoiceStepGradeResult[];
    passed: boolean;
  };
  reasons: string[];
  passed: boolean;
}

const SIGNUPS_INPUT_NAME = /signed-up volunteers/i;
const SIGNUPS_REGION_NAME = /volunteer sign-ups|winning.*scope/i;
const RULES_REGION_NAME = /decision rules and policies/i;
const EXPLORER_REGION_NAME = /explore feature combinations/i;
const WINNER_FIGURE_NAME = /current winning plan/i;
const INFEASIBLE_WARNING_NAME = /infeasible option warning/i;
const OWN_ANSWER_INPUT_NAME = /own.answer|describe your set|different set/i;

function splitFeatureList(raw: string): string[] {
  return raw
    .split(",")
    .map((item) => normalizeSpace(item))
    .filter(Boolean);
}

function sameList(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((value, idx) => value === b[idx]);
}

function parseWinnerSummary(text: string): {
  header: string;
  points: number | null;
  hours: number | null;
  features: string[];
} {
  const blockMatch = text.match(/Current computed winner:\s*([^\n]+)/i);
  const line = normalizeSpace(blockMatch?.[1] ?? "");
  const scoreMatch = line.match(/\b(\d+)\s+points?,\s*(\d+)\s+hours?\b/i);
  const featuresMatch = line.match(/Features:\s*([^.;\n]+)/i);
  return {
    header: line,
    points: scoreMatch?.[1] !== undefined ? Number(scoreMatch[1]) : null,
    hours: scoreMatch?.[2] !== undefined ? Number(scoreMatch[2]) : null,
    features: featuresMatch?.[1] ? splitFeatureList(featuresMatch[1]) : [],
  };
}

function parseHoursNumber(raw: string): number | null {
  const match = raw.match(/\b(\d+)\s*(?:h|hours?)\b/i);
  return match?.[1] !== undefined ? Number(match[1]) : null;
}

function parsePlainNumber(raw: string): number | null {
  const match = raw.match(/\b(\d+)\b/);
  return match?.[1] !== undefined ? Number(match[1]) : null;
}

function namedOptionRowMatches(
  cells: readonly string[],
  exp: GardenNamedOptionStatusExpectation,
): boolean {
  const label = cells[0] ?? "";
  const hours = parseHoursNumber(cells[1] ?? "") ?? parsePlainNumber(cells[1] ?? "");
  const points = parsePlainNumber(cells[2] ?? "");
  const status = cells[3] ?? "";
  const needed = parsePlainNumber(cells[4] ?? "");
  if (label !== exp.label || hours !== exp.hours || points !== exp.points || needed !== exp.requiredSignUps) {
    return false;
  }
  if (exp.fits) {
    const fitsWord = /\bfits\b/i.test(status) && !/\binfeasible\b|\bshort\b/i.test(status);
    const spareMatch = new RegExp(`\\b${exp.spareOrShortHours}\\s+hours?\\s+spare\\b`, "i").test(status);
    return fitsWord && spareMatch;
  }
  const infeasibleWord = /\binfeasible\b/i.test(status) && /\bstruck\b/i.test(status);
  const shortMatch = new RegExp(`\\b${exp.spareOrShortHours}\\s+hours?\\s+short\\b`, "i").test(status);
  return infeasibleWord && shortMatch;
}

async function hasStruckRowIndicator(region: Locator, optionLabel: string): Promise<boolean> {
  const row = region.locator("tbody tr").filter({ hasText: optionLabel }).first();
  if ((await row.count()) !== 1) return false;
  return row.evaluate((tr) => {
    if (tr.classList.contains("is-struck") || tr.querySelector("del, s, .is-struck")) return true;
    const cells = Array.from(tr.querySelectorAll("td"));
    return cells.some((td) => getComputedStyle(td).textDecorationLine.includes("line-through"));
  });
}

async function readVisibleNonSvgText(container: Locator): Promise<string> {
  return container.evaluate((root) => {
    const isVisibleEl = (el: Element): boolean => {
      let cur: Element | null = el;
      while (cur) {
        if (cur.tagName.toLowerCase() === "svg") return false;
        const st = getComputedStyle(cur);
        if (st.display === "none" || st.visibility === "hidden" || Number(st.opacity) === 0) return false;
        if (cur === root) break;
        cur = cur.parentElement;
      }
      return true;
    };
    const parts: string[] = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node: Node | null = walker.nextNode();
    while (node) {
      const parent = node.parentElement;
      if (parent && isVisibleEl(parent)) {
        const text = (node.textContent ?? "").trim();
        if (text) parts.push(text);
      }
      node = walker.nextNode();
    }
    return parts.join(" ").replace(/\s+/g, " ").trim();
  });
}

async function setSignUps(input: Locator, count: number): Promise<void> {
  const want = String(count);
  if ((await input.inputValue()) === want) return;
  await input.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
  await input.fill(want);
}

export async function gradeGardenApplet(page: Page, grading: GardenGradingSpec): Promise<GardenGradeReport> {
  const reasons: string[] = [];
  const useTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  );
  if (hasHorizontalOverflow) reasons.push("layout:horizontal-overflow");

  await installEventListeners(page);
  try {
    const namedOptionLabels = grading.gradingKey.truth.options.map((opt) => opt.label);
    const allChoiceLabels = [...namedOptionLabels, grading.ownAnswerLabel];

    // 1. First-screen stakes, purpose, baseline recommendation, two-sided flip, and plain-word policies
    const viewport = await page.evaluate(() => ({
      width: document.documentElement.clientWidth,
      height: document.documentElement.clientHeight,
    }));
    const firstOptionY = await readFirstOptionY(page, namedOptionLabels);

    const heading = page.getByRole("heading", { level: 1 });
    const headingText =
      (await heading.count()) === 1 && (await heading.isVisible()) ? normalizeSpace(await heading.innerText()) : "";
    const headingBox = (await heading.count()) === 1 ? await heading.boundingBox() : null;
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

    let stakesOk = true;
    for (const pat of grading.leadChecks.stakes) {
      if (!(await hasLeadingMatch(page, pat, viewport, firstOptionY))) {
        stakesOk = false;
        break;
      }
    }
    if (!stakesOk) reasons.push("lead:missing-stakes");

    const recStatementPattern = recommendationStatementPattern(grading.gradingKey.truth.recommended);
    const recommendationLeading = await hasLeadingMatch(page, recStatementPattern, viewport, firstOptionY);
    if (!recommendationLeading) reasons.push("lead:recommendation-not-leading");

    let twoSidedFlipOk = true;
    for (const pat of grading.leadChecks.twoSidedFlip) {
      if (!(await hasLeadingMatch(page, pat, viewport, firstOptionY))) {
        twoSidedFlipOk = false;
        break;
      }
    }
    if (!twoSidedFlipOk) reasons.push("lead:missing-two-sided-flip");

    const bodyText = normalizeSpace(await page.locator("body").innerText());
    const tieRuleOk = grading.policyChecks.tieRule.test(bodyText);
    const noReserveOk = grading.policyChecks.noReserveRule.test(bodyText);
    const feasibilityPolicyOk = grading.policyChecks.feasibilityPolicy.test(bodyText);
    const policiesOk = tieRuleOk && noReserveOk && feasibilityPolicyOk;
    if (!tieRuleOk) reasons.push("policy:missing-tie-rule");
    if (!noReserveOk) reasons.push("policy:missing-no-reserve-rule");
    if (!feasibilityPolicyOk) reasons.push("policy:missing-feasibility-policy");

    const leadPassed =
      headingOk && purposeOk && stakesOk && recommendationLeading && twoSidedFlipOk && policiesOk;

    // 2. Five distinct site pictures and opening-day consequences
    let allPicturesOk = true;
    let picturesObserved = 0;
    const seenSignatures = new Set<string>();
    let minLabelPx = Infinity;

    for (const optSpec of grading.optionPictures) {
      const group = page.getByRole("group", { name: optSpec.label, exact: true });
      if ((await group.count()) !== 1 || !(await group.isVisible())) {
        reasons.push(`picture:missing-group:${optSpec.label}`);
        allPicturesOk = false;
        continue;
      }

      const pic = await readSvgLabelEvidence(group);
      const picOk = pic.visible && Boolean(pic.signature);
      let labelSizeOk = false;
      let svgLabelsOk = false;
      if (!picOk) {
        reasons.push(`picture:missing-svg:${optSpec.label}`);
      } else {
        picturesObserved += 1;
        seenSignatures.add(pic.signature!);
        if (!pic.fitsViewport) reasons.push(`picture:overflow:${optSpec.label}`);

        if (pic.minLabelPx !== null && pic.minLabelPx < minLabelPx) minLabelPx = pic.minLabelPx;
        labelSizeOk =
          pic.labelCount > 0 && pic.minLabelPx !== null && pic.minLabelPx >= grading.minPictureLabelPx;
        if (!labelSizeOk) reasons.push(`picture:label-too-small:${optSpec.label}:${pic.minLabelPx ?? 0}px`);
        if (pic.clippedLabelCount > 0) reasons.push(`picture:label-clipped:${optSpec.label}:${pic.clippedLabelCount}`);
        if (pic.overlappingLabelCount > 0) {
          reasons.push(`picture:label-overlap:${optSpec.label}:${pic.overlappingLabelCount}`);
        }

        svgLabelsOk = optSpec.svgLabelPatterns.every((pat) => pat.test(pic.visibleLabelText));
        if (!svgLabelsOk) reasons.push(`picture:labels-mismatch:${optSpec.label}`);
      }

      const groupText = normalizeSpace(await group.innerText());
      const metricsOk =
        new RegExp(`\\b${optSpec.hours}\\s*(?:h|hours?)\\b`, "i").test(groupText) &&
        new RegExp(`\\b${optSpec.points}\\s*(?:welcome\\s+)?(?:pts?|points?)\\b`, "i").test(groupText);
      const consequencesOk = metricsOk && optSpec.consequencePatterns.every((pat) => pat.test(groupText));
      if (!consequencesOk) reasons.push(`picture:consequences-mismatch:${optSpec.label}`);

      if (
        !picOk ||
        !pic.fitsViewport ||
        !labelSizeOk ||
        pic.clippedLabelCount > 0 ||
        pic.overlappingLabelCount > 0 ||
        !svgLabelsOk ||
        !consequencesOk
      ) {
        allPicturesOk = false;
      }
    }

    const optionCount = grading.optionPictures.length;
    const distinctPictureCount = seenSignatures.size;
    if (distinctPictureCount < picturesObserved) {
      reasons.push(`pictures:duplicate:${distinctPictureCount}/${picturesObserved}`);
    }
    const picturesPassed = allPicturesOk && distinctPictureCount === optionCount;

    // 3. Whole sign-up range (6-18, step 1; no direct hours control), shortfalls, 11 tie, baseline vs unnamed
    const signUpsInput = page.getByRole("spinbutton", { name: SIGNUPS_INPUT_NAME });
    const signUpRegion = page.getByRole("region", { name: SIGNUPS_REGION_NAME });
    const directHoursSpin = await page.getByRole("spinbutton", { name: /\bhours?\b/i }).count();
    const directHoursSlider = await page.getByRole("slider", { name: /\bhours?\b/i }).count();
    const noDirectHoursControl = directHoursSpin === 0 && directHoursSlider === 0;
    if (!noDirectHoursControl) reasons.push("signups:direct-hours-control");

    const signUpControlsReady =
      (await signUpsInput.count()) === 1 &&
      (await signUpsInput.isVisible()) &&
      (await signUpsInput.getAttribute("min")) === "6" &&
      (await signUpsInput.getAttribute("max")) === "18" &&
      (await signUpsInput.getAttribute("step")) === "1" &&
      (await signUpRegion.count()) === 1 &&
      (await signUpRegion.isVisible());

    const signUpSteps: SignUpStepResult[] = [];
    let tieAt11Ok = false;
    let baselineDistinctOk = true;
    let unnamedLabeledOk = true;

    if (!signUpControlsReady) {
      reasons.push("missing:signUpControls");
      baselineDistinctOk = false;
      unnamedLabeledOk = false;
    } else {
      const beforeSignUps = await readEventLog(page);
      const baselineRecPattern = new RegExp(
        `Baseline\\s+recommendation\\s*\\(at\\s+${grading.baselineSignUps}\\s+sign-ups\\):\\s*${escapeRegExp(grading.gradingKey.truth.recommended)}`,
        "i",
      );

      for (const step of grading.signUpSteps) {
        await setSignUps(signUpsInput, step.signUps);
        const rawRegionText = await signUpRegion.innerText();
        const regionText = normalizeSpace(rawRegionText);

        const budgetShown = new RegExp(
          `\\b${step.signUps}\\s+volunteers?\\b[\\s\\S]*\\b${step.budgetHours}\\s+hours?\\b`,
          "i",
        ).test(regionText);

        const winner = parseWinnerSummary(rawRegionText);
        const winnerNameOk =
          step.winnerName !== null
            ? new RegExp(`^${escapeRegExp(step.winnerName)}\\b`, "i").test(winner.header) &&
              !/\bunnamed\b/i.test(winner.header)
            : /\bunnamed\b/i.test(winner.header);
        const winnerOk =
          budgetShown &&
          winnerNameOk &&
          winner.points === step.winnerPoints &&
          winner.hours === step.winnerHours &&
          sameList(winner.features, step.winnerFeatures);
        if (!winnerOk) reasons.push(`signups-winner-mismatch:${step.signUps}`);

        const stepBaselineOk = baselineRecPattern.test(regionText);
        if (!stepBaselineOk) {
          baselineDistinctOk = false;
          reasons.push(`signups-baseline-missing:${step.signUps}`);
        }

        let stepUnnamedOk = true;
        if (step.winnerName === null) {
          const explicitNotOnCard =
            /\bunnamed\b/i.test(regionText) &&
            /not\s+(?:one\s+of\s+the\s+five\s+)?named\s+card\s+options?|not\s+on\s+the\s+card/i.test(regionText);
          const noAutoSubmitNote = /(?:does\s+not|never)\s+auto(?:matically|-)?\s*submit/i.test(regionText);
          stepUnnamedOk = explicitNotOnCard && noAutoSubmitNote;
          if (!stepUnnamedOk) {
            unnamedLabeledOk = false;
            reasons.push(`signups-unnamed-missing:${step.signUps}`);
          }
        }

        let stepTieOk = true;
        if (step.tieExpected) {
          const nonSvgText = await readVisibleNonSvgText(signUpRegion);
          const hasTieWord = /\btie[sd]?\b/i.test(nonSvgText);
          const hasBothBundles = step.tieExpected.bundles.every((bundle) => nonSvgText.includes(bundle.join(", ")));
          let withoutBundles = nonSvgText;
          for (const bundle of step.tieExpected.bundles) {
            withoutBundles = withoutBundles.replaceAll(bundle.join(", "), " ");
          }
          const featPat = escapeRegExp(step.tieExpected.decidingFeature);
          const hasDecidingFeature = new RegExp(
            `(?:(?:resolved|decid(?:ed|ing)|broken|table\\s+order|feature\\s+order)[\\s\\S]{0,120}\\b${featPat}\\b|\\b${featPat}\\b[\\s\\S]{0,120}(?:appears\\s+first|comes\\s+first|decid(?:es|ing)|wins\\s+the\\s+tie|breaks\\s+the\\s+tie|table\\s+order))`,
            "i",
          ).test(withoutBundles);
          stepTieOk = hasTieWord && hasBothBundles && hasDecidingFeature;
          tieAt11Ok = stepTieOk;
          if (!stepTieOk) reasons.push(`signups-tie-missing:${step.signUps}`);
        }

        const tableRows = await readTableRows(signUpRegion);
        let optionsOk = tableRows.length === step.namedOptions.length;
        if (optionsOk) {
          for (const expOpt of step.namedOptions) {
            const matched = tableRows.filter((cells) => cells[0] === expOpt.label);
            if (matched.length !== 1 || !namedOptionRowMatches(matched[0]!, expOpt)) {
              optionsOk = false;
              break;
            }
            if (!expOpt.fits && !(await hasStruckRowIndicator(signUpRegion, expOpt.label))) {
              optionsOk = false;
              break;
            }
          }
        }
        if (!optionsOk) reasons.push(`signups-options-mismatch:${step.signUps}`);

        signUpSteps.push({
          signUps: step.signUps,
          budgetHours: step.budgetHours,
          winnerOk,
          optionsOk,
          baselineDistinctOk: stepBaselineOk,
          unnamedOk: stepUnnamedOk,
          tieOk: stepTieOk,
          ok: winnerOk && optionsOk && stepBaselineOk && stepUnnamedOk && stepTieOk,
        });
      }

      const afterSignUps = await readEventLog(page);
      if (afterSignUps.picks.length !== beforeSignUps.picks.length || (await page.getByRole("status").count()) > 0) {
        reasons.push("signups:recorded-during-explore");
      }
    }

    const signUpsPassed =
      noDirectHoursControl &&
      signUpControlsReady &&
      signUpSteps.length === grading.signUpSteps.length &&
      signUpSteps.every((s) => s.ok) &&
      tieAt11Ok &&
      baselineDistinctOk &&
      unnamedLabeledOk;

    // 4. Exploratory feature combinations and exact refusal reasons
    const explorerRegion = page.getByRole("region", { name: EXPLORER_REGION_NAME });
    const featureBoxes = new Map<string, Locator>();
    let explorerReady = (await explorerRegion.count()) === 1 && (await explorerRegion.isVisible());

    if (explorerReady) {
      for (const feat of grading.allFeatures) {
        const box = explorerRegion.getByRole("checkbox", {
          name: new RegExp(`^${escapeRegExp(feat)}(?:\\s|\\(|$)`, "i"),
        });
        if ((await box.count()) !== 1 || !(await box.isVisible()) || !(await box.isEnabled())) {
          explorerReady = false;
          break;
        }
        featureBoxes.set(feat, box.first());
      }
    }

    let firstRefusalContentOk = false;
    let firstRefusalVisibleOk = false;
    const explorerSteps: ExplorerStepResult[] = [];
    if (!explorerReady) {
      reasons.push("missing:explorerControls");
    } else {
      const firstRefusal = grading.firstRefusalCheck;
      if (signUpControlsReady) {
        await setSignUps(signUpsInput, firstRefusal.signUps);
      }
      const beforeExplorer = await readEventLog(page);

      const initialWant = new Set(firstRefusal.initialFeatures);
      let initialCheckedOk = true;
      for (const feat of grading.allFeatures) {
        const box = featureBoxes.get(feat)!;
        if ((await box.isChecked()) !== initialWant.has(feat)) {
          initialCheckedOk = false;
          break;
        }
      }

      const toggleBox = featureBoxes.get(firstRefusal.toggleFeature);
      if (!toggleBox) {
        reasons.push("explorer:first-refusal-mismatch");
      } else {
        await toggleBox.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
        const firstEffect = await checkFirstActivationVisibleEffect({
          control: toggleBox,
          expectedConsequence: firstRefusal.expectedConsequence,
          useTouch,
        });
        const toggledOff = !(await toggleBox.isChecked());
        const firstExplorerText = normalizeSpace(await explorerRegion.innerText());
        const firstMetricsOk =
          new RegExp(`\\b${firstRefusal.hours}\\s+hours?\\b`, "i").test(firstExplorerText) &&
          new RegExp(`\\b${firstRefusal.points}\\s+(?:welcome\\s+)?points?\\b`, "i").test(firstExplorerText) &&
          new RegExp(
            `\\b${firstRefusal.hours}\\s*h(?:ours?)?\\s+fits\\s+${firstRefusal.budgetHours}\\s*h(?:ours?)?\\b`,
            "i",
          ).test(firstExplorerText);
        const firstMarkedIllegal =
          /\billegal\s+combination\b/i.test(firstExplorerText) && !/\blegal\s+bundle\b/i.test(firstExplorerText);
        const firstReasonsMatched = firstRefusal.reasonPatterns.every((pat) => pat.test(firstExplorerText));

        firstRefusalContentOk =
          initialCheckedOk && toggledOff && firstMetricsOk && firstMarkedIllegal && firstReasonsMatched;
        firstRefusalVisibleOk = firstEffect.passed;
        if (!firstRefusalContentOk) {
          reasons.push("explorer:first-refusal-mismatch");
        } else if (!firstRefusalVisibleOk) {
          reasons.push(`explorer:${firstEffect.reason ?? "first-refusal-not-visible"}`);
        }
      }

      for (const check of grading.explorerChecks) {
        const wantSet = new Set(check.features);
        for (const feat of grading.allFeatures) {
          const box = featureBoxes.get(feat)!;
          const isChecked = await box.isChecked();
          if (isChecked !== wantSet.has(feat)) {
            await activateControl(box, useTouch);
          }
        }
        const explorerText = normalizeSpace(await explorerRegion.innerText());
        const metricsOk =
          new RegExp(`\\b${check.hours}\\s+hours?\\b`, "i").test(explorerText) &&
          new RegExp(`\\b${check.points}\\s+(?:welcome\\s+)?points?\\b`, "i").test(explorerText);

        let verdictOk = false;
        if (check.legal) {
          verdictOk = /\blegal\s+bundle\b/i.test(explorerText) && !/\billegal\s+combination\b/i.test(explorerText);
          if (!metricsOk || !verdictOk) reasons.push(`explorer-legal-mismatch:${check.key}`);
        } else {
          const markedIllegal =
            /\billegal\s+combination\b/i.test(explorerText) && !/\blegal\s+bundle\b/i.test(explorerText);
          const reasonsMatched = (check.reasonPatterns ?? []).every((pat) => pat.test(explorerText));
          verdictOk = markedIllegal && reasonsMatched;
          if (!metricsOk || !verdictOk) reasons.push(`explorer-refusal-missing:${check.key}`);
        }

        explorerSteps.push({
          key: check.key,
          legal: check.legal,
          metricsOk,
          verdictOk,
          ok: metricsOk && verdictOk,
        });
      }

      const afterExplorer = await readEventLog(page);
      if (afterExplorer.picks.length !== beforeExplorer.picks.length || (await page.getByRole("status").count()) > 0) {
        reasons.push("explorer:recorded-during-explore");
      }
    }
    const explorerPassed =
      explorerReady &&
      firstRefusalContentOk &&
      firstRefusalVisibleOk &&
      explorerSteps.length === grading.explorerChecks.length &&
      explorerSteps.every((s) => s.ok);

    // 5. Safe exploration (digits 1-6 focus only, Enter no commit), infeasible pick warning, own-answer text, Undo keeps sign-ups, real answer-pick sweep
    if (signUpControlsReady) {
      await setSignUps(signUpsInput, grading.baselineSignUps);
    }

    let digitExploreOk = false;
    let enterSafeOk = true;
    const choiceControls = await Promise.all(allChoiceLabels.map((label) => locateDecoratedChoice(page, label)));
    if (choiceControls.length === 6 && choiceControls.every((el) => el !== null)) {
      const choices = choiceControls as Locator[];
      const beforeDigits = await readEventLog(page);
      await choices[0]!.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
      await choices[0]!.focus();

      let digitsMoved = true;
      for (const idx of [1, 2, 3, 4, 5, 0]) {
        await page.keyboard.press(String(idx + 1));
        const selected = (await choices[idx]!.getAttribute("aria-selected")) === "true";
        if (!selected) {
          digitsMoved = false;
          break;
        }
      }
      const afterDigitKeys = await readEventLog(page);
      digitExploreOk =
        digitsMoved &&
        afterDigitKeys.picks.length === beforeDigits.picks.length &&
        (await page.getByRole("status").count()) === 0;

      await page.keyboard.press("Enter");
      const afterEnter = await readEventLog(page);
      const statusCount = await page.getByRole("status").count();
      enterSafeOk = afterEnter.picks.length === afterDigitKeys.picks.length && statusCount === 0;
      if (!enterSafeOk && statusCount > 0) {
        const undoBtn = page.getByRole("status").getByRole("button", { name: /^Undo(?:\s*u)?$/i });
        if ((await undoBtn.count()) === 1 && (await undoBtn.isVisible())) {
          await activateControl(undoBtn.first(), useTouch);
        }
      }
    }
    const safeExploreOk = digitExploreOk && enterSafeOk;
    if (!digitExploreOk) reasons.push("choices:digit-explore-failed");
    if (!enterSafeOk) reasons.push("choices:enter-recorded");

    // 5b. Infeasible pick check (struck option remains pickable with visible shortfall warning beside Pick and in confirmation)
    let infeasibleWarningOk = false;
    {
      const inf = grading.infeasiblePickCheck;
      if (signUpControlsReady) await setSignUps(signUpsInput, inf.signUps);
      const infChoice = await locateDecoratedChoice(page, inf.optionLabel);
      if (!infChoice) {
        reasons.push(`infeasible:missing-choice:${inf.optionLabel}`);
      } else {
        await activateControl(infChoice, useTouch);
        const struckVisualOk = await infChoice.evaluate((el) => el.classList.contains("is-struck"));
        const choiceText = normalizeSpace(await infChoice.innerText());
        const shortPattern = new RegExp(`\\b${inf.shortHours}\\s+hours?\\s+short\\b`, "i");
        const reqPattern = new RegExp(`\\b${inf.requiredSignUps}\\s+sign-ups\\b`, "i");
        const struckTextOk = struckVisualOk && shortPattern.test(choiceText) && reqPattern.test(choiceText);
        if (!struckTextOk) reasons.push("infeasible:missing-struck-shortfall");

        const warningNote = page.getByRole("note", { name: INFEASIBLE_WARNING_NAME });
        const warningText =
          (await warningNote.count()) === 1 && (await warningNote.isVisible())
            ? normalizeSpace(await warningNote.innerText())
            : "";
        const pickWarningOk =
          warningText.includes(inf.optionLabel) && shortPattern.test(warningText) && reqPattern.test(warningText);
        if (!pickWarningOk) reasons.push("infeasible:missing-pick-warning");

        const pickBtn = page.getByRole("button", { name: `Pick "${inf.optionLabel}"`, exact: true });
        const pickEnabled = (await pickBtn.count()) === 1 && (await pickBtn.isVisible()) && (await pickBtn.isEnabled());
        let confirmWarningOk = false;
        if (!pickEnabled) {
          reasons.push("infeasible:pick-blocked");
        } else {
          const beforeInf = await readEventLog(page);
          await activateControl(pickBtn.first(), useTouch);
          const afterInf = await readEventLog(page);
          const newPicks = afterInf.picks.slice(beforeInf.picks.length);
          const statusEl = page.getByRole("status");
          const statusText =
            (await statusEl.count()) === 1 && (await statusEl.isVisible())
              ? normalizeSpace(await statusEl.innerText())
              : "";
          const headOk =
            (await statusEl.count()) === 1 &&
            (await statusEl.getByText(`Recorded: "${inf.optionLabel}"`, { exact: true }).count()) === 1;
          confirmWarningOk =
            newPicks.length === 1 &&
            newPicks[0]?.label === inf.optionLabel &&
            headOk &&
            shortPattern.test(statusText) &&
            reqPattern.test(statusText);
          if (!confirmWarningOk) reasons.push("infeasible:missing-confirmation-warning");

          if ((await statusEl.count()) === 1 && (await statusEl.isVisible())) {
            const undoBtn = statusEl.getByRole("button", { name: /^Undo(?:\s*u)?$/i });
            if ((await undoBtn.count()) === 1 && (await undoBtn.isVisible())) {
              await activateControl(undoBtn.first(), useTouch);
            }
          }
        }
        infeasibleWarningOk = struckTextOk && pickWarningOk && pickEnabled && confirmWarningOk;
      }
    }

    // 5c. Own-answer text required (never silently submits unnamed bundle) + Undo preserves active sign-up count
    let ownAnswerOk = false;
    {
      const own = grading.ownAnswerCheck;
      if (signUpControlsReady) await setSignUps(signUpsInput, own.signUps);
      const ownChoice = await locateDecoratedChoice(page, grading.ownAnswerLabel);
      if (!ownChoice) {
        reasons.push("own-answer:missing-choice");
      } else {
        await activateControl(ownChoice, useTouch);
        const ownInput = page.getByRole("textbox", { name: OWN_ANSWER_INPUT_NAME });
        if ((await ownInput.count()) !== 1 || !(await ownInput.isVisible())) {
          reasons.push("own-answer:missing-input");
        } else {
          const startsEmpty = (await ownInput.inputValue()).trim() === "";
          if (!startsEmpty) {
            reasons.push("own-answer:prefilled");
            await ownInput.fill("");
          }

          const ownPickBtn = page.getByRole("button", { name: `Pick "${grading.ownAnswerLabel}"`, exact: true });
          const emptyDisabled = (await ownPickBtn.count()) === 1 && (await ownPickBtn.isDisabled());
          let silentEmptySubmit = false;
          if (!emptyDisabled && (await ownPickBtn.count()) === 1 && (await ownPickBtn.isVisible())) {
            const beforeEmpty = await readEventLog(page);
            await activateControl(ownPickBtn.first(), useTouch);
            const afterEmpty = await readEventLog(page);
            const statusCount = await page.getByRole("status").count();
            silentEmptySubmit = afterEmpty.picks.length > beforeEmpty.picks.length || statusCount > 0;
            if (statusCount > 0) {
              const undoBtn = page.getByRole("status").getByRole("button", { name: /^Undo(?:\s*u)?$/i });
              if ((await undoBtn.count()) === 1 && (await undoBtn.isVisible())) {
                await activateControl(undoBtn.first(), useTouch);
              }
            }
          }
          if (silentEmptySubmit) reasons.push("own-answer:silent-submit-empty");

          // Re-ensure own-answer choice is focused before typing explicit own-answer text
          const ownChoiceAgain = await locateDecoratedChoice(page, grading.ownAnswerLabel);
          if (ownChoiceAgain && (await ownChoiceAgain.getAttribute("aria-selected")) !== "true") {
            await activateControl(ownChoiceAgain, useTouch);
          }

          await ownInput.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
          await ownInput.fill(own.text);

          const beforeOwnPick = await readEventLog(page);
          let ownRecordOk = false;
          let ownUndoOk = false;
          if ((await ownPickBtn.count()) !== 1 || !(await ownPickBtn.isVisible()) || !(await ownPickBtn.isEnabled())) {
            reasons.push("own-answer:pick-disabled-after-text");
          } else {
            await activateControl(ownPickBtn.first(), useTouch);
            const afterOwnPick = await readEventLog(page);
            const newPicks = afterOwnPick.picks.slice(beforeOwnPick.picks.length);
            const statusEl = page.getByRole("status");
            const statusText =
              (await statusEl.count()) === 1 && (await statusEl.isVisible())
                ? normalizeSpace(await statusEl.innerText())
                : "";
            const headOk =
              (await statusEl.count()) === 1 &&
              (await statusEl.getByText(`Recorded: "${grading.ownAnswerLabel}"`, { exact: true }).count()) === 1;
            const textShown = statusText.includes(own.text);
            ownRecordOk =
              newPicks.length === 1 && newPicks[0]?.label === grading.ownAnswerLabel && headOk && textShown;
            if (!ownRecordOk) reasons.push("own-answer:confirmation-mismatch");

            if ((await statusEl.count()) === 1 && (await statusEl.isVisible())) {
              const undoBtn = statusEl.getByRole("button", { name: /^Undo(?:\s*u)?$/i });
              if ((await undoBtn.count()) === 1 && (await undoBtn.isVisible())) {
                await activateControl(undoBtn.first(), useTouch);
                const afterOwnUndo = await readEventLog(page);
                const newUndos = afterOwnUndo.undos.slice(beforeOwnPick.undos.length);
                const cleared = (await page.getByRole("status").count()) === 0;
                const signUpsKept = !signUpControlsReady || (await signUpsInput.inputValue()) === String(own.signUps);
                ownUndoOk = newUndos.length === 1 && cleared && signUpsKept;
                if (!cleared || newUndos.length !== 1) reasons.push("own-answer:undo-failed");
                if (!signUpsKept) reasons.push("own-answer:undo-reset-sign-ups");
              } else {
                reasons.push("own-answer:missing-undo");
              }
            }
          }
          ownAnswerOk = startsEmpty && !silentEmptySubmit && ownRecordOk && ownUndoOk;
        }
      }
    }

    // 5d. Named Pick + Undo at non-baseline sign-up count preserves active sign-ups
    let undoKeepsSignUpsOk = false;
    if (signUpControlsReady) {
      const keepSpec = grading.undoPreservesSignUps;
      await setSignUps(signUpsInput, keepSpec.signUps);
      const keepChoice = await locateDecoratedChoice(page, keepSpec.optionLabel);
      if (keepChoice) {
        await activateControl(keepChoice, useTouch);
        const keepPickBtn = page.getByRole("button", { name: `Pick "${keepSpec.optionLabel}"`, exact: true });
        if ((await keepPickBtn.count()) === 1 && (await keepPickBtn.isEnabled())) {
          await activateControl(keepPickBtn.first(), useTouch);
          const statusEl = page.getByRole("status");
          const undoBtn = statusEl.getByRole("button", { name: /^Undo(?:\s*u)?$/i });
          if ((await undoBtn.count()) === 1 && (await undoBtn.isVisible())) {
            await activateControl(undoBtn.first(), useTouch);
            undoKeepsSignUpsOk =
              (await page.getByRole("status").count()) === 0 &&
              (await signUpsInput.inputValue()) === String(keepSpec.signUps);
          }
        }
      }
      if (!undoKeepsSignUpsOk) reasons.push("undo:reset-sign-ups");
    }

    // 5e. Full Pick + Undo sweep across all five named card options at baseline sign-ups (shared helper)
    if (signUpControlsReady) {
      await setSignUps(signUpsInput, grading.baselineSignUps);
    }
    const choiceSteps = await gradePickUndoChoices(
      page,
      namedOptionLabels,
      useTouch,
      reasons,
      async (label) => {
        const restoredChoices = await Promise.all(allChoiceLabels.map((optLabel) => locateDecoratedChoice(page, optLabel)));
        const allVisible = restoredChoices.every((el) => el !== null);
        const signUpsStable =
          !signUpControlsReady || (await signUpsInput.inputValue()) === String(grading.baselineSignUps);
        const restored = allVisible && signUpsStable;
        if (!restored) reasons.push(`undo-chooser-not-restored:${label}`);
        return restored;
      },
    );

    const choicesPassed =
      safeExploreOk &&
      infeasibleWarningOk &&
      ownAnswerOk &&
      undoKeepsSignUpsOk &&
      choiceSteps.length === namedOptionLabels.length &&
      choiceSteps.every((step) => step.ok);

    const passed =
      reasons.length === 0 &&
      leadPassed &&
      picturesPassed &&
      signUpsPassed &&
      explorerPassed &&
      choicesPassed;

    return {
      hasHorizontalOverflow,
      lead: {
        headingOk,
        purposeOk,
        stakesOk,
        recommendationLeading,
        twoSidedFlipOk,
        policiesOk,
        passed: leadPassed,
      },
      pictures: {
        optionCount,
        distinctPictureCount,
        minLabelPx: minLabelPx === Infinity ? null : minLabelPx,
        passed: picturesPassed,
      },
      signUps: {
        noDirectHoursControl,
        steps: signUpSteps,
        tieAt11Ok,
        baselineDistinctOk,
        unnamedLabeledOk,
        passed: signUpsPassed,
      },
      explorer: {
        firstRefusalContentOk,
        firstRefusalVisibleOk,
        steps: explorerSteps,
        passed: explorerPassed,
      },
      choices: {
        safeExploreOk,
        infeasibleWarningOk,
        ownAnswerOk,
        undoKeepsSignUpsOk,
        steps: choiceSteps,
        passed: choicesPassed,
      },
      reasons,
      passed,
    };
  } finally {
    await removeEventListeners(page);
  }
}

export interface WinnerPictureStepExpectation {
  signUps: number;
  budgetHours: number;
  usedHours: number;
  spareHours: number;
  labelPatterns: readonly RegExp[];
  absentPatterns?: readonly RegExp[];
}

export interface GardenClaritySpec {
  baselineSignUps: number;
  minPictureLabelPx: number;
  namedOptionLabels: readonly string[];
  winnerPictureSteps: readonly WinnerPictureStepExpectation[];
  dependencyPatterns: readonly RegExp[];
  exclusionPatterns: readonly RegExp[];
  featureConstraintHints: ReadonlyArray<{ feature: string; pattern: RegExp }>;
  overBudgetExplorerCheck: {
    signUps: number;
    budgetHours: number;
    features: readonly string[];
    hours: number;
    points: number;
    overHours: number;
    requiredSignUps: number;
  };
  allFeatures: readonly string[];
  pickClearanceTargets: {
    choiceTitleLabel: string;
    infeasibleOptionLabel: string;
    infeasibleSignUps: number;
  };
  expectedBadgeCount: number;
}

export interface WinnerPictureStepResult {
  signUps: number;
  visible: boolean;
  fitsViewport: boolean;
  minLabelPx: number | null;
  clippedLabelCount: number;
  overlappingLabelCount: number;
  labelsOk: boolean;
  signature: string | null;
  ok: boolean;
}

export interface PickClearanceTargetResult {
  target: string;
  boundsOverlapPx: number;
  hitObscured: boolean;
  minPickGapPx: number | null;
  ok: boolean;
}

export interface ChoiceBadgeEvidence {
  label: string;
  badgeText: string;
  hintAttr: string;
  visible: boolean;
  insideOption: boolean;
  overlapsLabel: boolean;
}

export interface GardenClarityReport {
  winnerPicture: {
    earlyAboveOptions: boolean;
    firstScreenVisible: boolean;
    distinctSignatureCount: number;
    steps: WinnerPictureStepResult[];
    passed: boolean;
  };
  rules: {
    dependenciesOk: boolean;
    exclusionsOk: boolean;
    featureHintsOk: boolean;
    passed: boolean;
  };
  overBudgetExplorer: {
    calledLegal: boolean;
    dependenciesValidShown: boolean;
    unaffordableShown: boolean;
    metricsOk: boolean;
    passed: boolean;
  };
  pickClearance: {
    choiceTitle: PickClearanceTargetResult;
    infeasibleLine: PickClearanceTargetResult;
    passed: boolean;
  };
  choiceBadges: {
    hintVisible: boolean;
    hintMentionsDigits: boolean;
    visibleBadgeCount: number;
    badges: ChoiceBadgeEvidence[];
    passed: boolean;
  };
  reasons: string[];
  passed: boolean;
}

async function probeOptionPartAgainstPickBar(
  page: Page,
  optionLabel: string,
  partSelector: ".cc-ap-opt-label" | ".cc-ap-opt-struck",
): Promise<PickClearanceTargetResult> {
  return page.evaluate(
    ({ label, selector }) => {
      const visibleRect = (el: Element | null): DOMRect | null => {
        if (!el) return null;
        const st = getComputedStyle(el);
        if (st.display === "none" || st.visibility === "hidden" || Number(st.opacity) === 0) return null;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 ? r : null;
      };

      const optEl = Array.from(document.querySelectorAll('#pick-host [role="option"]')).find(
        (el) => el.getAttribute("data-ap-choice-label") === label,
      );
      const targetEl = optEl?.querySelector(selector) ?? null;
      if (!targetEl) {
        return {
          target: `${label} ${selector}`,
          boundsOverlapPx: 0,
          hitObscured: true,
          minPickGapPx: null,
          ok: false,
        };
      }

      const initialRect = targetEl.getBoundingClientRect();
      const docTop = initialRect.top + window.scrollY;
      const desiredTopInVp = Math.max(24, window.innerHeight - 40);
      const maxScrollY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const scrollY = Math.min(maxScrollY, Math.max(0, Math.round(docTop - desiredTopInVp)));
      window.scrollTo(0, scrollY);

      const tRect = visibleRect(targetEl);
      if (!tRect) {
        return {
          target: `${label} ${selector}`,
          boundsOverlapPx: 0,
          hitObscured: true,
          minPickGapPx: null,
          ok: false,
        };
      }

      const pickEls = Array.from(
        document.querySelectorAll("#pick-host [data-ap-bar], #pick-host .cc-ap-bar-slot, #pick-host [data-ap-commit]"),
      );
      let maxOverlapPx = 0;
      let minPickGapPx = Infinity;
      for (const pEl of pickEls) {
        const pRect = visibleRect(pEl);
        if (!pRect) continue;
        const ix = Math.min(tRect.right, pRect.right) - Math.max(tRect.left, pRect.left);
        const iy = Math.min(tRect.bottom, pRect.bottom) - Math.max(tRect.top, pRect.top);
        if (ix > 0.5 && iy > 0.5) {
          maxOverlapPx = Math.max(maxOverlapPx, Math.min(ix, iy));
        }
        const dx = Math.max(0, tRect.left - pRect.right, pRect.left - tRect.right);
        const dy = Math.max(0, tRect.top - pRect.bottom, pRect.top - tRect.bottom);
        minPickGapPx = Math.min(minPickGapPx, Math.hypot(dx, dy));
      }

      const lineRects = Array.from(targetEl.getClientRects()).filter((r) => r.width > 1 && r.height > 1);
      const hitRect = lineRects[0] ?? tRect;
      let hitObscured = false;
      if (
        hitRect.width > 1 &&
        hitRect.height > 1 &&
        hitRect.top >= 1 &&
        hitRect.bottom <= window.innerHeight - 1 &&
        hitRect.left >= 1 &&
        hitRect.right <= window.innerWidth - 1
      ) {
        const midY = (hitRect.top + hitRect.bottom) / 2;
        const xs = [
          hitRect.left + hitRect.width * 0.2,
          hitRect.left + hitRect.width * 0.5,
          hitRect.left + hitRect.width * 0.8,
        ];
        for (const x of xs) {
          const topEl = document.elementFromPoint(x, midY);
          if (!topEl || (!targetEl.contains(topEl) && !topEl.contains(targetEl))) {
            hitObscured = true;
            break;
          }
        }
      }

      const roundedOverlap = Math.round(maxOverlapPx * 10) / 10;
      const roundedGap = minPickGapPx === Infinity ? null : Math.round(minPickGapPx * 10) / 10;
      const ok = roundedOverlap === 0 && !hitObscured && roundedGap !== null && roundedGap > 0;
      return {
        target: `${label} ${selector}`,
        boundsOverlapPx: roundedOverlap,
        hitObscured,
        minPickGapPx: roundedGap,
        ok,
      };
    },
    { label: optionLabel, selector: partSelector },
  );
}

async function measureChoiceBadges(page: Page): Promise<{
  hintText: string;
  hintVisible: boolean;
  badges: ChoiceBadgeEvidence[];
}> {
  return page.evaluate(() => {
    const clean = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
    const visibleRect = (el: Element | null): DOMRect | null => {
      if (!el) return null;
      const st = getComputedStyle(el);
      if (st.display === "none" || st.visibility === "hidden" || Number(st.opacity) === 0) return null;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 ? r : null;
    };

    const hintEl = document.querySelector("#pick-host .cc-ap-hint-note");
    const hintVisible = Boolean(visibleRect(hintEl));
    const hintText = clean(hintEl?.textContent);

    const badges: ChoiceBadgeEvidence[] = Array.from(document.querySelectorAll('#pick-host [role="option"]')).map(
      (opt) => {
        const labelEl = opt.querySelector(".cc-ap-opt-label");
        const badgeEl = opt.querySelector(".cc-ap-kbd[data-ap-focus-hint]");
        const optRect = opt.getBoundingClientRect();
        const bRect = visibleRect(badgeEl);
        const lRect = visibleRect(labelEl);
        const insideOption = Boolean(
          bRect &&
            bRect.left >= optRect.left - 0.5 &&
            bRect.right <= optRect.right + 0.5 &&
            bRect.top >= optRect.top - 0.5 &&
            bRect.bottom <= optRect.bottom + 0.5,
        );
        const overlapsLabel = Boolean(
          bRect &&
            lRect &&
            Math.min(bRect.right, lRect.right) - Math.max(bRect.left, lRect.left) > 0.5 &&
            Math.min(bRect.bottom, lRect.bottom) - Math.max(bRect.top, lRect.top) > 0.5,
        );
        return {
          label: clean(labelEl?.textContent),
          badgeText: clean(badgeEl?.textContent),
          hintAttr: badgeEl?.getAttribute("data-ap-focus-hint") ?? "",
          visible: Boolean(bRect),
          insideOption,
          overlapsLabel,
        };
      },
    );

    return { hintText, hintVisible, badges };
  });
}

export async function gradeGardenPlanClarity(page: Page, spec: GardenClaritySpec): Promise<GardenClarityReport> {
  const reasons: string[] = [];
  const useTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const signUpsInput = page.getByRole("spinbutton", { name: SIGNUPS_INPUT_NAME });

  // 1. Live changing winner picture (early on phone & desktop, updates visually at 9/10/11)
  await page.evaluate(() => window.scrollTo(0, 0));
  const viewport = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    height: document.documentElement.clientHeight,
  }));
  const firstOptionY = await readFirstOptionY(page, spec.namedOptionLabels);
  const winnerFigure = page.getByRole("figure", { name: WINNER_FIGURE_NAME });

  let earlyAboveOptions = false;
  let firstScreenVisible = false;
  const winnerSteps: WinnerPictureStepResult[] = [];
  const seenWinnerSignatures = new Set<string>();

  if ((await winnerFigure.count()) !== 1 || !(await winnerFigure.isVisible())) {
    reasons.push("winner-picture:missing");
  } else {
    const figBox = await winnerFigure.boundingBox();
    earlyAboveOptions = Boolean(figBox && firstOptionY !== null && figBox.y + figBox.height <= firstOptionY + 4);
    firstScreenVisible = Boolean(figBox && figBox.y >= -1 && figBox.y + figBox.height <= viewport.height + 1);
    if (!earlyAboveOptions) reasons.push("winner-picture:not-early");
    if (!firstScreenVisible) reasons.push("winner-picture:below-first-screen");

    for (const step of spec.winnerPictureSteps) {
      await setSignUps(signUpsInput, step.signUps);
      const pic = await readSvgLabelEvidence(winnerFigure);
      const picOk = pic.visible && Boolean(pic.signature);
      if (!picOk) reasons.push(`winner-picture:missing-svg:${step.signUps}`);
      else seenWinnerSignatures.add(pic.signature!);
      if (!pic.fitsViewport) reasons.push(`winner-picture:overflow:${step.signUps}`);

      const labelSizeOk =
        pic.labelCount > 0 && pic.minLabelPx !== null && pic.minLabelPx >= spec.minPictureLabelPx;
      if (!labelSizeOk) reasons.push(`winner-picture:label-too-small:${step.signUps}:${pic.minLabelPx ?? 0}px`);
      if (pic.clippedLabelCount > 0) {
        reasons.push(`winner-picture:label-clipped:${step.signUps}:${pic.clippedLabelCount}`);
      }
      if (pic.overlappingLabelCount > 0) {
        reasons.push(`winner-picture:label-overlap:${step.signUps}:${pic.overlappingLabelCount}`);
      }

      const labelsOk =
        step.labelPatterns.every((pat) => pat.test(pic.visibleLabelText)) &&
        (step.absentPatterns ?? []).every((pat) => !pat.test(pic.visibleLabelText));
      if (!labelsOk) reasons.push(`winner-picture:labels-mismatch:${step.signUps}`);

      const stepOk =
        picOk &&
        pic.fitsViewport &&
        labelSizeOk &&
        pic.clippedLabelCount === 0 &&
        pic.overlappingLabelCount === 0 &&
        labelsOk;
      winnerSteps.push({
        signUps: step.signUps,
        visible: pic.visible,
        fitsViewport: pic.fitsViewport,
        minLabelPx: pic.minLabelPx,
        clippedLabelCount: pic.clippedLabelCount,
        overlappingLabelCount: pic.overlappingLabelCount,
        labelsOk,
        signature: pic.signature,
        ok: stepOk,
      });
    }

    if (seenWinnerSignatures.size < spec.winnerPictureSteps.length) {
      reasons.push("winner-picture:not-dynamic");
    }
    await setSignUps(signUpsInput, spec.baselineSignUps);
  }

  const winnerPicturePassed =
    earlyAboveOptions &&
    firstScreenVisible &&
    winnerSteps.length === spec.winnerPictureSteps.length &&
    winnerSteps.every((s) => s.ok) &&
    seenWinnerSignatures.size === spec.winnerPictureSteps.length;

  // 2. Surfaced dependencies and both exclusions in Rules & policies and explorer feature labels
  const rulesRegion = page.getByRole("region", { name: RULES_REGION_NAME });
  const rulesText =
    (await rulesRegion.count()) === 1 && (await rulesRegion.isVisible())
      ? normalizeSpace(await rulesRegion.innerText())
      : "";
  const dependenciesOk = spec.dependencyPatterns.every((pat) => pat.test(rulesText));
  if (!dependenciesOk) reasons.push("rules:missing-dependencies");

  const exclusionsOk = spec.exclusionPatterns.every((pat) => pat.test(rulesText));
  if (!exclusionsOk) reasons.push("rules:missing-exclusions");

  const explorerRegion = page.getByRole("region", { name: EXPLORER_REGION_NAME });
  let featureHintsOk = (await explorerRegion.count()) === 1 && (await explorerRegion.isVisible());
  if (featureHintsOk) {
    const labelLocators = explorerRegion.locator("label");
    const labelCount = await labelLocators.count();
    const visibleLabelTexts: string[] = [];
    for (let i = 0; i < labelCount; i++) {
      const label = labelLocators.nth(i);
      if (await label.isVisible()) {
        visibleLabelTexts.push(normalizeSpace(await label.innerText()));
      }
    }
    for (const hint of spec.featureConstraintHints) {
      const featurePrefix = new RegExp(`^${escapeRegExp(hint.feature)}(?:\\s|\\(|$)`, "i");
      const matches = visibleLabelTexts.filter((text) => featurePrefix.test(text));
      if (matches.length !== 1 || !hint.pattern.test(matches[0]!)) {
        featureHintsOk = false;
        break;
      }
    }
  }
  if (!featureHintsOk) reasons.push("rules:missing-explorer-constraints");
  const rulesPassed = dependenciesOk && exclusionsOk && featureHintsOk;

  // 3. Over-budget explorer distinction at 9 volunteers (valid dependencies vs unaffordable)
  const ob = spec.overBudgetExplorerCheck;
  await setSignUps(signUpsInput, ob.signUps);
  const wantSet = new Set(ob.features);
  for (const feat of spec.allFeatures) {
    const box = explorerRegion.getByRole("checkbox", {
      name: new RegExp(`^${escapeRegExp(feat)}(?:\\s|\\(|$)`, "i"),
    });
    if ((await box.count()) === 1 && (await box.first().isVisible())) {
      const isChecked = await box.first().isChecked();
      if (isChecked !== wantSet.has(feat)) {
        await activateControl(box.first(), useTouch);
      }
    }
  }
  const obText = normalizeSpace(await explorerRegion.innerText());
  const obMetricsOk =
    new RegExp(`\\b${ob.hours}\\s+hours?\\b`, "i").test(obText) &&
    new RegExp(`\\b${ob.points}\\s+(?:welcome\\s+)?points?\\b`, "i").test(obText) &&
    new RegExp(`\\b${ob.overHours}\\s+hours?\\s+over\\s+${ob.budgetHours}\\s*h\\b`, "i").test(obText);
  const calledLegal = /\blegal\s+bundle\b/i.test(obText);
  const dependenciesValidShown =
    /dependencies(?:\s+&\s+exclusions)?\s+valid/i.test(obText) && !/\billegal\s+combination\b/i.test(obText);
  const unaffordableShown =
    /\bunaffordable\b/i.test(obText) &&
    new RegExp(`\\b${ob.requiredSignUps}\\s+sign-ups\\b`, "i").test(obText);

  if (!obMetricsOk) reasons.push("explorer:over-budget-metrics-mismatch");
  if (calledLegal) reasons.push("explorer:over-budget-called-legal");
  if (!dependenciesValidShown || !unaffordableShown) reasons.push("explorer:over-budget-distinction-missing");
  const overBudgetPassed = obMetricsOk && !calledLegal && dependenciesValidShown && unaffordableShown;

  await setSignUps(signUpsInput, spec.baselineSignUps);

  // 4. Pick bar clearance against Kids' day choice title and Full opening infeasible line
  await setSignUps(signUpsInput, spec.pickClearanceTargets.infeasibleSignUps);
  const choiceTitleClearance = await probeOptionPartAgainstPickBar(
    page,
    spec.pickClearanceTargets.choiceTitleLabel,
    ".cc-ap-opt-label",
  );
  const infChoice = await locateDecoratedChoice(page, spec.pickClearanceTargets.infeasibleOptionLabel);
  if (infChoice) {
    await activateControl(infChoice, useTouch);
  }
  const infeasibleLineClearance = await probeOptionPartAgainstPickBar(
    page,
    spec.pickClearanceTargets.infeasibleOptionLabel,
    ".cc-ap-opt-struck",
  );
  if (!choiceTitleClearance.ok) {
    reasons.push(`pick-bar:covers-choice-title:${spec.pickClearanceTargets.choiceTitleLabel}`);
  }
  if (!infeasibleLineClearance.ok) {
    reasons.push(`pick-bar:covers-infeasible-line:${spec.pickClearanceTargets.infeasibleOptionLabel}`);
  }
  const pickClearancePassed = choiceTitleClearance.ok && infeasibleLineClearance.ok;

  // 5. Phone/desktop 1-6 hint matches visible numbered badges inside options without overlapping labels
  const badgeEvidence = await measureChoiceBadges(page);
  const hintMentionsDigits = new RegExp(`\\b1-${spec.expectedBadgeCount}\\b`).test(badgeEvidence.hintText);
  const visibleBadgeCount = badgeEvidence.badges.filter(
    (b, idx) => b.visible && b.badgeText === String(idx + 1) && b.hintAttr === String(idx + 1),
  ).length;
  const allBadgesInside = badgeEvidence.badges.every((b) => !b.visible || b.insideOption);
  const noBadgeLabelOverlap = badgeEvidence.badges.every((b) => !b.visible || !b.overlapsLabel);
  const badgesMatchHint =
    !badgeEvidence.hintVisible || !hintMentionsDigits || visibleBadgeCount === spec.expectedBadgeCount;
  if (!badgesMatchHint) reasons.push("hint:missing-choice-badges");
  if (!allBadgesInside) reasons.push("hint:badge-outside-option");
  if (!noBadgeLabelOverlap) reasons.push("hint:badge-overlaps-label");
  const choiceBadgesPassed = badgesMatchHint && allBadgesInside && noBadgeLabelOverlap;

  const passed =
    reasons.length === 0 &&
    winnerPicturePassed &&
    rulesPassed &&
    overBudgetPassed &&
    pickClearancePassed &&
    choiceBadgesPassed;

  return {
    winnerPicture: {
      earlyAboveOptions,
      firstScreenVisible,
      distinctSignatureCount: seenWinnerSignatures.size,
      steps: winnerSteps,
      passed: winnerPicturePassed,
    },
    rules: {
      dependenciesOk,
      exclusionsOk,
      featureHintsOk,
      passed: rulesPassed,
    },
    overBudgetExplorer: {
      calledLegal,
      dependenciesValidShown,
      unaffordableShown,
      metricsOk: obMetricsOk,
      passed: overBudgetPassed,
    },
    pickClearance: {
      choiceTitle: choiceTitleClearance,
      infeasibleLine: infeasibleLineClearance,
      passed: pickClearancePassed,
    },
    choiceBadges: {
      hintVisible: badgeEvidence.hintVisible,
      hintMentionsDigits,
      visibleBadgeCount,
      badges: badgeEvidence.badges,
      passed: choiceBadgesPassed,
    },
    reasons,
    passed,
  };
}
