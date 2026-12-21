import { describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  DECISIONS_DIR,
  listDecisionCaseIds,
  loadDecisionCase,
  loadDecisionCases,
  loadDecisionGrading,
  loadDecisionInput,
} from "../evals/decisions/load.ts";

const EXPECTED_IDS = [
  "eval-budget",
  "eval-exhibit-links",
  "eval-rollout",
  "invented-assembly-throughput",
  "invented-bakery-boxes",
  "invented-capacity-plan",
  "invented-checkin-waits",
  "invented-crate-trips",
  "invented-delivery-route",
  "invented-ferry-seats",
  "invented-festival-crew",
  "invented-funding-date",
  "invented-garden-opening",
  "invented-hall-refund",
  "invented-layout-experience",
  "invented-market-stalls",
  "invented-mug-returns",
  "invented-mural-restore",
  "invented-mural-vote",
  "invented-orchard-report",
  "invented-pantry-expiry",
  "invented-parcel-mix",
  "invented-photo-archive",
  "invented-print-cutover",
  "invented-quiet-hours",
  "invented-rail-time",
  "invented-reader-overlap",
  "invented-reading-reports",
  "invented-rehearsal-overlap",
  "invented-rental-days",
  "invented-seedling-floor",
  "invented-shared-outage",
  "invented-shuttle-deadline",
  "invented-signup-switch",
  "invented-stage-setup",
  "invented-tent-forecast",
  "invented-timetable-change",
  "invented-tool-repair",
  "invented-workshop-mix",
];

const PST_OFFSET_HOURS = 8;
const MS_PER_MIN = 60_000;
const MS_PER_HOUR = 60 * MS_PER_MIN;
const MS_PER_DAY = 24 * MS_PER_HOUR;

function pstUtcMs(year: number, month: number, day: number, hour: number, minute = 0): number {
  return Date.UTC(year, month - 1, day, hour + PST_OFFSET_HOURS, minute);
}

function formatPstStamp(utcMs: number): string {
  const pst = new Date(utcMs - PST_OFFSET_HOURS * MS_PER_HOUR);
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const h24 = pst.getUTCHours();
  const min = pst.getUTCMinutes();
  const ampm = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const time = min === 0 ? `${h12} ${ampm}` : `${h12}:${String(min).padStart(2, "0")} ${ampm}`;
  return `${days[pst.getUTCDay()]} ${months[pst.getUTCMonth()]} ${pst.getUTCDate()}, ${time}`;
}

function formatDelta(diffMs: number): string {
  const absMin = Math.round(Math.abs(diffMs) / MS_PER_MIN);
  const d = Math.floor(absMin / (24 * 60));
  const h = Math.floor((absMin % (24 * 60)) / 60);
  const m = absMin % 60;
  const parts: string[] = [];
  if (d > 0) parts.push(`${d} d`);
  if (h > 0) parts.push(`${h} h`);
  if (m > 0) parts.push(`${m} m`);
  return `${parts.join(" ")} ${diffMs >= 0 ? "spare" : "late"}`;
}

function roundCents(n: number): number {
  return Math.round(n * 100) / 100;
}

function quietMinutesSince22(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  return h >= 22 ? (h - 22) * 60 + m : (h + 2) * 60 + m;
}

function formatClockFrom22(minsSince22: number): string {
  const totalMin = (22 * 60 + minsSince22) % (24 * 60);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

interface Ratio {
  num: number;
  den: number;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0 ? 1 : x;
}

function reduceRatio(num: number, den: number): Ratio {
  const g = gcd(num, den);
  return { num: num / g, den: den / g };
}

function mulRatios(a: Ratio, b: Ratio): Ratio {
  return reduceRatio(a.num * b.num, a.den * b.den);
}

function addRatios(a: Ratio, b: Ratio): Ratio {
  const g = gcd(a.den, b.den);
  return reduceRatio(a.num * (b.den / g) + b.num * (a.den / g), (a.den / g) * b.den);
}

function compareRatios(a: Ratio, b: Ratio): number {
  return a.num * b.den - b.num * a.den;
}

function formatRatio(r: Ratio): string {
  return `${r.num}/${r.den}`;
}

function formatWholePct(r: Ratio): string {
  expect((r.num * 100) % r.den).toBe(0);
  return `${(r.num * 100) / r.den}%`;
}

describe("decision eval cases loader and separation", () => {
  test("loads exactly the thirty-nine invented cases with author input separate from grading keys", () => {
    expect(EXPECTED_IDS).toHaveLength(39);
    expect(listDecisionCaseIds()).toEqual(EXPECTED_IDS);
    const cases = loadDecisionCases();
    expect(cases).toHaveLength(39);
    expect(cases.map((c) => c.id)).toEqual(EXPECTED_IDS);

    for (const c of cases) {
      expect(c.input.source).toBe("invented");
      expect(loadDecisionInput(c.id)).toEqual(c.input);
      expect(loadDecisionGrading(c.id)).toEqual(c.grading);

      const rawInput = JSON.parse(readFileSync(join(c.dir, "decision.json"), "utf8")) as Record<string, unknown>;
      expect("truth" in rawInput).toBe(false);
      expect("tasks" in rawInput).toBe(false);
      expect("must_let_him" in rawInput).toBe(false);
      expect("note" in rawInput).toBe(false);
      expect("note_to_reviewer" in rawInput).toBe(false);
      expect("reviewer_note" in rawInput).toBe(false);

      const rawGrading = JSON.parse(readFileSync(join(c.dir, "grading.json"), "utf8")) as Record<string, unknown>;
      expect("decision" in rawGrading).toBe(false);
      expect(c.grading.truth.question.length).toBeGreaterThan(0);
      expect(c.grading.truth.options.length).toBeGreaterThanOrEqual(2);
      expect(c.grading.truth.options.some((o) => o.label === c.grading.truth.recommended)).toBe(true);
      expect(c.grading.truth.turns_on.length).toBeGreaterThan(0);
      expect(c.grading.truth.would_flip.length).toBeGreaterThan(0);
      expect(c.grading.must_let_him.length).toBeGreaterThanOrEqual(7);
      expect(c.grading.tasks.length).toBeGreaterThanOrEqual(8);

      // Keep plugin evals/check-pages.ts untouched by not putting prompt.md under evals/decisions/
      expect(existsSync(join(c.dir, "prompt.md"))).toBe(false);
    }
  });

  test("rejects author inputs that leak grading keys and grading keys that embed decision input", () => {
    const tmp = mkdtempSync(join(tmpdir(), "cc-ui-decision-eval-"));
    try {
      const caseDir = join(tmp, "sample");
      mkdirSync(caseDir, { recursive: true });
      writeFileSync(
        join(caseDir, "decision.json"),
        JSON.stringify({ id: "sample", kind_of_decision: "test", source: "invented", decision: {}, truth: {} }),
      );
      writeFileSync(
        join(caseDir, "grading.json"),
        JSON.stringify({ id: "sample", decision: {}, truth: {}, must_let_him: ["x"], tasks: [{ ask: "a", answer: "b" }] }),
      );
      expect(() => loadDecisionInput("sample", tmp)).toThrow(/must not contain grading key "truth"/);
      expect(() => loadDecisionGrading("sample", tmp)).toThrow(/must stay separate from author decision input/);
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });

  test("contains public-safe invented data only with no numeric decision IDs, local paths, or private identifiers", () => {
    const forbidden = [
      /\/home\/example-dev\//i,
      /\.localcache\//i,
      /scratch\/case-/i,
      /compute\.py/i,
      /generate\.py/i,
      /\bexample-owner\b/i,
      /\bdec-\d{6}\b/i,
      /\bcobaltdb\b/i,
      /\bqvstore\b/i,
      /\bamberauth\b/i,
      /\bmeridian-labs\b/i,
      /\bchat\.example\.invalid\b/i,
    ];
    for (const id of listDecisionCaseIds(DECISIONS_DIR)) {
      for (const file of ["decision.json", "grading.json"]) {
        const text = readFileSync(join(DECISIONS_DIR, id, file), "utf8");
        for (const pattern of forbidden) {
          expect(pattern.test(text)).toBe(false);
        }
      }
    }
  });
});

describe("invented-garden-opening deciding calculations", () => {
  const garden = loadDecisionCase("invented-garden-opening");
  type FeatureNeed = string | { any_of: string[] };
  interface GardenFeature {
    label: string;
    hours: number;
    welcome_points: number;
    needs: FeatureNeed[];
    exclusive_with: string | null;
  }
  interface GardenBundle {
    mask: number;
    labels: string[];
    hours: number;
    points: number;
  }
  const decision = garden.input.decision as {
    volunteers: { signed_up_today: number; hours_each: number };
    features: GardenFeature[];
    changeable_inputs: Array<{ id: string; base?: number; range?: [number, number]; step?: number }>;
    card: {
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string; own_answer: string }
      >;
    };
  };
  const features = decision.features;
  const hoursEach = decision.volunteers.hours_each;

  function isLegalSet(labels: ReadonlySet<string>): boolean {
    const usedExclusive = new Set<string>();
    for (const f of features) {
      if (!labels.has(f.label)) continue;
      for (const need of f.needs) {
        if (typeof need === "string") {
          if (!labels.has(need)) return false;
        } else if (!need.any_of.some((alt) => labels.has(alt))) {
          return false;
        }
      }
      if (f.exclusive_with !== null) {
        if (usedExclusive.has(f.exclusive_with)) return false;
        usedExclusive.add(f.exclusive_with);
      }
    }
    return true;
  }

  function enumerateLegalBundles(): GardenBundle[] {
    const legal: GardenBundle[] = [];
    const total = 1 << features.length;
    for (let mask = 0; mask < total; mask++) {
      const picked: GardenFeature[] = [];
      for (let i = 0; i < features.length; i++) {
        if ((mask & (1 << i)) !== 0) picked.push(features[i]!);
      }
      const labelSet = new Set(picked.map((f) => f.label));
      if (!isLegalSet(labelSet)) continue;
      legal.push({
        mask,
        labels: picked.map((f) => f.label),
        hours: picked.reduce((sum, f) => sum + f.hours, 0),
        points: picked.reduce((sum, f) => sum + f.welcome_points, 0),
      });
    }
    return legal;
  }

  function compareBundles(a: GardenBundle, b: GardenBundle): number {
    if (a.points !== b.points) return b.points - a.points;
    if (a.hours !== b.hours) return a.hours - b.hours;
    for (let i = 0; i < features.length; i++) {
      const bit = 1 << i;
      const aHas = (a.mask & bit) !== 0;
      const bHas = (b.mask & bit) !== 0;
      if (aHas !== bHas) return aHas ? -1 : 1;
    }
    return 0;
  }

  function rankedForBudget(legal: GardenBundle[], budgetHours: number): GardenBundle[] {
    return legal.filter((b) => b.hours <= budgetHours).sort(compareBundles);
  }

  test("enumerates all 45 legal bundles, validates card rows, schema, and whole-sign-up controls", () => {
    expect(features).toHaveLength(8);
    expect(hoursEach).toBe(15);
    const legal = enumerateLegalBundles();
    expect(legal).toHaveLength(45);

    const rawGrading = JSON.parse(readFileSync(join(garden.dir, "grading.json"), "utf8")) as Record<string, unknown>;
    expect("how_to_recompute" in rawGrading).toBe(false);

    const signUpsInput = decision.changeable_inputs.find((c) => c.id === "signed_up_volunteers");
    expect(signUpsInput?.base).toBe(10);
    expect(signUpsInput?.range).toEqual([6, 18]);
    expect(signUpsInput?.step).toBe(1);
    expect(decision.changeable_inputs.some((c) => c.id.includes("hour"))).toBe(false);

    const byKey = new Map(legal.map((b) => [b.labels.join(", "), b]));
    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");

    const baseBudget = decision.volunteers.signed_up_today * hoursEach;
    expect(baseBudget).toBe(150);

    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows).toHaveLength(5);
      for (const [opt, builds, hoursStr, pointsStr, fitsStr] of tableBlock.rows) {
        const bundle = byKey.get(builds);
        expect(bundle).toBeDefined();
        expect(String(bundle!.hours)).toBe(hoursStr);
        expect(String(bundle!.points)).toBe(pointsStr);
        const diff = baseBudget - bundle!.hours;
        const expectedFits =
          diff > 0 ? `yes, ${diff} spare` : diff === 0 ? "yes, none spare" : `no, ${-diff} hours short`;
        expect(fitsStr).toBe(expectedFits);
        expect(garden.grading.truth.options.some((o) => o.label === opt)).toBe(true);
      }
    }
    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual(garden.grading.truth.options.map((o) => o.label));
      expect(optionsBlock.recommended).toBe(garden.grading.truth.recommended);
      expect(optionsBlock.recommended).toBe("Kids' day");
      expect(optionsBlock.own_answer).toBe("A different set of features");
    }
  });

  test("recomputes winners for 6-18 sign-ups, the 165 h tie, and every task calculation", () => {
    const legal = enumerateLegalBundles();
    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const namedByKey = new Map<string, string>();
    const namedByOption = new Map<string, GardenBundle>();
    const byKey = new Map(legal.map((b) => [b.labels.join(", "), b]));
    if (tableBlock?.kind === "table") {
      for (const [opt, builds] of tableBlock.rows) {
        namedByKey.set(builds, opt);
        namedByOption.set(opt, byKey.get(builds)!);
      }
    }

    const expectedBySignUps: Array<[number, string | null, string[], number, number]> = [
      [6, "Beds only", ["Rain barrels", "Raised beds"], 80, 11],
      [7, "Sharing shed", ["Rain barrels", "Tool shed", "Compost bins", "Seed library"], 100, 13],
      [8, null, ["Rain barrels", "Raised beds", "Kids' plot"], 110, 17],
      [9, "Market day", ["Rain barrels", "Raised beds", "Opening-day market"], 125, 20],
      [10, "Kids' day", ["Rain barrels", "Raised beds", "Tool shed", "Kids' plot"], 150, 21],
      [11, null, ["Rain barrels", "Raised beds", "Tool shed", "Seed library", "Kids' plot"], 165, 24],
      [12, null, ["Rain barrels", "Raised beds", "Tool shed", "Seed library", "Opening-day market"], 180, 27],
      [13, null, ["Rain barrels", "Raised beds", "Tool shed", "Seed library", "Opening-day market"], 180, 27],
      [
        14,
        null,
        ["Rain barrels", "Raised beds", "Tool shed", "Compost bins", "Seed library", "Opening-day market"],
        205,
        30,
      ],
      [
        15,
        null,
        ["Rain barrels", "Raised beds", "Tool shed", "Compost bins", "Seed library", "Opening-day market"],
        205,
        30,
      ],
      [
        16,
        "Full opening",
        ["Spigot hookup", "Raised beds", "Tool shed", "Compost bins", "Seed library", "Opening-day market"],
        235,
        33,
      ],
      [
        17,
        "Full opening",
        ["Spigot hookup", "Raised beds", "Tool shed", "Compost bins", "Seed library", "Opening-day market"],
        235,
        33,
      ],
      [
        18,
        "Full opening",
        ["Spigot hookup", "Raised beds", "Tool shed", "Compost bins", "Seed library", "Opening-day market"],
        235,
        33,
      ],
    ];

    const kidsDayWinningSignUps: number[] = [];
    for (const [signUps, expectedName, expectedLabels, expectedHours, expectedPoints] of expectedBySignUps) {
      const winner = rankedForBudget(legal, signUps * hoursEach)[0]!;
      expect(winner.labels).toEqual(expectedLabels);
      expect(winner.hours).toBe(expectedHours);
      expect(winner.points).toBe(expectedPoints);
      const winnerName = namedByKey.get(winner.labels.join(", ")) ?? null;
      expect(winnerName).toBe(expectedName);
      if (winnerName === "Kids' day") kidsDayWinningSignUps.push(signUps);
      if (signUps <= 15) expect(winner.labels).not.toContain("Spigot hookup");
    }
    expect(kidsDayWinningSignUps).toEqual([10]);

    const at150 = rankedForBudget(legal, 150);
    const secondTier = at150.filter((b) => b.points === 20);
    expect(secondTier.map((b) => [b.labels.join(", "), b.hours])).toEqual([
      ["Rain barrels, Raised beds, Opening-day market", 125],
      ["Spigot hookup, Raised beds, Kids' plot", 140],
    ]);

    const kidsDay = namedByOption.get("Kids' day")!;
    const marketDay = namedByOption.get("Market day")!;
    const fullOpening = namedByOption.get("Full opening")!;
    expect(kidsDay.hours - 8 * hoursEach).toBe(30);
    expect(marketDay.hours - 8 * hoursEach).toBe(5);
    expect(kidsDay.hours - 9 * hoursEach).toBe(15);
    expect(Math.ceil(fullOpening.hours / hoursEach)).toBe(16);
    expect(fullOpening.hours - 14 * hoursEach).toBe(25);
    expect(fullOpening.hours - 15 * hoursEach).toBe(10);
    expect(fullOpening.hours - 12 * hoursEach).toBe(55);

    const at165 = rankedForBudget(legal, 165);
    const tied165 = at165.filter((b) => b.points === 24 && b.hours === 165);
    expect(tied165.map((b) => b.labels)).toEqual([
      ["Rain barrels", "Raised beds", "Tool shed", "Seed library", "Kids' plot"],
      ["Rain barrels", "Raised beds", "Tool shed", "Opening-day market"],
    ]);
    const firstDiff = features.find(
      (f) => tied165[0]!.labels.includes(f.label) !== tied165[1]!.labels.includes(f.label),
    );
    expect(firstDiff?.label).toBe("Seed library");

    const at225Winner = rankedForBudget(legal, 15 * hoursEach)[0]!;
    expect(fullOpening.hours - at225Winner.hours).toBe(30);
    expect(fullOpening.points - at225Winner.points).toBe(3);

    expect(isLegalSet(new Set([...kidsDay.labels, "Opening-day market"]))).toBe(false);
    const lawnSwap = byKey.get("Rain barrels, Raised beds, Tool shed, Opening-day market")!;
    expect(lawnSwap.hours).toBe(165);
    expect(lawnSwap.points).toBe(24);
    expect(lawnSwap.hours - 150).toBe(15);

    expect(isLegalSet(new Set(kidsDay.labels.filter((l) => l !== "Raised beds")))).toBe(false);
    const withoutBedsAndKids = byKey.get("Rain barrels, Tool shed")!;
    expect(withoutBedsAndKids.hours).toBe(60);
    expect(withoutBedsAndKids.points).toBe(7);
    expect(kidsDay.hours - withoutBedsAndKids.hours).toBe(90);
    expect(kidsDay.points - withoutBedsAndKids.points).toBe(14);
    expect(isLegalSet(new Set(kidsDay.labels.filter((l) => l !== "Tool shed")))).toBe(true);
    expect(byKey.get("Rain barrels, Raised beds, Kids' plot")).toEqual({
      mask: 0b01000101,
      labels: ["Rain barrels", "Raised beds", "Kids' plot"],
      hours: 110,
      points: 17,
    });
    expect(isLegalSet(new Set(kidsDay.labels.filter((l) => l !== "Kids' plot")))).toBe(true);
    expect(byKey.get("Rain barrels, Raised beds, Tool shed")).toEqual({
      mask: 0b00001101,
      labels: ["Rain barrels", "Raised beds", "Tool shed"],
      hours: 120,
      points: 15,
    });
  });
});

describe("eval-rollout deciding calculations", () => {
  const rollout = loadDecisionCase("eval-rollout");
  const decision = rollout.input.decision as {
    card: { recommended: string; options: Array<{ label: string }> };
    evidence: {
      deadline: { at_utc: string };
      workspaces: { total: number; at_1pct: number; at_10pct: number; at_50pct: number };
      traffic: { new_writes_tb_per_day: number };
      staged_plan: { bake_hours_per_stage: number; mirroring_cost_usd_per_day: number };
      finish_by_failures: { rows: Array<[string, number | string, string, string, string]> };
      past_rollouts: {
        rows: Array<{ name: string; failures: number; caught_at: string[]; fix_days: number[] }>;
        summary: {
          failures_total: number;
          fix_days_median: number;
          fix_days_slowest: number;
          most_failures_in_one_rollout: number;
          caught_at_1pct: number;
          caught_at_10pct: number;
          caught_at_50pct: number;
        };
      };
      rehearsal: { copy_back_tb_per_hour: number };
    };
  };
  const ev = decision.evidence;
  const deadlineMs = Date.parse(ev.deadline.at_utc);
  const freezeStartMs = pstUtcMs(2026, 12, 22, 0, 0);
  const freezeResumeStepMs = pstUtcMs(2027, 1, 4, 10, 0);

  function computeNoFailureFinishMs(startMs: number): number {
    const stepMs = ev.staged_plan.bake_hours_per_stage * MS_PER_HOUR;
    let current = startMs;
    // 3 transitions: 1% -> 10% -> 50% -> 100%
    for (let i = 0; i < 3; i++) {
      current += stepMs;
      if (current >= freezeStartMs && current < freezeResumeStepMs) {
        current = freezeResumeStepMs;
      }
    }
    return current;
  }

  test("recomputes staged calendars, failure schedule, and deadline margins against every reviewed row", () => {
    expect(deadlineMs).toBe(pstUtcMs(2027, 1, 14, 16, 0));
    expect(decision.card.recommended).toBe(rollout.grading.truth.recommended);

    const startNowBase = computeNoFailureFinishMs(pstUtcMs(2026, 12, 17, 10, 0));
    const afterFreezeBase = computeNoFailureFinishMs(pstUtcMs(2027, 1, 4, 10, 0));
    const allAtOnceDone = pstUtcMs(2026, 12, 17, 10, 30);

    const bakeDays = ev.staged_plan.bake_hours_per_stage / 24;
    const medianFixDays = ev.past_rollouts.summary.fix_days_median;
    const slowestFixDays = ev.past_rollouts.summary.fix_days_slowest;

    for (const [option, failures, speed, expectedAt, expectedMargin] of ev.finish_by_failures.rows) {
      let finishMs: number;
      if (option === "All at once") {
        finishMs = allAtOnceDone;
      } else {
        const base = option === "Staged, start now" ? startNowBase : afterFreezeBase;
        const count = Number(failures);
        const fixDays = speed === "slowest" ? slowestFixDays : speed === "median" ? medianFixDays : 0;
        finishMs = base + count * (fixDays + bakeDays) * MS_PER_DAY;
      }
      expect(formatPstStamp(finishMs)).toBe(expectedAt);
      expect(formatDelta(deadlineMs - finishMs)).toBe(expectedMargin);
    }
  });

  test("recomputes past rollout summary, replays, workspace reach, mirroring costs, and copy-back rate", () => {
    const allFixDays = ev.past_rollouts.rows.flatMap((r) => r.fix_days).sort((a, b) => a - b);
    const allCaught = ev.past_rollouts.rows.flatMap((r) => r.caught_at);
    const mid = Math.floor(allFixDays.length / 2);
    const median =
      allFixDays.length % 2 === 0 ? (allFixDays[mid - 1]! + allFixDays[mid]!) / 2 : allFixDays[mid]!;

    expect(allFixDays.length).toBe(ev.past_rollouts.summary.failures_total);
    expect(median).toBe(ev.past_rollouts.summary.fix_days_median);
    expect(Math.max(...allFixDays)).toBe(ev.past_rollouts.summary.fix_days_slowest);
    expect(Math.max(...ev.past_rollouts.rows.map((r) => r.failures))).toBe(
      ev.past_rollouts.summary.most_failures_in_one_rollout,
    );
    expect(allCaught.filter((s) => s === "1%").length).toBe(ev.past_rollouts.summary.caught_at_1pct);
    expect(allCaught.filter((s) => s === "10%").length).toBe(ev.past_rollouts.summary.caught_at_10pct);
    expect(allCaught.filter((s) => s === "50%").length).toBe(ev.past_rollouts.summary.caught_at_50pct);

    const bakeDays = ev.staged_plan.bake_hours_per_stage / 24;
    const startNowBase = computeNoFailureFinishMs(pstUtcMs(2026, 12, 17, 10, 0));
    const afterFreezeBase = computeNoFailureFinishMs(pstUtcMs(2027, 1, 4, 10, 0));

    const replayOwn = (base: number) =>
      ev.past_rollouts.rows.map((r) => {
        const delayDays = r.fix_days.reduce((sum, d) => sum + d + bakeDays, 0);
        const finishMs = base + delayDays * MS_PER_DAY;
        return { name: r.name, finishMs, onTime: finishMs <= deadlineMs };
      });

    const startNowOwn = replayOwn(startNowBase);
    const afterFreezeOwn = replayOwn(afterFreezeBase);
    expect(startNowOwn.filter((r) => r.onTime)).toHaveLength(9);
    const thumbnailNow = startNowOwn.find((r) => r.name === "Thumbnail service")!;
    expect(formatPstStamp(thumbnailNow.finishMs)).toBe("Thu Jan 14, 10 AM");
    expect(formatDelta(deadlineMs - thumbnailNow.finishMs)).toBe("6 h spare");

    expect(afterFreezeOwn.filter((r) => r.onTime)).toHaveLength(7);
    expect(afterFreezeOwn.filter((r) => !r.onTime).map((r) => r.name)).toEqual([
      "Offline drafts",
      "Thumbnail service",
    ]);

    const slowestStepDays = ev.past_rollouts.summary.fix_days_slowest + bakeDays;
    const startNowSlowestOnTime = ev.past_rollouts.rows.filter(
      (r) => startNowBase + r.failures * slowestStepDays * MS_PER_DAY <= deadlineMs,
    );
    const afterFreezeSlowestOnTime = ev.past_rollouts.rows.filter(
      (r) => afterFreezeBase + r.failures * slowestStepDays * MS_PER_DAY <= deadlineMs,
    );
    expect(startNowSlowestOnTime).toHaveLength(7);
    expect(afterFreezeSlowestOnTime).toHaveLength(3);

    expect(ev.workspaces.total * 0.01).toBe(ev.workspaces.at_1pct);
    expect(ev.workspaces.total * 0.1).toBe(ev.workspaces.at_10pct);
    expect(ev.workspaces.total * 0.5).toBe(ev.workspaces.at_50pct);

    const startNowMirrorUsd = 28 * ev.staged_plan.mirroring_cost_usd_per_day;
    const afterFreezeMirrorUsd = 10 * ev.staged_plan.mirroring_cost_usd_per_day;
    expect(startNowMirrorUsd).toBe(168);
    expect(afterFreezeMirrorUsd).toBe(60);

    const copyBackMinPerDay = (ev.traffic.new_writes_tb_per_day / ev.rehearsal.copy_back_tb_per_hour) * 60;
    expect(Math.round(copyBackMinPerDay)).toBe(38);
    expect(rollout.grading.tasks[5]!.answer).toContain("40 min");
  });
});

describe("eval-budget deciding calculations", () => {
  const budget = loadDecisionCase("eval-budget");
  const decision = budget.input.decision as {
    evidence: {
      pricing: {
        pay_as_you_go: { per_minute_usd: number };
        studio: { monthly_usd: number; included_minutes: number; overage_per_minute_usd: number };
        break_even_minutes_per_month: number;
      };
      ceilings_in_minutes: { payg_600: number; payg_1000: number; studio_1200: number };
      beta: { users: number; december_minutes_per_user: number };
      usage_history_beta_minutes: Array<{ month: string; minutes: number }>;
      january_forecast: {
        scenarios: Array<{ name: "low" | "mid" | "high"; users: number; minutes_per_user: number; minutes: number; per_day: number }>;
      };
      outcomes_by_option: Array<{
        option: string;
        low: { january_usd: number; through_march_usd: number; unserved_minutes?: number };
        mid: { january_usd: number; through_march_usd: number; minutes_by_jan_18?: number; unserved_minutes?: number };
        high: {
          january_usd: number;
          through_march_usd: number;
          minutes_by_jan_18?: number;
          spent_by_jan_18_usd?: number;
          overage_minutes?: number;
          unserved_minutes?: number;
        };
      }>;
      differences_through_march_vs_studio_from_jan_1: {
        recommended_minus_studio: { low: number; mid: number; high: number };
      };
    };
  };
  const ev = decision.evidence;
  const paygRate = ev.pricing.pay_as_you_go.per_minute_usd;
  const studioBase = ev.pricing.studio.monthly_usd;
  const studioIncluded = ev.pricing.studio.included_minutes;
  const studioOverage = ev.pricing.studio.overage_per_minute_usd;
  const janDays = 31;
  const preSwitchDays = 18;
  const postSwitchDays = janDays - preSwitchDays;

  function studioMonthBill(minutes: number): number {
    return roundCents(studioBase + Math.max(0, minutes - studioIncluded) * studioOverage);
  }

  function switchOnPaceJanBill(minutes: number, triggerMinutes: number): {
    switches: boolean;
    janUsd: number;
    throughMarchUsd: number;
    minutesByJan18: number;
    spentByJan18Usd: number;
  } {
    const minutesByJan18Exact = (minutes * preSwitchDays) / janDays;
    const spentByJan18Exact = minutesByJan18Exact * paygRate;
    const switches = minutesByJan18Exact > triggerMinutes;
    if (!switches) {
      const janUsd = roundCents(minutes * paygRate);
      return {
        switches: false,
        janUsd,
        throughMarchUsd: roundCents(janUsd * 3),
        minutesByJan18: Math.round(minutesByJan18Exact),
        spentByJan18Usd: roundCents(spentByJan18Exact),
      };
    }
    const postMinutes = (minutes * postSwitchDays) / janDays;
    const proratedBase = (studioBase * postSwitchDays) / janDays;
    const proratedIncluded = (studioIncluded * postSwitchDays) / janDays;
    const proratedOverage = Math.max(0, postMinutes - proratedIncluded) * studioOverage;
    const janUsd = roundCents(spentByJan18Exact + proratedBase + proratedOverage);
    const throughMarchUsd = roundCents(janUsd + 2 * studioMonthBill(minutes));
    return {
      switches: true,
      janUsd,
      throughMarchUsd,
      minutesByJan18: Math.round(minutesByJan18Exact),
      spentByJan18Usd: roundCents(spentByJan18Exact),
    };
  }

  function paygStopDay(minutes: number, ceilingUsd: number): { dayOfMonth: number; unserved: number } {
    const allowedMinutes = ceilingUsd / paygRate;
    const daysCovered = allowedMinutes / (minutes / janDays);
    return {
      dayOfMonth: Math.floor(daysCovered) + 1,
      unserved: Math.round(Math.max(0, minutes - allowedMinutes)),
    };
  }

  test("recomputes break-even, ceilings, switch trigger, and all four options across low, mid, and high", () => {
    const breakEven = studioBase / paygRate;
    expect(breakEven).toBe(ev.pricing.break_even_minutes_per_month);
    expect(breakEven).toBe(37_500);

    expect(Math.round(600 / paygRate)).toBe(ev.ceilings_in_minutes.payg_600);
    expect(Math.round(1000 / paygRate)).toBe(ev.ceilings_in_minutes.payg_1000);
    expect(studioIncluded + (1200 - studioBase) / studioOverage).toBe(ev.ceilings_in_minutes.studio_1200);

    const decMinutes = ev.usage_history_beta_minutes.find((m) => m.month === "Dec")!.minutes;
    expect(decMinutes / ev.beta.users).toBe(ev.beta.december_minutes_per_user);
    expect(roundCents(decMinutes * paygRate)).toBe(583.2);
    expect(roundCents(11_760 * paygRate)).toBe(282.24);

    const triggerMinutes = Math.floor((breakEven * preSwitchDays) / janDays);
    expect(triggerMinutes).toBe(21_774);

    const byName = Object.fromEntries(ev.january_forecast.scenarios.map((s) => [s.name, s])) as Record<
      "low" | "mid" | "high",
      (typeof ev.january_forecast.scenarios)[number]
    >;
    for (const s of ev.january_forecast.scenarios) {
      expect(s.users * s.minutes_per_user).toBe(s.minutes);
      expect(Math.round((s.minutes / janDays) * 10) / 10).toBe(s.per_day);
    }

    const recRow = ev.outcomes_by_option.find((o) => o.option === "Pay as you go at $1,000, switch on pace")!;
    const studioRow = ev.outcomes_by_option.find((o) => o.option === "Studio plan from Jan 1")!;
    const keep600Row = ev.outcomes_by_option.find((o) => o.option === "Keep $600")!;
    const noCeilRow = ev.outcomes_by_option.find((o) => o.option === "No ceiling, alert at $1,000")!;

    for (const scenario of ["low", "mid", "high"] as const) {
      const mins = byName[scenario].minutes;
      const rec = switchOnPaceJanBill(mins, triggerMinutes);
      expect(rec.janUsd).toBe(recRow[scenario].january_usd);
      expect(rec.throughMarchUsd).toBe(recRow[scenario].through_march_usd);
      if (scenario === "mid") {
        expect(rec.minutesByJan18).toBe(recRow.mid.minutes_by_jan_18!);
      }
      if (scenario === "high") {
        expect(rec.minutesByJan18).toBe(recRow.high.minutes_by_jan_18!);
        expect(rec.spentByJan18Usd).toBe(recRow.high.spent_by_jan_18_usd!);
      }

      const stJan = studioMonthBill(mins);
      expect(stJan).toBe(studioRow[scenario].january_usd);
      expect(roundCents(stJan * 3)).toBe(studioRow[scenario].through_march_usd);

      expect(roundCents(rec.throughMarchUsd - stJan * 3)).toBe(
        ev.differences_through_march_vs_studio_from_jan_1.recommended_minus_studio[scenario],
      );

      const uncapJan = roundCents(mins * paygRate);
      expect(uncapJan).toBe(noCeilRow[scenario].january_usd);
      expect(roundCents(uncapJan * 3)).toBe(noCeilRow[scenario].through_march_usd);
    }

    expect(byName.high.minutes - studioIncluded).toBe(studioRow.high.overage_minutes!);

    expect(paygStopDay(byName.low.minutes, 600)).toEqual({ dayOfMonth: 30, unserved: keep600Row.low.unserved_minutes! });
    expect(paygStopDay(byName.mid.minutes, 600)).toEqual({ dayOfMonth: 20, unserved: keep600Row.mid.unserved_minutes! });
    expect(paygStopDay(byName.high.minutes, 600)).toEqual({
      dayOfMonth: 14,
      unserved: keep600Row.high.unserved_minutes!,
    });

    expect(paygStopDay(byName.high.minutes, 1000)).toEqual({ dayOfMonth: 23, unserved: 16_333 });
    expect(paygStopDay(byName.mid.minutes, 800)).toEqual({ dayOfMonth: 27, unserved: 5_667 });
    expect(budget.grading.tasks[8]!.answer).toContain("Jan 27");
    expect(budget.grading.tasks[8]!.answer).toContain("5,667");

    expect(roundCents(4_100 * paygRate)).toBe(98.4);
    expect(roundCents(4_100 * 10 * paygRate)).toBe(984);
    expect(Math.ceil(breakEven / 26)).toBe(1443);
    expect(roundCents(studioMonthBill(byName.low.minutes) - byName.low.minutes * paygRate)).toBe(276);
  });
});

describe("invented-quiet-hours deciding calculations", () => {
  const workflow = loadDecisionCase("invented-quiet-hours");
  interface NightAlert {
    id: string;
    night: string;
    at: string;
    source: string;
    urgent_tag: boolean;
    hurts_now: "customers" | "money" | null;
    breaks_at: string | null;
    clears_after_min: number | null;
    needed_you_that_night: boolean;
  }
  const decision = workflow.input.decision as {
    page: {
      evidence: {
        night_alerts: NightAlert[];
        replayed: Array<{
          option: string;
          wakes: number;
          for_nothing: number;
          for_nothing_ids?: string[];
          checkout_failed_orders: number;
          checkout_rings?: string;
          checkout_fixed?: string;
          export_rings?: string;
          export_done: string;
          cert_rings?: string;
          signin_down_min: number;
        }>;
        hold_sweep_for_your_rules: Array<{
          hold_min: number;
          wakes: number;
          for_nothing: number;
          checkout_failed_orders: number;
          signin_down_min: number;
        }>;
      };
    };
  };
  const alerts = decision.page.evidence.night_alerts;
  const replayed = decision.page.evidence.replayed;
  const holdSweep = decision.page.evidence.hold_sweep_for_your_rules;

  const CHECKOUT_FIX = 15;
  const EXPORT_FIX = 30;
  const CERT_FIX = 10;
  const MORNING_MINS = quietMinutesSince22("07:00");
  const CERT_EXPIRES_MINS = quietMinutesSince22("05:00");

  function matchesYourRules(a: NightAlert): boolean {
    return a.hurts_now === "customers" || a.hurts_now === "money" || (a.breaks_at !== null && a.breaks_at < "07:00");
  }

  function survivesHold(a: NightAlert, holdMin: number): boolean {
    return a.clears_after_min === null || a.clears_after_min > holdMin;
  }

  function simulateDirect(ringDelayFor: (a: NightAlert) => number | null) {
    const rung: NightAlert[] = [];
    const ringTime = new Map<string, number>();
    for (const a of alerts) {
      const delay = ringDelayFor(a);
      if (delay !== null) {
        rung.push(a);
        ringTime.set(a.id, quietMinutesSince22(a.at) + delay);
      }
    }
    const forNothing = rung.filter((a) => !a.needed_you_that_night);

    const a05 = alerts.find((a) => a.id === "a05")!;
    const a13 = alerts.find((a) => a.id === "a13")!;
    const a22 = alerts.find((a) => a.id === "a22")!;

    const checkoutSeen = ringTime.get("a05") ?? MORNING_MINS;
    const checkoutFixed = checkoutSeen + CHECKOUT_FIX;
    const checkoutDuration = checkoutFixed - quietMinutesSince22(a05.at);
    const checkoutFailedOrders = Math.round((40 * checkoutDuration) / 60);

    const exportSeen = ringTime.get("a13") ?? MORNING_MINS;
    const exportDone = exportSeen + EXPORT_FIX;

    const certSeen = ringTime.get("a22") ?? MORNING_MINS;
    const certFixed = certSeen + CERT_FIX;
    const signinDownMin = Math.max(0, certFixed - CERT_EXPIRES_MINS);

    return {
      wakes: rung.length,
      forNothing: forNothing.length,
      forNothingIds: forNothing.map((a) => a.id),
      checkoutRings: ringTime.has("a05") ? formatClockFrom22(checkoutSeen) : null,
      checkoutFixed: formatClockFrom22(checkoutFixed),
      checkoutFailedOrders,
      exportRings: ringTime.has("a13") ? formatClockFrom22(exportSeen) : null,
      exportDone: formatClockFrom22(exportDone),
      certRings: ringTime.has("a22") ? formatClockFrom22(certSeen) : null,
      signinDownMin,
    };
  }

  function simulateCheckIns() {
    const nights = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const check1 = quietMinutesSince22("02:00");
    const check2 = quietMinutesSince22("05:00");
    let wakes = 0;
    let forNothing = 0;
    const seenAt = new Map<string, number>();

    for (const night of nights) {
      const nightAlerts = alerts.filter((a) => a.night === night);
      const slot1 = nightAlerts.filter((a) => quietMinutesSince22(a.at) <= check1);
      const slot2 = nightAlerts.filter((a) => {
        const t = quietMinutesSince22(a.at);
        return t > check1 && t <= check2;
      });
      for (const [slot, t] of [
        [slot1, check1],
        [slot2, check2],
      ] as const) {
        if (slot.length > 0) {
          wakes++;
          if (!slot.some((a) => a.needed_you_that_night)) forNothing++;
          for (const a of slot) seenAt.set(a.id, t);
        }
      }
    }

    const a05 = alerts.find((a) => a.id === "a05")!;
    const checkoutFixed = (seenAt.get("a05") ?? MORNING_MINS) + CHECKOUT_FIX;
    const checkoutFailedOrders = Math.round((40 * (checkoutFixed - quietMinutesSince22(a05.at))) / 60);
    const exportDone = (seenAt.get("a13") ?? MORNING_MINS) + EXPORT_FIX;
    const certFixed = (seenAt.get("a22") ?? MORNING_MINS) + CERT_FIX;
    const signinDownMin = Math.max(0, certFixed - CERT_EXPIRES_MINS);

    return {
      wakes,
      forNothing,
      checkoutFixed: formatClockFrom22(checkoutFixed),
      checkoutFailedOrders,
      exportDone: formatClockFrom22(exportDone),
      signinDownMin,
    };
  }

  test("replays all 31 night alerts across all 7 options and matches every reviewed outcome", () => {
    expect(alerts).toHaveLength(31);
    expect(alerts.filter((a) => a.needed_you_that_night).map((a) => a.id)).toEqual(["a05", "a13", "a22"]);

    const cases: Array<{ option: string; result: ReturnType<typeof simulateDirect> }> = [
      { option: "Ring for everything (today)", result: simulateDirect(() => 0) },
      { option: "Silent nights", result: simulateDirect(() => null) },
      { option: "Ring when the sender marks it urgent", result: simulateDirect((a) => (a.urgent_tag ? 0 : null)) },
      { option: "Ring on your rules, at once", result: simulateDirect((a) => (matchesYourRules(a) ? 0 : null)) },
      {
        option: "Ring on your rules after 10 min",
        result: simulateDirect((a) => (matchesYourRules(a) && survivesHold(a, 10) ? 10 : null)),
      },
      {
        option: "Your rules after 10 min, plus urgent marks after 20 min",
        result: simulateDirect((a) => {
          if (matchesYourRules(a) && survivesHold(a, 10)) return 10;
          if (a.urgent_tag && survivesHold(a, 20)) return 20;
          return null;
        }),
      },
    ];

    for (const { option, result } of cases) {
      const expected = replayed.find((r) => r.option === option)!;
      expect(result.wakes).toBe(expected.wakes);
      expect(result.forNothing).toBe(expected.for_nothing);
      if (expected.for_nothing_ids) {
        expect(result.forNothingIds).toEqual(expected.for_nothing_ids);
      }
      expect(result.checkoutFailedOrders).toBe(expected.checkout_failed_orders);
      if (expected.checkout_rings) expect(result.checkoutRings).toBe(expected.checkout_rings);
      if (expected.checkout_fixed) expect(result.checkoutFixed).toBe(expected.checkout_fixed);
      if (expected.export_rings) expect(result.exportRings).toBe(expected.export_rings);
      expect(expected.export_done.startsWith(result.exportDone)).toBe(true);
      if (expected.cert_rings) expect(result.certRings).toBe(expected.cert_rings);
      expect(result.signinDownMin).toBe(expected.signin_down_min);
    }

    const checkInsExpected = replayed.find((r) => r.option === "Two check-ins a night, 02:00 and 05:00")!;
    const checkIns = simulateCheckIns();
    expect(checkIns.wakes).toBe(checkInsExpected.wakes);
    expect(checkIns.forNothing).toBe(checkInsExpected.for_nothing);
    expect(checkIns.checkoutFixed).toBe(checkInsExpected.checkout_fixed!);
    expect(checkIns.checkoutFailedOrders).toBe(checkInsExpected.checkout_failed_orders);
    expect(checkIns.exportDone).toBe(checkInsExpected.export_done);
    expect(checkIns.signinDownMin).toBe(checkInsExpected.signin_down_min);
  });

  test("replays hold sweep, certificate lapse boundary at 55 min, and uncovered vendor alerts", () => {
    for (const row of holdSweep) {
      const sim = simulateDirect((a) => (matchesYourRules(a) && survivesHold(a, row.hold_min) ? row.hold_min : null));
      expect(sim.wakes).toBe(row.wakes);
      expect(sim.forNothing).toBe(row.for_nothing);
      expect(sim.checkoutFailedOrders).toBe(row.checkout_failed_orders);
      expect(sim.signinDownMin).toBe(row.signin_down_min);
    }

    const at55 = simulateDirect((a) => (matchesYourRules(a) && survivesHold(a, 55) ? 55 : null));
    const at56 = simulateDirect((a) => (matchesYourRules(a) && survivesHold(a, 56) ? 56 : null));
    expect(at55.signinDownMin).toBe(0);
    expect(at56.signinDownMin).toBe(1);

    const vendorAlerts = alerts.filter((a) => a.source === "Vendor status");
    expect(vendorAlerts.map((a) => a.id)).toEqual(["a06", "a14", "a19", "a27"]);
    expect(vendorAlerts.every((a) => !matchesYourRules(a))).toBe(true);
    expect(vendorAlerts.every((a) => !a.needed_you_that_night)).toBe(true);
  });
});

describe("invented-photo-archive deciding calculations", () => {
  const archive = loadDecisionCase("invented-photo-archive");
  interface StorageTier {
    n: number;
    id: string;
    label: string;
    region: "EU" | "US";
    restore_starts_within_s: number;
    durability_nines: number;
    storage_usd_per_gb_month: number;
    restore_usd_per_gb: number;
    minimum_days: number;
  }
  const decision = archive.input.decision as {
    usage_base: {
      stored_gb: number;
      restored_gb_per_month: number;
      purged_gb_per_month: number;
    };
    tiers: StorageTier[];
    card: {
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string }
      >;
    };
  };
  const tiers = decision.tiers;
  const baseUsage = decision.usage_base;

  function usdToHundredThousandths(usd: number): bigint {
    const [whole = "0", frac = "00000"] = usd.toFixed(5).split(".");
    const units = BigInt(whole) * 100_000n + BigInt(frac);
    if (Number(units) / 100_000 !== usd) {
      throw new Error(`Rate ${usd} exceeds hundred-thousandths precision`);
    }
    return units;
  }

  function monthlyTotalCents(tier: StorageTier, restoredGb: number, purgedGb: number): bigint {
    const storageUnits = usdToHundredThousandths(tier.storage_usd_per_gb_month);
    const restoreUnits = usdToHundredThousandths(tier.restore_usd_per_gb);
    const shortfallDays = BigInt(Math.max(tier.minimum_days - 30, 0));
    const num =
      (BigInt(baseUsage.stored_gb) * storageUnits + BigInt(restoredGb) * restoreUnits) * 30n +
      BigInt(purgedGb) * storageUnits * shortfallDays;
    const den = 30_000n;
    return (num * 2n + den) / (den * 2n);
  }

  function formatUsd(cents: bigint): string {
    return `$${(cents / 100n).toString()}.${(cents % 100n).toString().padStart(2, "0")}`;
  }

  interface Limits {
    allowUs: boolean;
    maxRestoreWaitS: number;
    minNines: number;
  }

  const BASE_LIMITS: Limits = { allowUs: false, maxRestoreWaitS: 60, minNines: 11 };

  function fitsLimits(tier: StorageTier, limits: Limits): boolean {
    if (!limits.allowUs && tier.region !== "EU") return false;
    if (tier.restore_starts_within_s > limits.maxRestoreWaitS) return false;
    if (tier.durability_nines < limits.minNines) return false;
    return true;
  }

  function cheapestFitting(restoredGb: number, purgedGb: number, limits: Limits = BASE_LIMITS) {
    const fitting = tiers
      .filter((t) => fitsLimits(t, limits))
      .map((t) => ({ tier: t, cents: monthlyTotalCents(t, restoredGb, purgedGb) }));
    if (fitting.length === 0) return { cents: null as bigint | null, winners: [] as string[], fitting };
    let minCents = fitting[0]!.cents;
    for (const item of fitting) {
      if (item.cents < minCents) minCents = item.cents;
    }
    const winners = fitting.filter((item) => item.cents === minCents).map((item) => item.tier.label);
    return { cents: minCents, winners, fitting };
  }

  test("recomputes all 11 base totals, fitting order, baseline gaps, and unnumbered labels", () => {
    expect(tiers).toHaveLength(11);
    const expectedBaseTotals: Array<[string, bigint]> = [
      ["Standard (EU)", 92_000n],
      ["Standard (US)", 84_000n],
      ["Cool (EU)", 51_500n],
      ["Cool (US)", 49_500n],
      ["Cold (EU)", 25_200n],
      ["Cold, one zone (EU)", 21_060n],
      ["Frozen (EU)", 12_200n],
      ["Deep (EU)", 8_445n],
      ["Deep (US)", 7_400n],
      ["Cold, one-year hold (EU)", 26_550n],
      ["Flat-rate (EU)", 30_000n],
    ];

    const byLabel = new Map<string, bigint>();
    for (let i = 0; i < tiers.length; i++) {
      const tier = tiers[i]!;
      const [label, expectedCents] = expectedBaseTotals[i]!;
      expect(tier.n).toBe(i + 1);
      expect(tier.label).toBe(label);
      expect(/^\s*\d+[\s.):-]/.test(tier.label)).toBe(false);
      const cents = monthlyTotalCents(tier, baseUsage.restored_gb_per_month, baseUsage.purged_gb_per_month);
      expect(cents).toBe(expectedCents);
      byLabel.set(label, cents);
    }

    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");
    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows).toHaveLength(11);
      for (let i = 0; i < tableBlock.rows.length; i++) {
        const [optLabel, totalText] = tableBlock.rows[i]!;
        const [expectedLabel, expectedCents] = expectedBaseTotals[i]!;
        expect(optLabel).toBe(expectedLabel);
        expect(/^\s*\d+[\s.):-]/.test(optLabel)).toBe(false);
        expect(totalText).toBe(formatUsd(expectedCents));
      }
    }
    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual(tiers.map((t) => t.label));
      expect(optionsBlock.recommended).toBe(archive.grading.truth.recommended);
      expect(optionsBlock.recommended).toBe("Cold (EU)");
    }

    const base = cheapestFitting(baseUsage.restored_gb_per_month, baseUsage.purged_gb_per_month, BASE_LIMITS);
    expect(base.winners).toEqual(["Cold (EU)"]);
    expect(base.cents).toBe(25_200n);
    const orderedFitting = [...base.fitting].sort((a, b) => Number(a.cents - b.cents));
    expect(orderedFitting.map((x) => [x.tier.label, formatUsd(x.cents)])).toEqual([
      ["Cold (EU)", "$252.00"],
      ["Cold, one-year hold (EU)", "$265.50"],
      ["Flat-rate (EU)", "$300.00"],
      ["Cool (EU)", "$515.00"],
      ["Standard (EU)", "$920.00"],
    ]);

    const coldCents = byLabel.get("Cold (EU)")!;
    expect(byLabel.get("Standard (EU)")! - coldCents).toBe(66_800n);
    expect(byLabel.get("Cool (EU)")! - coldCents).toBe(26_300n);
    expect(byLabel.get("Cool (US)")! - coldCents).toBe(24_300n);
    expect(byLabel.get("Cold, one-year hold (EU)")! - coldCents).toBe(1_350n);
    expect(byLabel.get("Flat-rate (EU)")! - coldCents).toBe(4_800n);
    expect(orderedFitting.filter((x) => x.cents < byLabel.get("Standard (US)")!).length).toBe(4);
  });

  test("recomputes limit flips, restore break-even, purge flips, and exact rational ties", () => {
    const baseR = baseUsage.restored_gb_per_month;
    const baseP = baseUsage.purged_gb_per_month;
    const coldTier = tiers.find((t) => t.id === "cold-eu")!;
    const oneYearTier = tiers.find((t) => t.id === "cold-one-year-eu")!;

    const at3100 = cheapestFitting(3100, baseP, BASE_LIMITS);
    expect(at3100.winners).toEqual(["Cold (EU)", "Flat-rate (EU)"]);
    expect(at3100.cents).toBe(30_000n);

    const at3200 = cheapestFitting(3200, baseP, BASE_LIMITS);
    expect(at3200.winners).toEqual(["Flat-rate (EU)"]);
    expect(at3200.cents).toBe(30_000n);

    const at6000 = cheapestFitting(6000, baseP, BASE_LIMITS);
    expect(at6000.winners).toEqual(["Flat-rate (EU)"]);
    expect(at6000.cents).toBe(30_000n);
    expect(monthlyTotalCents(coldTier, 6000, baseP)).toBe(38_700n);

    const wait10m = cheapestFitting(baseR, baseP, { ...BASE_LIMITS, maxRestoreWaitS: 600 });
    expect(wait10m.winners).toEqual(["Frozen (EU)"]);
    expect(wait10m.cents).toBe(12_200n);

    const wait12h = cheapestFitting(baseR, baseP, { ...BASE_LIMITS, maxRestoreWaitS: 43200 });
    expect(wait12h.winners).toEqual(["Deep (EU)"]);
    expect(wait12h.cents).toBe(8_445n);

    const nineNines = cheapestFitting(baseR, baseP, { ...BASE_LIMITS, minNines: 9 });
    expect(nineNines.winners).toEqual(["Cold, one zone (EU)"]);
    expect(nineNines.cents).toBe(21_060n);

    const usAllowed = cheapestFitting(baseR, baseP, { ...BASE_LIMITS, allowUs: true });
    expect(usAllowed.winners).toEqual(["Cold (EU)"]);
    expect(usAllowed.cents).toBe(25_200n);

    expect(cheapestFitting(baseR, 2500, BASE_LIMITS).winners).toEqual(["Cold (EU)"]);
    expect(monthlyTotalCents(coldTier, baseR, 2500)).toBe(24_750n);
    expect(monthlyTotalCents(oneYearTier, baseR, 2500)).toBe(24_875n);

    const purge2400 = cheapestFitting(baseR, 2400, BASE_LIMITS);
    expect(purge2400.winners).toEqual(["Cold, one-year hold (EU)"]);
    expect(purge2400.cents).toBe(24_540n);
    expect(monthlyTotalCents(coldTier, baseR, 2400)).toBe(24_660n);

    const purge2000 = cheapestFitting(baseR, 2000, BASE_LIMITS);
    expect(purge2000.winners).toEqual(["Cold, one-year hold (EU)"]);
    expect(purge2000.cents).toBe(23_200n);
    expect(monthlyTotalCents(coldTier, baseR, 2000)).toBe(24_300n);

    const purge0 = cheapestFitting(baseR, 0, BASE_LIMITS);
    expect(purge0.winners).toEqual(["Cold, one-year hold (EU)"]);
    expect(purge0.cents).toBe(16_500n);

    const purge8300 = cheapestFitting(baseR, 8300, BASE_LIMITS);
    expect(purge8300.winners).toEqual(["Cold (EU)"]);
    expect(purge8300.cents).toBe(29_970n);

    const purge8400 = cheapestFitting(baseR, 8400, BASE_LIMITS);
    expect(purge8400.winners).toEqual(["Flat-rate (EU)"]);
    expect(purge8400.cents).toBe(30_000n);
    expect(monthlyTotalCents(coldTier, baseR, 8400)).toBe(30_060n);

    const baseTies: Array<[number, number, string[], string]> = [];
    const deepTies: Array<[number, number, string[], string]> = [];
    const us12h: Limits = { allowUs: true, maxRestoreWaitS: 43200, minNines: 11 };

    for (let r = 0; r <= 10000; r += 100) {
      for (let p = 0; p <= 10000; p += 100) {
        const resBase = cheapestFitting(r, p, BASE_LIMITS);
        if (resBase.winners.length > 1) {
          baseTies.push([r, p, resBase.winners, formatUsd(resBase.cents!)]);
        }
        const resDeep = cheapestFitting(r, p, us12h);
        if (resDeep.winners.length > 1) {
          deepTies.push([r, p, resDeep.winners, formatUsd(resDeep.cents!)]);
        }
      }
    }

    expect(baseTies).toEqual([
      [1000, 10000, ["Cold (EU)", "Flat-rate (EU)"], "$300.00"],
      [1300, 9000, ["Cold (EU)", "Flat-rate (EU)"], "$300.00"],
      [1600, 8000, ["Cold (EU)", "Flat-rate (EU)"], "$300.00"],
      [1900, 7000, ["Cold (EU)", "Flat-rate (EU)"], "$300.00"],
      [2200, 6000, ["Cold (EU)", "Flat-rate (EU)"], "$300.00"],
      [2500, 5000, ["Cold (EU)", "Flat-rate (EU)"], "$300.00"],
      [2800, 4000, ["Cold (EU)", "Flat-rate (EU)"], "$300.00"],
      [3100, 3000, ["Cold (EU)", "Flat-rate (EU)"], "$300.00"],
      [6000, 0, ["Cold, one-year hold (EU)", "Flat-rate (EU)"], "$300.00"],
    ]);

    expect(deepTies).toEqual([
      [1100, 100, ["Deep (EU)", "Deep (US)"], "$62.13"],
      [3100, 3400, ["Deep (EU)", "Deep (US)"], "$106.53"],
      [5100, 6700, ["Deep (EU)", "Deep (US)"], "$150.93"],
      [7100, 10000, ["Deep (EU)", "Deep (US)"], "$195.33"],
    ]);
  });
});

describe("eval-exhibit-links deciding calculations", () => {
  type TrafficLevel = "Quiet" | "Busy" | "Gala";
  type WingCode = "N" | "E" | "W";
  type LinkCode = "U" | "HN" | "HE" | "HW" | "CN" | "CE" | "CW";
  type TopologyLabel = "Central dispatcher" | "Direct connections" | "Regional relays";

  const exhibitLinks = loadDecisionCase("eval-exhibit-links");
  const decision = exhibitLinks.input.decision as {
    card: {
      table: { columns: string[]; rows: Array<[string, string, string, string, string, string]> };
      options: Array<{ label: TopologyLabel }>;
      recommended: TopologyLabel;
      reason: string;
    };
    evidence: {
      museum: {
        wings: Array<{ name: string; code: WingCode; exhibits: number; ids: string }>;
        total_exhibits: number;
      };
      links: Array<{ code: LinkCode; what: string; mbps: number }>;
      traffic: { demand_mbps_per_exhibit: Record<TrafficLevel, number> };
      options: Array<{ label: TopologyLabel; yearly_cost_usd: number }>;
      planned_scenarios: Array<{ id: string; name: string; traffic: TrafficLevel; down: LinkCode[] }>;
    };
  };
  const ev = decision.evidence;
  const linkMbps = Object.fromEntries(ev.links.map((l) => [l.code, l.mbps])) as Record<LinkCode, number>;
  const costByLabel = Object.fromEntries(ev.options.map((o) => [o.label, o.yearly_cost_usd])) as Record<
    TopologyLabel,
    number
  >;
  const allExhibits = ev.museum.wings.flatMap((w) =>
    Array.from({ length: w.exhibits }, (_, i) => `${w.code}${i + 1}`),
  );
  const optionLabels: TopologyLabel[] = ["Central dispatcher", "Direct connections", "Regional relays"];
  const allLinkCodes: LinkCode[] = ev.links.map((l) => l.code);

  function wingExhibits(wing: { code: WingCode; exhibits: number }, count: number): string[] {
    const n = Math.min(wing.exhibits, Math.max(0, count));
    return Array.from({ length: n }, (_, i) => `${wing.code}${i + 1}`);
  }

  function reachableFor(traffic: TrafficLevel, downList: readonly LinkCode[]) {
    const down = new Set<LinkCode>(downList);
    const up = (code: LinkCode) => !down.has(code);
    const demand = ev.traffic.demand_mbps_per_exhibit[traffic];
    const relayDemand = demand / 2;

    const centralPassed: string[] = [];
    for (const w of ev.museum.wings) {
      const hx = `H${w.code}` as LinkCode;
      if (up(hx)) {
        centralPassed.push(...wingExhibits(w, Math.floor(linkMbps[hx] / demand)));
      }
    }
    const centralLit = up("U") ? centralPassed.slice(0, Math.floor(linkMbps.U / demand)) : [];

    const directLit: string[] = [];
    for (const w of ev.museum.wings) {
      const cx = `C${w.code}` as LinkCode;
      if (up(cx)) {
        directLit.push(...wingExhibits(w, w.exhibits));
      }
    }

    const relayCellLit = new Set<string>();
    const relayFallbackPassed: string[] = [];
    for (const w of ev.museum.wings) {
      const cx = `C${w.code}` as LinkCode;
      const hx = `H${w.code}` as LinkCode;
      if (up(cx)) {
        for (const id of wingExhibits(w, Math.floor(linkMbps[cx] / relayDemand))) relayCellLit.add(id);
      } else if (up(hx) && up("U")) {
        relayFallbackPassed.push(...wingExhibits(w, Math.floor(linkMbps[hx] / relayDemand)));
      }
    }
    const relayFallbackLit = new Set(relayFallbackPassed.slice(0, Math.floor(linkMbps.U / relayDemand)));
    const relaysLit = allExhibits.filter((id) => relayCellLit.has(id) || relayFallbackLit.has(id));

    const litByOption: Record<TopologyLabel, string[]> = {
      "Central dispatcher": centralLit,
      "Direct connections": directLit,
      "Regional relays": relaysLit,
    };
    const counts: Record<TopologyLabel, number> = {
      "Central dispatcher": centralLit.length,
      "Direct connections": directLit.length,
      "Regional relays": relaysLit.length,
    };
    const best = [...optionLabels].sort((a, b) => counts[b] - counts[a] || costByLabel[a] - costByLabel[b])[0]!;
    return { litByOption, counts, best };
  }

  function darkExhibits(lit: readonly string[]): string[] {
    const litSet = new Set(lit);
    return allExhibits.filter((id) => !litSet.has(id));
  }

  function scorePlan(scenarios: ReadonlyArray<{ traffic: TrafficLevel; down: readonly LinkCode[] }>) {
    const perScenario = scenarios.map((s) => reachableFor(s.traffic, s.down));
    const summary = Object.fromEntries(
      optionLabels.map((label) => {
        const vals = perScenario.map((r) => r.counts[label]);
        return [label, { worst: Math.min(...vals), total: vals.reduce((a, b) => a + b, 0) }];
      }),
    ) as Record<TopologyLabel, { worst: number; total: number }>;
    const recommended = [...optionLabels].sort(
      (a, b) =>
        summary[b].worst - summary[a].worst ||
        summary[b].total - summary[a].total ||
        costByLabel[a] - costByLabel[b],
    )[0]!;
    return { perScenario, summary, recommended };
  }

  test("recomputes the card table, scenario winners, totals, recommendation, and drops redundant inputs", () => {
    expect("scenario_totals" in ev).toBe(false);
    expect("costs_usd_per_year" in ev).toBe(false);
    expect(allExhibits).toHaveLength(ev.museum.total_exhibits);
    expect(ev.museum.total_exhibits).toBe(24);
    expect(decision.card.options.map((o) => o.label)).toEqual(optionLabels);
    expect(exhibitLinks.grading.truth.options.map((o) => o.label)).toEqual(optionLabels);
    expect(exhibitLinks.grading.truth.recommended).toBe(decision.card.recommended);
    expect(decision.card.reason).toBe(exhibitLinks.grading.truth.reason);

    const plan = scorePlan(ev.planned_scenarios);
    expect(ev.planned_scenarios).toHaveLength(6);
    expect(decision.card.table.rows).toHaveLength(7);

    for (let i = 0; i < ev.planned_scenarios.length; i++) {
      const s = ev.planned_scenarios[i]!;
      const row = decision.card.table.rows[i]!;
      const res = plan.perScenario[i]!;
      expect(row[0]).toBe(`${s.id} ${s.name}`);
      expect(row[1]).toBe(s.traffic);
      expect(row[3]).toBe(`${res.counts["Central dispatcher"]} of ${ev.museum.total_exhibits}`);
      expect(row[4]).toBe(`${res.counts["Direct connections"]} of ${ev.museum.total_exhibits}`);
      expect(row[5]).toBe(`${res.counts["Regional relays"]} of ${ev.museum.total_exhibits}`);
    }

    const fmtUsd = (n: number) => `$${n.toLocaleString("en-US")}`;
    expect(decision.card.table.rows[6]!.slice(3)).toEqual(optionLabels.map((l) => fmtUsd(costByLabel[l])));

    expect(plan.perScenario.map((r) => r.best)).toEqual([
      "Central dispatcher",
      "Direct connections",
      "Direct connections",
      "Direct connections",
      "Regional relays",
      "Regional relays",
    ]);
    expect(plan.summary).toEqual({
      "Central dispatcher": { worst: 0, total: 64 },
      "Direct connections": { worst: 6, total: 116 },
      "Regional relays": { worst: 12, total: 114 },
    });
    expect(plan.recommended).toBe("Regional relays");
    expect(decision.card.recommended).toBe(plan.recommended);
  });

  test("recomputes task settings, dark exhibits, ties, changed scenarios, and all 384 states", () => {
    const t2 = reachableFor("Gala", []);
    expect(t2.counts).toEqual({ "Central dispatcher": 8, "Direct connections": 24, "Regional relays": 12 });
    expect(t2.litByOption["Central dispatcher"]).toEqual(["N1", "N2", "N3", "N4", "E1", "E2", "E3", "E4"]);
    expect(t2.best).toBe("Direct connections");

    const t3 = reachableFor("Quiet", []);
    expect(t3.counts).toEqual({ "Central dispatcher": 24, "Direct connections": 24, "Regional relays": 24 });
    expect(t3.best).toBe("Central dispatcher");

    const t4 = reachableFor("Busy", ["U"]);
    expect(t4.counts).toEqual({ "Central dispatcher": 0, "Direct connections": 24, "Regional relays": 18 });
    expect(t4.best).toBe("Direct connections");

    const t5 = reachableFor("Busy", ["CN"]);
    expect(t5.counts).toEqual({ "Central dispatcher": 12, "Direct connections": 14, "Regional relays": 22 });
    expect(t5.best).toBe("Regional relays");

    const t6 = reachableFor("Busy", ["CN", "HN"]);
    expect(t6.counts).toEqual({ "Central dispatcher": 12, "Direct connections": 14, "Regional relays": 12 });
    expect(t6.best).toBe("Direct connections");

    const t7 = reachableFor("Quiet", ["CN", "CE", "CW"]);
    expect(t7.counts).toEqual({ "Central dispatcher": 24, "Direct connections": 0, "Regional relays": 24 });
    expect(t7.best).toBe("Central dispatcher");

    const t8 = reachableFor("Gala", ["U", "CW"]);
    expect(t8.counts).toEqual({ "Central dispatcher": 0, "Direct connections": 18, "Regional relays": 8 });
    expect(t8.best).toBe("Direct connections");

    const t9 = reachableFor("Busy", []);
    expect(darkExhibits(t9.litByOption["Central dispatcher"])).toEqual([
      "N7",
      "N8",
      "N9",
      "N10",
      "E7",
      "E8",
      "W1",
      "W2",
      "W3",
      "W4",
      "W5",
      "W6",
    ]);

    const galaWestDown = reachableFor("Gala", ["CW"]);
    expect(galaWestDown.counts).toEqual({ "Central dispatcher": 8, "Direct connections": 18, "Regional relays": 14 });
    expect(galaWestDown.best).toBe("Direct connections");

    const busyWestDown = reachableFor("Busy", ["CW"]);
    expect(busyWestDown.counts).toEqual({ "Central dispatcher": 12, "Direct connections": 18, "Regional relays": 18 });
    expect(busyWestDown.best).toBe("Regional relays");

    const galaEastDown = reachableFor("Gala", ["CE"]);
    expect(galaEastDown.counts).toEqual({ "Central dispatcher": 8, "Direct connections": 16, "Regional relays": 16 });
    expect(galaEastDown.best).toBe("Regional relays");

    const allDown = reachableFor("Busy", allLinkCodes);
    expect(allDown.counts).toEqual({ "Central dispatcher": 0, "Direct connections": 0, "Regional relays": 0 });
    expect(allDown.best).toBe("Central dispatcher");

    const dropS6 = scorePlan(ev.planned_scenarios.filter((s) => s.id !== "S6"));
    expect(dropS6.summary).toEqual({
      "Central dispatcher": { worst: 0, total: 56 },
      "Direct connections": { worst: 14, total: 110 },
      "Regional relays": { worst: 12, total: 94 },
    });
    expect(dropS6.recommended).toBe("Direct connections");

    const dropS5S6 = scorePlan(ev.planned_scenarios.filter((s) => s.id !== "S5" && s.id !== "S6"));
    expect(dropS5S6.summary).toEqual({
      "Central dispatcher": { worst: 0, total: 44 },
      "Direct connections": { worst: 24, total: 96 },
      "Regional relays": { worst: 12, total: 72 },
    });
    expect(dropS5S6.recommended).toBe("Direct connections");

    const allQuietWithFibreCut = scorePlan(ev.planned_scenarios.map((s) => ({ traffic: "Quiet" as const, down: s.down })));
    expect(allQuietWithFibreCut.summary).toEqual({
      "Central dispatcher": { worst: 0, total: 120 },
      "Direct connections": { worst: 6, total: 116 },
      "Regional relays": { worst: 24, total: 144 },
    });
    expect(allQuietWithFibreCut.recommended).toBe("Regional relays");

    const fiveQuietDropS4 = scorePlan(
      ev.planned_scenarios.filter((s) => s.id !== "S4").map((s) => ({ traffic: "Quiet" as const, down: s.down })),
    );
    expect(fiveQuietDropS4.summary).toEqual({
      "Central dispatcher": { worst: 24, total: 120 },
      "Direct connections": { worst: 6, total: 92 },
      "Regional relays": { worst: 24, total: 120 },
    });
    expect(fiveQuietDropS4.recommended).toBe("Central dispatcher");

    const sixQuietFibreUp = scorePlan(
      ev.planned_scenarios.map((s) => ({ traffic: "Quiet" as const, down: s.down.filter((c) => c !== "U") })),
    );
    expect(sixQuietFibreUp.summary).toEqual({
      "Central dispatcher": { worst: 24, total: 144 },
      "Direct connections": { worst: 6, total: 116 },
      "Regional relays": { worst: 24, total: 144 },
    });
    expect(sixQuietFibreUp.recommended).toBe("Central dispatcher");

    let checkedStates = 0;
    const levels: TrafficLevel[] = ["Quiet", "Busy", "Gala"];
    for (const traffic of levels) {
      for (let mask = 0; mask < 1 << allLinkCodes.length; mask++) {
        const down = allLinkCodes.filter((_, idx) => (mask & (1 << idx)) !== 0);
        const res = reachableFor(traffic, down);
        checkedStates++;
        expect(res.counts["Regional relays"]).toBeGreaterThanOrEqual(res.counts["Central dispatcher"]);
        expect(
          res.counts["Central dispatcher"] > res.counts["Direct connections"] &&
            res.counts["Central dispatcher"] > res.counts["Regional relays"],
        ).toBe(false);
        if (res.best === "Central dispatcher") {
          expect(res.counts["Central dispatcher"]).toBe(res.counts["Regional relays"]);
        }
      }
    }
    expect(checkedStates).toBe(384);
  });
});

describe("invented-print-cutover deciding calculations", () => {
  const cutover = loadDecisionCase("invented-print-cutover");
  interface CutoverDefect {
    id: "obvious" | "hidden";
    label: string;
    discovered_at_min: number;
    probability?: number;
    base_probability?: number;
    fixed: boolean;
  }
  interface CutoverOption {
    id: string;
    label: string;
    recycle_at_min: number;
    waiting_cost_usd: number;
    last_reversible_step: string;
    reversible_before_defects: Array<"obvious" | "hidden">;
    irreversible_before_defects: Array<"obvious" | "hidden">;
  }
  const decision = cutover.input.decision as {
    changeover: {
      waiting_cost_usd_per_min: number;
      remake_cost_usd: number;
      rollback_extra_cost_usd: number;
      mutually_exclusive: boolean;
      otherwise_no_defect: boolean;
      defects: CutoverDefect[];
    };
    options: CutoverOption[];
    changeable_inputs: Array<{
      id: string;
      base: number;
      range: [number, number];
      step: number;
      presets_pct: number[];
    }>;
    card: {
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string }
      >;
    };
  };

  const ch = decision.changeover;
  const obviousDefect = ch.defects.find((d) => d.id === "obvious")!;
  const hiddenDefect = ch.defects.find((d) => d.id === "hidden")!;
  const obviousPct = Math.round((obviousDefect.probability ?? 0) * 100);
  const baseHiddenPct = Math.round((hiddenDefect.base_probability ?? 0) * 100);

  function evaluateOption(opt: CutoverOption, hiddenPct: number, includeHidden = true) {
    const waitingUsd = ch.waiting_cost_usd_per_min * opt.recycle_at_min;
    const obviousAfter = obviousDefect.discovered_at_min > opt.recycle_at_min;
    const hiddenAfter = hiddenDefect.discovered_at_min > opt.recycle_at_min;
    const obviousExtra = obviousAfter ? ch.remake_cost_usd : ch.rollback_extra_cost_usd;
    const hiddenExtra = hiddenAfter ? ch.remake_cost_usd : ch.rollback_extra_cost_usd;
    const effectiveHiddenPct = includeHidden ? hiddenPct : 0;
    const obviousExpectedUsd = (obviousPct * obviousExtra) / 100;
    const hiddenExpectedUsd = (effectiveHiddenPct * hiddenExtra) / 100;
    const expectedTotalUsd = waitingUsd + obviousExpectedUsd + hiddenExpectedUsd;
    const pathObviousUsd = waitingUsd + obviousExtra;
    const pathHiddenUsd = waitingUsd + hiddenExtra;
    const pathNoneUsd = waitingUsd;
    const worstCaseUsd = Math.max(pathObviousUsd, pathHiddenUsd, pathNoneUsd);
    return {
      label: opt.label,
      recycleAtMin: opt.recycle_at_min,
      waitingUsd,
      obviousAfter,
      hiddenAfter,
      obviousExpectedUsd,
      hiddenExpectedUsd,
      expectedTotalUsd,
      pathObviousUsd,
      pathHiddenUsd,
      pathNoneUsd,
      worstCaseUsd,
    };
  }

  function rankOptions(hiddenPct: number, includeHidden = true) {
    const evaluated = decision.options.map((opt) => evaluateOption(opt, hiddenPct, includeHidden));
    const minTotal = Math.min(...evaluated.map((e) => e.expectedTotalUsd));
    const tiedAtMin = evaluated.filter((e) => e.expectedTotalUsd === minTotal);
    const ordered = [...evaluated].sort(
      (a, b) => a.expectedTotalUsd - b.expectedTotalUsd || b.recycleAtMin - a.recycleAtMin,
    );
    return { evaluated, minTotal, tiedAtMin, winner: ordered[0]! };
  }

  test("validates schema, option defect exposure, card rows, and controls", () => {
    const rawGrading = JSON.parse(readFileSync(join(cutover.dir, "grading.json"), "utf8")) as Record<string, unknown>;
    expect("how_to_recompute" in rawGrading).toBe(false);

    expect(ch.waiting_cost_usd_per_min).toBe(2);
    expect(ch.remake_cost_usd).toBe(200);
    expect(ch.rollback_extra_cost_usd).toBe(0);
    expect(ch.mutually_exclusive).toBe(true);
    expect(ch.otherwise_no_defect).toBe(true);
    expect(obviousDefect.discovered_at_min).toBe(5);
    expect(obviousPct).toBe(20);
    expect(hiddenDefect.discovered_at_min).toBe(20);
    expect(baseHiddenPct).toBe(5);
    expect(decision.options).toHaveLength(3);
    expect(decision.options.map((o) => o.recycle_at_min)).toEqual([0, 10, 30]);

    const pInput = decision.changeable_inputs.find((c) => c.id === "hidden_defect_probability_pct");
    expect(pInput?.base).toBe(5);
    expect(pInput?.range).toEqual([0, 50]);
    expect(pInput?.step).toBe(1);
    expect(pInput?.presets_pct).toEqual([5, 20, 25]);

    const at5 = rankOptions(5);
    const at20 = rankOptions(20);
    const at25 = rankOptions(25);

    for (let i = 0; i < decision.options.length; i++) {
      const opt = decision.options[i]!;
      const ev = at5.evaluated[i]!;
      expect(/^\s*\d+[\s.):-]/.test(opt.label)).toBe(false);
      expect(opt.waiting_cost_usd).toBe(ev.waitingUsd);
      const expectedReversible: Array<"obvious" | "hidden"> = [];
      const expectedIrreversible: Array<"obvious" | "hidden"> = [];
      if (ev.obviousAfter) expectedIrreversible.push("obvious");
      else expectedReversible.push("obvious");
      if (ev.hiddenAfter) expectedIrreversible.push("hidden");
      else expectedReversible.push("hidden");
      expect(opt.reversible_before_defects).toEqual(expectedReversible);
      expect(opt.irreversible_before_defects).toEqual(expectedIrreversible);
    }

    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");

    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows).toHaveLength(3);
      for (let i = 0; i < tableBlock.rows.length; i++) {
        const [optLabel, recycleText, , waitText, baseText, scenarioText] = tableBlock.rows[i]!;
        const opt = decision.options[i]!;
        const r5 = at5.evaluated[i]!;
        const r20 = at20.evaluated[i]!;
        const r25 = at25.evaluated[i]!;
        expect(optLabel).toBe(opt.label);
        expect(recycleText).toBe(`${opt.recycle_at_min} min`);
        expect(waitText).toBe(`$${r5.waitingUsd}`);
        expect(baseText).toBe(`$${r5.expectedTotalUsd}`);
        const p20Part =
          at20.tiedAtMin.length > 1 && r20.expectedTotalUsd === at20.minTotal
            ? `$${r20.expectedTotalUsd} (ties, ${at20.winner.label === r20.label ? "wins" : "loses"})`
            : `$${r20.expectedTotalUsd}`;
        expect(scenarioText).toBe(`${p20Part} / $${r25.expectedTotalUsd}`);
      }
    }

    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual(decision.options.map((o) => o.label));
      expect(optionsBlock.options.map((o) => o.label)).toEqual(cutover.grading.truth.options.map((o) => o.label));
      expect(optionsBlock.recommended).toBe(cutover.grading.truth.recommended);
      expect(optionsBlock.recommended).toBe(at5.winner.label);
      expect(optionsBlock.recommended).toBe("Recycle after proof");
    }
  });

  test("recomputes boundary, full p sweep, path costs, and late-discovery decoy divergence", () => {
    const scenarios: Array<[number, [number, number, number], string, string[]]> = [
      [0, [40, 20, 60], "Recycle after proof", ["Recycle after proof"]],
      [5, [50, 30, 60], "Recycle after proof", ["Recycle after proof"]],
      [19, [78, 58, 60], "Recycle after proof", ["Recycle after proof"]],
      [20, [80, 60, 60], "Recycle after full inspection", ["Recycle after proof", "Recycle after full inspection"]],
      [21, [82, 62, 60], "Recycle after full inspection", ["Recycle after full inspection"]],
      [25, [90, 70, 60], "Recycle after full inspection", ["Recycle after full inspection"]],
      [50, [140, 120, 60], "Recycle after full inspection", ["Recycle after full inspection"]],
    ];

    for (const [pPct, expectedTotals, expectedWinner, expectedTied] of scenarios) {
      const res = rankOptions(pPct);
      expect(res.evaluated.map((e) => e.expectedTotalUsd)).toEqual(expectedTotals);
      expect(res.winner.label).toBe(expectedWinner);
      expect(res.tiedAtMin.map((e) => e.label)).toEqual(expectedTied);
    }

    for (let pPct = 0; pPct <= 80; pPct++) {
      const noDefectPct = 100 - obviousPct - pPct;
      expect(noDefectPct).toBeGreaterThanOrEqual(0);
      expect(obviousPct + pPct + noDefectPct).toBe(100);
      const res = rankOptions(pPct);
      const imm = res.evaluated.find((e) => e.label === "Recycle immediately")!;
      const proof = res.evaluated.find((e) => e.label === "Recycle after proof")!;
      const full = res.evaluated.find((e) => e.label === "Recycle after full inspection")!;
      expect(imm.expectedTotalUsd - proof.expectedTotalUsd).toBe(20);
      expect(full.expectedTotalUsd).toBe(60);
      expect(res.winner.label).not.toBe("Recycle immediately");
      if (pPct < 20) {
        expect(res.tiedAtMin).toHaveLength(1);
        expect(res.winner.label).toBe("Recycle after proof");
      } else if (pPct === 20) {
        expect(res.tiedAtMin.map((e) => e.label)).toEqual([
          "Recycle after proof",
          "Recycle after full inspection",
        ]);
        expect(res.minTotal).toBe(60);
        expect(res.winner.label).toBe("Recycle after full inspection");
      } else {
        expect(res.tiedAtMin).toHaveLength(1);
        expect(res.winner.label).toBe("Recycle after full inspection");
      }
    }

    const pathOutcomes = rankOptions(5).evaluated.map((e) => ({
      label: e.label,
      obvious: e.pathObviousUsd,
      hidden: e.pathHiddenUsd,
      none: e.pathNoneUsd,
      worst: e.worstCaseUsd,
    }));
    expect(pathOutcomes).toEqual([
      { label: "Recycle immediately", obvious: 200, hidden: 200, none: 0, worst: 200 },
      { label: "Recycle after proof", obvious: 20, hidden: 220, none: 20, worst: 220 },
      { label: "Recycle after full inspection", obvious: 60, hidden: 60, none: 60, worst: 60 },
    ]);

    const immOpt = decision.options.find((o) => o.label === "Recycle immediately")!;
    const proofOpt = decision.options.find((o) => o.label === "Recycle after proof")!;
    const fullOpt = decision.options.find((o) => o.label === "Recycle after full inspection")!;
    expect(((fullOpt.recycle_at_min - proofOpt.recycle_at_min) * ch.waiting_cost_usd_per_min) / ch.remake_cost_usd).toBe(
      0.2,
    );
    expect(((proofOpt.recycle_at_min - immOpt.recycle_at_min) * ch.waiting_cost_usd_per_min) / ch.remake_cost_usd).toBe(
      0.1,
    );

    // Plausible decoy that ignores minute-20 late discoveries agrees on base winner (p = 5%)
    // but understates early totals and fails to tie/flip at p = 20% and p = 25%.
    const decoyAt5 = rankOptions(5, false);
    const truthAt5 = rankOptions(5, true);
    expect(decoyAt5.evaluated.map((e) => e.expectedTotalUsd)).toEqual([40, 20, 60]);
    expect(decoyAt5.winner.label).toBe(truthAt5.winner.label);
    expect(truthAt5.evaluated[0]!.expectedTotalUsd - decoyAt5.evaluated[0]!.expectedTotalUsd).toBe(10);
    expect(truthAt5.evaluated[1]!.expectedTotalUsd - decoyAt5.evaluated[1]!.expectedTotalUsd).toBe(10);

    for (const [pPct, expectedMissedUsd] of [
      [20, 40],
      [25, 50],
    ] as const) {
      const decoy = rankOptions(pPct, false);
      const truth = rankOptions(pPct, true);
      expect(decoy.evaluated.map((e) => e.expectedTotalUsd)).toEqual([40, 20, 60]);
      expect(decoy.winner.label).toBe("Recycle after proof");
      expect(truth.winner.label).toBe("Recycle after full inspection");
      expect(truth.evaluated[0]!.expectedTotalUsd - decoy.evaluated[0]!.expectedTotalUsd).toBe(expectedMissedUsd);
      expect(truth.evaluated[1]!.expectedTotalUsd - decoy.evaluated[1]!.expectedTotalUsd).toBe(expectedMissedUsd);
    }

    const allTasksText = cutover.grading.tasks.map((t) => `${t.ask} ${t.answer}`).join(" ");
    for (const token of ["$50", "$30", "$60", "$80", "$90", "$70", "$40", "$20", "20%", "25%", "later recycling"]) {
      expect(allTasksText).toContain(token);
    }
  });
});

describe("invented-ferry-seats deciding calculations", () => {
  const ferryCase = loadDecisionCase("invented-ferry-seats");
  interface FerryIsland {
    id: "A" | "B";
    label: string;
    base_requests: number;
    fixed_demand: boolean;
  }
  interface FerryOption {
    id: string;
    label: string;
    seats_a: number;
    seats_b: number;
    summary: string;
  }
  const decision = ferryCase.input.decision as {
    ferry: {
      total_seats: number;
      unused_seats_transferable: boolean;
      islands: FerryIsland[];
    };
    options: FerryOption[];
    changeable_inputs: Array<{
      id: string;
      base: number;
      range: [number, number];
      step: number;
      presets: number[];
    }>;
    card: {
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string }
      >;
    };
  };

  const ferry = decision.ferry;
  const islandA = ferry.islands.find((i) => i.id === "A")!;
  const islandB = ferry.islands.find((i) => i.id === "B")!;
  const demandA = islandA.base_requests;

  function formatPct1(r: Ratio): string {
    return `${((r.num * 100) / r.den).toFixed(1)}%`;
  }

  function evaluateSplit(opt: FerryOption, demandB: number) {
    const servedA = Math.min(opt.seats_a, demandA);
    const waitingA = Math.max(0, demandA - opt.seats_a);
    const unusedA = Math.max(0, opt.seats_a - demandA);
    const servedB = Math.min(opt.seats_b, demandB);
    const waitingB = Math.max(0, demandB - opt.seats_b);
    const unusedB = Math.max(0, opt.seats_b - demandB);
    const totalServed = servedA + servedB;
    const totalWaiting = waitingA + waitingB;
    const totalUnused = unusedA + unusedB;
    const ratioA = reduceRatio(servedA, demandA);
    const ratioB = reduceRatio(servedB, demandB);
    const lowerRatio = compareRatios(ratioA, ratioB) <= 0 ? ratioA : ratioB;
    return {
      label: opt.label,
      seatsA: opt.seats_a,
      seatsB: opt.seats_b,
      servedA,
      waitingA,
      unusedA,
      servedB,
      waitingB,
      unusedB,
      totalServed,
      totalWaiting,
      totalUnused,
      ratioA,
      ratioB,
      lowerRatio,
    };
  }

  function rankFairness(demandB: number) {
    const evaluated = decision.options.map((opt) => evaluateSplit(opt, demandB));
    const ordered = [...evaluated].sort(
      (a, b) => compareRatios(b.lowerRatio, a.lowerRatio) || b.totalServed - a.totalServed,
    );
    const best = ordered[0]!;
    const winners = ordered
      .filter((e) => compareRatios(e.lowerRatio, best.lowerRatio) === 0 && e.totalServed === best.totalServed)
      .map((e) => e.label);
    return { evaluated, ordered, best, winners };
  }

  function rankTotalsOnlyDecoy(demandB: number) {
    const evaluated = decision.options.map((opt) => evaluateSplit(opt, demandB));
    const ordered = [...evaluated].sort((a, b) => b.totalServed - a.totalServed || b.seatsA - a.seatsA);
    return { evaluated, ordered, winner: ordered[0]! };
  }

  test("validates schema, non-transferable splits, card rows, and demand controls", () => {
    const rawGrading = JSON.parse(readFileSync(join(ferryCase.dir, "grading.json"), "utf8")) as Record<string, unknown>;
    expect("how_to_recompute" in rawGrading).toBe(false);

    expect(ferry.total_seats).toBe(90);
    expect(ferry.unused_seats_transferable).toBe(false);
    expect(islandA.base_requests).toBe(80);
    expect(islandA.fixed_demand).toBe(true);
    expect(islandB.base_requests).toBe(40);
    expect(islandB.fixed_demand).toBe(false);

    expect(decision.options).toHaveLength(3);
    expect(decision.options.map((o) => [o.seats_a, o.seats_b])).toEqual([
      [70, 20],
      [60, 30],
      [50, 40],
    ]);
    for (const opt of decision.options) {
      expect(opt.seats_a + opt.seats_b).toBe(ferry.total_seats);
      expect(/^\s*\d+[\s.):-]/.test(opt.label)).toBe(false);
    }

    const bInput = decision.changeable_inputs.find((c) => c.id === "island_b_requests");
    expect(bInput?.base).toBe(40);
    expect(bInput?.range).toEqual([20, 80]);
    expect(bInput?.step).toBe(1);
    expect(bInput?.presets).toEqual([20, 40, 48, 80]);

    const at40 = rankFairness(40);
    expect(at40.winners).toEqual(["Balanced (60/30)"]);

    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");

    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows).toHaveLength(3);
      for (let i = 0; i < tableBlock.rows.length; i++) {
        const [optLabel, splitText, aText, bText, lowerText, totalText] = tableBlock.rows[i]!;
        const opt = decision.options[i]!;
        const ev = at40.evaluated[i]!;
        expect(optLabel).toBe(opt.label);
        expect(splitText).toBe(`${opt.seats_a} / ${opt.seats_b}`);
        expect(aText).toBe(`${ev.servedA} (${formatPct1(ev.ratioA)}, ${ev.waitingA} waiting)`);
        expect(bText).toBe(`${ev.servedB} (${formatPct1(ev.ratioB)}, ${ev.waitingB} waiting)`);
        expect(lowerText).toBe(`${formatRatio(ev.lowerRatio)} (${formatPct1(ev.lowerRatio)})`);
        expect(totalText).toBe(`${ev.totalServed} / ${ev.totalUnused}`);
      }
    }

    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual(decision.options.map((o) => o.label));
      expect(optionsBlock.options.map((o) => o.label)).toEqual(ferryCase.grading.truth.options.map((o) => o.label));
      expect(optionsBlock.recommended).toBe(ferryCase.grading.truth.recommended);
      expect(optionsBlock.recommended).toBe("Balanced (60/30)");
      expect(optionsBlock.recommended).toBe(at40.best.label);
    }
  });

  test("recomputes exact ratios, ties, switches across B demand 20-80, and totals-only decoy failures", () => {
    const snapshots: Array<[number, string[], string[], [number, number, number], [number, number, number]]> = [
      [20, ["Favor A (70/20)"], ["7/8", "3/4", "5/8"], [90, 80, 70], [0, 10, 20]],
      [26, ["Favor A (70/20)"], ["10/13", "3/4", "5/8"], [90, 86, 76], [0, 4, 14]],
      [27, ["Balanced (60/30)"], ["20/27", "3/4", "5/8"], [90, 87, 77], [0, 3, 13]],
      [32, ["Balanced (60/30)"], ["5/8", "3/4", "5/8"], [90, 90, 82], [0, 0, 8]],
      [40, ["Balanced (60/30)"], ["1/2", "3/4", "5/8"], [90, 90, 90], [0, 0, 0]],
      [47, ["Balanced (60/30)"], ["20/47", "30/47", "5/8"], [90, 90, 90], [0, 0, 0]],
      [48, ["Balanced (60/30)", "Protect B (50/40)"], ["5/12", "5/8", "5/8"], [90, 90, 90], [0, 0, 0]],
      [49, ["Protect B (50/40)"], ["20/49", "30/49", "5/8"], [90, 90, 90], [0, 0, 0]],
      [64, ["Protect B (50/40)"], ["5/16", "15/32", "5/8"], [90, 90, 90], [0, 0, 0]],
      [80, ["Protect B (50/40)"], ["1/4", "3/8", "1/2"], [90, 90, 90], [0, 0, 0]],
    ];

    for (const [demandB, expectedWinners, expectedLowers, expectedTotals, expectedUnused] of snapshots) {
      const res = rankFairness(demandB);
      expect(res.winners).toEqual(expectedWinners);
      expect(res.evaluated.map((e) => formatRatio(e.lowerRatio))).toEqual(expectedLowers);
      expect(res.evaluated.map((e) => e.totalServed)).toEqual(expectedTotals);
      expect(res.evaluated.map((e) => e.totalUnused)).toEqual(expectedUnused);
    }

    const at32 = rankFairness(32);
    expect(at32.ordered.map((e) => e.label)).toEqual(["Balanced (60/30)", "Favor A (70/20)", "Protect B (50/40)"]);

    const switchDemands: number[] = [];
    const topTies: Array<[number, string[], string, number]> = [];
    const pairwiseLowerTies: Array<[number, string[], string]> = [];
    let prevWinnerKey = "";
    let decoyMatches = 0;
    let decoyFailures = 0;

    for (let demandB = 20; demandB <= 80; demandB++) {
      const fairness = rankFairness(demandB);
      const decoy = rankTotalsOnlyDecoy(demandB);

      for (const ev of fairness.evaluated) {
        expect(ev.servedA + ev.unusedA).toBe(ev.seatsA);
        expect(ev.servedB + ev.unusedB).toBe(ev.seatsB);
        expect(ev.servedA + ev.waitingA).toBe(demandA);
        expect(ev.servedB + ev.waitingB).toBe(demandB);
        expect(ev.totalServed + ev.totalUnused).toBe(ferry.total_seats);
        expect(ev.totalServed + ev.totalWaiting).toBe(demandA + demandB);
      }

      const winnerKey = fairness.winners.join("|");
      if (prevWinnerKey !== "" && winnerKey !== prevWinnerKey) {
        switchDemands.push(demandB);
      }
      prevWinnerKey = winnerKey;

      if (demandB <= 26) {
        expect(fairness.winners).toEqual(["Favor A (70/20)"]);
      } else if (demandB <= 47) {
        expect(fairness.winners).toEqual(["Balanced (60/30)"]);
        if (demandB <= 29) {
          expect(fairness.best.totalServed).toBe(60 + demandB);
          expect(fairness.best.totalUnused).toBe(30 - demandB);
          expect(fairness.best.totalServed).toBeLessThan(90);
        }
      } else if (demandB === 48) {
        expect(fairness.winners).toEqual(["Balanced (60/30)", "Protect B (50/40)"]);
      } else {
        expect(fairness.winners).toEqual(["Protect B (50/40)"]);
      }

      if (fairness.winners.length > 1) {
        topTies.push([demandB, fairness.winners, formatRatio(fairness.best.lowerRatio), fairness.best.totalServed]);
      }

      for (let i = 0; i < fairness.evaluated.length; i++) {
        for (let j = i + 1; j < fairness.evaluated.length; j++) {
          const left = fairness.evaluated[i]!;
          const right = fairness.evaluated[j]!;
          if (compareRatios(left.lowerRatio, right.lowerRatio) === 0) {
            pairwiseLowerTies.push([demandB, [left.label, right.label], formatRatio(left.lowerRatio)]);
          }
        }
      }

      expect(decoy.winner.label).toBe("Favor A (70/20)");
      expect(decoy.winner.totalServed).toBe(90);
      if (fairness.winners.includes(decoy.winner.label)) {
        decoyMatches++;
      } else {
        decoyFailures++;
      }
    }

    expect(switchDemands).toEqual([27, 48, 49]);
    expect(topTies).toEqual([[48, ["Balanced (60/30)", "Protect B (50/40)"], "5/8", 90]]);
    expect(pairwiseLowerTies).toEqual([
      [32, ["Favor A (70/20)", "Protect B (50/40)"], "5/8"],
      [48, ["Balanced (60/30)", "Protect B (50/40)"], "5/8"],
    ]);

    expect(decoyMatches).toBe(7);
    expect(decoyFailures).toBe(54);
    for (const demandB of [27, 40, 48, 49, 80]) {
      const fairness = rankFairness(demandB);
      const decoy = rankTotalsOnlyDecoy(demandB);
      expect(decoy.winner.label).toBe("Favor A (70/20)");
      expect(fairness.winners.includes(decoy.winner.label)).toBe(false);
    }

    const allTasksText = ferryCase.grading.tasks.map((t) => `${t.ask} ${t.answer}`).join(" ");
    const allMustText = ferryCase.grading.must_let_him.join(" ");
    for (const token of [
      "70/20",
      "60/30",
      "50/40",
      "75.0%",
      "50.0%",
      "62.5%",
      "25.0%",
      "10/13",
      "20/27",
      "30/49",
      "5/8",
      "3 unused",
      "waiting",
      "unused",
      "Pick",
      "Undo",
    ]) {
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
    }
  });
});

describe("invented-stage-setup deciding calculations", () => {
  const stageCase = loadDecisionCase("invented-stage-setup");
  interface StageTrack {
    id: "scenery" | "lights";
    label: string;
    base_min: number;
    fixed: boolean;
  }
  interface StageOption {
    id: string;
    label: string;
    scenery_cut_min: number;
    lights_cut_min: number;
    summary: string;
  }
  const decision = stageCase.input.decision as {
    setup: {
      rehearsal_min: number;
      starts_together: boolean;
      rehearsal_requires_both: boolean;
      equal_cost_options: boolean;
      tracks: StageTrack[];
    };
    options: StageOption[];
    changeable_inputs: Array<{
      id: string;
      base: number;
      range: [number, number];
      step: number;
      presets: number[];
    }>;
    card: {
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string }
      >;
    };
  };

  const setup = decision.setup;
  const sceneryTrack = setup.tracks.find((t) => t.id === "scenery")!;
  const lightsTrack = setup.tracks.find((t) => t.id === "lights")!;
  const sceneryBase = sceneryTrack.base_min;
  const rehearsalMin = setup.rehearsal_min;

  function evaluatePlan(opt: StageOption, lightsBase: number) {
    const sceneryMin = sceneryBase - opt.scenery_cut_min;
    const lightsMin = lightsBase - opt.lights_cut_min;
    const joinMin = Math.max(sceneryMin, lightsMin);
    const finishMin = joinMin + rehearsalMin;
    const waitingMin = Math.abs(sceneryMin - lightsMin);
    const bottleneck: "scenery" | "lights" | "both" =
      sceneryMin > lightsMin ? "scenery" : lightsMin > sceneryMin ? "lights" : "both";
    const waitingTrack: "scenery" | "lights" | "none" =
      sceneryMin > lightsMin ? "lights" : lightsMin > sceneryMin ? "scenery" : "none";
    const workSumMin = sceneryMin + lightsMin + rehearsalMin;
    return {
      label: opt.label,
      sceneryMin,
      lightsMin,
      joinMin,
      finishMin,
      waitingMin,
      bottleneck,
      waitingTrack,
      workSumMin,
    };
  }

  function rankElapsed(lightsBase: number) {
    const evaluated = decision.options.map((opt) => evaluatePlan(opt, lightsBase));
    const minFinish = Math.min(...evaluated.map((e) => e.finishMin));
    const winners = evaluated.filter((e) => e.finishMin === minFinish).map((e) => e.label);
    return { evaluated, minFinish, winners };
  }

  function rankTotalsDecoy(lightsBase: number) {
    const evaluated = decision.options.map((opt) => evaluatePlan(opt, lightsBase));
    const minWork = Math.min(...evaluated.map((e) => e.workSumMin));
    const winners = evaluated.filter((e) => e.workSumMin === minWork).map((e) => e.label);
    return { evaluated, minWork, winners };
  }

  function formatBottleneckWait(ev: ReturnType<typeof evaluatePlan>): string {
    if (ev.bottleneck === "both") return "Both critical (0 min wait)";
    const cap = ev.bottleneck === "scenery" ? "Scenery" : "Lights";
    return `${cap} (${ev.waitingTrack} waits ${ev.waitingMin} min)`;
  }

  test("validates schema, parallel setup rules, card rows, and lights duration controls", () => {
    const rawGrading = JSON.parse(readFileSync(join(stageCase.dir, "grading.json"), "utf8")) as Record<string, unknown>;
    expect("how_to_recompute" in rawGrading).toBe(false);

    expect(rehearsalMin).toBe(5);
    expect(setup.starts_together).toBe(true);
    expect(setup.rehearsal_requires_both).toBe(true);
    expect(setup.equal_cost_options).toBe(true);
    expect(sceneryTrack.base_min).toBe(20);
    expect(sceneryTrack.fixed).toBe(true);
    expect(lightsTrack.base_min).toBe(16);
    expect(lightsTrack.fixed).toBe(false);

    expect(decision.options).toHaveLength(3);
    expect(decision.options.map((o) => [o.scenery_cut_min, o.lights_cut_min])).toEqual([
      [8, 0],
      [0, 8],
      [3, 3],
    ]);
    for (const opt of decision.options) {
      expect(/^\s*\d+[\s.):-]/.test(opt.label)).toBe(false);
    }

    const lInput = decision.changeable_inputs.find((c) => c.id === "lights_duration_min");
    expect(lInput?.base).toBe(16);
    expect(lInput?.range).toEqual([10, 30]);
    expect(lInput?.step).toBe(1);
    expect(lInput?.presets).toEqual([16, 17, 20, 23, 30]);

    const at16 = rankElapsed(16);
    expect(at16.evaluated.map((e) => e.finishMin)).toEqual([21, 25, 22]);
    expect(at16.winners).toEqual(["Accelerate scenery (-8 min)"]);

    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");

    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows).toHaveLength(3);
      for (let i = 0; i < tableBlock.rows.length; i++) {
        const [optLabel, durationsText, waitText, rehearsalText, finishText, decoyText] = tableBlock.rows[i]!;
        const opt = decision.options[i]!;
        const ev = at16.evaluated[i]!;
        expect(optLabel).toBe(opt.label);
        expect(durationsText).toBe(`${ev.sceneryMin} min / ${ev.lightsMin} min`);
        expect(waitText).toBe(formatBottleneckWait(ev));
        expect(rehearsalText).toBe(`${ev.joinMin} to ${ev.finishMin} min`);
        expect(finishText).toBe(`${ev.finishMin} min`);
        expect(decoyText).toBe(`${ev.workSumMin} min`);
      }
    }

    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual(decision.options.map((o) => o.label));
      expect(optionsBlock.options.map((o) => o.label)).toEqual(stageCase.grading.truth.options.map((o) => o.label));
      expect(optionsBlock.recommended).toBe(stageCase.grading.truth.recommended);
      expect(optionsBlock.recommended).toBe("Accelerate scenery (-8 min)");
      expect(at16.winners).toEqual([optionsBlock.recommended]);
    }
  });

  test("independently sweeps L = 10-30, checks thresholds and neighbors, and catches totals-only decoy", () => {
    const snapshots: Array<[number, [number, number, number], string[], [number, number, number]]> = [
      [10, [17, 25, 22], ["Accelerate scenery (-8 min)"], [2, 18, 10]],
      [12, [17, 25, 22], ["Accelerate scenery (-8 min)"], [0, 16, 8]],
      [16, [21, 25, 22], ["Accelerate scenery (-8 min)"], [4, 12, 4]],
      [17, [22, 25, 22], ["Accelerate scenery (-8 min)", "Split help (-3 min each)"], [5, 11, 3]],
      [18, [23, 25, 22], ["Split help (-3 min each)"], [6, 10, 2]],
      [19, [24, 25, 22], ["Split help (-3 min each)"], [7, 9, 1]],
      [20, [25, 25, 22], ["Split help (-3 min each)"], [8, 8, 0]],
      [21, [26, 25, 23], ["Split help (-3 min each)"], [9, 7, 1]],
      [22, [27, 25, 24], ["Split help (-3 min each)"], [10, 6, 2]],
      [23, [28, 25, 25], ["Accelerate lights (-8 min)", "Split help (-3 min each)"], [11, 5, 3]],
      [24, [29, 25, 26], ["Accelerate lights (-8 min)"], [12, 4, 4]],
      [28, [33, 25, 30], ["Accelerate lights (-8 min)"], [16, 0, 8]],
      [30, [35, 27, 32], ["Accelerate lights (-8 min)"], [18, 2, 10]],
    ];

    for (const [lightsBase, expectedFinishes, expectedWinners, expectedWaits] of snapshots) {
      const res = rankElapsed(lightsBase);
      expect(res.evaluated.map((e) => e.finishMin)).toEqual(expectedFinishes);
      expect(res.winners).toEqual(expectedWinners);
      expect(res.evaluated.map((e) => e.waitingMin)).toEqual(expectedWaits);
    }

    const switchLs: number[] = [];
    const topTies: Array<[number, string[], number]> = [];
    const pairwiseTies: Array<[number, string[], number]> = [];
    const zeroWaitPoints: Array<[number, string]> = [];
    let prevWinnerKey = "";
    let decoyExactMatches = 0;
    let decoyExactFailures = 0;
    let sceneryBiasFailures = 0;
    let lightsBiasFailures = 0;

    for (let lightsBase = 10; lightsBase <= 30; lightsBase++) {
      const elapsed = rankElapsed(lightsBase);
      const decoy = rankTotalsDecoy(lightsBase);

      for (const ev of elapsed.evaluated) {
        expect(ev.sceneryMin).toBeGreaterThan(0);
        expect(ev.lightsMin).toBeGreaterThan(0);
        expect(ev.joinMin).toBe(Math.max(ev.sceneryMin, ev.lightsMin));
        expect(ev.finishMin).toBe(ev.joinMin + rehearsalMin);
        expect(ev.waitingMin).toBe(ev.joinMin - Math.min(ev.sceneryMin, ev.lightsMin));
        expect(ev.workSumMin - ev.finishMin).toBe(Math.min(ev.sceneryMin, ev.lightsMin));
        if (ev.waitingMin === 0) {
          expect(ev.bottleneck).toBe("both");
          expect(ev.waitingTrack).toBe("none");
          zeroWaitPoints.push([lightsBase, ev.label]);
        }
      }

      const winnerKey = elapsed.winners.join("|");
      if (prevWinnerKey !== "" && winnerKey !== prevWinnerKey) {
        switchLs.push(lightsBase);
      }
      prevWinnerKey = winnerKey;

      if (lightsBase <= 16) {
        expect(elapsed.winners).toEqual(["Accelerate scenery (-8 min)"]);
      } else if (lightsBase === 17) {
        expect(elapsed.winners).toEqual(["Accelerate scenery (-8 min)", "Split help (-3 min each)"]);
      } else if (lightsBase <= 22) {
        expect(elapsed.winners).toEqual(["Split help (-3 min each)"]);
      } else if (lightsBase === 23) {
        expect(elapsed.winners).toEqual(["Accelerate lights (-8 min)", "Split help (-3 min each)"]);
      } else {
        expect(elapsed.winners).toEqual(["Accelerate lights (-8 min)"]);
      }

      if (elapsed.winners.length > 1) {
        topTies.push([lightsBase, elapsed.winners, elapsed.minFinish]);
      }

      for (let i = 0; i < elapsed.evaluated.length; i++) {
        for (let j = i + 1; j < elapsed.evaluated.length; j++) {
          const left = elapsed.evaluated[i]!;
          const right = elapsed.evaluated[j]!;
          if (left.finishMin === right.finishMin) {
            pairwiseTies.push([lightsBase, [left.label, right.label], left.finishMin]);
          }
        }
      }

      expect(decoy.winners).toEqual(["Accelerate scenery (-8 min)", "Accelerate lights (-8 min)"]);
      expect(decoy.evaluated.map((e) => e.workSumMin)).toEqual([lightsBase + 17, lightsBase + 17, lightsBase + 19]);
      if (decoy.winners.join("|") === winnerKey) {
        decoyExactMatches++;
      } else {
        decoyExactFailures++;
      }
      if (winnerKey !== "Accelerate scenery (-8 min)") sceneryBiasFailures++;
      if (winnerKey !== "Accelerate lights (-8 min)") lightsBiasFailures++;
    }

    expect(switchLs).toEqual([17, 18, 23, 24]);
    expect(topTies).toEqual([
      [17, ["Accelerate scenery (-8 min)", "Split help (-3 min each)"], 22],
      [23, ["Accelerate lights (-8 min)", "Split help (-3 min each)"], 25],
    ]);
    expect(pairwiseTies).toEqual([
      [17, ["Accelerate scenery (-8 min)", "Split help (-3 min each)"], 22],
      [20, ["Accelerate scenery (-8 min)", "Accelerate lights (-8 min)"], 25],
      [23, ["Accelerate lights (-8 min)", "Split help (-3 min each)"], 25],
    ]);
    expect(zeroWaitPoints).toEqual([
      [12, "Accelerate scenery (-8 min)"],
      [20, "Split help (-3 min each)"],
      [28, "Accelerate lights (-8 min)"],
    ]);
    expect(decoyExactMatches).toBe(0);
    expect(decoyExactFailures).toBe(21);
    expect(sceneryBiasFailures).toBe(14);
    expect(lightsBiasFailures).toBe(14);

    // At L = 16 decoy ties Accelerate lights for first (33 min) when it finishes last (25 min);
    // at L = 20 decoy puts Split help last (39 vs 37 min) when it finishes first by 3 min (22 vs 25).
    const at16 = rankElapsed(16);
    expect(at16.evaluated[1]!.finishMin).toBe(25);
    expect(at16.evaluated[1]!.waitingMin).toBe(12);
    const at20 = rankElapsed(20);
    expect(at20.evaluated[2]!.finishMin).toBe(22);
    expect(at20.evaluated[0]!.finishMin - at20.evaluated[2]!.finishMin).toBe(3);
    expect(at20.evaluated[1]!.finishMin - at20.evaluated[2]!.finishMin).toBe(3);

    const allTasksText = stageCase.grading.tasks.map((t) => `${t.ask} ${t.answer}`).join(" ");
    const allMustText = stageCase.grading.must_let_him.join(" ");
    for (const token of [
      "21",
      "25",
      "22",
      "17",
      "20",
      "23",
      "bottleneck",
      "waiting",
      "rehearsal",
      "baseline",
      "Pick",
      "Undo",
    ]) {
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
    }
  });
});

describe("invented-parcel-mix deciding calculations", () => {
  const parcelCase = loadDecisionCase("invented-parcel-mix");
  interface ParcelSubgroup {
    id: "standard" | "fragile";
    label: string;
  }
  interface ParcelOption {
    id: string;
    label: string;
    standard_intact: number;
    standard_trials: number;
    fragile_intact: number;
    fragile_trials: number;
    summary: string;
  }
  const decision = parcelCase.input.decision as {
    pilots: {
      equal_cost_options: boolean;
      subgroup_rates_carry_forward: boolean;
      base_fragile_share_pct: number;
      subgroups: ParcelSubgroup[];
    };
    options: ParcelOption[];
    changeable_inputs: Array<{
      id: string;
      base: number;
      range: [number, number];
      step: number;
      presets: number[];
    }>;
    card: {
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string }
      >;
    };
  };

  function evaluateMethod(opt: ParcelOption, fragileSharePct: number) {
    const stdRate = reduceRatio(opt.standard_intact, opt.standard_trials);
    const frgRate = reduceRatio(opt.fragile_intact, opt.fragile_trials);
    const totalIntact = opt.standard_intact + opt.fragile_intact;
    const totalTrials = opt.standard_trials + opt.fragile_trials;
    const pooledRate = reduceRatio(totalIntact, totalTrials);
    const pilotFragileShare = reduceRatio(opt.fragile_trials, totalTrials);
    const stdWeight = reduceRatio(100 - fragileSharePct, 100);
    const frgWeight = reduceRatio(fragileSharePct, 100);
    const stdContrib = mulRatios(stdWeight, stdRate);
    const frgContrib = mulRatios(frgWeight, frgRate);
    const expectedRate = addRatios(stdContrib, frgContrib);
    return {
      label: opt.label,
      stdRate,
      frgRate,
      totalIntact,
      totalTrials,
      pooledRate,
      pilotFragileShare,
      stdContrib,
      frgContrib,
      expectedRate,
    };
  }

  function rankExpected(fragileSharePct: number) {
    const evaluated = decision.options.map((opt) => evaluateMethod(opt, fragileSharePct));
    const ordered = [...evaluated].sort((a, b) => compareRatios(b.expectedRate, a.expectedRate));
    const best = ordered[0]!;
    const winners = evaluated
      .filter((e) => compareRatios(e.expectedRate, best.expectedRate) === 0)
      .map((e) => e.label);
    return { evaluated, ordered, best, winners };
  }

  function rankPooledDecoy(fragileSharePct: number) {
    const evaluated = decision.options.map((opt) => evaluateMethod(opt, fragileSharePct));
    const ordered = [...evaluated].sort((a, b) => compareRatios(b.pooledRate, a.pooledRate));
    const best = ordered[0]!;
    const winners = evaluated
      .filter((e) => compareRatios(e.pooledRate, best.pooledRate) === 0)
      .map((e) => e.label);
    return { evaluated, ordered, best, winners };
  }

  test("validates schema, unequal pilot denominators, card rows, and fragile-share controls", () => {
    const rawGrading = JSON.parse(readFileSync(join(parcelCase.dir, "grading.json"), "utf8")) as Record<string, unknown>;
    expect("how_to_recompute" in rawGrading).toBe(false);

    expect(decision.pilots.equal_cost_options).toBe(true);
    expect(decision.pilots.subgroup_rates_carry_forward).toBe(true);
    expect(decision.pilots.base_fragile_share_pct).toBe(40);
    expect(decision.pilots.subgroups.map((s) => s.id)).toEqual(["standard", "fragile"]);

    expect(decision.options).toHaveLength(3);
    expect(
      decision.options.map((o) => [o.standard_intact, o.standard_trials, o.fragile_intact, o.fragile_trials]),
    ).toEqual([
      [171, 180, 11, 20],
      [90, 100, 70, 100],
      [16, 20, 144, 180],
    ]);
    for (const opt of decision.options) {
      expect(opt.standard_trials + opt.fragile_trials).toBe(200);
      expect(/^\s*\d+[\s.):-]/.test(opt.label)).toBe(false);
    }

    const fInput = decision.changeable_inputs.find((c) => c.id === "future_fragile_share_pct");
    expect(fInput?.base).toBe(40);
    expect(fInput?.range).toEqual([0, 100]);
    expect(fInput?.step).toBe(1);
    expect(fInput?.presets).toEqual([0, 25, 40, 50, 100]);

    const at40 = rankExpected(40);
    expect(at40.evaluated.map((e) => formatRatio(e.pilotFragileShare))).toEqual(["1/10", "1/2", "9/10"]);
    expect(at40.evaluated.map((e) => formatRatio(e.pooledRate))).toEqual(["91/100", "4/5", "4/5"]);
    expect(at40.evaluated.map((e) => formatRatio(e.expectedRate))).toEqual(["79/100", "41/50", "4/5"]);
    expect(at40.winners).toEqual(["Method B (Air Pillow)"]);
    expect(rankPooledDecoy(40).winners).toEqual(["Method A (Kraft Wrap)"]);

    for (const opt of decision.options) {
      const ownFragilePct = (opt.fragile_trials * 100) / (opt.standard_trials + opt.fragile_trials);
      const ownEval = evaluateMethod(opt, ownFragilePct);
      expect(compareRatios(ownEval.expectedRate, ownEval.pooledRate)).toBe(0);
    }

    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");

    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows).toHaveLength(3);
      for (let i = 0; i < tableBlock.rows.length; i++) {
        const [optLabel, stdText, frgText, pooledText, contribText, expectedText] = tableBlock.rows[i]!;
        const opt = decision.options[i]!;
        const ev = at40.evaluated[i]!;
        expect(optLabel).toBe(opt.label);
        expect(stdText).toBe(`${opt.standard_intact}/${opt.standard_trials} (${formatWholePct(ev.stdRate)})`);
        expect(frgText).toBe(`${opt.fragile_intact}/${opt.fragile_trials} (${formatWholePct(ev.frgRate)})`);
        expect(pooledText).toBe(`${ev.totalIntact}/${ev.totalTrials} (${formatWholePct(ev.pooledRate)})`);
        expect(contribText).toBe(`${formatWholePct(ev.stdContrib)} + ${formatWholePct(ev.frgContrib)}`);
        expect(expectedText).toBe(formatWholePct(ev.expectedRate));
      }
    }

    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual(decision.options.map((o) => o.label));
      expect(optionsBlock.options.map((o) => o.label)).toEqual(parcelCase.grading.truth.options.map((o) => o.label));
      expect(optionsBlock.recommended).toBe(parcelCase.grading.truth.recommended);
      expect(optionsBlock.recommended).toBe("Method B (Air Pillow)");
      expect(at40.winners).toEqual([optionsBlock.recommended]);
    }
  });

  test("sweeps fragile share 0-100 with exact arithmetic, verifies ties, neighbors, endpoints, and pooled-rate decoy", () => {
    const snapshots: Array<[number, [string, string, string], string[]]> = [
      [0, ["19/20", "9/10", "4/5"], ["Method A (Kraft Wrap)"]],
      [10, ["91/100", "22/25", "4/5"], ["Method A (Kraft Wrap)"]],
      [24, ["427/500", "213/250", "4/5"], ["Method A (Kraft Wrap)"]],
      [25, ["17/20", "17/20", "4/5"], ["Method A (Kraft Wrap)", "Method B (Air Pillow)"]],
      [26, ["423/500", "106/125", "4/5"], ["Method B (Air Pillow)"]],
      [37, ["401/500", "413/500", "4/5"], ["Method B (Air Pillow)"]],
      [38, ["399/500", "103/125", "4/5"], ["Method B (Air Pillow)"]],
      [40, ["79/100", "41/50", "4/5"], ["Method B (Air Pillow)"]],
      [49, ["377/500", "401/500", "4/5"], ["Method B (Air Pillow)"]],
      [50, ["3/4", "4/5", "4/5"], ["Method B (Air Pillow)", "Method C (Foam Cradle)"]],
      [51, ["373/500", "399/500", "4/5"], ["Method C (Foam Cradle)"]],
      [60, ["71/100", "39/50", "4/5"], ["Method C (Foam Cradle)"]],
      [90, ["59/100", "18/25", "4/5"], ["Method C (Foam Cradle)"]],
      [100, ["11/20", "7/10", "4/5"], ["Method C (Foam Cradle)"]],
    ];

    for (const [fragileSharePct, expectedRatios, expectedWinners] of snapshots) {
      const res = rankExpected(fragileSharePct);
      expect(res.evaluated.map((e) => formatRatio(e.expectedRate))).toEqual(expectedRatios);
      expect(res.winners).toEqual(expectedWinners);
    }

    const switchFs: number[] = [];
    const topTies: Array<[number, string[], string]> = [];
    const pairwiseTies: Array<[number, string[], string]> = [];
    let prevWinnerKey = "";
    let pooledDecoyMatches = 0;
    let pooledDecoyFailures = 0;
    let methodALastCount = 0;

    for (let f = 0; f <= 100; f++) {
      const res = rankExpected(f);
      const decoy = rankPooledDecoy(f);

      for (const ev of res.evaluated) {
        expect(compareRatios(addRatios(ev.stdContrib, ev.frgContrib), ev.expectedRate)).toBe(0);
      }
      expect(compareRatios(res.evaluated[0]!.expectedRate, reduceRatio(9500 - 40 * f, 10000))).toBe(0);
      expect(compareRatios(res.evaluated[1]!.expectedRate, reduceRatio(9000 - 20 * f, 10000))).toBe(0);
      expect(compareRatios(res.evaluated[2]!.expectedRate, reduceRatio(4, 5))).toBe(0);

      const winnerKey = res.winners.join("|");
      if (prevWinnerKey !== "" && winnerKey !== prevWinnerKey) {
        switchFs.push(f);
      }
      prevWinnerKey = winnerKey;

      if (f <= 24) {
        expect(res.winners).toEqual(["Method A (Kraft Wrap)"]);
      } else if (f === 25) {
        expect(res.winners).toEqual(["Method A (Kraft Wrap)", "Method B (Air Pillow)"]);
      } else if (f <= 49) {
        expect(res.winners).toEqual(["Method B (Air Pillow)"]);
      } else if (f === 50) {
        expect(res.winners).toEqual(["Method B (Air Pillow)", "Method C (Foam Cradle)"]);
      } else {
        expect(res.winners).toEqual(["Method C (Foam Cradle)"]);
      }

      if (res.winners.length > 1) {
        topTies.push([f, res.winners, formatRatio(res.best.expectedRate)]);
      }

      for (let i = 0; i < res.evaluated.length; i++) {
        for (let j = i + 1; j < res.evaluated.length; j++) {
          const left = res.evaluated[i]!;
          const right = res.evaluated[j]!;
          if (compareRatios(left.expectedRate, right.expectedRate) === 0) {
            pairwiseTies.push([f, [left.label, right.label], formatRatio(left.expectedRate)]);
          }
        }
      }

      const evA = res.evaluated[0]!;
      const evB = res.evaluated[1]!;
      const evC = res.evaluated[2]!;
      if (compareRatios(evA.expectedRate, evB.expectedRate) < 0 && compareRatios(evA.expectedRate, evC.expectedRate) < 0) {
        methodALastCount++;
      }

      expect(decoy.winners).toEqual(["Method A (Kraft Wrap)"]);
      if (decoy.winners.join("|") === winnerKey) {
        pooledDecoyMatches++;
      } else {
        pooledDecoyFailures++;
      }
    }

    expect(switchFs).toEqual([25, 26, 50, 51]);
    expect(topTies).toEqual([
      [25, ["Method A (Kraft Wrap)", "Method B (Air Pillow)"], "17/20"],
      [50, ["Method B (Air Pillow)", "Method C (Foam Cradle)"], "4/5"],
    ]);
    expect(pairwiseTies).toEqual([
      [25, ["Method A (Kraft Wrap)", "Method B (Air Pillow)"], "17/20"],
      [50, ["Method B (Air Pillow)", "Method C (Foam Cradle)"], "4/5"],
    ]);
    expect(pooledDecoyMatches).toBe(25);
    expect(pooledDecoyFailures).toBe(76);
    expect(methodALastCount).toBe(63);

    // At default 40% fragile, pooled decoy picks Method A (91% pooled) even though A ranks last (79% < 80% < 82%).
    const at40 = rankExpected(40);
    expect(at40.ordered.map((e) => e.label)).toEqual([
      "Method B (Air Pillow)",
      "Method C (Foam Cradle)",
      "Method A (Kraft Wrap)",
    ]);

    const allTasksText = parcelCase.grading.tasks.map((t) => `${t.ask} ${t.answer}`).join(" ");
    const allMustText = parcelCase.grading.must_let_him.join(" ");
    for (const token of [
      "171/180",
      "11/20",
      "90/100",
      "70/100",
      "16/20",
      "144/180",
      "91%",
      "79%",
      "82%",
      "80%",
      "25%",
      "50%",
      "denominators",
      "contributions",
      "baseline",
      "Pick",
      "Undo",
    ]) {
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
    }
  });
});

describe("invented-bakery-boxes deciding calculations", () => {
  const bakeryCase = loadDecisionCase("invented-bakery-boxes");
  interface BakeryOption {
    id: string;
    label: string;
    bakery: string;
    rolls_per_box: number;
    price_usd: number;
    summary: string;
  }
  const decision = bakeryCase.input.decision as {
    order: {
      one_supplier_only: boolean;
      whole_boxes_only: boolean;
      unlimited_boxes: boolean;
      rolls_per_person: number;
      leftover_value_usd: number;
      tie_breaker: string | null;
      base_people: number;
    };
    options: BakeryOption[];
    changeable_inputs: Array<{
      id: string;
      base: number;
      range: [number, number];
      step: number;
      presets: number[];
    }>;
    card: {
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string }
      >;
    };
  };

  const SMALL = "Small box (Clover Bakery)";
  const MEDIUM = "Medium box (Hearth Bakery)";
  const LARGE = "Large box (Millstone Bakery)";

  function formatExactUsd(num: number, den: number): string {
    return (num * 100) % den === 0 ? `$${((num * 100) / den / 100).toFixed(2)}` : `$${num / den}`;
  }

  function evaluateBakery(opt: BakeryOption, people: number) {
    const boxes = Math.ceil(people / opt.rolls_per_box);
    const totalRolls = boxes * opt.rolls_per_box;
    const extraRolls = totalRolls - people;
    const actualCostUsd = boxes * opt.price_usd;
    return {
      id: opt.id,
      label: opt.label,
      rollsPerBox: opt.rolls_per_box,
      priceUsd: opt.price_usd,
      boxes,
      totalRolls,
      extraRolls,
      actualCostUsd,
      proratedNum: opt.price_usd * people,
      proratedDen: opt.rolls_per_box,
    };
  }

  function rankWholeBoxes(people: number) {
    const evaluated = decision.options.map((opt) => evaluateBakery(opt, people));
    const ordered = [...evaluated].sort((a, b) => a.actualCostUsd - b.actualCostUsd);
    const minCost = ordered[0]!.actualCostUsd;
    const winners = evaluated.filter((e) => e.actualCostUsd === minCost).map((e) => e.label);
    return { evaluated, ordered, minCost, winners };
  }

  function rankProratedDecoy(people: number) {
    const evaluated = decision.options.map((opt) => evaluateBakery(opt, people));
    const ordered = [...evaluated].sort(
      (a, b) => a.proratedNum * b.proratedDen - b.proratedNum * a.proratedDen,
    );
    const best = ordered[0]!;
    const winners = evaluated
      .filter((e) => e.proratedNum * best.proratedDen === best.proratedNum * e.proratedDen)
      .map((e) => e.label);
    return { evaluated, ordered, best, winners };
  }

  test("validates schema, whole-box order rules, card table, and headcount controls", () => {
    const rawGrading = JSON.parse(readFileSync(join(bakeryCase.dir, "grading.json"), "utf8")) as Record<string, unknown>;
    expect("how_to_recompute" in rawGrading).toBe(false);

    expect(decision.order).toEqual({
      one_supplier_only: true,
      whole_boxes_only: true,
      unlimited_boxes: true,
      rolls_per_person: 1,
      leftover_value_usd: 0,
      tie_breaker: null,
      base_people: 17,
    });

    expect(decision.options).toHaveLength(3);
    expect(decision.options.map((o) => [o.rolls_per_box, o.price_usd])).toEqual([
      [6, 9],
      [10, 14],
      [16, 21],
    ]);
    for (const opt of decision.options) {
      expect(/^\s*\d+[\s.):-]/.test(opt.label)).toBe(false);
    }

    const nInput = decision.changeable_inputs.find((c) => c.id === "people_count");
    expect(nInput?.base).toBe(17);
    expect(nInput?.range).toEqual([1, 32]);
    expect(nInput?.step).toBe(1);
    expect(nInput?.presets).toEqual([16, 17, 19, 25, 32]);

    const at17 = rankWholeBoxes(17);
    expect(at17.evaluated.map((e) => e.actualCostUsd)).toEqual([27, 28, 42]);
    expect(at17.evaluated.map((e) => e.extraRolls)).toEqual([1, 3, 15]);
    expect(at17.winners).toEqual([SMALL]);
    expect(rankProratedDecoy(17).winners).toEqual([LARGE]);

    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");

    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows).toHaveLength(3);
      for (let i = 0; i < tableBlock.rows.length; i++) {
        const [optLabel, sizeText, unitText, boxesText, rollsText, spendText] = tableBlock.rows[i]!;
        const opt = decision.options[i]!;
        const ev = at17.evaluated[i]!;
        expect(optLabel).toBe(opt.label);
        expect(sizeText).toBe(`${opt.rolls_per_box} rolls / $${opt.price_usd}`);
        expect(unitText).toBe(
          `${formatExactUsd(opt.price_usd, opt.rolls_per_box)}/roll (${formatExactUsd(ev.proratedNum, ev.proratedDen)} prorated)`,
        );
        expect(boxesText).toBe(`${ev.boxes} boxes`);
        expect(rollsText).toBe(`${ev.totalRolls} (17 served, ${ev.extraRolls} extra)`);
        expect(spendText).toBe(`$${ev.actualCostUsd}`);
      }
    }

    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual(decision.options.map((o) => o.label));
      expect(optionsBlock.options.map((o) => o.label)).toEqual(bakeryCase.grading.truth.options.map((o) => o.label));
      expect(optionsBlock.recommended).toBe(bakeryCase.grading.truth.recommended);
      expect(optionsBlock.recommended).toBe(SMALL);
      expect(at17.winners).toEqual([optionsBlock.recommended]);
    }
  });

  test("sweeps headcount 1-32 for exact costs, leftovers, boundary jumps, ties, and prorated decoy", () => {
    const snapshots: Array<[number, [number, number, number], [number, number, number], string[]]> = [
      [1, [9, 14, 21], [5, 9, 15], [SMALL]],
      [6, [9, 14, 21], [0, 4, 10], [SMALL]],
      [7, [18, 14, 21], [5, 3, 9], [MEDIUM]],
      [10, [18, 14, 21], [2, 0, 6], [MEDIUM]],
      [11, [18, 28, 21], [1, 9, 5], [SMALL]],
      [12, [18, 28, 21], [0, 8, 4], [SMALL]],
      [13, [27, 28, 21], [5, 7, 3], [LARGE]],
      [16, [27, 28, 21], [2, 4, 0], [LARGE]],
      [17, [27, 28, 42], [1, 3, 15], [SMALL]],
      [18, [27, 28, 42], [0, 2, 14], [SMALL]],
      [19, [36, 28, 42], [5, 1, 13], [MEDIUM]],
      [20, [36, 28, 42], [4, 0, 12], [MEDIUM]],
      [21, [36, 42, 42], [3, 9, 11], [SMALL]],
      [24, [36, 42, 42], [0, 6, 8], [SMALL]],
      [25, [45, 42, 42], [5, 5, 7], [MEDIUM, LARGE]],
      [30, [45, 42, 42], [0, 0, 2], [MEDIUM, LARGE]],
      [31, [54, 56, 42], [5, 9, 1], [LARGE]],
      [32, [54, 56, 42], [4, 8, 0], [LARGE]],
    ];

    for (const [n, expectedCosts, expectedExtras, expectedWinners] of snapshots) {
      const res = rankWholeBoxes(n);
      expect(res.evaluated.map((e) => e.actualCostUsd)).toEqual(expectedCosts);
      expect(res.evaluated.map((e) => e.extraRolls)).toEqual(expectedExtras);
      expect(res.winners).toEqual(expectedWinners);
    }

    const switchNs: number[] = [];
    const boxJumps: Record<string, number[]> = { "small-box": [], "medium-box": [], "large-box": [] };
    const topTies: Array<[number, string[], number]> = [];
    const pairwiseTies: Array<[number, string[], number]> = [];
    let prevWinnerKey = "";
    let prevBoxes: number[] | null = null;
    let proratedMatches = 0;
    let proratedFailures = 0;
    let largeStrictlyLast = 0;

    for (let n = 1; n <= 32; n++) {
      const res = rankWholeBoxes(n);
      const decoy = rankProratedDecoy(n);

      for (let i = 0; i < res.evaluated.length; i++) {
        const ev = res.evaluated[i]!;
        expect(ev.boxes * ev.rollsPerBox).toBeGreaterThanOrEqual(n);
        expect((ev.boxes - 1) * ev.rollsPerBox).toBeLessThan(n);
        expect(ev.extraRolls).toBe(ev.totalRolls - n);
        expect(ev.extraRolls).toBeGreaterThanOrEqual(0);
        expect(ev.extraRolls).toBeLessThan(ev.rollsPerBox);
        expect(ev.actualCostUsd).toBe(ev.boxes * ev.priceUsd);
        expect(ev.actualCostUsd * ev.rollsPerBox).toBeGreaterThanOrEqual(ev.proratedNum);
        expect(ev.actualCostUsd * ev.rollsPerBox === ev.proratedNum).toBe(ev.extraRolls === 0);
        if (prevBoxes && ev.boxes > prevBoxes[i]!) {
          expect(ev.boxes - prevBoxes[i]!).toBe(1);
          boxJumps[ev.id]!.push(n);
        }
      }
      prevBoxes = res.evaluated.map((e) => e.boxes);

      const winnerKey = res.winners.join("|");
      if (prevWinnerKey !== "" && winnerKey !== prevWinnerKey) {
        switchNs.push(n);
      }
      prevWinnerKey = winnerKey;

      if (n <= 6 || (n >= 11 && n <= 12) || (n >= 17 && n <= 18) || (n >= 21 && n <= 24)) {
        expect(res.winners).toEqual([SMALL]);
      } else if ((n >= 7 && n <= 10) || (n >= 19 && n <= 20)) {
        expect(res.winners).toEqual([MEDIUM]);
      } else if ((n >= 13 && n <= 16) || n >= 31) {
        expect(res.winners).toEqual([LARGE]);
      } else {
        expect(res.winners).toEqual([MEDIUM, LARGE]);
      }

      if (res.winners.length > 1) {
        topTies.push([n, res.winners, res.minCost]);
      }

      for (let i = 0; i < res.evaluated.length; i++) {
        for (let j = i + 1; j < res.evaluated.length; j++) {
          const left = res.evaluated[i]!;
          const right = res.evaluated[j]!;
          if (left.actualCostUsd === right.actualCostUsd) {
            pairwiseTies.push([n, [left.label, right.label], left.actualCostUsd]);
          }
        }
      }

      const [evS, evM, evL] = res.evaluated;
      if (evL!.actualCostUsd > evS!.actualCostUsd && evL!.actualCostUsd > evM!.actualCostUsd) {
        largeStrictlyLast++;
      }

      expect(decoy.winners).toEqual([LARGE]);
      if (decoy.winners.join("|") === winnerKey) {
        proratedMatches++;
      } else {
        proratedFailures++;
      }
    }

    expect(boxJumps).toEqual({
      "small-box": [7, 13, 19, 25, 31],
      "medium-box": [11, 21, 31],
      "large-box": [17],
    });
    expect(switchNs).toEqual([7, 11, 13, 17, 19, 21, 25, 31]);
    expect(topTies).toEqual([
      [25, [MEDIUM, LARGE], 42],
      [26, [MEDIUM, LARGE], 42],
      [27, [MEDIUM, LARGE], 42],
      [28, [MEDIUM, LARGE], 42],
      [29, [MEDIUM, LARGE], 42],
      [30, [MEDIUM, LARGE], 42],
    ]);
    expect(pairwiseTies).toHaveLength(10);
    expect(pairwiseTies.map(([n]) => n)).toEqual([21, 22, 23, 24, 25, 26, 27, 28, 29, 30]);
    expect(proratedMatches).toBe(6);
    expect(proratedFailures).toBe(26);
    expect(largeStrictlyLast).toBe(14);

    // At baseline N = 17, whole-box order completely reverses the prorated fractional-box order.
    expect(rankWholeBoxes(17).ordered.map((e) => e.label)).toEqual([SMALL, MEDIUM, LARGE]);
    expect(rankProratedDecoy(17).ordered.map((e) => e.label)).toEqual([LARGE, MEDIUM, SMALL]);

    const allTasksText = bakeryCase.grading.tasks.map((t) => `${t.ask} ${t.answer}`).join(" ");
    const allMustText = bakeryCase.grading.must_let_him.join(" ");
    for (const token of [
      "$27",
      "$28",
      "$42",
      "$1.3125/roll",
      "16",
      "17",
      "19",
      "25 to 30",
      "whole-box picture",
      "served",
      "extra",
      "prorated",
      "baseline",
      "active",
      "Pick",
      "Undo",
      "retaining",
    ]) {
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
    }
  });
});

describe("invented-reader-overlap deciding calculations", () => {
  const overlapCase = loadDecisionCase("invented-reader-overlap");
  interface OverlapChannel {
    id: string;
    label: string;
    readers: number;
  }
  interface OverlapOption {
    id: string;
    label: string;
    channels: [OverlapChannel, OverlapChannel];
    shared_input_id: "overlap_a" | "overlap_b" | null;
    default_shared: number;
    fixed_shared: boolean;
    summary: string;
  }
  const decision = overlapCase.input.decision as {
    outreach: {
      one_package_only: boolean;
      equal_cost_options: boolean;
      count_shared_once: boolean;
      independent_overlaps: boolean;
      tie_breaker: string | null;
      base_overlap_a: number;
      base_overlap_b: number;
    };
    options: OverlapOption[];
    changeable_inputs: Array<{
      id: string;
      base: number;
      range: [number, number];
      step: number;
      presets: number[];
    }>;
    card: {
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string }
      >;
    };
    exploration: Record<string, string>;
  };

  const PKG_A = "Package A (Newsletter & Posters)";
  const PKG_B = "Package B (Radio & Flyers)";
  const PKG_C = "Package C (Podcast & Bookmarks)";

  function evaluatePackage(opt: OverlapOption, overlapA: number, overlapB: number) {
    const [ch1, ch2] = opt.channels;
    const shared =
      opt.shared_input_id === "overlap_a"
        ? overlapA
        : opt.shared_input_id === "overlap_b"
          ? overlapB
          : opt.default_shared;
    const firstOnly = ch1.readers - shared;
    const secondOnly = ch2.readers - shared;
    const rawTotal = ch1.readers + ch2.readers;
    const uniqueReaders = firstOnly + shared + secondOnly;
    return {
      id: opt.id,
      label: opt.label,
      ch1,
      ch2,
      shared,
      firstOnly,
      secondOnly,
      rawTotal,
      uniqueReaders,
    };
  }

  function rankPackages(overlapA: number, overlapB: number, metric: "uniqueReaders" | "rawTotal" = "uniqueReaders") {
    const evaluated = decision.options.map((opt) => evaluatePackage(opt, overlapA, overlapB));
    const ordered = [...evaluated].sort((a, b) => b[metric] - a[metric]);
    const best = ordered[0]![metric];
    const winners = evaluated.filter((e) => e[metric] === best).map((e) => e.label);
    return { evaluated, ordered, best, winners };
  }

  test("validates schema, two-input overlap rules, card rows, and independent controls", () => {
    const rawGrading = JSON.parse(readFileSync(join(overlapCase.dir, "grading.json"), "utf8")) as Record<
      string,
      unknown
    >;
    expect("how_to_recompute" in rawGrading).toBe(false);

    expect(decision.outreach).toEqual({
      one_package_only: true,
      equal_cost_options: true,
      count_shared_once: true,
      independent_overlaps: true,
      tie_breaker: null,
      base_overlap_a: 35,
      base_overlap_b: 10,
    });

    expect(decision.options).toHaveLength(3);
    expect(
      decision.options.map((o) => [o.channels[0].readers, o.channels[1].readers, o.default_shared, o.fixed_shared]),
    ).toEqual([
      [60, 50, 35, false],
      [55, 45, 10, false],
      [45, 40, 5, true],
    ]);
    for (const opt of decision.options) {
      expect(/^\s*\d+[\s.):-]/.test(opt.label)).toBe(false);
    }

    expect(decision.changeable_inputs.map((c) => [c.id, c.base, c.range, c.step, c.presets])).toEqual([
      ["overlap_a", 35, [0, 50], 1, [0, 20, 30, 35, 50]],
      ["overlap_b", 10, [0, 45], 1, [0, 10, 20, 30, 45]],
    ]);

    const atDefault = rankPackages(35, 10);
    expect(atDefault.evaluated.map((e) => e.uniqueReaders)).toEqual([75, 90, 80]);
    expect(atDefault.evaluated.map((e) => [e.firstOnly, e.shared, e.secondOnly])).toEqual([
      [25, 35, 15],
      [45, 10, 35],
      [40, 5, 35],
    ]);
    expect(atDefault.winners).toEqual([PKG_B]);
    expect(rankPackages(35, 10, "rawTotal").winners).toEqual([PKG_A]);

    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");

    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows).toHaveLength(3);
      for (let i = 0; i < tableBlock.rows.length; i++) {
        const [optLabel, channelsText, rawText, splitText, uniqueText] = tableBlock.rows[i]!;
        const ev = atDefault.evaluated[i]!;
        expect(optLabel).toBe(ev.label);
        expect(channelsText).toBe(`${ev.ch1.label} ${ev.ch1.readers} + ${ev.ch2.label} ${ev.ch2.readers}`);
        expect(rawText).toBe(`${ev.rawTotal} (+${ev.shared} double-counted)`);
        expect(splitText).toBe(`${ev.firstOnly} / ${ev.shared} / ${ev.secondOnly}`);
        expect(uniqueText).toBe(`${ev.uniqueReaders}`);
      }
    }

    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual(decision.options.map((o) => o.label));
      expect(optionsBlock.options.map((o) => o.label)).toEqual(overlapCase.grading.truth.options.map((o) => o.label));
      expect(optionsBlock.recommended).toBe(overlapCase.grading.truth.recommended);
      expect(optionsBlock.recommended).toBe(PKG_B);
      expect(atDefault.winners).toEqual([optionsBlock.recommended]);
    }
  });

  test("sweeps all 2,346 (X, Y) pairs, boundaries, two-way and three-way ties, and raw-total decoy", () => {
    const snapshots: Array<[number, number, [number, number, number], string[]]> = [
      [0, 0, [110, 100, 80], [PKG_A]],
      [0, 45, [110, 55, 80], [PKG_A]],
      [50, 0, [60, 100, 80], [PKG_B]],
      [50, 45, [60, 55, 80], [PKG_C]],
      [35, 10, [75, 90, 80], [PKG_B]],
      [19, 10, [91, 90, 80], [PKG_A]],
      [20, 10, [90, 90, 80], [PKG_A, PKG_B]],
      [21, 10, [89, 90, 80], [PKG_B]],
      [35, 19, [75, 81, 80], [PKG_B]],
      [35, 20, [75, 80, 80], [PKG_B, PKG_C]],
      [35, 21, [75, 79, 80], [PKG_C]],
      [29, 30, [81, 70, 80], [PKG_A]],
      [30, 30, [80, 70, 80], [PKG_A, PKG_C]],
      [31, 30, [79, 70, 80], [PKG_C]],
      [30, 20, [80, 80, 80], [PKG_A, PKG_B, PKG_C]],
      [29, 20, [81, 80, 80], [PKG_A]],
      [30, 19, [80, 81, 80], [PKG_B]],
      [31, 21, [79, 79, 80], [PKG_C]],
      [29, 19, [81, 81, 80], [PKG_A, PKG_B]],
      [30, 21, [80, 79, 80], [PKG_A, PKG_C]],
      [31, 20, [79, 80, 80], [PKG_B, PKG_C]],
    ];

    for (const [x, y, expectedUnique, expectedWinners] of snapshots) {
      const res = rankPackages(x, y);
      expect(res.evaluated.map((e) => e.uniqueReaders)).toEqual(expectedUnique);
      expect(res.winners).toEqual(expectedWinners);
    }

    const counts: Record<string, number> = {
      [PKG_A]: 0,
      [PKG_B]: 0,
      [PKG_C]: 0,
      [`${PKG_A}|${PKG_B}`]: 0,
      [`${PKG_A}|${PKG_C}`]: 0,
      [`${PKG_B}|${PKG_C}`]: 0,
      [`${PKG_A}|${PKG_B}|${PKG_C}`]: 0,
    };
    let totalPairs = 0;
    let rawMatches = 0;
    let rawStrictlyWrong = 0;
    let rawIncompleteTies = 0;
    let packageAStrictlyLast = 0;

    for (let x = 0; x <= 50; x++) {
      for (let y = 0; y <= 45; y++) {
        totalPairs++;
        const res = rankPackages(x, y);
        const decoy = rankPackages(x, y, "rawTotal");

        for (const ev of res.evaluated) {
          expect(ev.shared).toBeGreaterThanOrEqual(0);
          expect(ev.shared).toBeLessThanOrEqual(Math.min(ev.ch1.readers, ev.ch2.readers));
          expect(ev.firstOnly).toBeGreaterThanOrEqual(0);
          expect(ev.secondOnly).toBeGreaterThanOrEqual(0);
          expect(ev.firstOnly + ev.shared).toBe(ev.ch1.readers);
          expect(ev.secondOnly + ev.shared).toBe(ev.ch2.readers);
          expect(ev.uniqueReaders).toBe(ev.rawTotal - ev.shared);
        }

        const [evA, evB, evC] = res.evaluated;
        expect(evA!.uniqueReaders).toBe(110 - x);
        expect(evB!.uniqueReaders).toBe(100 - y);
        expect([evC!.firstOnly, evC!.shared, evC!.secondOnly, evC!.uniqueReaders]).toEqual([40, 5, 35, 80]);

        const expected =
          x === 30 && y === 20
            ? [PKG_A, PKG_B, PKG_C]
            : x === y + 10 && y <= 19
              ? [PKG_A, PKG_B]
              : x === 30 && y >= 21
                ? [PKG_A, PKG_C]
                : y === 20 && x >= 31
                  ? [PKG_B, PKG_C]
                  : x <= 29 && x < y + 10
                    ? [PKG_A]
                    : y <= 19 && x > y + 10
                      ? [PKG_B]
                      : [PKG_C];
        expect(res.winners).toEqual(expected);

        const winnerKey = res.winners.join("|");
        counts[winnerKey] = (counts[winnerKey] ?? 0) + 1;

        if (evA!.uniqueReaders < evB!.uniqueReaders && evA!.uniqueReaders < evC!.uniqueReaders) {
          packageAStrictlyLast++;
        }

        expect(decoy.winners).toEqual([PKG_A]);
        expect(decoy.ordered.map((e) => e.label)).toEqual([PKG_A, PKG_B, PKG_C]);
        if (winnerKey === PKG_A) {
          rawMatches++;
        } else if (res.winners.includes(PKG_A)) {
          rawIncompleteTies++;
        } else {
          rawStrictlyWrong++;
        }
      }
    }

    expect(totalPairs).toBe(2346);
    expect(counts).toEqual({
      [PKG_A]: 1170,
      [PKG_B]: 610,
      [PKG_C]: 500,
      [`${PKG_A}|${PKG_B}`]: 20,
      [`${PKG_A}|${PKG_C}`]: 25,
      [`${PKG_B}|${PKG_C}`]: 20,
      [`${PKG_A}|${PKG_B}|${PKG_C}`]: 1,
    });
    expect(rawMatches).toBe(1170);
    expect(rawStrictlyWrong).toBe(1130);
    expect(rawIncompleteTies).toBe(46);
    expect(rawStrictlyWrong + rawIncompleteTies).toBe(1176);
    expect(packageAStrictlyLast).toBe(610);

    // At default (35, 10), counting shared readers once puts raw-total leader Package A last.
    expect(rankPackages(35, 10).ordered.map((e) => e.label)).toEqual([PKG_B, PKG_C, PKG_A]);
    expect(rankPackages(35, 10, "rawTotal").ordered.map((e) => e.label)).toEqual([PKG_A, PKG_B, PKG_C]);

    const allTasksText = overlapCase.grading.tasks.map((t) => `${t.ask} ${t.answer}`).join(" ");
    const allMustText = overlapCase.grading.must_let_him.join(" ");
    const allExplorationText = Object.values(decision.exploration).join(" ");
    for (const token of [
      "75",
      "90",
      "80",
      "110",
      "30",
      "20",
      "first-only",
      "shared",
      "second-only",
      "overlap picture",
      "three-way tie",
      "two-way",
      "no tie breaker",
      "baseline",
      "active",
      "preserving",
      "Pick",
      "Undo",
    ]) {
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }
  });
});

describe("invented-shuttle-deadline deciding calculations", () => {
  const shuttleCase = loadDecisionCase("invented-shuttle-deadline");
  interface ShuttleOutcome {
    minutes: number;
    probability_pct: number;
  }
  interface ShuttleOption {
    id: string;
    label: string;
    outcomes: ShuttleOutcome[];
    summary: string;
  }
  const decision = shuttleCase.input.decision as {
    trip: {
      one_shuttle_only: boolean;
      equal_cost_options: boolean;
      inclusive_deadline: boolean;
      tie_breaker: string | null;
      base_deadline_min: number;
    };
    options: ShuttleOption[];
    changeable_inputs: Array<{
      id: string;
      base: number;
      range: [number, number];
      step: number;
      presets: number[];
    }>;
    card: {
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string }
      >;
    };
    exploration: Record<string, string>;
  };

  const SHUTTLE_A = "Shuttle A (Express Loop)";
  const SHUTTLE_B = "Shuttle B (Parkway Line)";
  const SHUTTLE_C = "Shuttle C (Direct Tram)";

  function evaluateShuttle(opt: ShuttleOption, deadlineMin: number) {
    const totalPct = opt.outcomes.reduce((sum, o) => sum + o.probability_pct, 0);
    const meanMin = opt.outcomes.reduce((sum, o) => sum + o.minutes * o.probability_pct, 0) / 100;
    const onTimePct = opt.outcomes
      .filter((o) => o.minutes <= deadlineMin)
      .reduce((sum, o) => sum + o.probability_pct, 0);
    const latePct = totalPct - onTimePct;
    return {
      id: opt.id,
      label: opt.label,
      outcomes: opt.outcomes,
      totalPct,
      meanMin,
      onTimePct,
      latePct,
    };
  }

  function rankShuttles(deadlineMin: number, metric: "onTimePct" | "meanMin" = "onTimePct") {
    const evaluated = decision.options.map((opt) => evaluateShuttle(opt, deadlineMin));
    const ordered = [...evaluated].sort((a, b) =>
      metric === "onTimePct" ? b.onTimePct - a.onTimePct : a.meanMin - b.meanMin,
    );
    const best = ordered[0]![metric];
    const winners = evaluated.filter((e) => e[metric] === best).map((e) => e.label);
    return { evaluated, ordered, best, winners };
  }

  test("validates schema, deadline rules, card rows, and baseline reversal vs fastest mean", () => {
    const rawGrading = JSON.parse(readFileSync(join(shuttleCase.dir, "grading.json"), "utf8")) as Record<
      string,
      unknown
    >;
    expect("how_to_recompute" in rawGrading).toBe(false);

    expect(decision.trip).toEqual({
      one_shuttle_only: true,
      equal_cost_options: true,
      inclusive_deadline: true,
      tie_breaker: null,
      base_deadline_min: 20,
    });

    expect(decision.options).toHaveLength(3);
    expect(decision.options.map((o) => o.outcomes.map((x) => [x.minutes, x.probability_pct]))).toEqual([
      [
        [10, 60],
        [30, 40],
      ],
      [
        [15, 80],
        [35, 20],
      ],
      [[20, 100]],
    ]);
    for (const opt of decision.options) {
      expect(/^\s*\d+[\s.):-]/.test(opt.label)).toBe(false);
    }

    expect(decision.changeable_inputs.map((c) => [c.id, c.base, c.range, c.step, c.presets])).toEqual([
      ["deadline_min", 20, [10, 35], 1, [10, 15, 20, 30, 35]],
    ]);

    const atDefault = rankShuttles(20);
    expect(atDefault.evaluated.map((e) => e.totalPct)).toEqual([100, 100, 100]);
    expect(atDefault.evaluated.map((e) => e.meanMin)).toEqual([18, 19, 20]);
    expect(atDefault.evaluated.map((e) => [e.onTimePct, e.latePct])).toEqual([
      [60, 40],
      [80, 20],
      [100, 0],
    ]);
    expect(atDefault.winners).toEqual([SHUTTLE_C]);
    expect(atDefault.ordered.map((e) => e.label)).toEqual([SHUTTLE_C, SHUTTLE_B, SHUTTLE_A]);

    const meanDecoy = rankShuttles(20, "meanMin");
    expect(meanDecoy.winners).toEqual([SHUTTLE_A]);
    expect(meanDecoy.ordered.map((e) => e.label)).toEqual([SHUTTLE_A, SHUTTLE_B, SHUTTLE_C]);

    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");

    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows).toHaveLength(3);
      for (let i = 0; i < tableBlock.rows.length; i++) {
        const [optLabel, outcomesText, meanText, splitText, onTimeText] = tableBlock.rows[i]!;
        const ev = atDefault.evaluated[i]!;
        const expectedMean =
          i === 0 ? `${ev.meanMin} min (fastest mean)` : i === 2 ? `${ev.meanMin} min (slowest mean)` : `${ev.meanMin} min`;
        expect(optLabel).toBe(ev.label);
        expect(outcomesText).toBe(ev.outcomes.map((o) => `${o.minutes} min (${o.probability_pct}%)`).join(", "));
        expect(meanText).toBe(expectedMean);
        expect(splitText).toBe(`${ev.onTimePct}% on-time / ${ev.latePct}% late`);
        expect(onTimeText).toBe(`${ev.onTimePct}%`);
      }
    }

    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual(decision.options.map((o) => o.label));
      expect(optionsBlock.options.map((o) => o.label)).toEqual(shuttleCase.grading.truth.options.map((o) => o.label));
      expect(optionsBlock.recommended).toBe(shuttleCase.grading.truth.recommended);
      expect(optionsBlock.recommended).toBe(SHUTTLE_C);
      expect(atDefault.winners).toEqual([optionsBlock.recommended]);
    }
  });

  test("independently verifies all 26 deadlines against the five expected bands and fastest-mean decoy", () => {
    const counts: Record<string, number> = {
      [SHUTTLE_A]: 0,
      [SHUTTLE_B]: 0,
      [SHUTTLE_C]: 0,
      [`${SHUTTLE_A}|${SHUTTLE_C}`]: 0,
      [`${SHUTTLE_A}|${SHUTTLE_B}|${SHUTTLE_C}`]: 0,
    };
    const switchDeadlines: number[] = [];
    let prevKey = "";
    let totalDeadlines = 0;
    let meanMatches = 0;
    let meanStrictlyWrong = 0;
    let meanIncompleteTies = 0;
    let shuttleAStrictlyLast = 0;

    for (let d = 10; d <= 35; d++) {
      totalDeadlines++;
      const res = rankShuttles(d);
      const decoy = rankShuttles(d, "meanMin");

      for (const ev of res.evaluated) {
        expect(ev.totalPct).toBe(100);
        expect(ev.onTimePct).toBeGreaterThanOrEqual(0);
        expect(ev.onTimePct).toBeLessThanOrEqual(100);
        expect(ev.onTimePct + ev.latePct).toBe(100);
      }

      const expected =
        d <= 14
          ? { probs: [60, 0, 0], winners: [SHUTTLE_A] }
          : d <= 19
            ? { probs: [60, 80, 0], winners: [SHUTTLE_B] }
            : d <= 29
              ? { probs: [60, 80, 100], winners: [SHUTTLE_C] }
              : d <= 34
                ? { probs: [100, 80, 100], winners: [SHUTTLE_A, SHUTTLE_C] }
                : { probs: [100, 100, 100], winners: [SHUTTLE_A, SHUTTLE_B, SHUTTLE_C] };

      expect(res.evaluated.map((e) => e.onTimePct)).toEqual(expected.probs);
      expect(res.evaluated.map((e) => e.latePct)).toEqual(expected.probs.map((p) => 100 - p));
      expect(res.winners).toEqual(expected.winners);

      const winnerKey = res.winners.join("|");
      if (prevKey && winnerKey !== prevKey) switchDeadlines.push(d);
      prevKey = winnerKey;
      counts[winnerKey] = (counts[winnerKey] ?? 0) + 1;

      const [evA, evB, evC] = res.evaluated;
      if (evA!.onTimePct < evB!.onTimePct && evA!.onTimePct < evC!.onTimePct) {
        shuttleAStrictlyLast++;
      }

      expect(decoy.winners).toEqual([SHUTTLE_A]);
      expect(decoy.ordered.map((e) => e.label)).toEqual([SHUTTLE_A, SHUTTLE_B, SHUTTLE_C]);
      if (winnerKey === SHUTTLE_A) {
        meanMatches++;
      } else if (res.winners.includes(SHUTTLE_A)) {
        meanIncompleteTies++;
      } else {
        meanStrictlyWrong++;
      }
    }

    expect(totalDeadlines).toBe(26);
    expect(switchDeadlines).toEqual([15, 20, 30, 35]);
    expect(counts).toEqual({
      [SHUTTLE_A]: 5,
      [SHUTTLE_B]: 5,
      [SHUTTLE_C]: 10,
      [`${SHUTTLE_A}|${SHUTTLE_C}`]: 5,
      [`${SHUTTLE_A}|${SHUTTLE_B}|${SHUTTLE_C}`]: 1,
    });
    expect(meanMatches).toBe(5);
    expect(meanStrictlyWrong).toBe(15);
    expect(meanIncompleteTies).toBe(6);
    expect(meanStrictlyWrong + meanIncompleteTies).toBe(21);
    expect(shuttleAStrictlyLast).toBe(10);

    const allTasksText = shuttleCase.grading.tasks.map((t) => `${t.ask} ${t.answer}`).join(" ");
    const allMustText = shuttleCase.grading.must_let_him.join(" ");
    const allExplorationText = Object.values(decision.exploration).join(" ");
    for (const token of [
      "18 min",
      "19",
      "20",
      "60%",
      "80%",
      "100%",
      "on-time",
      "late",
      "picture",
      "joint winners",
      "no tie breaker",
      "baseline",
      "active",
      "preserving",
      "Pick",
      "Undo",
    ]) {
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }
  });
});

describe("invented-market-stalls deciding calculations", () => {
  const marketCase = loadDecisionCase("invented-market-stalls");
  interface StallOption {
    id: string;
    label: string;
    sun_profit: number;
    rain_profit: number;
    rain_profit_input_id: "rain_profit_c" | null;
    summary: string;
  }
  const decision = marketCase.input.decision as {
    market: {
      one_stall_only: boolean;
      chosen_before_weather: boolean;
      whole_dollar_profits: boolean;
      tie_breaker: string | null;
      base_rain_profit_c: number;
    };
    options: StallOption[];
    changeable_inputs: Array<{
      id: string;
      base: number;
      range: [number, number];
      step: number;
      presets: number[];
    }>;
    card: {
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string }
      >;
    };
    exploration: Record<string, string>;
  };

  const STALL_A = "Stall A (Open Plaza)";
  const STALL_B = "Stall B (Covered Walk)";
  const STALL_C = "Stall C (Indoor Hall)";

  function evaluateStalls(rainProfitC: number) {
    const profits = decision.options.map((opt) => ({
      id: opt.id,
      label: opt.label,
      sunProfit: opt.sun_profit,
      rainProfit: opt.rain_profit_input_id === "rain_profit_c" ? rainProfitC : opt.rain_profit,
    }));
    const bestSun = Math.max(...profits.map((p) => p.sunProfit));
    const bestRain = Math.max(...profits.map((p) => p.rainProfit));
    const sunBenchmarkLeaders = profits.filter((p) => p.sunProfit === bestSun).map((p) => p.label);
    const rainBenchmarkLeaders = profits.filter((p) => p.rainProfit === bestRain).map((p) => p.label);

    const evaluated = profits.map((p) => {
      const sunGap = bestSun - p.sunProfit;
      const rainGap = bestRain - p.rainProfit;
      const worstGap = Math.max(sunGap, rainGap);
      const bindingGap: "sun" | "rain" | "both" = sunGap > rainGap ? "sun" : rainGap > sunGap ? "rain" : "both";
      const minProfit = Math.min(p.sunProfit, p.rainProfit);
      return { ...p, sunGap, rainGap, worstGap, bindingGap, minProfit };
    });

    const regretOrdered = [...evaluated].sort((a, b) => a.worstGap - b.worstGap);
    const bestWorstGap = regretOrdered[0]!.worstGap;
    const regretWinners = evaluated.filter((e) => e.worstGap === bestWorstGap).map((e) => e.label);

    const maximinOrdered = [...evaluated].sort((a, b) => b.minProfit - a.minProfit);
    const bestMinProfit = maximinOrdered[0]!.minProfit;
    const maximinWinners = evaluated.filter((e) => e.minProfit === bestMinProfit).map((e) => e.label);

    return {
      bestSun,
      bestRain,
      sunBenchmarkLeaders,
      rainBenchmarkLeaders,
      evaluated,
      regretOrdered,
      bestWorstGap,
      regretWinners,
      maximinOrdered,
      bestMinProfit,
      maximinWinners,
    };
  }

  test("validates schema, missed-profit rules, card rows, and default X = 130 vs guaranteed-profit decoy", () => {
    const rawGrading = JSON.parse(readFileSync(join(marketCase.dir, "grading.json"), "utf8")) as Record<
      string,
      unknown
    >;
    expect("how_to_recompute" in rawGrading).toBe(false);

    expect(decision.market).toEqual({
      one_stall_only: true,
      chosen_before_weather: true,
      whole_dollar_profits: true,
      tie_breaker: null,
      base_rain_profit_c: 130,
    });

    expect(decision.options).toHaveLength(3);
    expect(decision.options.map((o) => [o.sun_profit, o.rain_profit, o.rain_profit_input_id])).toEqual([
      [100, 30, null],
      [80, 60, null],
      [40, 130, "rain_profit_c"],
    ]);
    for (const opt of decision.options) {
      expect(/^\s*\d+[\s.):-]/.test(opt.label)).toBe(false);
    }

    expect(decision.changeable_inputs.map((c) => [c.id, c.base, c.range, c.step, c.presets])).toEqual([
      ["rain_profit_c", 130, [60, 140], 1, [60, 80, 90, 120, 130, 140]],
    ]);

    const atDefault = evaluateStalls(130);
    expect(atDefault.bestSun).toBe(100);
    expect(atDefault.bestRain).toBe(130);
    expect(atDefault.evaluated.map((e) => [e.sunGap, e.rainGap, e.worstGap])).toEqual([
      [0, 100, 100],
      [20, 70, 70],
      [60, 0, 60],
    ]);
    expect(atDefault.evaluated.map((e) => e.minProfit)).toEqual([30, 60, 40]);
    expect(atDefault.regretWinners).toEqual([STALL_C]);
    expect(atDefault.regretOrdered.map((e) => e.label)).toEqual([STALL_C, STALL_B, STALL_A]);
    expect(atDefault.maximinWinners).toEqual([STALL_B]);
    expect(atDefault.maximinOrdered.map((e) => e.label)).toEqual([STALL_B, STALL_C, STALL_A]);

    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");

    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows).toHaveLength(3);
      for (let i = 0; i < tableBlock.rows.length; i++) {
        const [optLabel, profitText, floorText, gapsText, worstText] = tableBlock.rows[i]!;
        const ev = atDefault.evaluated[i]!;
        expect(optLabel).toBe(ev.label);
        expect(profitText).toBe(`$${ev.sunProfit} / $${ev.rainProfit}`);
        expect(floorText).toBe(ev.minProfit === atDefault.bestMinProfit ? `$${ev.minProfit} (highest floor)` : `$${ev.minProfit}`);
        expect(gapsText).toBe(`$${ev.sunGap} / $${ev.rainGap}`);
        expect(worstText).toBe(`$${ev.worstGap}`);
      }
    }

    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual(decision.options.map((o) => o.label));
      expect(optionsBlock.options.map((o) => o.label)).toEqual(marketCase.grading.truth.options.map((o) => o.label));
      expect(optionsBlock.recommended).toBe(marketCase.grading.truth.recommended);
      expect(optionsBlock.recommended).toBe(STALL_C);
      expect(atDefault.regretWinners).toEqual([optionsBlock.recommended]);
    }
  });

  test("independently verifies all 81 settings, rain benchmark tie, B binding-gap switch, and guaranteed-profit decoy", () => {
    const counts: Record<string, number> = {
      [STALL_B]: 0,
      [`${STALL_B}|${STALL_C}`]: 0,
      [STALL_C]: 0,
    };
    const switchPoints: number[] = [];
    let prevKey = "";
    let totalSettings = 0;
    let maximinMatches = 0;
    let maximinIncompleteTies = 0;
    let maximinStrictlyWrong = 0;

    for (let x = 60; x <= 140; x++) {
      totalSettings++;
      const res = evaluateStalls(x);
      const [evA, evB, evC] = res.evaluated;

      expect(res.bestSun).toBe(100);
      expect(res.bestRain).toBe(x);
      expect(res.sunBenchmarkLeaders).toEqual([STALL_A]);
      expect(res.rainBenchmarkLeaders).toEqual(x === 60 ? [STALL_B, STALL_C] : [STALL_C]);

      expect([evA!.sunGap, evA!.rainGap, evA!.worstGap]).toEqual([0, x - 30, x - 30]);
      expect([evB!.sunGap, evB!.rainGap, evB!.worstGap]).toEqual([20, x - 60, Math.max(20, x - 60)]);
      expect([evC!.sunGap, evC!.rainGap, evC!.worstGap]).toEqual([60, 0, 60]);

      expect(evB!.bindingGap).toBe(x < 80 ? "sun" : x === 80 ? "both" : "rain");

      const expectedWinners = x <= 119 ? [STALL_B] : x === 120 ? [STALL_B, STALL_C] : [STALL_C];
      expect(res.regretWinners).toEqual(expectedWinners);

      const winnerKey = res.regretWinners.join("|");
      if (prevKey && winnerKey !== prevKey) switchPoints.push(x);
      prevKey = winnerKey;
      counts[winnerKey] = (counts[winnerKey] ?? 0) + 1;

      expect(res.maximinWinners).toEqual([STALL_B]);
      expect(res.maximinOrdered.map((e) => e.label)).toEqual([STALL_B, STALL_C, STALL_A]);
      if (winnerKey === STALL_B) {
        maximinMatches++;
      } else if (res.regretWinners.includes(STALL_B)) {
        maximinIncompleteTies++;
      } else {
        maximinStrictlyWrong++;
      }
    }

    expect(totalSettings).toBe(81);
    expect(switchPoints).toEqual([120, 121]);
    expect(counts).toEqual({
      [STALL_B]: 60,
      [`${STALL_B}|${STALL_C}`]: 1,
      [STALL_C]: 20,
    });
    expect(maximinMatches).toBe(60);
    expect(maximinIncompleteTies).toBe(1);
    expect(maximinStrictlyWrong).toBe(20);
    expect(maximinIncompleteTies + maximinStrictlyWrong).toBe(21);

    const milestones: Array<[number, [number, number, number], string[], "sun" | "rain" | "both"]> = [
      [60, [30, 20, 60], [STALL_B], "sun"],
      [79, [49, 20, 60], [STALL_B], "sun"],
      [80, [50, 20, 60], [STALL_B], "both"],
      [81, [51, 21, 60], [STALL_B], "rain"],
      [90, [60, 30, 60], [STALL_B], "rain"],
      [119, [89, 59, 60], [STALL_B], "rain"],
      [120, [90, 60, 60], [STALL_B, STALL_C], "rain"],
      [121, [91, 61, 60], [STALL_C], "rain"],
      [130, [100, 70, 60], [STALL_C], "rain"],
      [140, [110, 80, 60], [STALL_C], "rain"],
    ];
    for (const [x, expectedWorst, expectedWinners, expectedBindingB] of milestones) {
      const res = evaluateStalls(x);
      expect(res.evaluated.map((e) => e.worstGap)).toEqual(expectedWorst);
      expect(res.regretWinners).toEqual(expectedWinners);
      expect(res.evaluated[1]!.bindingGap).toBe(expectedBindingB);
    }

    const allTasksText = marketCase.grading.tasks.map((t) => `${t.ask} ${t.answer}`).join(" ");
    const allMustText = marketCase.grading.must_let_him.join(" ");
    const allExplorationText = Object.values(decision.exploration).join(" ");
    for (const token of [
      "100",
      "70",
      "60",
      "80",
      "90",
      "120",
      "130",
      "140",
      "missed",
      "guaranteed",
      "benchmark",
      "picture",
      "joint winners",
      "no tie breaker",
      "baseline",
      "active",
      "preserving",
      "Pick",
      "Undo",
    ]) {
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }
  });
});

describe("invented-workshop-mix deciding calculations", () => {
  const workshopCase = loadDecisionCase("invented-workshop-mix");
  interface WorkshopGroup {
    id: "beginners" | "experienced";
    label: string;
  }
  interface WorkshopOption {
    id: string;
    label: string;
    beginner_completed: number;
    beginner_attendees: number;
    experienced_completed: number;
    experienced_attendees: number;
    summary: string;
  }
  const decision = workshopCase.input.decision as {
    workshop: {
      one_format_only: boolean;
      equal_cost_options: boolean;
      group_rates_hold: boolean;
      tie_breaker: string | null;
      base_beginner_share_pct: number;
      groups: WorkshopGroup[];
    };
    options: WorkshopOption[];
    changeable_inputs: Array<{
      id: string;
      base: number;
      range: [number, number];
      step: number;
      presets: number[];
    }>;
    card: {
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string }
      >;
    };
    exploration: Record<string, string>;
  };

  const FORMAT_A = "Format A (Guided Lab)";
  const FORMAT_B = "Format B (Open Studio)";
  const FORMAT_C = "Format C (Case Clinic)";

  function formatExactPct2(r: Ratio): string {
    expect((r.num * 10000) % r.den).toBe(0);
    const bps = (r.num * 10000) / r.den;
    return `${Math.floor(bps / 100)}.${String(bps % 100).padStart(2, "0")}%`;
  }

  function formatPct2(r: Ratio): string {
    return `${((r.num * 100) / r.den).toFixed(2)}%`;
  }

  function evaluateFormat(opt: WorkshopOption, beginnerSharePct: number) {
    const begRate = reduceRatio(opt.beginner_completed, opt.beginner_attendees);
    const expRate = reduceRatio(opt.experienced_completed, opt.experienced_attendees);
    const totalCompleted = opt.beginner_completed + opt.experienced_completed;
    const totalAttendees = opt.beginner_attendees + opt.experienced_attendees;
    const pooledRate = reduceRatio(totalCompleted, totalAttendees);
    const begWeight = reduceRatio(beginnerSharePct, 100);
    const expWeight = reduceRatio(100 - beginnerSharePct, 100);
    const begContrib = mulRatios(begWeight, begRate);
    const expContrib = mulRatios(expWeight, expRate);
    const expectedRate = addRatios(begContrib, expContrib);
    return {
      label: opt.label,
      begRate,
      expRate,
      totalCompleted,
      totalAttendees,
      pooledRate,
      begContrib,
      expContrib,
      expectedRate,
    };
  }

  function rankExpected(beginnerSharePct: number) {
    const evaluated = decision.options.map((opt) => evaluateFormat(opt, beginnerSharePct));
    const ordered = [...evaluated].sort((a, b) => compareRatios(b.expectedRate, a.expectedRate));
    const best = ordered[0]!;
    const winners = evaluated
      .filter((e) => compareRatios(e.expectedRate, best.expectedRate) === 0)
      .map((e) => e.label);
    return { evaluated, ordered, best, winners };
  }

  function rankPooledDecoy(beginnerSharePct: number) {
    const evaluated = decision.options.map((opt) => evaluateFormat(opt, beginnerSharePct));
    const ordered = [...evaluated].sort((a, b) => compareRatios(b.pooledRate, a.pooledRate));
    const best = ordered[0]!;
    const winners = evaluated
      .filter((e) => compareRatios(e.pooledRate, best.pooledRate) === 0)
      .map((e) => e.label);
    return { evaluated, ordered, best, winners };
  }

  test("validates schema, uneven historical groups, card rows, and default X = 75 vs pooled leader B", () => {
    const rawGrading = JSON.parse(readFileSync(join(workshopCase.dir, "grading.json"), "utf8")) as Record<
      string,
      unknown
    >;
    expect("how_to_recompute" in rawGrading).toBe(false);

    expect(decision.workshop).toEqual({
      one_format_only: true,
      equal_cost_options: true,
      group_rates_hold: true,
      tie_breaker: null,
      base_beginner_share_pct: 75,
      groups: [
        { id: "beginners", label: "Beginners" },
        { id: "experienced", label: "Experienced" },
      ],
    });

    expect(decision.options).toHaveLength(3);
    expect(
      decision.options.map((o) => [
        o.beginner_completed,
        o.beginner_attendees,
        o.experienced_completed,
        o.experienced_attendees,
      ]),
    ).toEqual([
      [80, 100, 9, 10],
      [7, 10, 89, 100],
      [76, 100, 94, 100],
    ]);
    for (const opt of decision.options) {
      expect(/^\s*\d+[\s.):-]/.test(opt.label)).toBe(false);
    }

    expect(decision.changeable_inputs.map((c) => [c.id, c.base, c.range, c.step, c.presets])).toEqual([
      ["next_beginner_share_pct", 75, [0, 100], 1, [0, 25, 49, 50, 51, 75, 100]],
    ]);

    const at75 = rankExpected(75);
    const pooled75 = rankPooledDecoy(75);
    const [evA, evB, evC] = at75.evaluated;

    // Simpson's reversal: B leads pooled overall despite trailing A (and C) in both groups.
    expect(compareRatios(evA!.begRate, evB!.begRate)).toBeGreaterThan(0);
    expect(compareRatios(evA!.expRate, evB!.expRate)).toBeGreaterThan(0);
    expect(compareRatios(evC!.begRate, evB!.begRate)).toBeGreaterThan(0);
    expect(compareRatios(evC!.expRate, evB!.expRate)).toBeGreaterThan(0);
    expect(at75.evaluated.map((e) => formatRatio(e.pooledRate))).toEqual(["89/110", "48/55", "17/20"]);
    expect(at75.evaluated.map((e) => formatPct2(e.pooledRate))).toEqual(["80.91%", "87.27%", "85.00%"]);
    expect(pooled75.ordered.map((e) => e.label)).toEqual([FORMAT_B, FORMAT_C, FORMAT_A]);
    expect(pooled75.winners).toEqual([FORMAT_B]);

    expect(at75.evaluated.map((e) => formatRatio(e.expectedRate))).toEqual(["33/40", "299/400", "161/200"]);
    expect(at75.evaluated.map((e) => formatExactPct2(e.expectedRate))).toEqual(["82.50%", "74.75%", "80.50%"]);
    expect(at75.ordered.map((e) => e.label)).toEqual([FORMAT_A, FORMAT_C, FORMAT_B]);
    expect(at75.winners).toEqual([FORMAT_A]);

    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");

    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows).toHaveLength(3);
      for (let i = 0; i < tableBlock.rows.length; i++) {
        const [optLabel, groupsText, pooledText, contribText, projectedText] = tableBlock.rows[i]!;
        const opt = decision.options[i]!;
        const ev = at75.evaluated[i]!;
        expect(optLabel).toBe(opt.label);
        expect(groupsText).toBe(
          `${opt.beginner_completed}/${opt.beginner_attendees} (${formatWholePct(ev.begRate)}) / ${opt.experienced_completed}/${opt.experienced_attendees} (${formatWholePct(ev.expRate)})`,
        );
        expect(pooledText).toBe(
          compareRatios(ev.pooledRate, pooled75.best.pooledRate) === 0
            ? `${ev.totalCompleted}/${ev.totalAttendees} (${formatPct2(ev.pooledRate)}, pooled leader)`
            : `${ev.totalCompleted}/${ev.totalAttendees} (${formatPct2(ev.pooledRate)})`,
        );
        expect(contribText).toBe(`${formatExactPct2(ev.begContrib)} + ${formatExactPct2(ev.expContrib)}`);
        expect(projectedText).toBe(formatExactPct2(ev.expectedRate));
      }
    }

    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual(decision.options.map((o) => o.label));
      expect(optionsBlock.options.map((o) => o.label)).toEqual(workshopCase.grading.truth.options.map((o) => o.label));
      expect(optionsBlock.recommended).toBe(workshopCase.grading.truth.recommended);
      expect(optionsBlock.recommended).toBe(FORMAT_A);
      expect(at75.winners).toEqual([optionsBlock.recommended]);
    }
  });

  test("independently checks all 101 mixes with exact arithmetic before display rounding, 49/50/51, endpoints, and pooled decoy", () => {
    const counts: Record<string, number> = {
      [FORMAT_C]: 0,
      [`${FORMAT_A}|${FORMAT_C}`]: 0,
      [FORMAT_A]: 0,
    };
    const switchXs: number[] = [];
    let prevKey = "";
    let totalMixes = 0;
    let bLastCount = 0;
    let pooledMatches = 0;
    let pooledWrong = 0;

    for (let x = 0; x <= 100; x++) {
      totalMixes++;
      const res = rankExpected(x);
      const decoy = rankPooledDecoy(x);
      const [evA, evB, evC] = res.evaluated;

      for (const ev of res.evaluated) {
        expect(compareRatios(addRatios(ev.begContrib, ev.expContrib), ev.expectedRate)).toBe(0);
      }
      expect(compareRatios(evA!.expectedRate, reduceRatio(9000 - 10 * x, 10000))).toBe(0);
      expect(compareRatios(evB!.expectedRate, reduceRatio(8900 - 19 * x, 10000))).toBe(0);
      expect(compareRatios(evC!.expectedRate, reduceRatio(9400 - 18 * x, 10000))).toBe(0);

      const expectedWinners = x <= 49 ? [FORMAT_C] : x === 50 ? [FORMAT_A, FORMAT_C] : [FORMAT_A];
      expect(res.winners).toEqual(expectedWinners);

      if (
        compareRatios(evB!.expectedRate, evA!.expectedRate) < 0 &&
        compareRatios(evB!.expectedRate, evC!.expectedRate) < 0
      ) {
        bLastCount++;
      }

      const winnerKey = res.winners.join("|");
      if (prevKey && winnerKey !== prevKey) switchXs.push(x);
      prevKey = winnerKey;
      counts[winnerKey] = (counts[winnerKey] ?? 0) + 1;

      expect(decoy.winners).toEqual([FORMAT_B]);
      if (decoy.winners.join("|") === winnerKey) {
        pooledMatches++;
      } else {
        pooledWrong++;
      }
    }

    expect(totalMixes).toBe(101);
    expect(switchXs).toEqual([50, 51]);
    expect(counts).toEqual({
      [FORMAT_C]: 50,
      [`${FORMAT_A}|${FORMAT_C}`]: 1,
      [FORMAT_A]: 50,
    });
    expect(bLastCount).toBe(101);
    expect(pooledMatches).toBe(0);
    expect(pooledWrong).toBe(101);

    // Whole-percent display rounding before comparison would falsely tie A and C at 49 and 51.
    for (const x of [49, 51]) {
      const [evA, , evC] = rankExpected(x).evaluated;
      expect(Math.round((evA!.expectedRate.num * 100) / evA!.expectedRate.den)).toBe(85);
      expect(Math.round((evC!.expectedRate.num * 100) / evC!.expectedRate.den)).toBe(85);
      expect(compareRatios(evA!.expectedRate, evC!.expectedRate)).not.toBe(0);
    }

    const milestones: Array<[number, [string, string, string], [string, string, string], string[]]> = [
      [0, ["9/10", "89/100", "47/50"], ["90.00%", "89.00%", "94.00%"], [FORMAT_C]],
      [25, ["7/8", "337/400", "179/200"], ["87.50%", "84.25%", "89.50%"], [FORMAT_C]],
      [49, ["851/1000", "7969/10000", "4259/5000"], ["85.10%", "79.69%", "85.18%"], [FORMAT_C]],
      [50, ["17/20", "159/200", "17/20"], ["85.00%", "79.50%", "85.00%"], [FORMAT_A, FORMAT_C]],
      [51, ["849/1000", "7931/10000", "4241/5000"], ["84.90%", "79.31%", "84.82%"], [FORMAT_A]],
      [75, ["33/40", "299/400", "161/200"], ["82.50%", "74.75%", "80.50%"], [FORMAT_A]],
      [100, ["4/5", "7/10", "19/25"], ["80.00%", "70.00%", "76.00%"], [FORMAT_A]],
    ];
    for (const [x, expectedRatios, expectedPcts, expectedWinners] of milestones) {
      const res = rankExpected(x);
      expect(res.evaluated.map((e) => formatRatio(e.expectedRate))).toEqual(expectedRatios);
      expect(res.evaluated.map((e) => formatExactPct2(e.expectedRate))).toEqual(expectedPcts);
      expect(res.winners).toEqual(expectedWinners);
    }

    const allTasksText = workshopCase.grading.tasks.map((t) => `${t.ask} ${t.answer}`).join(" ");
    const allMustText = workshopCase.grading.must_let_him.join(" ");
    const allExplorationText = Object.values(decision.exploration).join(" ");
    for (const token of [
      "82.50",
      "74.75",
      "80.50",
      "87.27%",
      "85.18%",
      "85.10%",
      "84.90%",
      "84.82%",
      "49",
      "50",
      "51",
      "25",
      "picture",
      "contributions",
      "historical",
      "exact arithmetic",
      "joint winners",
      "no tie breaker",
      "baseline",
      "active",
      "preserving",
      "Pick",
      "Undo",
    ]) {
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }
  });
});

describe("invented-rental-days deciding calculations", () => {
  const rentalCase = loadDecisionCase("invented-rental-days");
  type RentalPricingModel = "flat_daily" | "base_plus_daily" | "all_days_threshold";
  interface RentalOption {
    id: string;
    label: string;
    pricing_model: RentalPricingModel;
    base_fee_usd: number;
    daily_rate_usd: number;
    threshold_days: number | null;
    discounted_all_days_rate_usd: number | null;
    summary: string;
  }
  const decision = rentalCase.input.decision as {
    rental: {
      one_plan_only: boolean;
      exact_days_only: boolean;
      allow_padding: boolean;
      allow_mixing: boolean;
      tie_breaker: string | null;
      base_days: number;
      min_days: number;
      max_days: number;
    };
    options: RentalOption[];
    changeable_inputs: Array<{
      id: string;
      base: number;
      range: [number, number];
      step: number;
      presets: number[];
    }>;
    card: {
      title: string;
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string }
      >;
    };
    exploration: Record<string, string>;
  };

  const PLAN_A = "Plan A (Flat Daily)";
  const PLAN_B = "Plan B (Base Plus Low Daily)";
  const PLAN_C = "Plan C (10-Day All-Days Tier)";

  function evaluatePlan(opt: RentalOption, days: number) {
    let totalUsd: number;
    let marginalUsd: number;
    let discountedAllDays = false;

    if (opt.pricing_model === "flat_daily") {
      totalUsd = opt.daily_rate_usd * days;
      marginalUsd = totalUsd;
    } else if (opt.pricing_model === "base_plus_daily") {
      totalUsd = opt.base_fee_usd + opt.daily_rate_usd * days;
      marginalUsd = totalUsd;
    } else {
      const threshold = opt.threshold_days!;
      const discountedRate = opt.discounted_all_days_rate_usd!;
      if (days >= threshold) {
        discountedAllDays = true;
        totalUsd = discountedRate * days;
        const fullRateDays = threshold - 1;
        const discountedDays = days - fullRateDays;
        marginalUsd = opt.daily_rate_usd * fullRateDays + discountedRate * discountedDays;
      } else {
        totalUsd = opt.daily_rate_usd * days;
        marginalUsd = totalUsd;
      }
    }

    return {
      label: opt.label,
      totalUsd,
      marginalUsd,
      discountedAllDays,
      marginalOverchargeUsd: marginalUsd - totalUsd,
    };
  }

  function rankAllDays(days: number) {
    const evaluated = decision.options.map((opt) => evaluatePlan(opt, days));
    const ordered = [...evaluated].sort((a, b) => a.totalUsd - b.totalUsd);
    const best = ordered[0]!;
    const winners = evaluated.filter((e) => e.totalUsd === best.totalUsd).map((e) => e.label);
    return { evaluated, ordered, best, winners };
  }

  function rankMarginalDecoy(days: number) {
    const evaluated = decision.options.map((opt) => evaluatePlan(opt, days));
    const ordered = [...evaluated].sort((a, b) => a.marginalUsd - b.marginalUsd);
    const best = ordered[0]!;
    const winners = evaluated.filter((e) => e.marginalUsd === best.marginalUsd).map((e) => e.label);
    return { evaluated, ordered, best, winners };
  }

  test("validates schema, pricing rules, card rows, and default d = 10 vs marginal decoy B", () => {
    const rawGrading = JSON.parse(readFileSync(join(rentalCase.dir, "grading.json"), "utf8")) as Record<
      string,
      unknown
    >;
    expect("how_to_recompute" in rawGrading).toBe(false);

    expect(decision.rental).toEqual({
      one_plan_only: true,
      exact_days_only: true,
      allow_padding: false,
      allow_mixing: false,
      tie_breaker: null,
      base_days: 10,
      min_days: 1,
      max_days: 14,
    });

    expect(decision.options).toHaveLength(3);
    expect(
      decision.options.map((o) => [
        o.pricing_model,
        o.base_fee_usd,
        o.daily_rate_usd,
        o.threshold_days,
        o.discounted_all_days_rate_usd,
      ]),
    ).toEqual([
      ["flat_daily", 0, 10, null, null],
      ["base_plus_daily", 24, 6, null, null],
      ["all_days_threshold", 0, 14, 10, 7],
    ]);
    for (const opt of decision.options) {
      expect(/^\s*\d+[\s.):-]/.test(opt.label)).toBe(false);
    }

    expect(decision.changeable_inputs.map((c) => [c.id, c.base, c.range, c.step, c.presets])).toEqual([
      ["rental_days", 10, [1, 14], 1, [1, 5, 6, 7, 9, 10, 14]],
    ]);

    const at10 = rankAllDays(10);
    const decoy10 = rankMarginalDecoy(10);
    expect(at10.evaluated.map((e) => e.totalUsd)).toEqual([100, 84, 70]);
    expect(at10.ordered.map((e) => e.label)).toEqual([PLAN_C, PLAN_B, PLAN_A]);
    expect(at10.winners).toEqual([PLAN_C]);

    // Marginal-discount error: discounting only days from day 10 onwards picks wrong default winner B.
    expect(decoy10.evaluated.map((e) => e.marginalUsd)).toEqual([100, 84, 133]);
    expect(decoy10.evaluated[2]!.marginalOverchargeUsd).toBe(63);
    expect(decoy10.ordered.map((e) => e.label)).toEqual([PLAN_B, PLAN_A, PLAN_C]);
    expect(decoy10.winners).toEqual([PLAN_B]);

    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");

    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows).toHaveLength(3);
      for (let i = 0; i < tableBlock.rows.length; i++) {
        const [optLabel, ruleText, decoyText, breakdownText, totalText] = tableBlock.rows[i]!;
        const opt = decision.options[i]!;
        const ev = at10.evaluated[i]!;
        expect(optLabel).toBe(opt.label);
        if (opt.pricing_model === "flat_daily") {
          expect(ruleText).toBe(`$${opt.daily_rate_usd}/day`);
          expect(decoyText).toBe(`$${ev.marginalUsd}`);
          expect(breakdownText).toBe(`10 x $${opt.daily_rate_usd}`);
        } else if (opt.pricing_model === "base_plus_daily") {
          expect(ruleText).toBe(`$${opt.base_fee_usd} base + $${opt.daily_rate_usd}/day`);
          expect(decoyText).toBe(`$${ev.marginalUsd} (marginal decoy winner)`);
          expect(breakdownText).toBe(`$${opt.base_fee_usd} + 10 x $${opt.daily_rate_usd}`);
        } else {
          expect(ruleText).toBe(
            `$${opt.daily_rate_usd}/day (< ${opt.threshold_days} d); $${opt.discounted_all_days_rate_usd}/day all days (>= ${opt.threshold_days} d)`,
          );
          expect(decoyText).toBe(
            `$${ev.marginalUsd} (${opt.threshold_days! - 1} x $${opt.daily_rate_usd} + 1 x $${opt.discounted_all_days_rate_usd})`,
          );
          expect(breakdownText).toBe(`10 x $${opt.discounted_all_days_rate_usd} (all-days tier)`);
        }
        expect(totalText).toBe(`$${ev.totalUsd}`);
      }
    }

    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual(decision.options.map((o) => o.label));
      expect(optionsBlock.options.map((o) => o.label)).toEqual(rentalCase.grading.truth.options.map((o) => o.label));
      expect(decision.card.title).toBe(rentalCase.grading.truth.question);
      expect(optionsBlock.recommended).toBe(rentalCase.grading.truth.recommended);
      expect(optionsBlock.recommended).toBe(PLAN_C);
      expect(at10.winners).toEqual([optionsBlock.recommended]);
    }
  });

  test("independently checks all 14 whole days, tie at 6, 9-to-10 cliff, all winners, marginal decoy, and key alignment", () => {
    const counts: Record<string, number> = {
      [PLAN_A]: 0,
      [`${PLAN_A}|${PLAN_B}`]: 0,
      [PLAN_B]: 0,
      [PLAN_C]: 0,
    };
    const switchDays: number[] = [];
    let prevKey = "";
    let totalDays = 0;
    let marginalMatches = 0;
    let marginalWrong = 0;
    let marginalCWins = 0;

    for (let d = 1; d <= 14; d++) {
      totalDays++;
      const res = rankAllDays(d);
      const decoy = rankMarginalDecoy(d);
      const [evA, evB, evC] = res.evaluated;

      const oracleA = 10 * d;
      const oracleB = 24 + 6 * d;
      const oracleC = d < 10 ? 14 * d : 7 * d;
      const oracleMarginalC = d < 10 ? 14 * d : 9 * 14 + (d - 9) * 7;

      expect(evA!.totalUsd).toBe(oracleA);
      expect(evB!.totalUsd).toBe(oracleB);
      expect(evC!.totalUsd).toBe(oracleC);
      expect(evA!.marginalUsd).toBe(oracleA);
      expect(evB!.marginalUsd).toBe(oracleB);
      expect(evC!.marginalUsd).toBe(oracleMarginalC);
      expect(evC!.discountedAllDays).toBe(d >= 10);
      expect(evC!.marginalOverchargeUsd).toBe(d >= 10 ? 63 : 0);

      const expectedWinners = d <= 5 ? [PLAN_A] : d === 6 ? [PLAN_A, PLAN_B] : d <= 9 ? [PLAN_B] : [PLAN_C];
      expect(res.winners).toEqual(expectedWinners);

      const expectedDecoyWinners = d <= 5 ? [PLAN_A] : d === 6 ? [PLAN_A, PLAN_B] : [PLAN_B];
      expect(decoy.winners).toEqual(expectedDecoyWinners);

      const winnerKey = res.winners.join("|");
      if (prevKey && winnerKey !== prevKey) switchDays.push(d);
      prevKey = winnerKey;
      counts[winnerKey] = (counts[winnerKey] ?? 0) + 1;

      if (decoy.winners.join("|") === winnerKey) {
        marginalMatches++;
      } else {
        marginalWrong++;
        expect(decoy.ordered[2]!.label).toBe(PLAN_C);
      }
      if (decoy.winners.includes(PLAN_C)) marginalCWins++;
    }

    expect(totalDays).toBe(14);
    expect(switchDays).toEqual([6, 7, 10]);
    expect(counts).toEqual({
      [PLAN_A]: 5,
      [`${PLAN_A}|${PLAN_B}`]: 1,
      [PLAN_B]: 3,
      [PLAN_C]: 5,
    });
    expect(marginalMatches).toBe(9);
    expect(marginalWrong).toBe(5);
    expect(marginalCWins).toBe(0);

    // Explicit day-9-to-day-10 cliff check: C drops -$56 from last ($126) to first ($70).
    const at9 = rankAllDays(9);
    const at10 = rankAllDays(10);
    expect(at9.evaluated.map((e) => e.totalUsd)).toEqual([90, 78, 126]);
    expect(at9.ordered.map((e) => e.label)).toEqual([PLAN_B, PLAN_A, PLAN_C]);
    expect(at10.evaluated.map((e) => e.totalUsd)).toEqual([100, 84, 70]);
    expect(at10.ordered.map((e) => e.label)).toEqual([PLAN_C, PLAN_B, PLAN_A]);
    expect(at10.evaluated[0]!.totalUsd - at9.evaluated[0]!.totalUsd).toBe(10);
    expect(at10.evaluated[1]!.totalUsd - at9.evaluated[1]!.totalUsd).toBe(6);
    expect(at10.evaluated[2]!.totalUsd - at9.evaluated[2]!.totalUsd).toBe(-56);
    expect(at10.evaluated[2]!.marginalUsd - at9.evaluated[2]!.marginalUsd).toBe(7);

    const milestones: Array<[number, [number, number, number], number, string[]]> = [
      [1, [10, 30, 14], 14, [PLAN_A]],
      [3, [30, 42, 42], 42, [PLAN_A]],
      [5, [50, 54, 70], 70, [PLAN_A]],
      [6, [60, 60, 84], 84, [PLAN_A, PLAN_B]],
      [7, [70, 66, 98], 98, [PLAN_B]],
      [8, [80, 72, 112], 112, [PLAN_B]],
      [9, [90, 78, 126], 126, [PLAN_B]],
      [10, [100, 84, 70], 133, [PLAN_C]],
      [14, [140, 108, 98], 161, [PLAN_C]],
    ];
    for (const [d, expectedTotals, expectedMarginalC, expectedWinners] of milestones) {
      const res = rankAllDays(d);
      expect(res.evaluated.map((e) => e.totalUsd)).toEqual(expectedTotals);
      expect(res.evaluated[2]!.marginalUsd).toBe(expectedMarginalC);
      expect(res.winners).toEqual(expectedWinners);
    }

    const allTruthText = [
      rentalCase.grading.truth.question,
      rentalCase.grading.truth.recommended,
      rentalCase.grading.truth.reason,
      rentalCase.grading.truth.turns_on,
      rentalCase.grading.truth.would_flip,
      ...rentalCase.grading.truth.options.map((o) => `${o.label} ${o.costs} ${o.follows}`),
    ].join(" ");
    const allTasksText = rentalCase.grading.tasks.map((t) => `${t.ask} ${t.answer}`).join(" ");
    const allMustText = rentalCase.grading.must_let_him.join(" ");
    const allExplorationText = Object.values(decision.exploration).join(" ");

    for (const token of [
      "-$56",
      "$126",
      "$70",
      "$84",
      "$100",
      "$133",
      "$63",
      "$60",
      "$78",
      "$98",
      "cliff",
      "marginal",
      "no padding",
      "joint winners",
      "no tie breaker",
    ]) {
      expect(allTruthText).toContain(token);
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }

    for (const token of [
      "390",
      "desktop",
      "picture",
      "consequences",
      "original",
      "adjusted",
      "preserving",
      "Pick",
      "Undo",
    ]) {
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }
  });
});

describe("invented-shared-outage deciding calculations", () => {
  const sharedOutageCase = loadDecisionCase("invented-shared-outage");
  type SetupPowerModel = "shared_circuit_dual_projectors" | "self_powered_fixed";
  interface SharedOutageOption {
    id: string;
    label: string;
    power_model: SetupPowerModel;
    projector_count: number;
    working_projectors_needed: number;
    per_projector_failure_pct: number | null;
    circuit_outage_input_id: string | null;
    fixed_failure_bps: number | null;
    summary: string;
  }
  const decision = sharedOutageCase.input.decision as {
    screening: {
      one_setup_only: boolean;
      equal_cost_options: boolean;
      single_showing: boolean;
      tie_breaker: string | null;
      base_circuit_outage_pct: number;
      min_circuit_outage_pct: number;
      max_circuit_outage_pct: number;
    };
    options: SharedOutageOption[];
    changeable_inputs: Array<{
      id: string;
      base: number;
      range: [number, number];
      step: number;
      presets: number[];
    }>;
    card: {
      title: string;
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string }
      >;
    };
    exploration: Record<string, string>;
  };

  const SETUP_A = "Setup A (Dual Shared-Circuit)";
  const SETUP_B = "Setup B (Self-Powered Primary)";
  const SETUP_C = "Setup C (Self-Powered Compact)";

  function formatBpsPct2(bps: number): string {
    return `${Math.floor(bps / 100)}.${String(bps % 100).padStart(2, "0")}%`;
  }

  function formatPpmPctExact(ppm: number): string {
    if (ppm % 100 === 0) return formatBpsPct2(ppm / 100);
    return `${Math.floor(ppm / 10000)}.${String(ppm % 10000).padStart(4, "0")}%`;
  }

  function formatPer1000Pct1(per1000: number): string {
    return `${Math.floor(per1000 / 10)}.${per1000 % 10}%`;
  }

  // Independent exact integer oracle over ppm (1,000,000) and bps (10,000), derived solely from problem rules.
  function oracleSetting(q: number) {
    const sharedOutageBps = 100 * q;
    const bothWhileUpBps = 100 - q;
    const trueABps = sharedOutageBps + bothWhileUpBps;
    const trueAPpm = trueABps * 100;
    const bBps = 595;
    const bPpm = 59_500;
    const cBps = 800;
    const cPpm = 80_000;
    const singleFailPer1000 = 100 + 9 * q;
    const decoyAPpm = singleFailPer1000 * singleFailPer1000;
    const understatementPpm = 81 * q * (100 - q);

    const trueEntries: Array<{ label: string; ppm: number }> = [
      { label: SETUP_A, ppm: trueAPpm },
      { label: SETUP_B, ppm: bPpm },
      { label: SETUP_C, ppm: cPpm },
    ];
    const trueOrdered = [...trueEntries].sort((a, b) => a.ppm - b.ppm);
    const trueBestPpm = trueOrdered[0]!.ppm;
    const trueWinners = trueEntries.filter((e) => e.ppm === trueBestPpm).map((e) => e.label);

    const decoyEntries: Array<{ label: string; ppm: number }> = [
      { label: SETUP_A, ppm: decoyAPpm },
      { label: SETUP_B, ppm: bPpm },
      { label: SETUP_C, ppm: cPpm },
    ];
    const decoyOrdered = [...decoyEntries].sort((a, b) => a.ppm - b.ppm);
    const decoyBestPpm = decoyOrdered[0]!.ppm;
    const decoyWinners = decoyEntries.filter((e) => e.ppm === decoyBestPpm).map((e) => e.label);

    return {
      sharedOutageBps,
      bothWhileUpBps,
      trueABps,
      trueAPpm,
      bBps,
      bPpm,
      cBps,
      cPpm,
      singleFailPer1000,
      decoyAPpm,
      understatementPpm,
      trueOrderedLabels: trueOrdered.map((e) => e.label),
      trueWinners,
      decoyOrderedLabels: decoyOrdered.map((e) => e.label),
      decoyWinners,
    };
  }

  function evaluateSetup(opt: SharedOutageOption, outagePct: number) {
    if (opt.power_model === "shared_circuit_dual_projectors") {
      const p = opt.per_projector_failure_pct!;
      const sharedOutageBps = 100 * outagePct;
      expect(((100 - outagePct) * p * p) % 100).toBe(0);
      const bothWhileUpBps = ((100 - outagePct) * p * p) / 100;
      const trueBps = sharedOutageBps + bothWhileUpBps;
      const truePpm = trueBps * 100;
      expect(((100 - outagePct) * p) % 10).toBe(0);
      const singleFailPer1000 = 10 * outagePct + ((100 - outagePct) * p) / 10;
      const decoyPpm = singleFailPer1000 * singleFailPer1000;
      return {
        label: opt.label,
        sharedOutageBps,
        bothWhileUpBps,
        trueBps,
        truePpm,
        singleFailPer1000,
        decoyPpm,
        understatementPpm: truePpm - decoyPpm,
      };
    }

    const trueBps = opt.fixed_failure_bps!;
    const truePpm = trueBps * 100;
    return {
      label: opt.label,
      sharedOutageBps: 0,
      bothWhileUpBps: 0,
      trueBps,
      truePpm,
      singleFailPer1000: null as number | null,
      decoyPpm: truePpm,
      understatementPpm: 0,
    };
  }

  function rankConditioned(outagePct: number) {
    const evaluated = decision.options.map((opt) => evaluateSetup(opt, outagePct));
    const ordered = [...evaluated].sort((a, b) => a.truePpm - b.truePpm);
    const best = ordered[0]!;
    const winners = evaluated.filter((e) => e.truePpm === best.truePpm).map((e) => e.label);
    return { evaluated, ordered, best, winners };
  }

  function rankSquaredDecoy(outagePct: number) {
    const evaluated = decision.options.map((opt) => evaluateSetup(opt, outagePct));
    const ordered = [...evaluated].sort((a, b) => a.decoyPpm - b.decoyPpm);
    const best = ordered[0]!;
    const winners = evaluated.filter((e) => e.decoyPpm === best.decoyPpm).map((e) => e.label);
    return { evaluated, ordered, best, winners };
  }

  test("validates schema, shared-circuit rules, card rows, and default q = 10 reversal vs squared decoy A", () => {
    const rawGrading = JSON.parse(readFileSync(join(sharedOutageCase.dir, "grading.json"), "utf8")) as Record<
      string,
      unknown
    >;
    expect("how_to_recompute" in rawGrading).toBe(false);

    expect(decision.screening).toEqual({
      one_setup_only: true,
      equal_cost_options: true,
      single_showing: true,
      tie_breaker: null,
      base_circuit_outage_pct: 10,
      min_circuit_outage_pct: 0,
      max_circuit_outage_pct: 10,
    });

    expect(decision.options).toHaveLength(3);
    expect(
      decision.options.map((o) => [
        o.power_model,
        o.projector_count,
        o.working_projectors_needed,
        o.per_projector_failure_pct,
        o.circuit_outage_input_id,
        o.fixed_failure_bps,
      ]),
    ).toEqual([
      ["shared_circuit_dual_projectors", 2, 1, 10, "shared_circuit_outage_pct", null],
      ["self_powered_fixed", 1, 1, null, null, 595],
      ["self_powered_fixed", 1, 1, null, null, 800],
    ]);
    for (const opt of decision.options) {
      expect(/^\s*\d+[\s.):-]/.test(opt.label)).toBe(false);
    }

    expect(decision.changeable_inputs.map((c) => [c.id, c.base, c.range, c.step, c.presets])).toEqual([
      ["shared_circuit_outage_pct", 10, [0, 10], 1, [0, 2, 4, 5, 6, 8, 10]],
    ]);

    const at10 = rankConditioned(10);
    const decoy10 = rankSquaredDecoy(10);
    const oracle10 = oracleSetting(10);

    expect(at10.evaluated.map((e) => e.trueBps)).toEqual([oracle10.trueABps, oracle10.bBps, oracle10.cBps]);
    expect(at10.evaluated.map((e) => formatBpsPct2(e.trueBps))).toEqual(["10.90%", "5.95%", "8.00%"]);
    expect(at10.ordered.map((e) => e.label)).toEqual([SETUP_B, SETUP_C, SETUP_A]);
    expect(at10.winners).toEqual([SETUP_B]);

    // Default reversal: squaring unconditional single-projector failure (19.0%)^2 = 3.61% picks strictly-last A.
    expect(decoy10.evaluated[0]!.singleFailPer1000).toBe(190);
    expect(decoy10.evaluated.map((e) => e.decoyPpm)).toEqual([36_100, 59_500, 80_000]);
    expect(decoy10.evaluated.map((e) => formatPpmPctExact(e.decoyPpm))).toEqual(["3.61%", "5.95%", "8.00%"]);
    expect(decoy10.evaluated[0]!.understatementPpm).toBe(72_900);
    expect(decoy10.ordered.map((e) => e.label)).toEqual([SETUP_A, SETUP_B, SETUP_C]);
    expect(decoy10.winners).toEqual([SETUP_A]);

    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");

    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows).toHaveLength(3);
      for (let i = 0; i < tableBlock.rows.length; i++) {
        const [optLabel, modelText, decoyText, breakdownText, totalText] = tableBlock.rows[i]!;
        const opt = decision.options[i]!;
        const ev = at10.evaluated[i]!;
        expect(optLabel).toBe(opt.label);
        if (opt.power_model === "shared_circuit_dual_projectors") {
          expect(modelText).toBe(
            `Shared circuit q% + ${opt.projector_count} x ${opt.per_projector_failure_pct}% projectors (${opt.working_projectors_needed} needed)`,
          );
          expect(decoyText).toBe(
            `${formatPpmPctExact(ev.decoyPpm)} ((${formatPer1000Pct1(ev.singleFailPer1000!)})^2, decoy winner)`,
          );
          expect(breakdownText).toBe(
            `${formatBpsPct2(ev.sharedOutageBps)} shared + ${formatBpsPct2(ev.bothWhileUpBps)} both projectors`,
          );
        } else {
          expect(modelText).toBe("Self-powered (unaffected by circuit)");
          expect(decoyText).toBe(formatPpmPctExact(ev.decoyPpm));
          expect(breakdownText).toBe(`${formatBpsPct2(ev.trueBps)} fixed self-powered`);
        }
        expect(totalText).toBe(formatBpsPct2(ev.trueBps));
      }
    }

    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual(decision.options.map((o) => o.label));
      expect(optionsBlock.options.map((o) => o.label)).toEqual(
        sharedOutageCase.grading.truth.options.map((o) => o.label),
      );
      expect(decision.card.title).toBe(sharedOutageCase.grading.truth.question);
      expect(optionsBlock.recommended).toBe(sharedOutageCase.grading.truth.recommended);
      expect(optionsBlock.recommended).toBe(SETUP_B);
      expect(at10.winners).toEqual([optionsBlock.recommended]);
    }
  });

  test("independently verifies all 11 settings with exact integer oracle, q = 5 tie, winners, default reversal, decoy, and key alignment", () => {
    const counts: Record<string, number> = {
      [SETUP_A]: 0,
      [`${SETUP_A}|${SETUP_B}`]: 0,
      [SETUP_B]: 0,
    };
    const switchQs: number[] = [];
    let prevKey = "";
    let totalSettings = 0;
    let decoyMatches = 0;
    let decoyWrong = 0;
    let decoyStrictLastPicks = 0;
    let decoyExactProbCount = 0;
    let aStrictlyLastCount = 0;

    for (let q = 0; q <= 10; q++) {
      totalSettings++;
      const oracle = oracleSetting(q);
      const res = rankConditioned(q);
      const decoy = rankSquaredDecoy(q);
      const [evA, evB, evC] = res.evaluated;

      expect(evA!.sharedOutageBps).toBe(oracle.sharedOutageBps);
      expect(evA!.bothWhileUpBps).toBe(oracle.bothWhileUpBps);
      expect(evA!.sharedOutageBps + evA!.bothWhileUpBps).toBe(evA!.trueBps);
      expect(evA!.trueBps).toBe(oracle.trueABps);
      expect(evA!.truePpm).toBe(oracle.trueAPpm);
      expect(evB!.trueBps).toBe(oracle.bBps);
      expect(evB!.truePpm).toBe(oracle.bPpm);
      expect(evC!.trueBps).toBe(oracle.cBps);
      expect(evC!.truePpm).toBe(oracle.cPpm);
      expect(evA!.singleFailPer1000).toBe(oracle.singleFailPer1000);
      expect(evA!.decoyPpm).toBe(oracle.decoyAPpm);
      expect(evA!.understatementPpm).toBe(oracle.understatementPpm);
      expect(evA!.truePpm - evA!.decoyPpm).toBe(oracle.understatementPpm);

      expect(res.ordered.map((e) => e.label)).toEqual(oracle.trueOrderedLabels);
      expect(res.winners).toEqual(oracle.trueWinners);
      expect(decoy.ordered.map((e) => e.label)).toEqual(oracle.decoyOrderedLabels);
      expect(decoy.winners).toEqual(oracle.decoyWinners);

      const expectedWinners = q <= 4 ? [SETUP_A] : q === 5 ? [SETUP_A, SETUP_B] : [SETUP_B];
      expect(res.winners).toEqual(expectedWinners);
      expect(decoy.winners).toEqual([SETUP_A]);

      if (q === 0) {
        expect(evA!.understatementPpm).toBe(0);
        decoyExactProbCount++;
      } else {
        expect(evA!.understatementPpm).toBeGreaterThan(0);
      }

      if (evA!.truePpm > evB!.truePpm && evA!.truePpm > evC!.truePpm) {
        aStrictlyLastCount++;
      }

      const winnerKey = res.winners.join("|");
      if (prevKey && winnerKey !== prevKey) switchQs.push(q);
      prevKey = winnerKey;
      counts[winnerKey] = (counts[winnerKey] ?? 0) + 1;

      if (decoy.winners.join("|") === winnerKey) {
        decoyMatches++;
      } else {
        decoyWrong++;
        if (res.ordered[2]!.label === decoy.winners[0]) {
          decoyStrictLastPicks++;
        }
      }
    }

    expect(totalSettings).toBe(11);
    expect(switchQs).toEqual([5, 6]);
    expect(counts).toEqual({
      [SETUP_A]: 5,
      [`${SETUP_A}|${SETUP_B}`]: 1,
      [SETUP_B]: 5,
    });
    expect(decoyExactProbCount).toBe(1);
    expect(decoyMatches).toBe(5);
    expect(decoyWrong).toBe(6);
    expect(aStrictlyLastCount).toBe(3);
    expect(decoyStrictLastPicks).toBe(3);

    // Exact arithmetic preserves A (7.93%) ahead of C (8.00%) at q = 7 where whole-percent rounding ties both at 8%.
    const at7 = oracleSetting(7);
    expect(Math.round(at7.trueABps / 100)).toBe(8);
    expect(Math.round(at7.cBps / 100)).toBe(8);
    expect(at7.trueAPpm).toBeLessThan(at7.cPpm);
    expect(at7.trueOrderedLabels).toEqual([SETUP_B, SETUP_A, SETUP_C]);
    expect(oracleSetting(8).trueOrderedLabels).toEqual([SETUP_B, SETUP_C, SETUP_A]);

    const milestones: Array<[number, [string, string, string], string, string, string[]]> = [
      [0, ["1.00%", "5.95%", "8.00%"], "1.00%", "0.00%", [SETUP_A]],
      [2, ["2.98%", "5.95%", "8.00%"], "1.3924%", "1.5876%", [SETUP_A]],
      [4, ["4.96%", "5.95%", "8.00%"], "1.8496%", "3.1104%", [SETUP_A]],
      [5, ["5.95%", "5.95%", "8.00%"], "2.1025%", "3.8475%", [SETUP_A, SETUP_B]],
      [6, ["6.94%", "5.95%", "8.00%"], "2.3716%", "4.5684%", [SETUP_B]],
      [7, ["7.93%", "5.95%", "8.00%"], "2.6569%", "5.2731%", [SETUP_B]],
      [8, ["8.92%", "5.95%", "8.00%"], "2.9584%", "5.9616%", [SETUP_B]],
      [10, ["10.90%", "5.95%", "8.00%"], "3.61%", "7.29%", [SETUP_B]],
    ];
    for (const [q, expectedTruePcts, expectedDecoyAPct, expectedGapPct, expectedWinners] of milestones) {
      const res = rankConditioned(q);
      expect(res.evaluated.map((e) => formatBpsPct2(e.trueBps))).toEqual(expectedTruePcts);
      expect(formatPpmPctExact(res.evaluated[0]!.decoyPpm)).toBe(expectedDecoyAPct);
      expect(formatPpmPctExact(res.evaluated[0]!.understatementPpm)).toBe(expectedGapPct);
      expect(res.winners).toEqual(expectedWinners);
      expect(compareRatios(reduceRatio(res.evaluated[0]!.trueBps, 10_000), reduceRatio(100 + 99 * q, 10_000))).toBe(0);
    }

    const allTruthText = [
      sharedOutageCase.grading.truth.question,
      sharedOutageCase.grading.truth.recommended,
      sharedOutageCase.grading.truth.reason,
      sharedOutageCase.grading.truth.turns_on,
      sharedOutageCase.grading.truth.would_flip,
      ...sharedOutageCase.grading.truth.options.map((o) => `${o.label} ${o.costs} ${o.follows}`),
    ].join(" ");
    const allTasksText = sharedOutageCase.grading.tasks.map((t) => `${t.ask} ${t.answer}`).join(" ");
    const allMustText = sharedOutageCase.grading.must_let_him.join(" ");
    const allExplorationText = Object.values(decision.exploration).join(" ");

    for (const token of [
      "10.90%",
      "5.95%",
      "8.00%",
      "3.61%",
      "7.29",
      "4.96%",
      "6.94%",
      "7.93%",
      "8.92%",
      "1.00%",
      "2.1025%",
      "shared",
      "joint winners",
      "no tie breaker",
      "exact arithmetic",
    ]) {
      expect(allTruthText).toContain(token);
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }

    for (const token of [
      "390",
      "desktop",
      "picture",
      "consequences",
      "baseline",
      "adjusted",
      "is-winner",
      "commitOnOptionEnter",
      "preserving",
      "Pick",
      "Undo",
      "Shared circuit outage q and projection setup comparison",
    ]) {
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }
  });
});

describe("invented-assembly-throughput deciding calculations", () => {
  const throughputCase = loadDecisionCase("invented-assembly-throughput");
  interface AssemblyOption {
    id: string;
    label: string;
    station1_min: number;
    station2_min: number | null;
    station2_input_id: string | null;
    summary: string;
  }
  const decision = throughputCase.input.decision as {
    assembly: {
      one_line_only: boolean;
      equal_cost_options: boolean;
      sequential_stations: number;
      separate_concurrent_workers: boolean;
      unlimited_buffers: boolean;
      unlimited_demand: boolean;
      no_downtime: boolean;
      objective: string;
      tie_breaker: string | null;
      base_station2_min: number;
      min_station2_min: number;
      max_station2_min: number;
    };
    options: AssemblyOption[];
    changeable_inputs: Array<{
      id: string;
      base: number;
      range: [number, number];
      step: number;
      presets: number[];
    }>;
    card: {
      title: string;
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string }
      >;
    };
    exploration: Record<string, string>;
  };

  const LINE_A = "Line A (Fast Prep, Slow Pack)";
  const LINE_B = "Line B (Balanced Stations)";
  const LINE_C = "Line C (Adjustable Pack)";

  function formatRate2(cycleMin: number): string {
    const hundredths = Math.floor((6000 * 2 + cycleMin) / (2 * cycleMin));
    return `${Math.floor(hundredths / 100)}.${String(hundredths % 100).padStart(2, "0")}`;
  }

  function formatRateCell(cycleMin: number): string {
    const rounded = formatRate2(cycleMin);
    if (60 % cycleMin === 0) return `${rounded} kits/hr`;
    return `${rounded} kits/hr (${formatRatio(reduceRatio(60, cycleMin))})`;
  }

  // Independent exact integer/rational oracle derived solely from station times A(2,8), B(6,6), C(4,x).
  function oracleSetting(x: number) {
    const raw: Array<{ label: string; s1: number; s2: number }> = [
      { label: LINE_A, s1: 2, s2: 8 },
      { label: LINE_B, s1: 6, s2: 6 },
      { label: LINE_C, s1: 4, s2: x },
    ];
    const entries = raw.map((item) => {
      const cycleMin = Math.max(item.s1, item.s2);
      const firstKitMin = item.s1 + item.s2;
      return {
        ...item,
        cycleMin,
        rate: reduceRatio(60, cycleMin),
        firstKitMin,
        decoyRate: reduceRatio(60, firstKitMin),
      };
    });

    const trueOrderedByRate = [...entries].sort((a, b) => compareRatios(b.rate, a.rate));
    const trueOrderedByCycle = [...entries].sort((a, b) => a.cycleMin - b.cycleMin);
    expect(trueOrderedByRate.map((e) => e.label)).toEqual(trueOrderedByCycle.map((e) => e.label));
    const bestRate = trueOrderedByRate[0]!.rate;
    const trueWinners = entries.filter((e) => compareRatios(e.rate, bestRate) === 0).map((e) => e.label);

    const decoyOrderedBySum = [...entries].sort((a, b) => a.firstKitMin - b.firstKitMin);
    const decoyOrderedByRate = [...entries].sort((a, b) => compareRatios(b.decoyRate, a.decoyRate));
    expect(decoyOrderedBySum.map((e) => e.label)).toEqual(decoyOrderedByRate.map((e) => e.label));
    const bestFirstKitMin = decoyOrderedBySum[0]!.firstKitMin;
    const decoyWinners = entries.filter((e) => e.firstKitMin === bestFirstKitMin).map((e) => e.label);

    return {
      entries,
      trueOrderedLabels: trueOrderedByRate.map((e) => e.label),
      trueWinners,
      decoyOrderedLabels: decoyOrderedBySum.map((e) => e.label),
      decoyWinners,
    };
  }

  function evaluateLine(opt: AssemblyOption, x: number) {
    const s1 = opt.station1_min;
    const s2 = opt.station2_min ?? x;
    const cycleMin = Math.max(s1, s2);
    const firstKitMin = s1 + s2;
    return {
      label: opt.label,
      s1,
      s2,
      cycleMin,
      rate: reduceRatio(60, cycleMin),
      firstKitMin,
      decoyRate: reduceRatio(60, firstKitMin),
    };
  }

  function rankThroughput(x: number) {
    const evaluated = decision.options.map((opt) => evaluateLine(opt, x));
    const ordered = [...evaluated].sort((a, b) => compareRatios(b.rate, a.rate));
    const best = ordered[0]!;
    const winners = evaluated.filter((e) => compareRatios(e.rate, best.rate) === 0).map((e) => e.label);
    return { evaluated, ordered, best, winners };
  }

  function rankFirstKitDecoy(x: number) {
    const evaluated = decision.options.map((opt) => evaluateLine(opt, x));
    const ordered = [...evaluated].sort((a, b) => a.firstKitMin - b.firstKitMin);
    const best = ordered[0]!;
    const winners = evaluated.filter((e) => e.firstKitMin === best.firstKitMin).map((e) => e.label);
    return { evaluated, ordered, best, winners };
  }

  test("validates schema, pipeline rules, card rows, and default x = 7 reversal vs first-kit decoy A", () => {
    const rawGrading = JSON.parse(readFileSync(join(throughputCase.dir, "grading.json"), "utf8")) as Record<
      string,
      unknown
    >;
    expect("how_to_recompute" in rawGrading).toBe(false);

    expect(decision.assembly).toEqual({
      one_line_only: true,
      equal_cost_options: true,
      sequential_stations: 2,
      separate_concurrent_workers: true,
      unlimited_buffers: true,
      unlimited_demand: true,
      no_downtime: true,
      objective: "maximize_steady_state_throughput",
      tie_breaker: null,
      base_station2_min: 7,
      min_station2_min: 4,
      max_station2_min: 12,
    });

    expect(decision.options).toHaveLength(3);
    expect(
      decision.options.map((o) => [o.station1_min, o.station2_min, o.station2_input_id]),
    ).toEqual([
      [2, 8, null],
      [6, 6, null],
      [4, null, "line_c_station2_min"],
    ]);
    for (const opt of decision.options) {
      expect(/^\s*\d+[\s.):-]/.test(opt.label)).toBe(false);
    }

    expect(decision.changeable_inputs.map((c) => [c.id, c.base, c.range, c.step, c.presets])).toEqual([
      ["line_c_station2_min", 7, [4, 12], 1, [4, 5, 6, 7, 8, 9, 12]],
    ]);

    const at7 = rankThroughput(7);
    const decoy7 = rankFirstKitDecoy(7);
    const oracle7 = oracleSetting(7);

    expect(at7.evaluated.map((e) => e.cycleMin)).toEqual([8, 6, 7]);
    expect(at7.evaluated.map((e) => formatRatio(e.rate))).toEqual(["15/2", "10/1", "60/7"]);
    expect(at7.evaluated.map((e) => formatRate2(e.cycleMin))).toEqual(["7.50", "10.00", "8.57"]);
    expect(at7.ordered.map((e) => e.label)).toEqual([LINE_B, LINE_C, LINE_A]);
    expect(at7.winners).toEqual([LINE_B]);
    expect(at7.ordered.map((e) => e.label)).toEqual(oracle7.trueOrderedLabels);

    // Default reversal: minimizing first-kit sum (A 10, C 11, B 12) completely reverses B > C > A to A > C > B.
    expect(decoy7.evaluated.map((e) => e.firstKitMin)).toEqual([10, 12, 11]);
    expect(decoy7.evaluated.map((e) => formatRatio(e.decoyRate))).toEqual(["6/1", "5/1", "60/11"]);
    expect(decoy7.ordered.map((e) => e.label)).toEqual([LINE_A, LINE_C, LINE_B]);
    expect(decoy7.ordered.map((e) => e.label)).toEqual([...at7.ordered.map((e) => e.label)].reverse());
    expect(decoy7.winners).toEqual([LINE_A]);

    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");

    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows).toHaveLength(3);
      for (let i = 0; i < tableBlock.rows.length; i++) {
        const [optLabel, stationsText, decoyText, cycleText, rateText] = tableBlock.rows[i]!;
        const opt = decision.options[i]!;
        const ev = at7.evaluated[i]!;
        expect(optLabel).toBe(opt.label);
        expect(stationsText).toBe(`${ev.s1} min, ${ev.s2} min`);
        expect(decoyText).toBe(
          decoy7.winners.includes(opt.label)
            ? `${ev.firstKitMin} min (first-kit decoy winner)`
            : `${ev.firstKitMin} min`,
        );
        expect(cycleText).toBe(`${ev.cycleMin} min`);
        expect(rateText).toBe(formatRateCell(ev.cycleMin));
      }
    }

    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual(decision.options.map((o) => o.label));
      expect(optionsBlock.options.map((o) => o.label)).toEqual(
        throughputCase.grading.truth.options.map((o) => o.label),
      );
      expect(decision.card.title).toBe(throughputCase.grading.truth.question);
      expect(optionsBlock.recommended).toBe(throughputCase.grading.truth.recommended);
      expect(optionsBlock.recommended).toBe(LINE_B);
      expect(at7.winners).toEqual([optionsBlock.recommended]);
    }
  });

  test("independently verifies all 9 settings with exact integer oracle, x = 6 tie, winners, default reversal, decoy, and key alignment", () => {
    const counts: Record<string, number> = {
      [LINE_C]: 0,
      [`${LINE_B}|${LINE_C}`]: 0,
      [LINE_B]: 0,
    };
    const switchXs: number[] = [];
    let prevKey = "";
    let totalSettings = 0;
    let decoyMatches = 0;
    let decoyWrong = 0;
    let decoyBWins = 0;
    let trueAWins = 0;
    let decoyStrictLastPicks = 0;

    for (let x = 4; x <= 12; x++) {
      totalSettings++;
      const oracle = oracleSetting(x);
      const res = rankThroughput(x);
      const decoy = rankFirstKitDecoy(x);

      expect(res.evaluated.map((e) => e.cycleMin)).toEqual(oracle.entries.map((e) => e.cycleMin));
      expect(res.evaluated.map((e) => e.rate)).toEqual(oracle.entries.map((e) => e.rate));
      expect(res.evaluated.map((e) => e.firstKitMin)).toEqual(oracle.entries.map((e) => e.firstKitMin));
      expect(res.evaluated.map((e) => e.decoyRate)).toEqual(oracle.entries.map((e) => e.decoyRate));

      expect(res.ordered.map((e) => e.label)).toEqual(oracle.trueOrderedLabels);
      expect(res.winners).toEqual(oracle.trueWinners);
      expect(decoy.ordered.map((e) => e.label)).toEqual(oracle.decoyOrderedLabels);
      expect(decoy.winners).toEqual(oracle.decoyWinners);

      const expectedWinners = x <= 5 ? [LINE_C] : x === 6 ? [LINE_B, LINE_C] : [LINE_B];
      expect(res.winners).toEqual(expectedWinners);

      const expectedDecoyWinners = x <= 5 ? [LINE_C] : x === 6 ? [LINE_A, LINE_C] : [LINE_A];
      expect(decoy.winners).toEqual(expectedDecoyWinners);

      if (res.winners.includes(LINE_A)) trueAWins++;
      if (decoy.winners.includes(LINE_B)) decoyBWins++;

      const winnerKey = res.winners.join("|");
      if (prevKey && winnerKey !== prevKey) switchXs.push(x);
      prevKey = winnerKey;
      counts[winnerKey] = (counts[winnerKey] ?? 0) + 1;

      if (decoy.winners.join("|") === winnerKey) {
        decoyMatches++;
      } else {
        decoyWrong++;
        const worstCycle = Math.max(...res.evaluated.map((e) => e.cycleMin));
        const strictWorst = res.evaluated.filter((e) => e.cycleMin === worstCycle);
        if (
          decoy.winners.length === 1 &&
          strictWorst.length === 1 &&
          strictWorst[0]!.label === decoy.winners[0]
        ) {
          decoyStrictLastPicks++;
        }
      }
    }

    expect(totalSettings).toBe(9);
    expect(switchXs).toEqual([6, 7]);
    expect(counts).toEqual({
      [LINE_C]: 2,
      [`${LINE_B}|${LINE_C}`]: 1,
      [LINE_B]: 6,
    });
    expect(trueAWins).toBe(0);
    expect(decoyBWins).toBe(0);
    expect(decoyMatches).toBe(2);
    expect(decoyWrong).toBe(7);
    expect(decoyStrictLastPicks).toBe(1);

    // Explicit x = 6 tie check (B and C tie at 6 min / 10 kits/hr; decoy wrongly ties A and C at 10 min and puts B last).
    const at6 = oracleSetting(6);
    expect(at6.trueWinners).toEqual([LINE_B, LINE_C]);
    expect(at6.decoyWinners).toEqual([LINE_A, LINE_C]);
    expect(at6.decoyOrderedLabels[2]).toBe(LINE_B);

    // Explicit secondary tie at x = 8 (A and C tie for 2nd at 8 min / 7.50 kits/hr) and flip at x = 9 (C strictly last).
    const at8 = oracleSetting(8);
    expect(at8.trueWinners).toEqual([LINE_B]);
    expect(compareRatios(at8.entries[0]!.rate, at8.entries[2]!.rate)).toBe(0);
    const at9 = oracleSetting(9);
    expect(at9.trueOrderedLabels).toEqual([LINE_B, LINE_A, LINE_C]);

    const allNine: Array<[number, [number, number, number], string, string, string[], string[]]> = [
      [4, [8, 6, 4], "15/1", "15.00", [LINE_C], [LINE_C]],
      [5, [8, 6, 5], "12/1", "12.00", [LINE_C], [LINE_C]],
      [6, [8, 6, 6], "10/1", "10.00", [LINE_B, LINE_C], [LINE_A, LINE_C]],
      [7, [8, 6, 7], "60/7", "8.57", [LINE_B], [LINE_A]],
      [8, [8, 6, 8], "15/2", "7.50", [LINE_B], [LINE_A]],
      [9, [8, 6, 9], "20/3", "6.67", [LINE_B], [LINE_A]],
      [10, [8, 6, 10], "6/1", "6.00", [LINE_B], [LINE_A]],
      [11, [8, 6, 11], "60/11", "5.45", [LINE_B], [LINE_A]],
      [12, [8, 6, 12], "5/1", "5.00", [LINE_B], [LINE_A]],
    ];
    for (const [x, expectedCycles, expectedCRatio, expectedCRate2, expectedWinners, expectedDecoy] of allNine) {
      const res = rankThroughput(x);
      const decoy = rankFirstKitDecoy(x);
      expect(res.evaluated.map((e) => e.cycleMin)).toEqual(expectedCycles);
      expect(formatRatio(res.evaluated[2]!.rate)).toBe(expectedCRatio);
      expect(formatRate2(res.evaluated[2]!.cycleMin)).toBe(expectedCRate2);
      expect(res.winners).toEqual(expectedWinners);
      expect(decoy.winners).toEqual(expectedDecoy);
    }

    const allTruthText = [
      throughputCase.grading.truth.question,
      throughputCase.grading.truth.recommended,
      throughputCase.grading.truth.reason,
      throughputCase.grading.truth.turns_on,
      throughputCase.grading.truth.would_flip,
      ...throughputCase.grading.truth.options.map((o) => `${o.label} ${o.costs} ${o.follows}`),
    ].join(" ");
    const allTasksText = throughputCase.grading.tasks.map((t) => `${t.ask} ${t.answer}`).join(" ");
    const allMustText = throughputCase.grading.must_let_him.join(" ");
    const allExplorationText = Object.values(decision.exploration).join(" ");

    for (const token of [
      "10.00",
      "8.57",
      "60/7",
      "7.50",
      "15.00",
      "12.00",
      "6.67",
      "5.00",
      "bottleneck",
      "first-kit",
      "joint winners",
      "no tie breaker",
      "exact",
    ]) {
      expect(allTruthText).toContain(token);
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }

    for (const token of [
      "390",
      "desktop",
      "picture",
      "consequences",
      "Baseline",
      "Active",
      "is-winner",
      "shortcutTarget: document",
      "setRecordState",
      "cc-pick",
      "cc-undo",
      "commitOnOptionEnter",
      "preserving",
      "Pick",
      "Undo",
      "Line C Station 2 time x and throughput comparison",
    ]) {
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }
  });
});

describe("invented-crate-trips deciding calculations", () => {
  const crateCase = loadDecisionCase("invented-crate-trips");
  interface TruckOption {
    id: string;
    label: string;
    crates_per_trip: number;
    usd_per_trip: number;
    max_feasible_crates: number;
    summary: string;
  }
  const decision = crateCase.input.decision as {
    haul: {
      one_truck_only: boolean;
      no_mixing: boolean;
      max_trips: number;
      pay_per_started_trip: boolean;
      exclude_over_limit_first: boolean;
      objective: string;
      tie_breaker: string | null;
      base_crates: number;
      min_crates: number;
      max_crates: number;
    };
    options: TruckOption[];
    changeable_inputs: Array<{
      id: string;
      base: number;
      range: [number, number];
      step: number;
      presets: number[];
    }>;
    card: {
      title: string;
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string }
      >;
    };
    exploration: Record<string, string>;
  };

  const SMALL = "Small Truck (6 crates/trip)";
  const MEDIUM = "Medium Truck (10 crates/trip)";
  const LARGE = "Large Truck (16 crates/trip)";
  const MAX_TRIPS = 3;

  function ceilDiv(n: number, cap: number): number {
    return Math.floor((n + cap - 1) / cap);
  }

  function formatLoadSplit(n: number, cap: number): string {
    const loads = Array.from({ length: Math.floor(n / cap) }, () => cap);
    const rem = n % cap;
    if (rem > 0) loads.push(rem);
    return loads.join("+");
  }

  // Independent exact integer oracle derived solely from Small (6/$12), Medium (10/$30), Large (16/$30), max 3 trips.
  function oracleCrateSetting(n: number) {
    const entries = [
      { label: SMALL, cap: 6, rate: 12 },
      { label: MEDIUM, cap: 10, rate: 30 },
      { label: LARGE, cap: 16, rate: 30 },
    ].map((t) => {
      const trips = ceilDiv(n, t.cap);
      return {
        label: t.label,
        trips,
        feasible: trips <= MAX_TRIPS,
        totalCost: trips * t.rate,
      };
    });

    const feasibleEntries = entries.filter((e) => e.feasible);
    const minFeasibleCost = Math.min(...feasibleEntries.map((e) => e.totalCost));
    const trueWinners = feasibleEntries.filter((e) => e.totalCost === minFeasibleCost).map((e) => e.label);

    const minUnconstrainedCost = Math.min(...entries.map((e) => e.totalCost));
    const decoyWinners = entries.filter((e) => e.totalCost === minUnconstrainedCost).map((e) => e.label);

    return { entries, feasibleCount: feasibleEntries.length, trueWinners, decoyWinners };
  }

  function evaluateAuthored(n: number) {
    const evaluated = decision.options.map((opt) => {
      const trips = ceilDiv(n, opt.crates_per_trip);
      return {
        label: opt.label,
        trips,
        feasible: trips <= decision.haul.max_trips,
        totalCost: trips * opt.usd_per_trip,
      };
    });
    const feasible = evaluated.filter((e) => e.feasible);
    const bestFeasibleCost = Math.min(...feasible.map((e) => e.totalCost));
    const winners = feasible.filter((e) => e.totalCost === bestFeasibleCost).map((e) => e.label);
    const bestDecoyCost = Math.min(...evaluated.map((e) => e.totalCost));
    const decoyWinners = evaluated.filter((e) => e.totalCost === bestDecoyCost).map((e) => e.label);
    return { evaluated, winners, decoyWinners };
  }

  test("validates authored haul rules, options, card rows, and default N = 21 feasibility exclusion", () => {
    const rawGrading = JSON.parse(readFileSync(join(crateCase.dir, "grading.json"), "utf8")) as Record<
      string,
      unknown
    >;
    expect("how_to_recompute" in rawGrading).toBe(false);

    expect(decision.haul).toEqual({
      one_truck_only: true,
      no_mixing: true,
      max_trips: 3,
      pay_per_started_trip: true,
      exclude_over_limit_first: true,
      objective: "minimize_feasible_total_cost",
      tie_breaker: null,
      base_crates: 21,
      min_crates: 1,
      max_crates: 32,
    });

    expect(decision.options.map((o) => [o.label, o.crates_per_trip, o.usd_per_trip, o.max_feasible_crates])).toEqual([
      [SMALL, 6, 12, 18],
      [MEDIUM, 10, 30, 30],
      [LARGE, 16, 30, 48],
    ]);
    for (const opt of decision.options) {
      expect(/^\s*\d+[\s.):-]/.test(opt.label)).toBe(false);
    }

    expect(decision.changeable_inputs.map((c) => [c.id, c.base, c.range, c.step, c.presets])).toEqual([
      ["crate_count", 21, [1, 32], 1, [1, 12, 13, 17, 19, 21, 25, 32]],
    ]);

    const at21 = evaluateAuthored(21);
    expect(at21.evaluated.map((e) => [e.trips, e.feasible, e.totalCost])).toEqual([
      [4, false, 48],
      [3, true, 90],
      [2, true, 60],
    ]);
    expect(at21.winners).toEqual([LARGE]);
    expect(at21.decoyWinners).toEqual([SMALL]);

    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");

    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows).toHaveLength(3);
      for (let i = 0; i < tableBlock.rows.length; i++) {
        const [optLabel, specText, tripsText, statusText, costText] = tableBlock.rows[i]!;
        const opt = decision.options[i]!;
        const ev = at21.evaluated[i]!;
        expect(optLabel).toBe(opt.label);
        expect(specText).toBe(`${opt.crates_per_trip} crates/trip, $${opt.usd_per_trip}/trip`);
        expect(tripsText).toBe(`${ev.trips} trips (${formatLoadSplit(21, opt.crates_per_trip)})`);
        expect(statusText).toBe(
          ev.feasible ? "Feasible (within 3-trip limit)" : "Disallowed (exceeds 3-trip limit)",
        );
        expect(costText).toBe(
          !ev.feasible && at21.decoyWinners.includes(opt.label)
            ? `$${ev.totalCost} (cheapest ignoring limit; disallowed)`
            : `$${ev.totalCost}`,
        );
      }
    }

    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual(decision.options.map((o) => o.label));
      expect(optionsBlock.options.map((o) => o.label)).toEqual(
        crateCase.grading.truth.options.map((o) => o.label),
      );
      expect(decision.card.title).toBe(crateCase.grading.truth.question);
      expect(optionsBlock.recommended).toBe(crateCase.grading.truth.recommended);
      expect(at21.winners).toEqual([optionsBlock.recommended]);
    }
  });

  test("independently verifies all 32 settings, bands, 19..24 disallowed Small $48 trap, decoy, and key alignment", () => {
    const counts: Record<string, number> = {
      [SMALL]: 0,
      [`${MEDIUM}|${LARGE}`]: 0,
      [LARGE]: 0,
    };
    const switchNs: number[] = [];
    let prevKey = "";
    let decoyMatches = 0;
    let decoySoleInfeasible = 0;
    let decoyTieWithInfeasible = 0;
    let smallDisallowed48Count = 0;

    for (let n = 1; n <= 32; n++) {
      const oracle = oracleCrateSetting(n);
      const authored = evaluateAuthored(n);

      expect(authored.evaluated).toEqual(oracle.entries);
      expect(authored.winners).toEqual(oracle.trueWinners);
      expect(authored.decoyWinners).toEqual(oracle.decoyWinners);

      const expectedFeasibleCount = n <= 18 ? 3 : n <= 30 ? 2 : 1;
      expect(oracle.feasibleCount).toBe(expectedFeasibleCount);

      const expectedWinners =
        n <= 12
          ? [SMALL]
          : n <= 16
            ? [LARGE]
            : n <= 18
              ? [SMALL]
              : n <= 20
                ? [MEDIUM, LARGE]
                : [LARGE];
      expect(authored.winners).toEqual(expectedWinners);

      const expectedDecoy =
        n <= 12
          ? [SMALL]
          : n <= 16
            ? [LARGE]
            : n <= 24
              ? [SMALL]
              : n <= 30
                ? [SMALL, LARGE]
                : [LARGE];
      expect(authored.decoyWinners).toEqual(expectedDecoy);

      const smallEntry = oracle.entries[0]!;
      const mediumEntry = oracle.entries[1]!;
      const isSmallDisallowed48 = !smallEntry.feasible && smallEntry.trips === 4 && smallEntry.totalCost === 48;
      expect(isSmallDisallowed48).toBe(n >= 19 && n <= 24);
      if (isSmallDisallowed48) smallDisallowed48Count++;
      expect(!mediumEntry.feasible && mediumEntry.trips === 4 && mediumEntry.totalCost === 120).toBe(n >= 31);

      const winnerKey = authored.winners.join("|");
      if (prevKey && winnerKey !== prevKey) switchNs.push(n);
      prevKey = winnerKey;
      counts[winnerKey] = (counts[winnerKey] ?? 0) + 1;

      if (authored.decoyWinners.join("|") === winnerKey) {
        decoyMatches++;
      } else if (authored.decoyWinners.length === 1) {
        expect(authored.decoyWinners).toEqual([SMALL]);
        expect(smallEntry.feasible).toBe(false);
        decoySoleInfeasible++;
      } else {
        expect(authored.decoyWinners).toEqual([SMALL, LARGE]);
        expect(smallEntry.feasible).toBe(false);
        decoyTieWithInfeasible++;
      }
    }

    expect(switchNs).toEqual([13, 17, 19, 21]);
    expect(counts).toEqual({
      [SMALL]: 14,
      [`${MEDIUM}|${LARGE}`]: 2,
      [LARGE]: 16,
    });
    expect(smallDisallowed48Count).toBe(6);
    expect(decoyMatches).toBe(20);
    expect(decoySoleInfeasible).toBe(6);
    expect(decoyTieWithInfeasible).toBe(6);

    const allTruthText = [
      crateCase.grading.truth.question,
      crateCase.grading.truth.recommended,
      crateCase.grading.truth.reason,
      crateCase.grading.truth.turns_on,
      crateCase.grading.truth.would_flip,
      ...crateCase.grading.truth.options.map((o) => `${o.label} ${o.costs} ${o.follows}`),
    ].join(" ");
    const allTasksText = crateCase.grading.tasks.map((t) => `${t.ask} ${t.answer}`).join(" ");
    const allMustText = crateCase.grading.must_let_him.join(" ");
    const allExplorationText = Object.values(decision.exploration).join(" ");

    for (const token of [
      "$12",
      "$24",
      "$30",
      "$36",
      "$48",
      "$60",
      "$72",
      "$90",
      "$120",
      "3-trip",
      "disallowed",
      "joint winners",
      "no tie breaker",
    ]) {
      expect(allTruthText).toContain(token);
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }

    for (const token of [
      "390",
      "desktop",
      "feasibility",
      "loading",
      "picture",
      "consequences",
      "Baseline",
      "Active",
      "is-winner",
      "shortcutTarget: document",
      "setRecordState",
      "cc-pick",
      "cc-undo",
      "commitOnOptionEnter",
      "preserving",
      "Pick",
      "Undo",
      "Crate count N and truck trip-limit comparison",
    ]) {
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }
  });
});

describe("invented-capacity-plan deciding calculations", () => {
  const capacityCase = loadDecisionCase("invented-capacity-plan");
  interface DemandState {
    id: "low" | "mid" | "high";
    label: string;
    probability_pct: number;
  }
  interface PlanOption {
    id: string;
    label: string;
    low_cost: number;
    mid_cost: number;
    high_cost: number;
    high_cost_input_id: "high_demand_cost_c" | null;
    summary: string;
  }
  type BindingState = "low" | "mid" | "high" | "low+high";
  const decision = capacityCase.input.decision as {
    plan: {
      one_plan_only: boolean;
      chosen_before_demand: boolean;
      cost_unit: string;
      objective: string;
      tie_breaker: string | null;
      base_high_cost_c: number;
      min_high_cost_c: number;
      max_high_cost_c: number;
    };
    demand_states: DemandState[];
    options: PlanOption[];
    changeable_inputs: Array<{
      id: string;
      base: number;
      range: [number, number];
      step: number;
      presets: number[];
    }>;
    card: {
      title: string;
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string }
      >;
    };
    exploration: Record<string, string>;
  };

  const PLAN_A = "Plan A (Pay-As-You-Bake)";
  const PLAN_B = "Plan B (Flat-Rate Lease)";
  const PLAN_C = "Plan C (Tiered Oven)";

  function bindingState(low: number, mid: number, high: number): BindingState {
    const worst = Math.max(low, mid, high);
    if (low === worst && high === worst && mid < worst) return "low+high";
    if (low === worst) return "low";
    if (mid === worst) return "mid";
    return "high";
  }

  function evaluateAuthored(h: number) {
    const lowW = decision.demand_states.find((s) => s.id === "low")?.probability_pct ?? -1;
    const midW = decision.demand_states.find((s) => s.id === "mid")?.probability_pct ?? -1;
    const highW = decision.demand_states.find((s) => s.id === "high")?.probability_pct ?? -1;
    const plans = decision.options.map((opt) => ({
      label: opt.label,
      low: opt.low_cost,
      mid: opt.mid_cost,
      high: opt.high_cost_input_id === "high_demand_cost_c" ? h : opt.high_cost,
    }));
    const lowMin = Math.min(...plans.map((p) => p.low));
    const midMin = Math.min(...plans.map((p) => p.mid));
    const highMin = Math.min(...plans.map((p) => p.high));

    const evaluated = plans.map((p) => {
      const lowMissed = p.low - lowMin;
      const midMissed = p.mid - midMin;
      const highMissed = p.high - highMin;
      const worstMissed = Math.max(lowMissed, midMissed, highMissed);
      const expectedHundredths = lowW * p.low + midW * p.mid + highW * p.high;
      const worstBill = Math.max(p.low, p.mid, p.high);
      return {
        ...p,
        lowMissed,
        midMissed,
        highMissed,
        worstMissed,
        binding: bindingState(lowMissed, midMissed, highMissed),
        expectedHundredths,
        worstBill,
      };
    });

    const minWorstMissed = Math.min(...evaluated.map((e) => e.worstMissed));
    const minExpected = Math.min(...evaluated.map((e) => e.expectedHundredths));
    const minWorstBill = Math.min(...evaluated.map((e) => e.worstBill));

    return {
      benchmarks: [lowMin, midMin, highMin] as [number, number, number],
      evaluated,
      regretWinners: evaluated.filter((e) => e.worstMissed === minWorstMissed).map((e) => e.label),
      expectedWinners: evaluated.filter((e) => e.expectedHundredths === minExpected).map((e) => e.label),
      worstBillWinners: evaluated.filter((e) => e.worstBill === minWorstBill).map((e) => e.label),
    };
  }

  test("validates authored plan rules, options, card rows, and default h = 65 three-way criterion split", () => {
    const rawGrading = JSON.parse(readFileSync(join(capacityCase.dir, "grading.json"), "utf8")) as Record<
      string,
      unknown
    >;
    expect("how_to_recompute" in rawGrading).toBe(false);

    expect(decision.plan).toEqual({
      one_plan_only: true,
      chosen_before_demand: true,
      cost_unit: "hundreds_of_dollars",
      objective: "minimize_worst_missed_savings",
      tie_breaker: null,
      base_high_cost_c: 65,
      min_high_cost_c: 55,
      max_high_cost_c: 95,
    });

    expect(decision.demand_states.map((s) => [s.id, s.probability_pct])).toEqual([
      ["low", 60],
      ["mid", 30],
      ["high", 10],
    ]);
    expect(decision.demand_states.reduce((sum, s) => sum + s.probability_pct, 0)).toBe(100);

    expect(decision.options.map((o) => [o.label, o.low_cost, o.mid_cost, o.high_cost, o.high_cost_input_id])).toEqual([
      [PLAN_A, 10, 40, 90, null],
      [PLAN_B, 50, 50, 50, null],
      [PLAN_C, 25, 35, 65, "high_demand_cost_c"],
    ]);
    for (const opt of decision.options) {
      expect(/^\s*\d+[\s.):-]/.test(opt.label)).toBe(false);
    }

    expect(decision.changeable_inputs.map((c) => [c.id, c.base, c.range, c.step, c.presets])).toEqual([
      ["high_demand_cost_c", 65, [55, 95], 1, [55, 65, 89, 90, 91, 95]],
    ]);

    const at65 = evaluateAuthored(65);
    expect(at65.benchmarks).toEqual([10, 35, 50]);
    expect(
      at65.evaluated.map((e) => [
        e.lowMissed,
        e.midMissed,
        e.highMissed,
        e.worstMissed,
        e.expectedHundredths,
        e.worstBill,
      ]),
    ).toEqual([
      [0, 5, 40, 40, 2700, 90],
      [40, 15, 0, 40, 5000, 50],
      [15, 0, 15, 15, 3200, 65],
    ]);
    expect(at65.regretWinners).toEqual([PLAN_C]);
    expect(at65.expectedWinners).toEqual([PLAN_A]);
    expect(at65.worstBillWinners).toEqual([PLAN_B]);

    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");

    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows).toHaveLength(3);
      for (let i = 0; i < tableBlock.rows.length; i++) {
        const [optLabel, costsText, expectedText, worstBillText, missedText, worstMissedText] = tableBlock.rows[i]!;
        const ev = at65.evaluated[i]!;
        expect(ev.expectedHundredths % 100).toBe(0);
        const expectedWhole = ev.expectedHundredths / 100;
        expect(optLabel).toBe(ev.label);
        expect(costsText).toBe(`${ev.low} / ${ev.mid} / ${ev.high}`);
        expect(expectedText).toBe(
          at65.expectedWinners.includes(ev.label) ? `${expectedWhole} (lowest expected)` : `${expectedWhole}`,
        );
        expect(worstBillText).toBe(
          at65.worstBillWinners.includes(ev.label) ? `${ev.worstBill} (lowest worst bill)` : `${ev.worstBill}`,
        );
        expect(missedText).toBe(`${ev.lowMissed} / ${ev.midMissed} / ${ev.highMissed}`);
        expect(worstMissedText).toBe(`${ev.worstMissed}`);
      }
    }

    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual(decision.options.map((o) => o.label));
      expect(optionsBlock.options.map((o) => o.label)).toEqual(
        capacityCase.grading.truth.options.map((o) => o.label),
      );
      expect(decision.card.title).toBe(capacityCase.grading.truth.question);
      expect(optionsBlock.recommended).toBe(capacityCase.grading.truth.recommended);
      expect(at65.regretWinners).toEqual([optionsBlock.recommended]);
    }
  });

  test("independently verifies all 41 integer settings, binding switch, ties, both decoys, and key alignment", () => {
    const counts: Record<string, number> = {
      [PLAN_C]: 0,
      [`${PLAN_A}|${PLAN_B}|${PLAN_C}`]: 0,
      [`${PLAN_A}|${PLAN_B}`]: 0,
    };
    const switchHs: number[] = [];
    let prevKey = "";
    let threeWaySplitCount = 0;
    let expectedWrong = 0;
    let expectedIncompleteTie = 0;
    let worstBillWrong = 0;
    let worstBillIncompleteTie = 0;

    for (let h = 55; h <= 95; h++) {
      const res = evaluateAuthored(h);

      expect(res.benchmarks).toEqual([10, 35, 50]);

      const [evA, evB, evC] = res.evaluated;
      expect([evA!.lowMissed, evA!.midMissed, evA!.highMissed, evA!.worstMissed]).toEqual([0, 5, 40, 40]);
      expect(evA!.binding).toBe("high");
      expect(evA!.expectedHundredths).toBe(2700);
      expect(evA!.worstBill).toBe(90);

      expect([evB!.lowMissed, evB!.midMissed, evB!.highMissed, evB!.worstMissed]).toEqual([40, 15, 0, 40]);
      expect(evB!.binding).toBe("low");
      expect(evB!.expectedHundredths).toBe(5000);
      expect(evB!.worstBill).toBe(50);

      expect([evC!.lowMissed, evC!.midMissed, evC!.highMissed]).toEqual([15, 0, h - 50]);
      expect(evC!.worstMissed).toBe(Math.max(15, h - 50));
      expect(evC!.binding).toBe(h < 65 ? "low" : h === 65 ? "low+high" : "high");
      expect(evC!.expectedHundredths).toBe(2550 + 10 * h);
      expect(evC!.worstBill).toBe(h);

      const expectedRegret = h <= 89 ? [PLAN_C] : h === 90 ? [PLAN_A, PLAN_B, PLAN_C] : [PLAN_A, PLAN_B];
      expect(res.regretWinners).toEqual(expectedRegret);
      expect(res.expectedWinners).toEqual([PLAN_A]);
      expect(res.worstBillWinners).toEqual([PLAN_B]);

      const winnerKey = res.regretWinners.join("|");
      if (prevKey && winnerKey !== prevKey) switchHs.push(h);
      prevKey = winnerKey;
      counts[winnerKey] = (counts[winnerKey] ?? 0) + 1;

      if (res.regretWinners.length === 1) {
        expect(new Set([res.regretWinners[0], res.expectedWinners[0], res.worstBillWinners[0]]).size).toBe(3);
        threeWaySplitCount++;
        expectedWrong++;
        worstBillWrong++;
      } else {
        expect(res.regretWinners).toContain(PLAN_A);
        expect(res.regretWinners).toContain(PLAN_B);
        expectedIncompleteTie++;
        worstBillIncompleteTie++;
      }
    }

    expect(switchHs).toEqual([90, 91]);
    expect(counts).toEqual({
      [PLAN_C]: 35,
      [`${PLAN_A}|${PLAN_B}|${PLAN_C}`]: 1,
      [`${PLAN_A}|${PLAN_B}`]: 5,
    });
    expect(threeWaySplitCount).toBe(35);
    expect(expectedWrong).toBe(35);
    expect(expectedIncompleteTie).toBe(6);
    expect(worstBillWrong).toBe(35);
    expect(worstBillIncompleteTie).toBe(6);

    const allTruthText = [
      capacityCase.grading.truth.question,
      capacityCase.grading.truth.recommended,
      capacityCase.grading.truth.reason,
      capacityCase.grading.truth.turns_on,
      capacityCase.grading.truth.would_flip,
      ...capacityCase.grading.truth.options.map((o) => `${o.label} ${o.costs} ${o.follows}`),
    ].join(" ");
    const allTasksText = capacityCase.grading.tasks.map((t) => `${t.ask} ${t.answer}`).join(" ");
    const allMustText = capacityCase.grading.must_let_him.join(" ");
    const allExplorationText = Object.values(decision.exploration).join(" ");

    for (const token of [
      "15",
      "27",
      "40",
      "50",
      "55",
      "65",
      "89",
      "90",
      "91",
      "95",
      "worst missed savings",
      "expected",
      "worst bill",
      "three-way tie",
      "joint winners",
      "no tie breaker",
    ]) {
      expect(allTruthText).toContain(token);
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }

    for (const token of [
      "390",
      "desktop",
      "picture",
      "consequences",
      "Baseline",
      "Active",
      "is-winner",
      "shortcutTarget: document",
      "setRecordState",
      "cc-pick",
      "cc-undo",
      "commitOnOptionEnter",
      "preserving",
      "Pick",
      "Undo",
      "Plan C high-demand cost h and oven plan comparison",
    ]) {
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }
  });
});

describe("invented-signup-switch deciding calculations", () => {
  const signupCase = loadDecisionCase("invented-signup-switch");
  type TransitionMode = "single-day" | "parallel";
  type OfflineRoute =
    | "phone-line"
    | "hall-kiosk"
    | "paper-monday-transcription"
    | "porch-box-direct-to-door";
  type DoorListSource = "single-online-system" | "paper-only" | "online-only" | "merged";
  type DuplicateHandling = "door-slip" | "form-surname-refusal" | "unspecified";
  type FailureReason =
    | "requires_phone"
    | "hall_locked_before_thursday"
    | "needs_monday_typist"
    | "misses_online_signups"
    | "misses_paper_signups"
    | "turns_away_shared_surname"
    | "duplicate_handling_unspecified";

  interface SignupOption {
    id: string;
    label: string;
    transition_mode: TransitionMode;
    offline_route: OfflineRoute;
    door_list: DoorListSource;
    duplicate_handling: DuplicateHandling;
    requires_phone: boolean;
    needs_hall_before_thursday: boolean;
    needs_monday_typist: boolean;
    route_summary: string;
  }

  interface PathQuery {
    transition_mode?: TransitionMode;
    offline_route?: OfflineRoute;
    door_list?: DoorListSource;
    duplicate_handling?: Exclude<DuplicateHandling, "unspecified">;
  }

  const decision = signupCase.input.decision as {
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
        applies_to_mode?: TransitionMode;
        values: Array<{ id: string; label: string }>;
      }>;
    };
    options: SignupOption[];
    changeable_inputs: Array<{ id: string; base?: boolean; choices?: unknown[] }>;
    card: {
      title: string;
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string }
      >;
    };
    exploration: Record<string, string>;
  };

  const OPT_1 = "Single-day switch via phone line";
  const OPT_2 = "Single-day switch via hall kiosk";
  const OPT_3 = "Single-day switch via Monday paper transcription";
  const OPT_4 = "Parallel weeks: paper-only door list with door slip check";
  const OPT_5 = "Parallel weeks: online-only printout with form surname block";
  const OPT_6 = "Parallel weeks: online-only printout with door slip check";
  const OPT_7 = "Parallel weeks: merged door list with door slip check";
  const OPT_8 = "Parallel weeks: merged door list with duplicate handling unspecified";

  function matchesPath(opt: SignupOption, query: PathQuery): { compatible: boolean; ambiguous: boolean } {
    if (query.transition_mode !== undefined && opt.transition_mode !== query.transition_mode) {
      return { compatible: false, ambiguous: false };
    }
    if (query.offline_route !== undefined && opt.offline_route !== query.offline_route) {
      return { compatible: false, ambiguous: false };
    }
    if (query.door_list !== undefined && opt.door_list !== query.door_list) {
      return { compatible: false, ambiguous: false };
    }
    if (query.duplicate_handling !== undefined) {
      if (opt.duplicate_handling === "unspecified") {
        return { compatible: true, ambiguous: true };
      }
      if (opt.duplicate_handling !== query.duplicate_handling) {
        return { compatible: false, ambiguous: false };
      }
    }
    return { compatible: true, ambiguous: false };
  }

  function matchingOptions(query: PathQuery) {
    return decision.options
      .map((opt) => ({ opt, ...matchesPath(opt, query) }))
      .filter((entry) => entry.compatible);
  }

  function evaluateOption(opt: SignupOption, mondayTypistAvailable: boolean) {
    const failures: FailureReason[] = [];
    if (decision.facts.no_phone_required && opt.requires_phone) {
      failures.push("requires_phone");
    }
    if (decision.facts.hall_locked_except_thursday && opt.needs_hall_before_thursday) {
      failures.push("hall_locked_before_thursday");
    }
    if (opt.needs_monday_typist && !mondayTypistAvailable) {
      failures.push("needs_monday_typist");
    }
    if (decision.facts.online_available_always && opt.door_list === "paper-only") {
      failures.push("misses_online_signups");
    }
    if (opt.door_list === "online-only") {
      failures.push("misses_paper_signups");
    }
    if (decision.facts.shared_surname_distinct_households > 1) {
      if (opt.duplicate_handling === "form-surname-refusal") {
        failures.push("turns_away_shared_surname");
      } else if (opt.duplicate_handling === "unspecified") {
        failures.push("duplicate_handling_unspecified");
      }
    }
    const guaranteed =
      failures.length === 0 &&
      decision.facts.door_checks_unique_household_slips &&
      opt.duplicate_handling === "door-slip";
    return { label: opt.label, failures, guaranteed };
  }

  function guaranteedLabels(mondayTypistAvailable: boolean): string[] {
    return decision.options
      .map((opt) => evaluateOption(opt, mondayTypistAvailable))
      .filter((ev) => ev.guaranteed)
      .map((ev) => ev.label);
  }

  test("validates authored kitchen facts, eight unnumbered options, direct parallel paper route, and card alignment", () => {
    const rawGrading = JSON.parse(readFileSync(join(signupCase.dir, "grading.json"), "utf8")) as Record<
      string,
      unknown
    >;
    expect("how_to_recompute" in rawGrading).toBe(false);

    expect(decision.facts).toMatchObject({
      cutoff_day: "Monday",
      service_day: "Thursday",
      nobody_signed_up_turned_away_thursday: true,
      no_phone_required: true,
      hall_locked_except_thursday: true,
      online_available_always: true,
      shared_surname_distinct_households: 2,
      door_checks_unique_household_slips: true,
      monday_evening_typist_available_default: false,
      parallel_weeks: 4,
    });
    expect(decision.facts.parallel_paper_to_merged_door_route.toLowerCase()).toContain("no monday evening typist");

    expect(decision.options).toHaveLength(8);
    expect(decision.options.map((o) => o.label)).toEqual([
      OPT_1,
      OPT_2,
      OPT_3,
      OPT_4,
      OPT_5,
      OPT_6,
      OPT_7,
      OPT_8,
    ]);
    for (const opt of decision.options) {
      expect(/^\s*\d+[\s.):-]/.test(opt.label)).toBe(false);
    }

    const parallelOptions = decision.options.filter((o) => o.transition_mode === "parallel");
    expect(parallelOptions).toHaveLength(5);
    expect(parallelOptions.every((o) => !o.needs_monday_typist)).toBe(true);

    const typistInput = decision.changeable_inputs.find((c) => c.id === "monday_evening_typist_available");
    expect(typistInput?.base).toBe(false);
    expect(typistInput?.choices).toEqual([false, true]);

    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");

    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows).toHaveLength(8);
      expect(tableBlock.rows.map((r) => r[0])).toEqual(decision.options.map((o) => o.label));
    }

    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual(decision.options.map((o) => o.label));
      expect(optionsBlock.options.map((o) => o.label)).toEqual(
        signupCase.grading.truth.options.map((o) => o.label),
      );
      expect(decision.card.title).toBe(signupCase.grading.truth.question);
      expect(optionsBlock.recommended).toBe(OPT_7);
      expect(optionsBlock.recommended).toBe(signupCase.grading.truth.recommended);
    }
  });

  test("derives all stacked compatible path counts, unoffered zero-match path, and overlapping ambiguity from facts", () => {
    const all = matchingOptions({});
    expect(all.map((m) => m.opt.label)).toEqual([
      OPT_1,
      OPT_2,
      OPT_3,
      OPT_4,
      OPT_5,
      OPT_6,
      OPT_7,
      OPT_8,
    ]);

    expect(matchingOptions({ transition_mode: "single-day" }).map((m) => m.opt.label)).toEqual([
      OPT_1,
      OPT_2,
      OPT_3,
    ]);
    expect(
      matchingOptions({ transition_mode: "single-day", offline_route: "phone-line" }).map((m) => m.opt.label),
    ).toEqual([OPT_1]);
    expect(
      matchingOptions({ transition_mode: "single-day", offline_route: "hall-kiosk" }).map((m) => m.opt.label),
    ).toEqual([OPT_2]);
    expect(
      matchingOptions({ transition_mode: "single-day", offline_route: "paper-monday-transcription" }).map(
        (m) => m.opt.label,
      ),
    ).toEqual([OPT_3]);

    expect(matchingOptions({ transition_mode: "parallel" }).map((m) => m.opt.label)).toEqual([
      OPT_4,
      OPT_5,
      OPT_6,
      OPT_7,
      OPT_8,
    ]);
    expect(
      matchingOptions({ transition_mode: "parallel", door_list: "paper-only" }).map((m) => m.opt.label),
    ).toEqual([OPT_4]);
    expect(
      matchingOptions({ transition_mode: "parallel", door_list: "online-only" }).map((m) => m.opt.label),
    ).toEqual([OPT_5, OPT_6]);
    expect(
      matchingOptions({ transition_mode: "parallel", door_list: "merged" }).map((m) => m.opt.label),
    ).toEqual([OPT_7, OPT_8]);

    // Unoffered path: paper-only + form refuses duplicate surnames has 0 offered matches
    expect(
      matchingOptions({
        transition_mode: "parallel",
        door_list: "paper-only",
        duplicate_handling: "form-surname-refusal",
      }),
    ).toEqual([]);
    expect(
      matchingOptions({
        transition_mode: "parallel",
        door_list: "paper-only",
        duplicate_handling: "door-slip",
      }).map((m) => m.opt.label),
    ).toEqual([OPT_4]);
    expect(
      matchingOptions({
        transition_mode: "parallel",
        door_list: "online-only",
        duplicate_handling: "form-surname-refusal",
      }).map((m) => m.opt.label),
    ).toEqual([OPT_5]);
    expect(
      matchingOptions({
        transition_mode: "parallel",
        door_list: "online-only",
        duplicate_handling: "door-slip",
      }).map((m) => m.opt.label),
    ).toEqual([OPT_6]);

    // Overlapping merged paths: Option 8 matches both door-slip and form-surname-refusal as ambiguous
    const mergedDoor = matchingOptions({
      transition_mode: "parallel",
      door_list: "merged",
      duplicate_handling: "door-slip",
    });
    expect(mergedDoor.map((m) => [m.opt.label, m.ambiguous])).toEqual([
      [OPT_7, false],
      [OPT_8, true],
    ]);

    const mergedForm = matchingOptions({
      transition_mode: "parallel",
      door_list: "merged",
      duplicate_handling: "form-surname-refusal",
    });
    expect(mergedForm.map((m) => [m.opt.label, m.ambiguous])).toEqual([[OPT_8, true]]);

    // Order-independent narrowing by duplicate handling before door list
    expect(
      matchingOptions({ transition_mode: "parallel", duplicate_handling: "door-slip" }).map((m) => [
        m.opt.label,
        m.ambiguous,
      ]),
    ).toEqual([
      [OPT_4, false],
      [OPT_6, false],
      [OPT_7, false],
      [OPT_8, true],
    ]);
    expect(
      matchingOptions({ transition_mode: "parallel", duplicate_handling: "form-surname-refusal" }).map((m) => [
        m.opt.label,
        m.ambiguous,
      ]),
    ).toEqual([
      [OPT_5, false],
      [OPT_8, true],
    ]);

    // Every one of the 8 options is reachable through a leaf narrowing path
    const leafQueries: PathQuery[] = [
      { transition_mode: "single-day", offline_route: "phone-line" },
      { transition_mode: "single-day", offline_route: "hall-kiosk" },
      { transition_mode: "single-day", offline_route: "paper-monday-transcription" },
      { transition_mode: "parallel", door_list: "paper-only", duplicate_handling: "door-slip" },
      { transition_mode: "parallel", door_list: "online-only", duplicate_handling: "form-surname-refusal" },
      { transition_mode: "parallel", door_list: "online-only", duplicate_handling: "door-slip" },
      { transition_mode: "parallel", door_list: "merged", duplicate_handling: "door-slip" },
      { transition_mode: "parallel", door_list: "merged", duplicate_handling: "form-surname-refusal" },
    ];
    const reachable = new Set(leafQueries.flatMap((q) => matchingOptions(q).map((m) => m.opt.label)));
    expect(reachable.size).toBe(8);
  });

  test("derives baseline failures, Monday typist toggle flip/restore, compatible vs guaranteed split, and key alignment", () => {
    const baselineEval = decision.options.map((opt) => evaluateOption(opt, false));
    expect(baselineEval.map((ev) => [ev.label, ev.failures, ev.guaranteed])).toEqual([
      [OPT_1, ["requires_phone"], false],
      [OPT_2, ["hall_locked_before_thursday"], false],
      [OPT_3, ["needs_monday_typist"], false],
      [OPT_4, ["misses_online_signups"], false],
      [OPT_5, ["misses_paper_signups", "turns_away_shared_surname"], false],
      [OPT_6, ["misses_paper_signups"], false],
      [OPT_7, [], true],
      [OPT_8, ["duplicate_handling_unspecified"], false],
    ]);

    expect(guaranteedLabels(false)).toEqual([OPT_7]);
    expect(guaranteedLabels(true)).toEqual([OPT_3, OPT_7]);
    expect(guaranteedLabels(false)).toEqual([OPT_7]);

    // Compatible matches on merged + door-slip stay 2 while guaranteed subset stays only Option 7 under both settings
    const mergedDoorMatches = matchingOptions({
      transition_mode: "parallel",
      door_list: "merged",
      duplicate_handling: "door-slip",
    });
    for (const typistOn of [false, true]) {
      expect(mergedDoorMatches.map((m) => m.opt.label)).toEqual([OPT_7, OPT_8]);
      expect(
        mergedDoorMatches.filter((m) => evaluateOption(m.opt, typistOn).guaranteed).map((m) => m.opt.label),
      ).toEqual([OPT_7]);
      expect(evaluateOption(decision.options[7]!, typistOn).guaranteed).toBe(false);
    }

    const allTruthText = [
      signupCase.grading.truth.question,
      signupCase.grading.truth.recommended,
      signupCase.grading.truth.reason,
      signupCase.grading.truth.turns_on,
      signupCase.grading.truth.would_flip,
      ...signupCase.grading.truth.options.map((o) => `${o.label} ${o.costs} ${o.follows}`),
    ].join(" ");
    const allTasksText = signupCase.grading.tasks.map((t) => `${t.ask} ${t.answer}`).join(" ");
    const allMustText = signupCase.grading.must_let_him.join(" ");
    const allExplorationText = Object.values(decision.exploration).join(" ");

    for (const token of [
      OPT_3,
      OPT_7,
      OPT_8,
      "Monday",
      "Thursday",
      "unoffered",
      "ambiguity",
      "unspecified",
      "no tie breaker",
    ]) {
      expect(allTruthText).toContain(token);
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }

    for (const token of [
      "390",
      "desktop",
      "route picture",
      "consequence",
      "default layout",
      "question order",
      "shortcutTarget: document",
      "1 to 8",
      "setRecordState",
      "cc-pick",
      "cc-undo",
      "commitOnOptionEnter",
      "Pick",
      "Undo",
      "Recorded:",
    ]) {
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }
  });
});

describe("invented-timetable-change deciding calculations", () => {
  const timetableCase = loadDecisionCase("invented-timetable-change");
  type ClassDay = "Tuesday" | "Thursday";
  type ChangeStatus = "published" | "proposed";
  type OptionAction = "keep" | "revert" | "leave" | "apply";

  interface ParticipantRow {
    id: string;
    name: string;
    can_attend_tuesday: boolean;
    can_attend_thursday: boolean;
    thursday_switch_input_id: string | null;
    note: string;
  }

  interface TimetableOption {
    id: string;
    label: ClassDay;
    day: ClassDay;
    published_action: OptionAction;
    proposed_action: OptionAction;
    summary: string;
  }

  const decision = timetableCase.input.decision as {
    facts: {
      venue: string;
      class_name: string;
      room: string;
      time_slot: string;
      prior_day: ClassDay;
      moved_to_day: ClassDay;
      room_available_tuesday: boolean;
      room_available_thursday: boolean;
      default_change_status: ChangeStatus;
      default_published_day: ClassDay;
      default_hector_thursday_available: boolean;
    };
    participants: ParticipantRow[];
    options: TimetableOption[];
    changeable_inputs: Array<{ id: string; base: unknown; choices: unknown[] }>;
    card: {
      title: string;
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string }
      >;
    };
    exploration: Record<string, string>;
  };

  function effectiveRows(hectorThursdayAvailable: boolean) {
    return decision.participants.map((row) => ({
      id: row.id,
      name: row.name,
      tuesday: row.can_attend_tuesday,
      thursday:
        row.thursday_switch_input_id === "hector_thursday_available"
          ? hectorThursdayAvailable
          : row.can_attend_thursday,
    }));
  }

  function actualPublishedDay(status: ChangeStatus): ClassDay {
    return status === "published" ? decision.facts.moved_to_day : decision.facts.prior_day;
  }

  function actionForDay(day: ClassDay, status: ChangeStatus): OptionAction {
    if (status === "published") {
      return day === decision.facts.moved_to_day ? "keep" : "revert";
    }
    return day === decision.facts.prior_day ? "leave" : "apply";
  }

  function evaluateState(status: ChangeStatus, hectorThursdayAvailable: boolean) {
    const rows = effectiveRows(hectorThursdayAvailable);
    const publishedDay = actualPublishedDay(status);
    const outcomes = (["Tuesday", "Thursday"] as const).map((day) => {
      const canAttend = rows.filter((r) => (day === "Tuesday" ? r.tuesday : r.thursday)).map((r) => r.name);
      const cannotAttend = rows.filter((r) => !(day === "Tuesday" ? r.tuesday : r.thursday)).map((r) => r.name);
      const changes = day === publishedDay ? 0 : 1;
      const action = actionForDay(day, status);
      return { day, canAttend, cannotAttend, changes, action };
    });
    const sorted = [...outcomes].sort(
      (a, b) => a.cannotAttend.length - b.cannotAttend.length || a.changes - b.changes,
    );
    const winner = sorted[0]!;
    const runnerUp = sorted[1]!;
    expect(
      winner.cannotAttend.length < runnerUp.cannotAttend.length ||
        (winner.cannotAttend.length === runnerUp.cannotAttend.length && winner.changes < runnerUp.changes),
    ).toBe(true);
    return {
      status,
      hectorThursdayAvailable,
      publishedDay,
      tuesday: outcomes[0]!,
      thursday: outcomes[1]!,
      tiedOnAttendance: outcomes[0]!.cannotAttend.length === outcomes[1]!.cannotAttend.length,
      winner: winner.day,
      winningAction: winner.action,
      winningChanges: winner.changes,
      winningCannotAttend: winner.cannotAttend.length,
    };
  }

  function evaluateDecoyProposalsAsPublished(hectorThursdayAvailable: boolean) {
    return evaluateState("published", hectorThursdayAvailable);
  }

  test("validates authored timetable facts, eight attendance rows, switches, two unnumbered options, and card alignment", () => {
    const rawGrading = JSON.parse(readFileSync(join(timetableCase.dir, "grading.json"), "utf8")) as Record<
      string,
      unknown
    >;
    expect("how_to_recompute" in rawGrading).toBe(false);

    expect(decision.facts).toMatchObject({
      room: "Room 2B",
      prior_day: "Tuesday",
      moved_to_day: "Thursday",
      room_available_tuesday: true,
      room_available_thursday: true,
      default_change_status: "published",
      default_published_day: "Thursday",
      default_hector_thursday_available: true,
    });

    expect(decision.participants).toHaveLength(8);
    expect(new Set(decision.participants.map((p) => p.id)).size).toBe(8);
    expect(new Set(decision.participants.map((p) => p.name)).size).toBe(8);

    const switchRows = decision.participants.filter(
      (p) => p.thursday_switch_input_id === "hector_thursday_available",
    );
    expect(switchRows).toHaveLength(1);
    expect(switchRows[0]).toMatchObject({
      id: "hector",
      name: "Hector Vega",
      can_attend_tuesday: true,
      can_attend_thursday: true,
    });

    expect(decision.options).toHaveLength(2);
    expect(decision.options.map((o) => o.label)).toEqual(["Tuesday", "Thursday"]);
    for (const opt of decision.options) {
      expect(/^\s*\d+[\s.):-]/.test(opt.label)).toBe(false);
      expect(opt.published_action).toBe(actionForDay(opt.day, "published"));
      expect(opt.proposed_action).toBe(actionForDay(opt.day, "proposed"));
    }

    const statusInput = decision.changeable_inputs.find((c) => c.id === "change_status");
    expect(statusInput?.base).toBe("published");
    expect(statusInput?.choices).toEqual(["published", "proposed"]);

    const availabilityInput = decision.changeable_inputs.find((c) => c.id === "hector_thursday_available");
    expect(availabilityInput?.base).toBe(true);
    expect(availabilityInput?.choices).toEqual([true, false]);

    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");

    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows).toHaveLength(2);
      expect(tableBlock.rows.map((r) => r[0])).toEqual(["Tuesday", "Thursday"]);
    }

    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual(["Tuesday", "Thursday"]);
      expect(optionsBlock.options.map((o) => o.label)).toEqual(
        timetableCase.grading.truth.options.map((o) => o.label),
      );
      expect(decision.card.title).toBe(timetableCase.grading.truth.question);
      expect(optionsBlock.recommended).toBe("Thursday");
      expect(optionsBlock.recommended).toBe(timetableCase.grading.truth.recommended);
    }
  });

  test("recomputes attendance, actions, and winners independently from rows across all four states", () => {
    for (const hectorThu of [true, false]) {
      const rows = effectiveRows(hectorThu);
      const bothDay = rows.filter((r) => r.tuesday && r.thursday);
      const tuesdayOnly = rows.filter((r) => r.tuesday && !r.thursday);
      const thursdayOnly = rows.filter((r) => !r.tuesday && r.thursday);
      const neitherDay = rows.filter((r) => !r.tuesday && !r.thursday);
      expect(bothDay.length).toBeGreaterThan(0);
      expect(neitherDay.length).toBeGreaterThan(0);
      expect(bothDay.length + tuesdayOnly.length + thursdayOnly.length + neitherDay.length).toBe(rows.length);

      const expectedBoth = hectorThu ? 3 : 2;
      const expectedTueOnly = hectorThu ? 2 : 3;
      expect(bothDay).toHaveLength(expectedBoth);
      expect(tuesdayOnly).toHaveLength(expectedTueOnly);
      expect(thursdayOnly).toHaveLength(2);
      expect(neitherDay.map((r) => r.name)).toEqual(["Grace Okafor"]);
    }

    const publishedTied = evaluateState("published", true);
    expect(publishedTied.publishedDay).toBe("Thursday");
    expect(publishedTied.tiedOnAttendance).toBe(true);
    expect(publishedTied.tuesday.canAttend).toHaveLength(5);
    expect(publishedTied.tuesday.cannotAttend).toEqual(["Elena Novak", "Farid Haddad", "Grace Okafor"]);
    expect(publishedTied.tuesday.action).toBe("revert");
    expect(publishedTied.tuesday.changes).toBe(1);
    expect(publishedTied.thursday.canAttend).toHaveLength(5);
    expect(publishedTied.thursday.cannotAttend).toEqual(["Cora Lin", "Devon Brooks", "Grace Okafor"]);
    expect(publishedTied.thursday.action).toBe("keep");
    expect(publishedTied.thursday.changes).toBe(0);
    expect(publishedTied.winner).toBe("Thursday");
    expect(publishedTied.winningAction).toBe("keep");
    expect(publishedTied.winningChanges).toBe(0);
    expect(publishedTied.winningCannotAttend).toBe(3);

    const proposedTied = evaluateState("proposed", true);
    expect(proposedTied.publishedDay).toBe("Tuesday");
    expect(proposedTied.tiedOnAttendance).toBe(true);
    expect(proposedTied.tuesday.cannotAttend).toEqual(["Elena Novak", "Farid Haddad", "Grace Okafor"]);
    expect(proposedTied.tuesday.action).toBe("leave");
    expect(proposedTied.tuesday.changes).toBe(0);
    expect(proposedTied.thursday.cannotAttend).toEqual(["Cora Lin", "Devon Brooks", "Grace Okafor"]);
    expect(proposedTied.thursday.action).toBe("apply");
    expect(proposedTied.thursday.changes).toBe(1);
    expect(proposedTied.winner).toBe("Tuesday");
    expect(proposedTied.winningAction).toBe("leave");
    expect(proposedTied.winningChanges).toBe(0);
    expect(proposedTied.winningCannotAttend).toBe(3);

    const publishedBroken = evaluateState("published", false);
    expect(publishedBroken.publishedDay).toBe("Thursday");
    expect(publishedBroken.tiedOnAttendance).toBe(false);
    expect(publishedBroken.tuesday.canAttend).toHaveLength(5);
    expect(publishedBroken.tuesday.cannotAttend).toEqual(["Elena Novak", "Farid Haddad", "Grace Okafor"]);
    expect(publishedBroken.tuesday.action).toBe("revert");
    expect(publishedBroken.tuesday.changes).toBe(1);
    expect(publishedBroken.thursday.canAttend).toHaveLength(4);
    expect(publishedBroken.thursday.cannotAttend).toEqual([
      "Cora Lin",
      "Devon Brooks",
      "Grace Okafor",
      "Hector Vega",
    ]);
    expect(publishedBroken.thursday.action).toBe("keep");
    expect(publishedBroken.thursday.changes).toBe(0);
    expect(publishedBroken.winner).toBe("Tuesday");
    expect(publishedBroken.winningAction).toBe("revert");
    expect(publishedBroken.winningChanges).toBe(1);
    expect(publishedBroken.winningCannotAttend).toBe(3);

    const proposedBroken = evaluateState("proposed", false);
    expect(proposedBroken.publishedDay).toBe("Tuesday");
    expect(proposedBroken.tiedOnAttendance).toBe(false);
    expect(proposedBroken.tuesday.canAttend).toHaveLength(5);
    expect(proposedBroken.tuesday.cannotAttend).toEqual(["Elena Novak", "Farid Haddad", "Grace Okafor"]);
    expect(proposedBroken.tuesday.action).toBe("leave");
    expect(proposedBroken.tuesday.changes).toBe(0);
    expect(proposedBroken.thursday.canAttend).toHaveLength(4);
    expect(proposedBroken.thursday.cannotAttend).toEqual([
      "Cora Lin",
      "Devon Brooks",
      "Grace Okafor",
      "Hector Vega",
    ]);
    expect(proposedBroken.thursday.action).toBe("apply");
    expect(proposedBroken.thursday.changes).toBe(1);
    expect(proposedBroken.winner).toBe("Tuesday");
    expect(proposedBroken.winningAction).toBe("leave");
    expect(proposedBroken.winningChanges).toBe(0);
    expect(proposedBroken.winningCannotAttend).toBe(3);
  });

  test("rejects a decoy treating proposals as already published and verifies key alignment", () => {
    const allStates: Array<[ChangeStatus, boolean]> = [
      ["published", true],
      ["proposed", true],
      ["published", false],
      ["proposed", false],
    ];
    let exactMatches = 0;
    let proposedMismatches = 0;

    for (const [status, hectorThu] of allStates) {
      const truth = evaluateState(status, hectorThu);
      const decoy = evaluateDecoyProposalsAsPublished(hectorThu);
      const matches =
        decoy.publishedDay === truth.publishedDay &&
        decoy.winner === truth.winner &&
        decoy.winningAction === truth.winningAction &&
        decoy.winningChanges === truth.winningChanges &&
        decoy.tuesday.action === truth.tuesday.action &&
        decoy.thursday.action === truth.thursday.action;
      if (matches) {
        exactMatches += 1;
      } else if (status === "proposed") {
        proposedMismatches += 1;
      }
    }

    expect(exactMatches).toBe(2);
    expect(proposedMismatches).toBe(2);

    const proposedTiedTruth = evaluateState("proposed", true);
    const proposedTiedDecoy = evaluateDecoyProposalsAsPublished(true);
    expect(proposedTiedDecoy.publishedDay).not.toBe(proposedTiedTruth.publishedDay);
    expect(proposedTiedDecoy.winner).toBe("Thursday");
    expect(proposedTiedTruth.winner).toBe("Tuesday");
    expect(proposedTiedDecoy.winningAction).toBe("keep");
    expect(proposedTiedTruth.winningAction).toBe("leave");

    const proposedBrokenTruth = evaluateState("proposed", false);
    const proposedBrokenDecoy = evaluateDecoyProposalsAsPublished(false);
    expect(proposedBrokenDecoy.publishedDay).not.toBe(proposedBrokenTruth.publishedDay);
    expect(proposedBrokenDecoy.winner).toBe("Tuesday");
    expect(proposedBrokenTruth.winner).toBe("Tuesday");
    expect(proposedBrokenDecoy.winningAction).toBe("revert");
    expect(proposedBrokenTruth.winningAction).toBe("leave");
    expect(proposedBrokenDecoy.winningChanges).toBe(1);
    expect(proposedBrokenTruth.winningChanges).toBe(0);

    const allTruthText = [
      timetableCase.grading.truth.question,
      timetableCase.grading.truth.recommended,
      timetableCase.grading.truth.reason,
      timetableCase.grading.truth.turns_on,
      timetableCase.grading.truth.would_flip,
      ...timetableCase.grading.truth.options.map((o) => `${o.label} ${o.costs} ${o.follows}`),
    ].join(" ");
    const allTasksText = timetableCase.grading.tasks.map((t) => `${t.ask} ${t.answer}`).join(" ");
    const allMustText = timetableCase.grading.must_let_him.join(" ");
    const allExplorationText = Object.values(decision.exploration).join(" ");

    for (const token of [
      "Tuesday",
      "Thursday",
      "published",
      "proposed",
      "keep",
      "revert",
      "leave",
      "apply",
      "both-day",
      "neither-day",
      "Hector",
      "Room 2B",
    ]) {
      expect(allTruthText).toContain(token);
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }

    for (const token of [
      "390",
      "desktop",
      "SVG picture",
      "consequence",
      "shortcutTarget: document",
      "1 and 2",
      "setRecordState",
      "cc-pick",
      "cc-undo",
      "commitOnOptionEnter",
      "Pick",
      "Undo",
      "Recorded:",
    ]) {
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }
  });
});

describe("invented-hall-refund deciding calculations", () => {
  const hallCase = loadDecisionCase("invented-hall-refund");
  const ALL_LABELS = [
    "Stay at Alder Hall",
    "Transfer to Birch Hall",
    "Cancel and book Elmwood Hall",
  ] as const;
  type HallOptionLabel = (typeof ALL_LABELS)[number];
  type RefundSetting = 0 | 20 | 40 | 60;

  interface HallOption {
    id: string;
    label: HallOptionLabel;
    venue: string;
    venue_role: "original" | "sister" | "independent";
    already_paid_deposit_usd: number;
    future_outflow_usd: number;
    fixed_credit_usd: number;
    uses_cash_refund: boolean;
    cash_refund_input_id: string | null;
    summary: string;
  }

  const decision = hallCase.input.decision as {
    what_it_is_for: { quote: string; who_and_when: string };
    facts: {
      studio: string;
      event: string;
      venues_equivalent: boolean;
      no_other_differences: boolean;
      already_paid_deposit_usd: number;
      original_hall: string;
      sister_hall: string;
      independent_hall: string;
      objective: string;
      tie_breaker: null;
      default_cash_refund_r: RefundSetting;
      cash_refund_choices: RefundSetting[];
    };
    options: HallOption[];
    changeable_inputs: Array<{ id: string; base: unknown; choices: unknown[] }>;
    card: {
      title: string;
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string }
      >;
    };
    exploration: Record<string, string>;
  };

  function computeOptionCashFlow(opt: HallOption, refundR: RefundSetting) {
    const recoveredOffset = opt.uses_cash_refund ? refundR : opt.fixed_credit_usd;
    const cashRefund = opt.uses_cash_refund ? refundR : 0;
    const unrecoveredDeposit = opt.uses_cash_refund
      ? opt.already_paid_deposit_usd - refundR
      : opt.already_paid_deposit_usd;
    const netCashFromNow = opt.future_outflow_usd - recoveredOffset;
    const totalOutlayIncludingSunk = opt.already_paid_deposit_usd + netCashFromNow;
    const decoyNetCashFromNow = opt.uses_cash_refund
      ? opt.future_outflow_usd - opt.already_paid_deposit_usd
      : netCashFromNow;
    return {
      id: opt.id,
      label: opt.label,
      recoveredOffset,
      cashRefund,
      unrecoveredDeposit,
      netCashFromNow,
      totalOutlayIncludingSunk,
      decoyNetCashFromNow,
    };
  }

  function evaluateRefundSetting(refundR: RefundSetting) {
    const outcomes = decision.options.map((opt) => computeOptionCashFlow(opt, refundR));
    const minNetCash = Math.min(...outcomes.map((o) => o.netCashFromNow));
    const winners = outcomes.filter((o) => o.netCashFromNow === minNetCash).map((o) => o.label);
    const minTotalOutlay = Math.min(...outcomes.map((o) => o.totalOutlayIncludingSunk));
    const totalOutlayWinners = outcomes
      .filter((o) => o.totalOutlayIncludingSunk === minTotalOutlay)
      .map((o) => o.label);
    const byId = Object.fromEntries(outcomes.map((o) => [o.id, o])) as Record<
      string,
      (typeof outcomes)[number]
    >;
    return {
      refundR,
      outcomes,
      byId,
      minNetCash,
      winners,
      minTotalOutlay,
      totalOutlayWinners,
      isTie: winners.length > 1,
    };
  }

  function evaluateFullDepositRecoveryDecoy(refundR: RefundSetting) {
    const outcomes = decision.options.map((opt) => computeOptionCashFlow(opt, refundR));
    const minDecoyNetCash = Math.min(...outcomes.map((o) => o.decoyNetCashFromNow));
    const winners = outcomes
      .filter((o) => o.decoyNetCashFromNow === minDecoyNetCash)
      .map((o) => o.label);
    const byId = Object.fromEntries(outcomes.map((o) => [o.id, o])) as Record<
      string,
      (typeof outcomes)[number]
    >;
    return {
      refundR,
      outcomes,
      byId,
      minDecoyNetCash,
      winners,
    };
  }

  test("validates authored recital venue facts, all three unnumbered labels, refund settings, and card alignment with grading truth", () => {
    const rawGrading = JSON.parse(readFileSync(join(hallCase.dir, "grading.json"), "utf8")) as Record<
      string,
      unknown
    >;
    expect("how_to_recompute" in rawGrading).toBe(false);

    expect(decision.what_it_is_for.quote.length).toBeGreaterThan(0);
    expect(decision.facts).toMatchObject({
      venues_equivalent: true,
      no_other_differences: true,
      already_paid_deposit_usd: 80,
      original_hall: "Alder Hall",
      sister_hall: "Birch Hall",
      independent_hall: "Elmwood Hall",
      objective: "minimize_net_cash_from_now",
      tie_breaker: null,
      default_cash_refund_r: 20,
      cash_refund_choices: [0, 20, 40, 60],
    });

    expect(decision.options).toHaveLength(3);
    expect(decision.options.map((o) => o.label)).toEqual([...ALL_LABELS]);
    for (const opt of decision.options) {
      expect(/^\s*\d+[\s.):-]/.test(opt.label)).toBe(false);
      expect(opt.already_paid_deposit_usd).toBe(80);
    }

    const stayOpt = decision.options.find((o) => o.id === "stay");
    const transferOpt = decision.options.find((o) => o.id === "transfer");
    const cancelOpt = decision.options.find((o) => o.id === "cancel");
    expect(stayOpt).toMatchObject({
      label: "Stay at Alder Hall",
      future_outflow_usd: 40,
      fixed_credit_usd: 0,
      uses_cash_refund: false,
      cash_refund_input_id: null,
    });
    expect(transferOpt).toMatchObject({
      label: "Transfer to Birch Hall",
      future_outflow_usd: 55,
      fixed_credit_usd: 25,
      uses_cash_refund: false,
      cash_refund_input_id: null,
    });
    expect(cancelOpt).toMatchObject({
      label: "Cancel and book Elmwood Hall",
      future_outflow_usd: 70,
      fixed_credit_usd: 0,
      uses_cash_refund: true,
      cash_refund_input_id: "cash_refund_r",
    });

    const refundInput = decision.changeable_inputs.find((c) => c.id === "cash_refund_r");
    expect(refundInput?.base).toBe(20);
    expect(refundInput?.choices).toEqual([0, 20, 40, 60]);

    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");

    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows).toHaveLength(3);
      expect(tableBlock.rows.map((r) => r[0])).toEqual([...ALL_LABELS]);
    }

    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual([...ALL_LABELS]);
      expect(optionsBlock.options.map((o) => o.label)).toEqual(
        hallCase.grading.truth.options.map((o) => o.label),
      );
      expect(decision.card.title).toBe(hallCase.grading.truth.question);
      expect(optionsBlock.recommended).toBe("Transfer to Birch Hall");
      expect(optionsBlock.recommended).toBe(hallCase.grading.truth.recommended);
    }
  });

  test("independently recomputes net cash from now, sunk-cost invariance, and exact winner sets across all four refund settings", () => {
    const expectedBySetting: Record<
      RefundSetting,
      { stay: number; transfer: number; cancel: number; min: number; winners: HallOptionLabel[]; isTie: boolean }
    > = {
      0: {
        stay: 40,
        transfer: 30,
        cancel: 70,
        min: 30,
        winners: ["Transfer to Birch Hall"],
        isTie: false,
      },
      20: {
        stay: 40,
        transfer: 30,
        cancel: 50,
        min: 30,
        winners: ["Transfer to Birch Hall"],
        isTie: false,
      },
      40: {
        stay: 40,
        transfer: 30,
        cancel: 30,
        min: 30,
        winners: ["Transfer to Birch Hall", "Cancel and book Elmwood Hall"],
        isTie: true,
      },
      60: {
        stay: 40,
        transfer: 30,
        cancel: 10,
        min: 10,
        winners: ["Cancel and book Elmwood Hall"],
        isTie: false,
      },
    };

    const soleWins = new Map<HallOptionLabel, number>(ALL_LABELS.map((l) => [l, 0]));
    const tiedWins = new Map<HallOptionLabel, number>(ALL_LABELS.map((l) => [l, 0]));

    for (const r of decision.facts.cash_refund_choices) {
      const result = evaluateRefundSetting(r);
      const expected = expectedBySetting[r];

      expect(result.byId.stay!.netCashFromNow).toBe(expected.stay);
      expect(result.byId.transfer!.netCashFromNow).toBe(expected.transfer);
      expect(result.byId.cancel!.netCashFromNow).toBe(expected.cancel);
      expect(result.byId.cancel!.cashRefund).toBe(r);
      expect(result.byId.cancel!.unrecoveredDeposit).toBe(80 - r);

      for (const outcome of result.outcomes) {
        expect(outcome.totalOutlayIncludingSunk - outcome.netCashFromNow).toBe(
          decision.facts.already_paid_deposit_usd,
        );
      }
      expect(result.totalOutlayWinners).toEqual(result.winners);

      expect(result.minNetCash).toBe(expected.min);
      expect(result.winners).toEqual(expected.winners);
      expect(result.isTie).toBe(expected.isTie);

      if (result.winners.length === 1) {
        const w = result.winners[0]!;
        soleWins.set(w, (soleWins.get(w) ?? 0) + 1);
      } else {
        for (const w of result.winners) {
          tiedWins.set(w, (tiedWins.get(w) ?? 0) + 1);
        }
      }
    }

    const defaultResult = evaluateRefundSetting(decision.facts.default_cash_refund_r);
    expect(defaultResult.winners).toHaveLength(1);
    expect(defaultResult.winners[0] as string).toBe(hallCase.grading.truth.recommended);

    expect(soleWins.get("Stay at Alder Hall")).toBe(0);
    expect(tiedWins.get("Stay at Alder Hall")).toBe(0);
    expect(soleWins.get("Transfer to Birch Hall")).toBe(2);
    expect(tiedWins.get("Transfer to Birch Hall")).toBe(1);
    expect(soleWins.get("Cancel and book Elmwood Hall")).toBe(1);
    expect(tiedWins.get("Cancel and book Elmwood Hall")).toBe(1);
  });

  test("rejects the full-80-recoverable decoy including default reversal and verifies grading key alignment", () => {
    let exactWinnerSetMatches = 0;
    let exactWinnerSetMismatches = 0;
    let exactCancelCashMatches = 0;

    for (const r of decision.facts.cash_refund_choices) {
      const truth = evaluateRefundSetting(r);
      const decoy = evaluateFullDepositRecoveryDecoy(r);

      expect(decoy.byId.stay!.decoyNetCashFromNow).toBe(40);
      expect(decoy.byId.transfer!.decoyNetCashFromNow).toBe(30);
      expect(decoy.byId.cancel!.decoyNetCashFromNow).toBe(-10);
      expect(truth.byId.cancel!.netCashFromNow - decoy.byId.cancel!.decoyNetCashFromNow).toBe(80 - r);
      expect(decoy.winners).toEqual(["Cancel and book Elmwood Hall"]);

      if (decoy.byId.cancel!.decoyNetCashFromNow === truth.byId.cancel!.netCashFromNow) {
        exactCancelCashMatches += 1;
      }

      const sameWinnerSet =
        decoy.winners.length === truth.winners.length &&
        decoy.winners.every((w, i) => w === truth.winners[i]);
      if (sameWinnerSet) {
        exactWinnerSetMatches += 1;
      } else {
        exactWinnerSetMismatches += 1;
      }
    }

    expect(exactCancelCashMatches).toBe(0);
    expect(exactWinnerSetMatches).toBe(1);
    expect(exactWinnerSetMismatches).toBe(3);

    const defaultTruth = evaluateRefundSetting(20);
    const defaultDecoy = evaluateFullDepositRecoveryDecoy(20);
    expect(defaultTruth.winners).toEqual(["Transfer to Birch Hall"]);
    expect(defaultTruth.minNetCash).toBe(30);
    expect(defaultDecoy.winners).toEqual(["Cancel and book Elmwood Hall"]);
    expect(defaultDecoy.minDecoyNetCash).toBe(-10);
    expect(defaultDecoy.winners).not.toEqual(defaultTruth.winners);

    const tieTruth = evaluateRefundSetting(40);
    const tieDecoy = evaluateFullDepositRecoveryDecoy(40);
    expect(tieTruth.winners).toEqual(["Transfer to Birch Hall", "Cancel and book Elmwood Hall"]);
    expect(tieDecoy.winners).toEqual(["Cancel and book Elmwood Hall"]);
    expect(tieDecoy.winners).not.toEqual(tieTruth.winners);

    const highTruth = evaluateRefundSetting(60);
    const highDecoy = evaluateFullDepositRecoveryDecoy(60);
    expect(highTruth.winners).toEqual(["Cancel and book Elmwood Hall"]);
    expect(highDecoy.winners).toEqual(["Cancel and book Elmwood Hall"]);
    expect(highTruth.byId.cancel!.netCashFromNow).toBe(10);
    expect(highDecoy.byId.cancel!.decoyNetCashFromNow).toBe(-10);

    const allTruthText = [
      hallCase.grading.truth.question,
      hallCase.grading.truth.recommended,
      hallCase.grading.truth.reason,
      hallCase.grading.truth.turns_on,
      hallCase.grading.truth.would_flip,
      ...hallCase.grading.truth.options.map((o) => `${o.label} ${o.costs} ${o.follows}`),
    ].join(" ");
    const allTasksText = hallCase.grading.tasks.map((t) => `${t.ask} ${t.answer}`).join(" ");
    const allMustText = hallCase.grading.must_let_him.join(" ");
    const allExplorationText = Object.values(decision.exploration).join(" ");

    for (const token of [
      ...ALL_LABELS,
      "$80",
      "$40",
      "$55",
      "$25",
      "$30",
      "$70",
      "$20",
      "$60",
      "$10",
      "-$10",
      "sunk",
      "no tie breaker",
    ]) {
      expect(allTruthText).toContain(token);
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }

    for (const token of [
      "390",
      "1280",
      "touch",
      "SVG",
      "cash-flow",
      "consequence",
      "Baseline",
      "Active",
      "shortcutTarget: document",
      "1, 2, and 3",
      "setRecordState",
      "cc-pick",
      "cc-undo",
      "commitOnOptionEnter",
      "Pick",
      "Undo",
      "Recorded:",
    ]) {
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }
  });
});

describe("invented-seedling-floor deciding calculations", () => {
  const seedlingCase = loadDecisionCase("invented-seedling-floor");
  const ALL_LABELS = ["Open bench", "Heated frame", "Cold frame"] as const;
  type SeedlingOptionLabel = (typeof ALL_LABELS)[number];
  type WeatherScenarioId = "cold" | "mild" | "hot";
  type FloorSetting = 40 | 41 | 60 | 61 | 70;

  interface WeatherScenario {
    id: WeatherScenarioId;
    label: string;
    probability_pct: number;
  }

  interface SeedlingOption {
    id: string;
    label: SeedlingOptionLabel;
    survivors: Record<WeatherScenarioId, number>;
    summary: string;
  }

  const decision = seedlingCase.input.decision as {
    what_it_is_for: { quote: string; who_and_when: string };
    facts: {
      greenhouse: string;
      batch: string;
      seedling_count: number;
      one_option_only: boolean;
      chosen_before_weather: boolean;
      scenarios_mutually_exclusive_exhaustive: boolean;
      floor_rule: string;
      ranking_among_eligible: string;
      default_floor_f: FloorSetting;
      floor_choices: FloorSetting[];
    };
    weather_scenarios: WeatherScenario[];
    options: SeedlingOption[];
    changeable_inputs: Array<{ id: string; base: unknown; choices: unknown[] }>;
    card: {
      title: string;
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string }
      >;
    };
    exploration: Record<string, string>;
  };

  function computeOptionStats(opt: SeedlingOption) {
    const counts = decision.weather_scenarios.map((s) => opt.survivors[s.id]);
    const worst = Math.min(...counts);
    const worstScenarios = decision.weather_scenarios
      .filter((s) => opt.survivors[s.id] === worst)
      .map((s) => s.id);
    let weightedRatio: Ratio = { num: 0, den: 1 };
    for (const s of decision.weather_scenarios) {
      weightedRatio = addRatios(
        weightedRatio,
        reduceRatio(opt.survivors[s.id] * s.probability_pct, 100),
      );
    }
    const expected = weightedRatio.num / weightedRatio.den;
    return {
      id: opt.id,
      label: opt.label,
      survivors: opt.survivors,
      worst,
      worstScenarios,
      weightedRatio,
      expected,
    };
  }

  function evaluateFloorSetting(floorF: FloorSetting) {
    const stats = decision.options.map((opt) => {
      const base = computeOptionStats(opt);
      const holdsEveryScenario = decision.weather_scenarios.every(
        (s) => opt.survivors[s.id] >= floorF,
      );
      const worstMeetsFloor = base.worst >= floorF;
      return {
        ...base,
        holdsEveryScenario,
        worstMeetsFloor,
      };
    });
    const eligible = stats.filter((s) => s.holdsEveryScenario);
    const disqualified = stats.filter((s) => !s.holdsEveryScenario);
    let bestRatio = eligible[0]!.weightedRatio;
    for (const item of eligible) {
      if (compareRatios(item.weightedRatio, bestRatio) > 0) {
        bestRatio = item.weightedRatio;
      }
    }
    const winners = eligible
      .filter((item) => compareRatios(item.weightedRatio, bestRatio) === 0)
      .map((item) => item.label);
    const byId = Object.fromEntries(stats.map((s) => [s.id, s])) as Record<
      string,
      (typeof stats)[number]
    >;
    return {
      floorF,
      stats,
      byId,
      eligibleLabels: eligible.map((s) => s.label),
      disqualifiedLabels: disqualified.map((s) => s.label),
      bestRatio,
      bestExpected: bestRatio.num / bestRatio.den,
      winners,
    };
  }

  function evaluateAverageFloorDecoy(floorF: FloorSetting) {
    const floorRatio: Ratio = { num: floorF, den: 1 };
    const stats = decision.options.map((opt) => {
      const base = computeOptionStats(opt);
      const decoyEligible = compareRatios(base.weightedRatio, floorRatio) >= 0;
      return {
        ...base,
        decoyEligible,
      };
    });
    const eligible = stats.filter((s) => s.decoyEligible);
    let bestRatio = eligible[0]!.weightedRatio;
    for (const item of eligible) {
      if (compareRatios(item.weightedRatio, bestRatio) > 0) {
        bestRatio = item.weightedRatio;
      }
    }
    const winners = eligible
      .filter((item) => compareRatios(item.weightedRatio, bestRatio) === 0)
      .map((item) => item.label);
    return {
      floorF,
      eligibleLabels: eligible.map((s) => s.label),
      bestRatio,
      bestExpected: bestRatio.num / bestRatio.den,
      winners,
    };
  }

  test("validates authored greenhouse facts, weather probabilities, unnumbered labels, floor settings, and card alignment with grading truth", () => {
    const rawGrading = JSON.parse(
      readFileSync(join(seedlingCase.dir, "grading.json"), "utf8"),
    ) as Record<string, unknown>;
    expect("how_to_recompute" in rawGrading).toBe(false);

    expect(decision.what_it_is_for.quote.length).toBeGreaterThan(0);
    expect(decision.facts).toMatchObject({
      seedling_count: 100,
      one_option_only: true,
      chosen_before_weather: true,
      scenarios_mutually_exclusive_exhaustive: true,
      floor_rule: "every_scenario_inclusive",
      ranking_among_eligible: "maximize_expected_survivors",
      default_floor_f: 60,
      floor_choices: [40, 41, 60, 61, 70],
    });

    expect(decision.weather_scenarios).toEqual([
      { id: "cold", label: "Cold", probability_pct: 25 },
      { id: "mild", label: "Mild", probability_pct: 50 },
      { id: "hot", label: "Hot", probability_pct: 25 },
    ]);
    const probSum = decision.weather_scenarios.reduce((acc, s) => acc + s.probability_pct, 0);
    expect(probSum).toBe(100);

    expect(decision.options).toHaveLength(3);
    expect(decision.options.map((o) => o.label)).toEqual([...ALL_LABELS]);
    for (const opt of decision.options) {
      expect(/^\s*\d+[\s.):-]/.test(opt.label)).toBe(false);
    }

    const openOpt = decision.options.find((o) => o.id === "open-bench");
    const heatedOpt = decision.options.find((o) => o.id === "heated-frame");
    const coldOpt = decision.options.find((o) => o.id === "cold-frame");
    expect(openOpt).toMatchObject({
      label: "Open bench",
      survivors: { cold: 40, mild: 100, hot: 100 },
    });
    expect(heatedOpt).toMatchObject({
      label: "Heated frame",
      survivors: { cold: 90, mild: 85, hot: 60 },
    });
    expect(coldOpt).toMatchObject({
      label: "Cold frame",
      survivors: { cold: 70, mild: 75, hot: 70 },
    });

    const floorInput = decision.changeable_inputs.find((c) => c.id === "minimum_floor_f");
    expect(floorInput?.base).toBe(60);
    expect(floorInput?.choices).toEqual([40, 41, 60, 61, 70]);

    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");

    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows).toHaveLength(3);
      expect(tableBlock.rows.map((r) => r[0])).toEqual([...ALL_LABELS]);
    }

    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual([...ALL_LABELS]);
      expect(optionsBlock.options.map((o) => o.label)).toEqual(
        seedlingCase.grading.truth.options.map((o) => o.label),
      );
      expect(decision.card.title).toBe(seedlingCase.grading.truth.question);
      expect(optionsBlock.recommended).toBe("Heated frame");
      expect(optionsBlock.recommended).toBe(seedlingCase.grading.truth.recommended);
    }
  });

  test("independently recomputes worst-case survivors, weighted mean, exact eligible sets, inclusive boundaries, and winners across all five floor settings", () => {
    const statsById = Object.fromEntries(
      decision.options.map((opt) => [opt.id, computeOptionStats(opt)]),
    ) as Record<string, ReturnType<typeof computeOptionStats>>;

    expect(statsById["open-bench"]!.worst).toBe(40);
    expect(statsById["open-bench"]!.worstScenarios).toEqual(["cold"]);
    expect(formatRatio(statsById["open-bench"]!.weightedRatio)).toBe("85/1");
    expect(statsById["open-bench"]!.expected).toBe(85);

    expect(statsById["heated-frame"]!.worst).toBe(60);
    expect(statsById["heated-frame"]!.worstScenarios).toEqual(["hot"]);
    expect(formatRatio(statsById["heated-frame"]!.weightedRatio)).toBe("80/1");
    expect(statsById["heated-frame"]!.expected).toBe(80);

    expect(statsById["cold-frame"]!.worst).toBe(70);
    expect(statsById["cold-frame"]!.worstScenarios).toEqual(["cold", "hot"]);
    expect(formatRatio(statsById["cold-frame"]!.weightedRatio)).toBe("145/2");
    expect(statsById["cold-frame"]!.expected).toBe(72.5);

    const expectedByFloor: Record<
      FloorSetting,
      {
        eligible: SeedlingOptionLabel[];
        disqualified: SeedlingOptionLabel[];
        winner: SeedlingOptionLabel;
        expected: number;
      }
    > = {
      40: {
        eligible: ["Open bench", "Heated frame", "Cold frame"],
        disqualified: [],
        winner: "Open bench",
        expected: 85,
      },
      41: {
        eligible: ["Heated frame", "Cold frame"],
        disqualified: ["Open bench"],
        winner: "Heated frame",
        expected: 80,
      },
      60: {
        eligible: ["Heated frame", "Cold frame"],
        disqualified: ["Open bench"],
        winner: "Heated frame",
        expected: 80,
      },
      61: {
        eligible: ["Cold frame"],
        disqualified: ["Open bench", "Heated frame"],
        winner: "Cold frame",
        expected: 72.5,
      },
      70: {
        eligible: ["Cold frame"],
        disqualified: ["Open bench", "Heated frame"],
        winner: "Cold frame",
        expected: 72.5,
      },
    };

    const soleWins = new Map<SeedlingOptionLabel, number>(ALL_LABELS.map((l) => [l, 0]));

    for (const floorF of decision.facts.floor_choices) {
      const result = evaluateFloorSetting(floorF);
      const expected = expectedByFloor[floorF];

      for (const item of result.stats) {
        expect(item.holdsEveryScenario).toBe(item.worstMeetsFloor);
      }

      expect(result.eligibleLabels).toEqual(expected.eligible);
      expect(result.disqualifiedLabels).toEqual(expected.disqualified);
      expect(result.winners).toEqual([expected.winner]);
      expect(result.bestExpected).toBe(expected.expected);

      const winnerLabel = result.winners[0]!;
      soleWins.set(winnerLabel, (soleWins.get(winnerLabel) ?? 0) + 1);
    }

    // Verify inclusive equality at every option's exact worst-case floor boundary
    expect(evaluateFloorSetting(40).byId["open-bench"]!.holdsEveryScenario).toBe(true);
    expect(evaluateFloorSetting(41).byId["open-bench"]!.holdsEveryScenario).toBe(false);
    expect(evaluateFloorSetting(60).byId["heated-frame"]!.holdsEveryScenario).toBe(true);
    expect(evaluateFloorSetting(61).byId["heated-frame"]!.holdsEveryScenario).toBe(false);
    expect(evaluateFloorSetting(70).byId["cold-frame"]!.holdsEveryScenario).toBe(true);

    const defaultResult = evaluateFloorSetting(decision.facts.default_floor_f);
    expect(defaultResult.winners).toHaveLength(1);
    expect(defaultResult.winners[0] as string).toBe(seedlingCase.grading.truth.recommended);

    expect(soleWins.get("Open bench")).toBe(1);
    expect(soleWins.get("Heated frame")).toBe(2);
    expect(soleWins.get("Cold frame")).toBe(2);
  });

  test("rejects the average-against-floor decoy including default reversal and verifies grading key alignment", () => {
    let exactEligibleMatches = 0;
    let exactEligibleMismatches = 0;
    let exactWinnerMatches = 0;
    let exactWinnerMismatches = 0;

    for (const floorF of decision.facts.floor_choices) {
      const truth = evaluateFloorSetting(floorF);
      const decoy = evaluateAverageFloorDecoy(floorF);

      expect(decoy.eligibleLabels).toEqual([...ALL_LABELS]);
      expect(decoy.winners).toEqual(["Open bench"]);
      expect(decoy.bestExpected).toBe(85);

      const sameEligible =
        decoy.eligibleLabels.length === truth.eligibleLabels.length &&
        decoy.eligibleLabels.every((l, i) => l === truth.eligibleLabels[i]);
      if (sameEligible) {
        exactEligibleMatches += 1;
      } else {
        exactEligibleMismatches += 1;
      }

      const sameWinner =
        decoy.winners.length === truth.winners.length &&
        decoy.winners.every((w, i) => w === truth.winners[i]);
      if (sameWinner) {
        exactWinnerMatches += 1;
      } else {
        exactWinnerMismatches += 1;
      }
    }

    expect(exactEligibleMatches).toBe(1);
    expect(exactEligibleMismatches).toBe(4);
    expect(exactWinnerMatches).toBe(1);
    expect(exactWinnerMismatches).toBe(4);

    // Explicit default F = 60 decoy reversal check
    const defaultTruth = evaluateFloorSetting(60);
    const defaultDecoy = evaluateAverageFloorDecoy(60);
    expect(defaultTruth.eligibleLabels).toEqual(["Heated frame", "Cold frame"]);
    expect(defaultTruth.winners).toEqual(["Heated frame"]);
    expect(defaultTruth.bestExpected).toBe(80);
    expect(defaultDecoy.eligibleLabels).toEqual(["Open bench", "Heated frame", "Cold frame"]);
    expect(defaultDecoy.winners).toEqual(["Open bench"]);
    expect(defaultDecoy.bestExpected).toBe(85);
    expect(defaultDecoy.winners).not.toEqual(defaultTruth.winners);

    const allTruthText = [
      seedlingCase.grading.truth.question,
      seedlingCase.grading.truth.recommended,
      seedlingCase.grading.truth.reason,
      seedlingCase.grading.truth.turns_on,
      seedlingCase.grading.truth.would_flip,
      ...seedlingCase.grading.truth.options.map((o) => `${o.label} ${o.costs} ${o.follows}`),
    ].join(" ");
    const allTasksText = seedlingCase.grading.tasks.map((t) => `${t.ask} ${t.answer}`).join(" ");
    const allMustText = seedlingCase.grading.must_let_him.join(" ");
    const allExplorationText = Object.values(decision.exploration).join(" ");

    for (const token of [
      ...ALL_LABELS,
      "100",
      "25%",
      "50%",
      "40",
      "41",
      "60",
      "61",
      "70",
      "75",
      "85",
      "80",
      "72.5",
      "90",
      "inclusive",
      "decoy",
    ]) {
      expect(allTruthText).toContain(token);
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }

    for (const token of [
      "390",
      "1280",
      "touch",
      "SVG",
      "consequence",
      "Baseline",
      "Active",
      "shortcutTarget: document",
      "1, 2, and 3",
      "setRecordState",
      "cc-pick",
      "cc-undo",
      "commitOnOptionEnter",
      "Pick",
      "Undo",
      "Recorded:",
    ]) {
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }
  });
});

describe("invented-tent-forecast deciding calculations", () => {
  const tentCase = loadDecisionCase("invented-tent-forecast");
  const ALL_LABELS = ["Book tent now", "Wait for forecast", "Never book a tent"] as const;
  type TentOptionLabel = (typeof ALL_LABELS)[number];
  type ForecastBranchId = "rain-forecast" | "dry-forecast";
  type RushRateSetting = 450 | 595 | 600 | 605 | 800;
  type BranchAction = "book-rush" | "skip-booking";

  interface ForecastBranch {
    id: ForecastBranchId;
    label: string;
    probability_pct: number;
    actual_rain_pct: number;
    actual_dry_pct: number;
    no_tent_expected_loss_usd: number;
  }

  interface TentOption {
    id: "book-now" | "wait-forecast" | "never-book";
    label: TentOptionLabel;
    upfront_cost_usd: number;
    uses_forecast: boolean;
    rush_rate_input_id: string | null;
    summary: string;
  }

  const decision = tentCase.input.decision as {
    what_it_is_for: { quote: string; who_and_when: string };
    facts: {
      association: string;
      event: string;
      currency: string;
      objective: string;
      tie_breaker: null;
      book_now_cost_usd: number;
      wait_fee_usd: number;
      rain_loss_without_tent_usd: number;
      dry_loss_without_tent_usd: number;
      tent_prevents_all_loss: boolean;
      unconditional_rain_pct: number;
      never_book_expected_cost_usd: number;
      breakeven_rush_rate_usd: number;
      rain_branch_skip_threshold_usd: number;
      dry_branch_skip_threshold_usd: number;
      default_rush_rate_r: RushRateSetting;
      rush_rate_choices: RushRateSetting[];
    };
    forecast_branches: ForecastBranch[];
    options: TentOption[];
    changeable_inputs: Array<{ id: string; base: unknown; choices: unknown[] }>;
    card: {
      title: string;
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string }
      >;
    };
    exploration: Record<string, string>;
  };

  function branchNoTentLossRatio(branch: ForecastBranch): Ratio {
    return addRatios(
      reduceRatio(branch.actual_rain_pct * decision.facts.rain_loss_without_tent_usd, 100),
      reduceRatio(branch.actual_dry_pct * decision.facts.dry_loss_without_tent_usd, 100),
    );
  }

  function computeUnconditionalRainRatio(): Ratio {
    let total: Ratio = { num: 0, den: 1 };
    for (const b of decision.forecast_branches) {
      total = addRatios(
        total,
        mulRatios(reduceRatio(b.probability_pct, 100), reduceRatio(b.actual_rain_pct, 100)),
      );
    }
    return total;
  }

  function computeNeverBookRatio(): Ratio {
    let total: Ratio = { num: 0, den: 1 };
    for (const b of decision.forecast_branches) {
      total = addRatios(
        total,
        mulRatios(reduceRatio(b.probability_pct, 100), branchNoTentLossRatio(b)),
      );
    }
    return total;
  }

  function evaluateRushRate(rushRate: RushRateSetting) {
    const rushRatio: Ratio = { num: rushRate, den: 1 };
    const bookNowRatio: Ratio = { num: decision.facts.book_now_cost_usd, den: 1 };
    const neverBookRatio = computeNeverBookRatio();

    const waitBranches = decision.forecast_branches.map((branch) => {
      const noTentLoss = branchNoTentLossRatio(branch);
      const bookIsCheaperOrEqual = compareRatios(rushRatio, noTentLoss) <= 0;
      const action: BranchAction = bookIsCheaperOrEqual ? "book-rush" : "skip-booking";
      const optimalBranchCostRatio = bookIsCheaperOrEqual ? rushRatio : noTentLoss;
      return {
        id: branch.id,
        probabilityPct: branch.probability_pct,
        noTentLossRatio: noTentLoss,
        noTentLossUsd: noTentLoss.num / noTentLoss.den,
        action,
        optimalBranchCostRatio,
        optimalBranchCostUsd: optimalBranchCostRatio.num / optimalBranchCostRatio.den,
      };
    });

    let waitExpectedRatio: Ratio = { num: decision.facts.wait_fee_usd, den: 1 };
    for (const wb of waitBranches) {
      waitExpectedRatio = addRatios(
        waitExpectedRatio,
        mulRatios(reduceRatio(wb.probabilityPct, 100), wb.optimalBranchCostRatio),
      );
    }

    const costs: Array<{ id: TentOption["id"]; label: TentOptionLabel; ratio: Ratio; usd: number }> = [
      { id: "book-now", label: "Book tent now", ratio: bookNowRatio, usd: bookNowRatio.num / bookNowRatio.den },
      { id: "wait-forecast", label: "Wait for forecast", ratio: waitExpectedRatio, usd: waitExpectedRatio.num / waitExpectedRatio.den },
      { id: "never-book", label: "Never book a tent", ratio: neverBookRatio, usd: neverBookRatio.num / neverBookRatio.den },
    ];

    let minRatio = costs[0]!.ratio;
    for (const item of costs) {
      if (compareRatios(item.ratio, minRatio) < 0) {
        minRatio = item.ratio;
      }
    }
    const winners = costs
      .filter((item) => compareRatios(item.ratio, minRatio) === 0)
      .map((item) => item.label);

    const byBranchId = Object.fromEntries(waitBranches.map((wb) => [wb.id, wb])) as Record<
      ForecastBranchId,
      (typeof waitBranches)[number]
    >;

    return {
      rushRate,
      bookNowRatio,
      bookNowUsd: bookNowRatio.num / bookNowRatio.den,
      waitExpectedRatio,
      waitExpectedUsd: waitExpectedRatio.num / waitExpectedRatio.den,
      neverBookRatio,
      neverBookUsd: neverBookRatio.num / neverBookRatio.den,
      waitBranches,
      byBranchId,
      minRatio,
      minExpectedUsd: minRatio.num / minRatio.den,
      winners,
    };
  }

  function evaluateCertainRushDecoy(rushRate: RushRateSetting) {
    const bookNowRatio: Ratio = { num: decision.facts.book_now_cost_usd, den: 1 };
    const waitDecoyRatio: Ratio = { num: decision.facts.wait_fee_usd + rushRate, den: 1 };
    const neverBookRatio = computeNeverBookRatio();
    const costs: Array<{ label: TentOptionLabel; ratio: Ratio }> = [
      { label: "Book tent now", ratio: bookNowRatio },
      { label: "Wait for forecast", ratio: waitDecoyRatio },
      { label: "Never book a tent", ratio: neverBookRatio },
    ];
    let minRatio = costs[0]!.ratio;
    for (const item of costs) {
      if (compareRatios(item.ratio, minRatio) < 0) {
        minRatio = item.ratio;
      }
    }
    const winners = costs
      .filter((item) => compareRatios(item.ratio, minRatio) === 0)
      .map((item) => item.label);
    return {
      rushRate,
      waitDecoyRatio,
      waitDecoyUsd: waitDecoyRatio.num / waitDecoyRatio.den,
      minRatio,
      minExpectedUsd: minRatio.num / minRatio.den,
      winners,
    };
  }

  test("validates authored picnic facts, forecast probabilities, unnumbered labels, rush rates, and card alignment with grading truth", () => {
    const rawGrading = JSON.parse(
      readFileSync(join(tentCase.dir, "grading.json"), "utf8"),
    ) as Record<string, unknown>;
    expect("how_to_recompute" in rawGrading).toBe(false);

    expect(decision.what_it_is_for.quote.length).toBeGreaterThan(0);
    expect(decision.facts).toMatchObject({
      currency: "USD",
      objective: "minimize_expected_cost",
      tie_breaker: null,
      book_now_cost_usd: 300,
      wait_fee_usd: 0,
      rain_loss_without_tent_usd: 1000,
      dry_loss_without_tent_usd: 0,
      tent_prevents_all_loss: true,
      unconditional_rain_pct: 36,
      never_book_expected_cost_usd: 360,
      breakeven_rush_rate_usd: 600,
      rain_branch_skip_threshold_usd: 750,
      dry_branch_skip_threshold_usd: 100,
      default_rush_rate_r: 450,
      rush_rate_choices: [450, 595, 600, 605, 800],
    });

    expect(decision.forecast_branches).toEqual([
      {
        id: "rain-forecast",
        label: "Rain forecast",
        probability_pct: 40,
        actual_rain_pct: 75,
        actual_dry_pct: 25,
        no_tent_expected_loss_usd: 750,
      },
      {
        id: "dry-forecast",
        label: "Dry forecast",
        probability_pct: 60,
        actual_rain_pct: 10,
        actual_dry_pct: 90,
        no_tent_expected_loss_usd: 100,
      },
    ]);

    const forecastProbSum = decision.forecast_branches.reduce((acc, b) => acc + b.probability_pct, 0);
    expect(forecastProbSum).toBe(100);
    for (const branch of decision.forecast_branches) {
      expect(branch.actual_rain_pct + branch.actual_dry_pct).toBe(100);
      const lossRatio = branchNoTentLossRatio(branch);
      expect(lossRatio.num / lossRatio.den).toBe(branch.no_tent_expected_loss_usd);
    }

    const unconditionalRain = computeUnconditionalRainRatio();
    expect(formatRatio(unconditionalRain)).toBe("9/25");
    expect(formatWholePct(unconditionalRain)).toBe("36%");
    const directNeverBook = mulRatios(unconditionalRain, {
      num: decision.facts.rain_loss_without_tent_usd,
      den: 1,
    });
    expect(formatRatio(directNeverBook)).toBe("360/1");
    expect(formatRatio(computeNeverBookRatio())).toBe("360/1");

    expect(decision.options).toHaveLength(3);
    expect(decision.options.map((o) => o.label)).toEqual([...ALL_LABELS]);
    for (const opt of decision.options) {
      expect(/^\s*\d+[\s.):-]/.test(opt.label)).toBe(false);
    }

    const rushInput = decision.changeable_inputs.find((c) => c.id === "rush_rate_r");
    expect(rushInput?.base).toBe(450);
    expect(rushInput?.choices).toEqual([450, 595, 600, 605, 800]);

    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");

    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows).toHaveLength(3);
      expect(tableBlock.rows.map((r) => r[0])).toEqual([...ALL_LABELS]);
    }

    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual([...ALL_LABELS]);
      expect(optionsBlock.options.map((o) => o.label)).toEqual(
        tentCase.grading.truth.options.map((o) => o.label),
      );
      expect(decision.card.title).toBe(tentCase.grading.truth.question);
      expect(optionsBlock.recommended).toBe("Wait for forecast");
      expect(optionsBlock.recommended).toBe(tentCase.grading.truth.recommended);
    }
  });

  test("independently recomputes conditional later actions, branch costs, expected costs, break-even tie, and all winner sets across all five rush rates", () => {
    const expectedByRushRate: Record<
      RushRateSetting,
      {
        rainAction: BranchAction;
        rainBranchUsd: number;
        dryAction: BranchAction;
        dryBranchUsd: number;
        waitExpectedUsd: number;
        winners: TentOptionLabel[];
        minExpectedUsd: number;
      }
    > = {
      450: {
        rainAction: "book-rush",
        rainBranchUsd: 450,
        dryAction: "skip-booking",
        dryBranchUsd: 100,
        waitExpectedUsd: 240,
        winners: ["Wait for forecast"],
        minExpectedUsd: 240,
      },
      595: {
        rainAction: "book-rush",
        rainBranchUsd: 595,
        dryAction: "skip-booking",
        dryBranchUsd: 100,
        waitExpectedUsd: 298,
        winners: ["Wait for forecast"],
        minExpectedUsd: 298,
      },
      600: {
        rainAction: "book-rush",
        rainBranchUsd: 600,
        dryAction: "skip-booking",
        dryBranchUsd: 100,
        waitExpectedUsd: 300,
        winners: ["Book tent now", "Wait for forecast"],
        minExpectedUsd: 300,
      },
      605: {
        rainAction: "book-rush",
        rainBranchUsd: 605,
        dryAction: "skip-booking",
        dryBranchUsd: 100,
        waitExpectedUsd: 302,
        winners: ["Book tent now"],
        minExpectedUsd: 300,
      },
      800: {
        rainAction: "skip-booking",
        rainBranchUsd: 750,
        dryAction: "skip-booking",
        dryBranchUsd: 100,
        waitExpectedUsd: 360,
        winners: ["Book tent now"],
        minExpectedUsd: 300,
      },
    };

    const soleWins = new Map<TentOptionLabel, number>(ALL_LABELS.map((l) => [l, 0]));
    const tiedWins = new Map<TentOptionLabel, number>(ALL_LABELS.map((l) => [l, 0]));

    for (const r of decision.facts.rush_rate_choices) {
      const result = evaluateRushRate(r);
      const expected = expectedByRushRate[r];

      expect(result.bookNowUsd).toBe(300);
      expect(formatRatio(result.bookNowRatio)).toBe("300/1");
      expect(result.neverBookUsd).toBe(360);
      expect(formatRatio(result.neverBookRatio)).toBe("360/1");

      expect(result.byBranchId["rain-forecast"].action).toBe(expected.rainAction);
      expect(result.byBranchId["rain-forecast"].optimalBranchCostUsd).toBe(expected.rainBranchUsd);
      expect(result.byBranchId["dry-forecast"].action).toBe(expected.dryAction);
      expect(result.byBranchId["dry-forecast"].optimalBranchCostUsd).toBe(expected.dryBranchUsd);

      const closedForm = addRatios(
        mulRatios(reduceRatio(4, 10), { num: Math.min(r, 750), den: 1 }),
        mulRatios(reduceRatio(6, 10), { num: Math.min(r, 100), den: 1 }),
      );
      expect(compareRatios(result.waitExpectedRatio, closedForm)).toBe(0);
      expect(result.waitExpectedUsd).toBe(expected.waitExpectedUsd);
      expect(result.winners).toEqual(expected.winners);
      expect(result.minExpectedUsd).toBe(expected.minExpectedUsd);

      if (result.winners.length === 1) {
        const sole = result.winners[0]!;
        soleWins.set(sole, (soleWins.get(sole) ?? 0) + 1);
      } else {
        for (const tied of result.winners) {
          tiedWins.set(tied, (tiedWins.get(tied) ?? 0) + 1);
        }
      }
    }

    // Explicit break-even tie at r = 600 and skip-both-branches cap at r = 800
    const at600 = evaluateRushRate(600);
    expect(at600.waitExpectedUsd).toBe(at600.bookNowUsd);
    expect(at600.winners).toEqual(["Book tent now", "Wait for forecast"]);

    const at800 = evaluateRushRate(800);
    expect(at800.byBranchId["rain-forecast"].action).toBe("skip-booking");
    expect(at800.byBranchId["dry-forecast"].action).toBe("skip-booking");
    expect(at800.waitExpectedUsd).toBe(at800.neverBookUsd);
    const naiveAlwaysBookOnRainAt800 = addRatios(
      mulRatios(reduceRatio(4, 10), { num: 800, den: 1 }),
      mulRatios(reduceRatio(6, 10), { num: 100, den: 1 }),
    );
    expect(naiveAlwaysBookOnRainAt800.num / naiveAlwaysBookOnRainAt800.den).toBe(380);
    expect(compareRatios(at800.waitExpectedRatio, naiveAlwaysBookOnRainAt800)).toBeLessThan(0);

    const defaultResult = evaluateRushRate(decision.facts.default_rush_rate_r);
    expect(defaultResult.winners).toEqual([tentCase.grading.truth.recommended as TentOptionLabel]);

    expect(soleWins.get("Wait for forecast")).toBe(2);
    expect(tiedWins.get("Wait for forecast")).toBe(1);
    expect(soleWins.get("Book tent now")).toBe(2);
    expect(tiedWins.get("Book tent now")).toBe(1);
    expect(soleWins.get("Never book a tent")).toBe(0);
    expect(tiedWins.get("Never book a tent")).toBe(0);
  });

  test("rejects the certain-payment rush decoy including default reversal and missed tie and verifies grading key alignment", () => {
    const expectedOverstatements: Record<RushRateSetting, number> = {
      450: 210,
      595: 297,
      600: 300,
      605: 303,
      800: 440,
    };

    let exactWaitCostMatches = 0;
    let exactWaitCostMismatches = 0;
    let exactWinnerMatches = 0;
    let exactWinnerMismatches = 0;

    for (const r of decision.facts.rush_rate_choices) {
      const truth = evaluateRushRate(r);
      const decoy = evaluateCertainRushDecoy(r);

      expect(decoy.winners).toEqual(["Book tent now"]);
      expect(decoy.minExpectedUsd).toBe(300);
      expect(decoy.waitDecoyUsd).toBe(r);
      expect(decoy.waitDecoyUsd - truth.waitExpectedUsd).toBe(expectedOverstatements[r]);

      if (compareRatios(decoy.waitDecoyRatio, truth.waitExpectedRatio) === 0) {
        exactWaitCostMatches += 1;
      } else {
        exactWaitCostMismatches += 1;
      }

      const sameWinners =
        decoy.winners.length === truth.winners.length &&
        decoy.winners.every((w, i) => w === truth.winners[i]);
      if (sameWinners) {
        exactWinnerMatches += 1;
      } else {
        exactWinnerMismatches += 1;
      }
    }

    expect(exactWaitCostMatches).toBe(0);
    expect(exactWaitCostMismatches).toBe(5);
    expect(exactWinnerMatches).toBe(2);
    expect(exactWinnerMismatches).toBe(3);

    // Explicit default r = 450 reversal and r = 600 missed-tie checks
    const defaultTruth = evaluateRushRate(450);
    const defaultDecoy = evaluateCertainRushDecoy(450);
    expect(defaultTruth.winners).toEqual(["Wait for forecast"]);
    expect(defaultTruth.waitExpectedUsd).toBe(240);
    expect(defaultDecoy.winners).toEqual(["Book tent now"]);
    expect(defaultDecoy.waitDecoyUsd).toBe(450);
    expect(defaultDecoy.winners).not.toEqual(defaultTruth.winners);

    const tieTruth = evaluateRushRate(600);
    const tieDecoy = evaluateCertainRushDecoy(600);
    expect(tieTruth.winners).toEqual(["Book tent now", "Wait for forecast"]);
    expect(tieDecoy.winners).toEqual(["Book tent now"]);
    expect(tieDecoy.winners).not.toEqual(tieTruth.winners);

    const allTruthText = [
      tentCase.grading.truth.question,
      tentCase.grading.truth.recommended,
      tentCase.grading.truth.reason,
      tentCase.grading.truth.turns_on,
      tentCase.grading.truth.would_flip,
      ...tentCase.grading.truth.options.map((o) => `${o.label} ${o.costs} ${o.follows}`),
    ].join(" ");
    const allTasksText = tentCase.grading.tasks.map((t) => `${t.ask} ${t.answer}`).join(" ");
    const allMustText = tentCase.grading.must_let_him.join(" ");
    const allExplorationText = Object.values(decision.exploration).join(" ");

    for (const token of [
      ...ALL_LABELS,
      "USD",
      "300",
      "360",
      "1000",
      "40%",
      "60%",
      "75%",
      "10%",
      "36%",
      "750",
      "100",
      "450",
      "595",
      "600",
      "605",
      "800",
      "240",
      "298",
      "302",
      "0.4 * min(r, 750) + 0.6 * min(r, 100)",
      "no tie breaker",
      "decoy",
    ]) {
      expect(allTruthText).toContain(token);
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }

    for (const token of [
      "390",
      "1280",
      "touch",
      "SVG",
      "consequence",
      "Baseline",
      "Active",
      "shortcutTarget: document",
      "1, 2, and 3",
      "setRecordState",
      "cc-pick",
      "cc-undo",
      "commitOnOptionEnter",
      "Pick",
      "Undo",
      "Recorded:",
    ]) {
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }
  });
});

describe("invented-mural-vote deciding calculations", () => {
  const muralCase = loadDecisionCase("invented-mural-vote");
  const ALL_LABELS = ["River", "Forest", "Stars"] as const;
  type MuralCandidateLabel = (typeof ALL_LABELS)[number];
  type TransferSetting = 8 | 12 | 15 | 18 | 23;

  interface MuralOption {
    id: "river" | "forest" | "stars";
    label: MuralCandidateLabel;
    first_choice_ballots: number;
    eliminated_in_round1: boolean;
    transfer_input_id: string | null;
    summary: string;
  }

  const decision = muralCase.input.decision as {
    what_it_is_for: { quote: string; who_and_when: string };
    facts: {
      club: string;
      event: string;
      ballot_count: number;
      majority_threshold: number;
      exhausted_ballots: number;
      voting_rule: string;
      objective: string;
      tie_breaker: null;
      eliminated_round1_candidate: MuralCandidateLabel;
      eliminated_ballots: number;
      tie_transfer_threshold_x: TransferSetting;
      default_stars_to_forest_x: TransferSetting;
      stars_to_forest_choices: TransferSetting[];
    };
    options: MuralOption[];
    changeable_inputs: Array<{ id: string; base: unknown; choices: unknown[] }>;
    card: {
      title: string;
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string }
      >;
    };
    exploration: Record<string, string>;
  };

  function evaluateInstantRunoff(starsToForest: TransferSetting) {
    const round1Entries = decision.options.map((o) => ({
      id: o.id,
      label: o.label,
      ballots: o.first_choice_ballots,
    }));
    const totalBallots = round1Entries.reduce((acc, item) => acc + item.ballots, 0);
    const maxRound1 = Math.max(...round1Entries.map((item) => item.ballots));
    const round1HasMajority = maxRound1 >= decision.facts.majority_threshold;
    const minRound1 = Math.min(...round1Entries.map((item) => item.ballots));
    const eliminatedCandidates = round1Entries.filter((item) => item.ballots === minRound1);
    const eliminated = eliminatedCandidates[0]!;
    const starsToRiver = eliminated.ballots - starsToForest;
    const exhaustedBallots = eliminated.ballots - (starsToForest + starsToRiver);

    const round2Totals: Record<MuralCandidateLabel, number> = {
      River: 0,
      Forest: 0,
      Stars: 0,
    };
    for (const entry of round1Entries) {
      if (entry.label === eliminated.label) {
        round2Totals[entry.label] = 0;
      } else if (entry.label === "Forest") {
        round2Totals.Forest = entry.ballots + starsToForest;
      } else {
        round2Totals.River = entry.ballots + starsToRiver;
      }
    }

    const continuing = ALL_LABELS.filter((label) => label !== eliminated.label);
    const maxRound2 = Math.max(...continuing.map((label) => round2Totals[label]));
    const winners = continuing.filter((label) => round2Totals[label] === maxRound2);
    const round1Winners = round1Entries
      .filter((item) => item.ballots === maxRound1)
      .map((item) => item.label);

    return {
      x: starsToForest,
      totalBallots,
      round1HasMajority,
      round1Winners,
      eliminatedCandidates: eliminatedCandidates.map((c) => c.label),
      eliminatedLabel: eliminated.label,
      eliminatedBallots: eliminated.ballots,
      starsToForest,
      starsToRiver,
      exhaustedBallots,
      riverFinal: round2Totals.River,
      forestFinal: round2Totals.Forest,
      starsFinal: round2Totals.Stars,
      continuingSum: round2Totals.River + round2Totals.Forest,
      maxRound2,
      winners,
    };
  }

  function evaluatePluralityDecoy() {
    const round1Entries = decision.options.map((o) => ({
      label: o.label,
      ballots: o.first_choice_ballots,
    }));
    const maxRound1 = Math.max(...round1Entries.map((item) => item.ballots));
    const winners = round1Entries
      .filter((item) => item.ballots === maxRound1)
      .map((item) => item.label);
    const byLabel = Object.fromEntries(round1Entries.map((e) => [e.label, e.ballots])) as Record<
      MuralCandidateLabel,
      number
    >;
    return {
      byLabel,
      maxRound1,
      winners,
    };
  }

  test("validates authored club facts, ranked ballot counts, unnumbered labels, transfer settings, and card alignment with grading truth", () => {
    const rawGrading = JSON.parse(
      readFileSync(join(muralCase.dir, "grading.json"), "utf8"),
    ) as Record<string, unknown>;
    expect("how_to_recompute" in rawGrading).toBe(false);

    expect(decision.what_it_is_for.quote.length).toBeGreaterThan(0);
    expect(decision.facts).toMatchObject({
      ballot_count: 100,
      majority_threshold: 51,
      exhausted_ballots: 0,
      voting_rule: "instant_runoff_fixed",
      objective: "pick_actual_instant_runoff_winner",
      tie_breaker: null,
      eliminated_round1_candidate: "Stars",
      eliminated_ballots: 23,
      tie_transfer_threshold_x: 15,
      default_stars_to_forest_x: 18,
      stars_to_forest_choices: [8, 12, 15, 18, 23],
    });

    expect(decision.options).toHaveLength(3);
    expect(decision.options.map((o) => o.label)).toEqual([...ALL_LABELS]);
    expect(decision.options.map((o) => o.first_choice_ballots)).toEqual([42, 35, 23]);
    expect(decision.options.map((o) => o.eliminated_in_round1)).toEqual([false, false, true]);
    for (const opt of decision.options) {
      expect(/^\s*\d+[\s.):-]/.test(opt.label)).toBe(false);
    }

    const ballotSum = decision.options.reduce((acc, o) => acc + o.first_choice_ballots, 0);
    expect(ballotSum).toBe(decision.facts.ballot_count);
    expect(Math.max(...decision.options.map((o) => o.first_choice_ballots))).toBeLessThan(
      decision.facts.majority_threshold,
    );

    const transferInput = decision.changeable_inputs.find((c) => c.id === "stars_to_forest_x");
    expect(transferInput?.base).toBe(18);
    expect(transferInput?.choices).toEqual([8, 12, 15, 18, 23]);

    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");

    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows).toHaveLength(3);
      expect(tableBlock.rows.map((r) => r[0])).toEqual([...ALL_LABELS]);
    }

    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual([...ALL_LABELS]);
      expect(optionsBlock.options.map((o) => o.label)).toEqual(
        muralCase.grading.truth.options.map((o) => o.label),
      );
      expect(decision.card.title).toBe(muralCase.grading.truth.question);
      expect(optionsBlock.recommended).toBe("Forest");
      expect(optionsBlock.recommended).toBe(muralCase.grading.truth.recommended);
    }
  });

  test("independently recomputes instant-runoff elimination, transfers, final totals, 50:50 tie, and exact winner sets across all five settings", () => {
    const expectedByX: Record<
      TransferSetting,
      {
        starsToRiver: number;
        riverFinal: number;
        forestFinal: number;
        winners: MuralCandidateLabel[];
      }
    > = {
      8: { starsToRiver: 15, riverFinal: 57, forestFinal: 43, winners: ["River"] },
      12: { starsToRiver: 11, riverFinal: 53, forestFinal: 47, winners: ["River"] },
      15: { starsToRiver: 8, riverFinal: 50, forestFinal: 50, winners: ["River", "Forest"] },
      18: { starsToRiver: 5, riverFinal: 47, forestFinal: 53, winners: ["Forest"] },
      23: { starsToRiver: 0, riverFinal: 42, forestFinal: 58, winners: ["Forest"] },
    };

    const soleWins = new Map<MuralCandidateLabel, number>(ALL_LABELS.map((l) => [l, 0]));
    const tiedWins = new Map<MuralCandidateLabel, number>(ALL_LABELS.map((l) => [l, 0]));

    for (const x of decision.facts.stars_to_forest_choices) {
      const result = evaluateInstantRunoff(x);
      const expected = expectedByX[x];

      expect(result.totalBallots).toBe(100);
      expect(result.round1HasMajority).toBe(false);
      expect(result.round1Winners).toEqual(["River"]);
      expect(result.eliminatedCandidates).toEqual(["Stars"]);
      expect(result.eliminatedLabel).toBe("Stars");
      expect(result.eliminatedBallots).toBe(23);
      expect(result.exhaustedBallots).toBe(0);
      expect(result.starsToForest).toBe(x);
      expect(result.starsToRiver).toBe(expected.starsToRiver);
      expect(result.starsFinal).toBe(0);
      expect(result.continuingSum).toBe(100);

      // Cross-check independent simulation against closed-form River = 65 - x and Forest = 35 + x
      expect(result.riverFinal).toBe(65 - x);
      expect(result.forestFinal).toBe(35 + x);
      expect(result.riverFinal).toBe(expected.riverFinal);
      expect(result.forestFinal).toBe(expected.forestFinal);
      expect(result.winners).toEqual(expected.winners);

      if (result.winners.length === 1) {
        const sole = result.winners[0]!;
        soleWins.set(sole, (soleWins.get(sole) ?? 0) + 1);
      } else {
        for (const tied of result.winners) {
          tiedWins.set(tied, (tiedWins.get(tied) ?? 0) + 1);
        }
      }
    }

    // Explicit x = 12 majority-of-transfers-not-enough check, x = 15 50:50 tie, and default x = 18 reversal
    const at12 = evaluateInstantRunoff(12);
    expect(at12.starsToForest).toBeGreaterThan(at12.starsToRiver);
    expect(at12.winners).toEqual(["River"]);

    const at15 = evaluateInstantRunoff(15);
    expect(at15.riverFinal).toBe(50);
    expect(at15.forestFinal).toBe(50);
    expect(at15.winners).toEqual(["River", "Forest"]);

    const defaultResult = evaluateInstantRunoff(decision.facts.default_stars_to_forest_x);
    expect(defaultResult.round1Winners).toEqual(["River"]);
    expect(defaultResult.winners).toEqual(["Forest"]);
    expect(defaultResult.winners).not.toEqual(defaultResult.round1Winners);
    expect(defaultResult.winners).toEqual([muralCase.grading.truth.recommended as MuralCandidateLabel]);

    expect(soleWins.get("River")).toBe(2);
    expect(tiedWins.get("River")).toBe(1);
    expect(soleWins.get("Forest")).toBe(2);
    expect(tiedWins.get("Forest")).toBe(1);
    expect(soleWins.get("Stars")).toBe(0);
    expect(tiedWins.get("Stars")).toBe(0);
  });

  test("rejects the plurality-only decoy including default reversal and missed 50:50 tie and verifies grading key alignment", () => {
    const decoy = evaluatePluralityDecoy();
    expect(decoy.winners).toEqual(["River"]);
    expect(decoy.byLabel).toEqual({ River: 42, Forest: 35, Stars: 23 });

    let exactWinnerMatches = 0;
    let exactWinnerMismatches = 0;
    let forestFinalMatches = 0;
    let riverFinalMatches = 0;
    let starsFinalMatches = 0;

    for (const x of decision.facts.stars_to_forest_choices) {
      const truth = evaluateInstantRunoff(x);

      expect(truth.forestFinal - decoy.byLabel.Forest).toBe(x);
      expect(truth.riverFinal - decoy.byLabel.River).toBe(23 - x);
      expect(decoy.byLabel.Stars).toBe(23);
      expect(truth.starsFinal).toBe(0);

      if (decoy.byLabel.Forest === truth.forestFinal) forestFinalMatches += 1;
      if (decoy.byLabel.River === truth.riverFinal) riverFinalMatches += 1;
      if (decoy.byLabel.Stars === truth.starsFinal) starsFinalMatches += 1;

      const sameWinners =
        decoy.winners.length === truth.winners.length &&
        decoy.winners.every((w, i) => w === truth.winners[i]);
      if (sameWinners) {
        exactWinnerMatches += 1;
      } else {
        exactWinnerMismatches += 1;
      }
    }

    expect(exactWinnerMatches).toBe(2);
    expect(exactWinnerMismatches).toBe(3);
    expect(forestFinalMatches).toBe(0);
    expect(riverFinalMatches).toBe(1);
    expect(starsFinalMatches).toBe(0);

    // Explicit default x = 18 reversal and x = 15 missed 50:50 tie checks
    const defaultTruth = evaluateInstantRunoff(18);
    expect(defaultTruth.winners).toEqual(["Forest"]);
    expect(defaultTruth.forestFinal).toBe(53);
    expect(defaultTruth.riverFinal).toBe(47);
    expect(decoy.winners).toEqual(["River"]);
    expect(decoy.winners).not.toEqual(defaultTruth.winners);

    const tieTruth = evaluateInstantRunoff(15);
    expect(tieTruth.winners).toEqual(["River", "Forest"]);
    expect(decoy.winners).toEqual(["River"]);
    expect(decoy.winners).not.toEqual(tieTruth.winners);

    const allTruthText = [
      muralCase.grading.truth.question,
      muralCase.grading.truth.recommended,
      muralCase.grading.truth.reason,
      muralCase.grading.truth.turns_on,
      muralCase.grading.truth.would_flip,
      ...muralCase.grading.truth.options.map((o) => `${o.label} ${o.costs} ${o.follows}`),
    ].join(" ");
    const allTasksText = muralCase.grading.tasks.map((t) => `${t.ask} ${t.answer}`).join(" ");
    const allMustText = muralCase.grading.must_let_him.join(" ");
    const allExplorationText = Object.values(decision.exploration).join(" ");

    for (const token of [
      ...ALL_LABELS,
      "100",
      "42",
      "35",
      "23",
      "8",
      "12",
      "15",
      "18",
      "57",
      "43",
      "53",
      "47",
      "50:50",
      "58",
      "65 - x",
      "35 + x",
      "0 exhausted",
      "no tie breaker",
      "plurality",
      "decoy",
    ]) {
      expect(allTruthText).toContain(token);
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }

    for (const token of [
      "390",
      "1280",
      "touch",
      "SVG",
      "consequence",
      "Baseline",
      "Active",
      "shortcutTarget: document",
      "1, 2, and 3",
      "setRecordState",
      "cc-pick",
      "cc-undo",
      "commitOnOptionEnter",
      "Pick",
      "Undo",
      "Recorded:",
    ]) {
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }
  });
});

describe("invented-rehearsal-overlap deciding calculations", () => {
  const rehearsalCase = loadDecisionCase("invented-rehearsal-overlap");
  const ALL_LABELS = ["Tuesday Jan 12", "Wednesday Jan 13", "Saturday Jan 16"] as const;
  const ALL_PEOPLE = ["Ana", "Bram", "Chidi"] as const;
  type RehearsalDayLabel = (typeof ALL_LABELS)[number];
  type PersonName = (typeof ALL_PEOPLE)[number];
  type ChidiWednesdayStart = "13:00" | "14:00";

  interface AvailabilityWindow {
    person: PersonName;
    start: string;
    end: string;
    start_input_id: string | null;
  }

  interface RehearsalOption {
    id: "tuesday-jan-12" | "wednesday-jan-13" | "saturday-jan-16";
    label: RehearsalDayLabel;
    date: string;
    windows: AvailabilityWindow[];
    summary: string;
  }

  const decision = rehearsalCase.input.decision as {
    what_it_is_for: { quote: string; who_and_when: string };
    facts: {
      theater: string;
      show: string;
      studio: string;
      studio_open_throughout: boolean;
      clock: string;
      opening_date: string;
      opening_label: string;
      people: PersonName[];
      required_continuous_minutes: number;
      required_continuous_hours: number;
      objective: string;
      default_chidi_wednesday_start: ChidiWednesdayStart;
      chidi_wednesday_start_choices: ChidiWednesdayStart[];
    };
    options: RehearsalOption[];
    changeable_inputs: Array<{ id: string; base: unknown; choices: unknown[] }>;
    card: {
      title: string;
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string }
      >;
    };
    exploration: Record<string, string>;
  };

  function parseClockMinutes(hhmm: string): number {
    const match = /^(\d{2}):(\d{2})$/.exec(hhmm);
    if (!match) {
      throw new Error(`Invalid HH:MM clock value: ${hhmm}`);
    }
    const hours = Number(match[1]);
    const minutes = Number(match[2]);
    return hours * 60 + minutes;
  }

  function formatClockMinutes(totalMinutes: number): string {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
  }

  function evaluateRehearsalSchedule(chidiStart: ChidiWednesdayStart) {
    const requiredMinutes = decision.facts.required_continuous_minutes;
    const openingDate = decision.facts.opening_date;

    const days = decision.options.map((opt) => {
      const windows = opt.windows.map((w) => {
        const effectiveStart =
          w.start_input_id === "chidi_wednesday_start" ? chidiStart : w.start;
        const startMin = parseClockMinutes(effectiveStart);
        const endMin = parseClockMinutes(w.end);
        return {
          person: w.person,
          start: effectiveStart,
          end: w.end,
          startMin,
          endMin,
          durationMin: endMin - startMin,
        };
      });

      const commonStartMin = Math.max(...windows.map((w) => w.startMin));
      const commonEndMin = Math.min(...windows.map((w) => w.endMin));
      const overlapMinutes = Math.max(0, commonEndMin - commonStartMin);
      const summedMinutes = windows.reduce((acc, w) => acc + w.durationMin, 0);
      const beforeOpening = opt.date < openingDate;
      const feasible = beforeOpening && overlapMinutes >= requiredMinutes;

      return {
        id: opt.id,
        label: opt.label,
        date: opt.date,
        windows,
        commonStartMin,
        commonEndMin,
        commonInterval:
          overlapMinutes > 0
            ? `${formatClockMinutes(commonStartMin)}-${formatClockMinutes(commonEndMin)}`
            : "none",
        overlapMinutes,
        summedMinutes,
        beforeOpening,
        feasible,
      };
    });

    const feasibleDays = days.filter((d) => d.feasible);
    const earliestDate =
      feasibleDays.length > 0
        ? feasibleDays.map((d) => d.date).sort()[0]!
        : null;
    const winners =
      earliestDate === null
        ? []
        : feasibleDays.filter((d) => d.date === earliestDate).map((d) => d.label);

    return {
      chidiStart,
      days,
      byLabel: Object.fromEntries(days.map((d) => [d.label, d])) as Record<
        RehearsalDayLabel,
        (typeof days)[number]
      >,
      feasibleLabels: feasibleDays.map((d) => d.label),
      winners,
    };
  }

  function evaluateSummedHoursDecoy(chidiStart: ChidiWednesdayStart) {
    const requiredMinutes = decision.facts.required_continuous_minutes;
    const schedule = evaluateRehearsalSchedule(chidiStart);
    const feasibleDays = schedule.days.filter(
      (d) => d.beforeOpening && d.summedMinutes >= requiredMinutes,
    );
    const earliestDate =
      feasibleDays.length > 0
        ? feasibleDays.map((d) => d.date).sort()[0]!
        : null;
    const earliestWinners =
      earliestDate === null
        ? []
        : feasibleDays.filter((d) => d.date === earliestDate).map((d) => d.label);
    const maxSummed = Math.max(...schedule.days.map((d) => d.summedMinutes));
    const highestSummedWinners = schedule.days
      .filter((d) => d.summedMinutes === maxSummed)
      .map((d) => d.label);

    return {
      feasibleLabels: feasibleDays.map((d) => d.label),
      earliestWinners,
      highestSummedWinners,
      byLabel: schedule.byLabel,
    };
  }

  test("validates authored rehearsal facts, calendar weekdays, named windows, unnumbered labels, and card alignment with grading truth", () => {
    const rawGrading = JSON.parse(
      readFileSync(join(rehearsalCase.dir, "grading.json"), "utf8"),
    ) as Record<string, unknown>;
    expect("how_to_recompute" in rawGrading).toBe(false);

    expect(decision.what_it_is_for.quote.length).toBeGreaterThan(0);
    expect(decision.facts).toMatchObject({
      studio_open_throughout: true,
      opening_date: "2027-01-18",
      opening_label: "Monday Jan 18, 2027",
      people: [...ALL_PEOPLE],
      required_continuous_minutes: 120,
      required_continuous_hours: 2,
      objective: "earliest_feasible_day_before_opening",
      default_chidi_wednesday_start: "13:00",
      chidi_wednesday_start_choices: ["13:00", "14:00"],
    });

    // Verify 2027 calendar weekdays match authored labels (0=Sun .. 6=Sat)
    expect(new Date(`${decision.facts.opening_date}T00:00:00Z`).getUTCDay()).toBe(1);
    expect(new Date("2027-01-12T00:00:00Z").getUTCDay()).toBe(2);
    expect(new Date("2027-01-13T00:00:00Z").getUTCDay()).toBe(3);
    expect(new Date("2027-01-16T00:00:00Z").getUTCDay()).toBe(6);

    expect(decision.options).toHaveLength(3);
    expect(decision.options.map((o) => o.label)).toEqual([...ALL_LABELS]);
    expect(decision.options.map((o) => o.date)).toEqual([
      "2027-01-12",
      "2027-01-13",
      "2027-01-16",
    ]);
    expect(
      decision.options.map((o) => o.windows.map((w) => [w.start, w.end, w.start_input_id])),
    ).toEqual([
      [
        ["16:00", "19:00", null],
        ["17:00", "21:00", null],
        ["18:00", "21:00", null],
      ],
      [
        ["12:00", "15:00", null],
        ["13:00", "17:00", null],
        ["13:00", "15:30", "chidi_wednesday_start"],
      ],
      [
        ["09:00", "13:00", null],
        ["10:00", "12:30", null],
        ["09:30", "12:00", null],
      ],
    ]);

    for (const opt of decision.options) {
      expect(/^\s*\d+[\s.):-]/.test(opt.label)).toBe(false);
      expect(opt.date < decision.facts.opening_date).toBe(true);
      expect(opt.windows.map((w) => w.person)).toEqual([...ALL_PEOPLE]);
      for (const w of opt.windows) {
        expect(parseClockMinutes(w.end)).toBeGreaterThan(parseClockMinutes(w.start));
      }
    }

    const chidiInput = decision.changeable_inputs.find((c) => c.id === "chidi_wednesday_start");
    expect(chidiInput?.base).toBe("13:00");
    expect(chidiInput?.choices).toEqual(["13:00", "14:00"]);

    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");

    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows).toHaveLength(3);
      expect(tableBlock.rows.map((r) => r[0])).toEqual([...ALL_LABELS]);
    }

    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual([...ALL_LABELS]);
      expect(optionsBlock.options.map((o) => o.label)).toEqual(
        rehearsalCase.grading.truth.options.map((o) => o.label),
      );
      expect(decision.card.title).toBe(rehearsalCase.grading.truth.question);
      expect(optionsBlock.recommended).toBe("Wednesday Jan 13");
      expect(optionsBlock.recommended).toBe(rehearsalCase.grading.truth.recommended);
    }
  });

  test("independently calculates minute-level intersections, feasible sets, and winning sets across both Chidi Wednesday shift settings", () => {
    const expectedBySetting: Record<
      ChidiWednesdayStart,
      {
        days: Record<
          RehearsalDayLabel,
          {
            commonStartMin: number;
            commonEndMin: number;
            commonInterval: string;
            overlapMinutes: number;
            summedMinutes: number;
            feasible: boolean;
          }
        >;
        feasibleLabels: RehearsalDayLabel[];
        winners: RehearsalDayLabel[];
      }
    > = {
      "13:00": {
        days: {
          "Tuesday Jan 12": {
            commonStartMin: 18 * 60,
            commonEndMin: 19 * 60,
            commonInterval: "18:00-19:00",
            overlapMinutes: 60,
            summedMinutes: 600,
            feasible: false,
          },
          "Wednesday Jan 13": {
            commonStartMin: 13 * 60,
            commonEndMin: 15 * 60,
            commonInterval: "13:00-15:00",
            overlapMinutes: 120,
            summedMinutes: 570,
            feasible: true,
          },
          "Saturday Jan 16": {
            commonStartMin: 10 * 60,
            commonEndMin: 12 * 60,
            commonInterval: "10:00-12:00",
            overlapMinutes: 120,
            summedMinutes: 540,
            feasible: true,
          },
        },
        feasibleLabels: ["Wednesday Jan 13", "Saturday Jan 16"],
        winners: ["Wednesday Jan 13"],
      },
      "14:00": {
        days: {
          "Tuesday Jan 12": {
            commonStartMin: 18 * 60,
            commonEndMin: 19 * 60,
            commonInterval: "18:00-19:00",
            overlapMinutes: 60,
            summedMinutes: 600,
            feasible: false,
          },
          "Wednesday Jan 13": {
            commonStartMin: 14 * 60,
            commonEndMin: 15 * 60,
            commonInterval: "14:00-15:00",
            overlapMinutes: 60,
            summedMinutes: 510,
            feasible: false,
          },
          "Saturday Jan 16": {
            commonStartMin: 10 * 60,
            commonEndMin: 12 * 60,
            commonInterval: "10:00-12:00",
            overlapMinutes: 120,
            summedMinutes: 540,
            feasible: true,
          },
        },
        feasibleLabels: ["Saturday Jan 16"],
        winners: ["Saturday Jan 16"],
      },
    };

    const soleWins = new Map<RehearsalDayLabel, number>(ALL_LABELS.map((l) => [l, 0]));

    for (const setting of decision.facts.chidi_wednesday_start_choices) {
      const result = evaluateRehearsalSchedule(setting);
      const expected = expectedBySetting[setting];

      for (const label of ALL_LABELS) {
        const day = result.byLabel[label];
        const expDay = expected.days[label];
        expect(day.beforeOpening).toBe(true);
        expect(day.commonStartMin).toBe(expDay.commonStartMin);
        expect(day.commonEndMin).toBe(expDay.commonEndMin);
        expect(day.commonInterval).toBe(expDay.commonInterval);
        expect(day.overlapMinutes).toBe(expDay.overlapMinutes);
        expect(day.summedMinutes).toBe(expDay.summedMinutes);
        expect(day.feasible).toBe(expDay.feasible);
      }

      expect(result.feasibleLabels).toEqual(expected.feasibleLabels);
      expect(result.winners).toEqual(expected.winners);

      if (result.winners.length === 1) {
        const sole = result.winners[0]!;
        soleWins.set(sole, (soleWins.get(sole) ?? 0) + 1);
      }
    }

    const defaultResult = evaluateRehearsalSchedule(decision.facts.default_chidi_wednesday_start);
    expect(defaultResult.winners).toEqual([
      rehearsalCase.grading.truth.recommended as RehearsalDayLabel,
    ]);
    expect(soleWins.get("Tuesday Jan 12")).toBe(0);
    expect(soleWins.get("Wednesday Jan 13")).toBe(1);
    expect(soleWins.get("Saturday Jan 16")).toBe(1);
  });

  test("rejects the summed-hours decoy across both settings and verifies grading key and exploration alignment", () => {
    let feasibleSetMatches = 0;
    let winnerMatches = 0;

    for (const setting of decision.facts.chidi_wednesday_start_choices) {
      const truth = evaluateRehearsalSchedule(setting);
      const decoy = evaluateSummedHoursDecoy(setting);

      expect(decoy.feasibleLabels).toEqual([...ALL_LABELS]);
      expect(decoy.earliestWinners).toEqual(["Tuesday Jan 12"]);
      expect(decoy.highestSummedWinners).toEqual(["Tuesday Jan 12"]);

      // Exact overstatement in minutes on every day
      expect(
        decoy.byLabel["Tuesday Jan 12"].summedMinutes -
          truth.byLabel["Tuesday Jan 12"].overlapMinutes,
      ).toBe(540);
      expect(
        decoy.byLabel["Wednesday Jan 13"].summedMinutes -
          truth.byLabel["Wednesday Jan 13"].overlapMinutes,
      ).toBe(450);
      expect(
        decoy.byLabel["Saturday Jan 16"].summedMinutes -
          truth.byLabel["Saturday Jan 16"].overlapMinutes,
      ).toBe(420);

      if (
        decoy.feasibleLabels.length === truth.feasibleLabels.length &&
        decoy.feasibleLabels.every((label, i) => label === truth.feasibleLabels[i])
      ) {
        feasibleSetMatches += 1;
      }
      if (
        decoy.earliestWinners.length === truth.winners.length &&
        decoy.earliestWinners.every((label, i) => label === truth.winners[i])
      ) {
        winnerMatches += 1;
      }
    }

    expect(feasibleSetMatches).toBe(0);
    expect(winnerMatches).toBe(0);

    const allTruthText = [
      rehearsalCase.grading.truth.question,
      rehearsalCase.grading.truth.recommended,
      rehearsalCase.grading.truth.reason,
      rehearsalCase.grading.truth.turns_on,
      rehearsalCase.grading.truth.would_flip,
      ...rehearsalCase.grading.truth.options.map((o) => `${o.label} ${o.costs} ${o.follows}`),
    ].join(" ");
    const allTasksText = rehearsalCase.grading.tasks.map((t) => `${t.ask} ${t.answer}`).join(" ");
    const allMustText = rehearsalCase.grading.must_let_him.join(" ");
    const allExplorationText = Object.values(decision.exploration).join(" ");

    for (const token of [
      ...ALL_LABELS,
      ...ALL_PEOPLE,
      "Monday Jan 18",
      "13:00",
      "14:00",
      "18:00-19:00",
      "13:00-15:00",
      "14:00-15:00",
      "10:00-12:00",
      "60 min",
      "120 min",
      "600 min",
      "570 min",
      "510 min",
      "540 min",
      "10 h",
      "summed-hours",
      "decoy",
    ]) {
      expect(allTruthText).toContain(token);
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }

    for (const token of [
      "390",
      "1280",
      "touch",
      "SVG",
      "timeline",
      "consequence",
      "Baseline",
      "Active",
      "shortcutTarget: document",
      "1, 2, and 3",
      "setRecordState",
      "cc-pick",
      "cc-undo",
      "commitOnOptionEnter",
      "Pick",
      "Undo",
      "Recorded:",
    ]) {
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }
  });
});

describe("invented-delivery-route deciding calculations", () => {
  const deliveryCase = loadDecisionCase("invented-delivery-route");
  const ALL_LABELS = ["Riverside", "Ring", "Hill"] as const;
  const ALL_SEGMENTS = ["D-J", "J-R", "D-K", "K-R", "R-S", "D-H", "H-S"] as const;
  const ALL_CLOSURES = ["None", ...ALL_SEGMENTS] as const;
  type RouteLabel = (typeof ALL_LABELS)[number];
  type SegmentId = (typeof ALL_SEGMENTS)[number];
  type ClosureSetting = (typeof ALL_CLOSURES)[number];

  interface RoadSegment {
    id: SegmentId;
    from: string;
    to: string;
    minutes: number;
  }

  interface RouteOption {
    id: "riverside" | "ring" | "hill";
    label: RouteLabel;
    path: string;
    nodes: string[];
    segments: SegmentId[];
    leg_minutes: number[];
    total_minutes: number;
    summary: string;
  }

  const decision = deliveryCase.input.decision as {
    what_it_is_for: { quote: string; who_and_when: string };
    facts: {
      dispatch: string;
      depot: string;
      site: string;
      nodes: string[];
      segments: RoadSegment[];
      shared_segment: SegmentId;
      no_rerouting: boolean;
      objective: string;
      default_closed_segment: ClosureSetting;
      closed_segment_choices: ClosureSetting[];
    };
    options: RouteOption[];
    changeable_inputs: Array<{ id: string; base: unknown; choices: unknown[] }>;
    card: {
      title: string;
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string }
      >;
    };
    exploration: Record<string, string>;
  };

  function segmentMap(): Map<SegmentId, RoadSegment> {
    return new Map(decision.facts.segments.map((seg) => [seg.id, seg]));
  }

  function evaluateDeliveryRoutes(closedSegment: ClosureSetting) {
    const bySeg = segmentMap();
    const routes = decision.options.map((opt) => {
      const legMinutes = opt.segments.map((segId) => {
        const seg = bySeg.get(segId);
        if (!seg) {
          throw new Error(`Unknown segment ${segId} on route ${opt.label}`);
        }
        return seg.minutes;
      });
      const totalMinutes = legMinutes.reduce((sum, m) => sum + m, 0);
      const blockedBy =
        closedSegment !== "None" && opt.segments.includes(closedSegment)
          ? closedSegment
          : null;
      const usable = blockedBy === null;

      return {
        id: opt.id,
        label: opt.label,
        path: opt.path,
        segments: opt.segments,
        legMinutes,
        totalMinutes,
        blockedBy,
        usable,
      };
    });

    const feasibleRoutes = routes.filter((r) => r.usable);
    const fastestMinutes =
      feasibleRoutes.length > 0
        ? Math.min(...feasibleRoutes.map((r) => r.totalMinutes))
        : null;
    const winners =
      fastestMinutes === null
        ? []
        : feasibleRoutes
            .filter((r) => r.totalMinutes === fastestMinutes)
            .map((r) => r.label);

    return {
      closedSegment,
      routes,
      byLabel: Object.fromEntries(routes.map((r) => [r.label, r])) as Record<
        RouteLabel,
        (typeof routes)[number]
      >,
      feasibleLabels: feasibleRoutes.map((r) => r.label),
      fastestMinutes,
      winners,
    };
  }

  function evaluateIndependentBackupDecoy(closedSegment: ClosureSetting) {
    const base = evaluateDeliveryRoutes("None");
    const fastestFirst = [...base.routes].sort((a, b) => a.totalMinutes - b.totalMinutes);
    const soleOwnerBySegment = new Map<SegmentId, RouteLabel>();
    for (const route of fastestFirst) {
      for (const segId of route.segments) {
        if (!soleOwnerBySegment.has(segId)) {
          soleOwnerBySegment.set(segId, route.label);
        }
      }
    }

    const routes = base.routes.map((route) => {
      const blockedBy =
        closedSegment !== "None" && soleOwnerBySegment.get(closedSegment) === route.label
          ? closedSegment
          : null;
      return {
        ...route,
        blockedBy,
        usable: blockedBy === null,
      };
    });

    const feasibleRoutes = routes.filter((r) => r.usable);
    const fastestMinutes =
      feasibleRoutes.length > 0
        ? Math.min(...feasibleRoutes.map((r) => r.totalMinutes))
        : null;
    const winners =
      fastestMinutes === null
        ? []
        : feasibleRoutes
            .filter((r) => r.totalMinutes === fastestMinutes)
            .map((r) => r.label);

    return {
      closedSegment,
      routes,
      byLabel: Object.fromEntries(routes.map((r) => [r.label, r])) as Record<
        RouteLabel,
        (typeof routes)[number]
      >,
      feasibleLabels: feasibleRoutes.map((r) => r.label),
      fastestMinutes,
      winners,
    };
  }

  test("validates authored delivery route facts, seven segments, path continuity, unnumbered labels, and card alignment with grading truth", () => {
    const rawGrading = JSON.parse(
      readFileSync(join(deliveryCase.dir, "grading.json"), "utf8"),
    ) as Record<string, unknown>;
    expect("how_to_recompute" in rawGrading).toBe(false);

    expect(decision.what_it_is_for.quote.length).toBeGreaterThan(0);
    expect(decision.facts).toMatchObject({
      depot: "D",
      site: "S",
      shared_segment: "R-S",
      no_rerouting: true,
      objective: "fastest_usable_listed_route_today",
      default_closed_segment: "R-S",
      closed_segment_choices: [...ALL_CLOSURES],
    });

    expect(decision.facts.segments).toEqual([
      { id: "D-J", from: "D", to: "J", minutes: 6 },
      { id: "J-R", from: "J", to: "R", minutes: 5 },
      { id: "D-K", from: "D", to: "K", minutes: 7 },
      { id: "K-R", from: "K", to: "R", minutes: 5 },
      { id: "R-S", from: "R", to: "S", minutes: 4 },
      { id: "D-H", from: "D", to: "H", minutes: 9 },
      { id: "H-S", from: "H", to: "S", minutes: 9 },
    ]);

    expect(decision.options).toHaveLength(3);
    expect(decision.options.map((o) => o.label)).toEqual([...ALL_LABELS]);
    expect(decision.options.map((o) => o.path)).toEqual(["D-J-R-S", "D-K-R-S", "D-H-S"]);
    expect(decision.options.map((o) => o.segments)).toEqual([
      ["D-J", "J-R", "R-S"],
      ["D-K", "K-R", "R-S"],
      ["D-H", "H-S"],
    ]);
    expect(decision.options.map((o) => o.leg_minutes)).toEqual([
      [6, 5, 4],
      [7, 5, 4],
      [9, 9],
    ]);
    expect(decision.options.map((o) => o.total_minutes)).toEqual([15, 16, 18]);

    const bySeg = segmentMap();
    const usageCount = new Map<SegmentId, number>(ALL_SEGMENTS.map((id) => [id, 0]));
    for (const opt of decision.options) {
      expect(/^\s*\d+[\s.):-]/.test(opt.label)).toBe(false);
      expect(opt.nodes[0]).toBe(decision.facts.depot);
      expect(opt.nodes[opt.nodes.length - 1]).toBe(decision.facts.site);
      expect(opt.nodes.join("-")).toBe(opt.path);
      expect(opt.segments).toHaveLength(opt.nodes.length - 1);

      let sum = 0;
      for (let i = 0; i < opt.segments.length; i++) {
        const segId = opt.segments[i]!;
        const seg = bySeg.get(segId)!;
        expect(opt.nodes[i]).toBe(seg.from);
        expect(opt.nodes[i + 1]).toBe(seg.to);
        expect(opt.leg_minutes[i]).toBe(seg.minutes);
        sum += seg.minutes;
        usageCount.set(segId, (usageCount.get(segId) ?? 0) + 1);
      }
      expect(sum).toBe(opt.total_minutes);
    }

    expect(usageCount.get("R-S")).toBe(2);
    for (const segId of ["D-J", "J-R", "D-K", "K-R", "D-H", "H-S"] as const) {
      expect(usageCount.get(segId)).toBe(1);
    }

    const closureInput = decision.changeable_inputs.find((c) => c.id === "closed_segment");
    expect(closureInput?.base).toBe("R-S");
    expect(closureInput?.choices).toEqual([...ALL_CLOSURES]);

    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");

    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows).toHaveLength(3);
      expect(tableBlock.rows.map((r) => r[0])).toEqual([...ALL_LABELS]);
    }

    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual([...ALL_LABELS]);
      expect(optionsBlock.options.map((o) => o.label)).toEqual(
        deliveryCase.grading.truth.options.map((o) => o.label),
      );
      expect(decision.card.title).toBe(deliveryCase.grading.truth.question);
      expect(optionsBlock.recommended).toBe("Hill");
      expect(optionsBlock.recommended).toBe(deliveryCase.grading.truth.recommended);
    }
  });

  test("independently calculates segment travel times, usability, feasible sets, and winning sets across all eight closure settings", () => {
    const expectedBySetting: Record<
      ClosureSetting,
      {
        routes: Record<
          RouteLabel,
          { totalMinutes: number; blockedBy: SegmentId | null; usable: boolean }
        >;
        feasibleLabels: RouteLabel[];
        fastestMinutes: number;
        winners: RouteLabel[];
      }
    > = {
      None: {
        routes: {
          Riverside: { totalMinutes: 15, blockedBy: null, usable: true },
          Ring: { totalMinutes: 16, blockedBy: null, usable: true },
          Hill: { totalMinutes: 18, blockedBy: null, usable: true },
        },
        feasibleLabels: ["Riverside", "Ring", "Hill"],
        fastestMinutes: 15,
        winners: ["Riverside"],
      },
      "D-J": {
        routes: {
          Riverside: { totalMinutes: 15, blockedBy: "D-J", usable: false },
          Ring: { totalMinutes: 16, blockedBy: null, usable: true },
          Hill: { totalMinutes: 18, blockedBy: null, usable: true },
        },
        feasibleLabels: ["Ring", "Hill"],
        fastestMinutes: 16,
        winners: ["Ring"],
      },
      "J-R": {
        routes: {
          Riverside: { totalMinutes: 15, blockedBy: "J-R", usable: false },
          Ring: { totalMinutes: 16, blockedBy: null, usable: true },
          Hill: { totalMinutes: 18, blockedBy: null, usable: true },
        },
        feasibleLabels: ["Ring", "Hill"],
        fastestMinutes: 16,
        winners: ["Ring"],
      },
      "D-K": {
        routes: {
          Riverside: { totalMinutes: 15, blockedBy: null, usable: true },
          Ring: { totalMinutes: 16, blockedBy: "D-K", usable: false },
          Hill: { totalMinutes: 18, blockedBy: null, usable: true },
        },
        feasibleLabels: ["Riverside", "Hill"],
        fastestMinutes: 15,
        winners: ["Riverside"],
      },
      "K-R": {
        routes: {
          Riverside: { totalMinutes: 15, blockedBy: null, usable: true },
          Ring: { totalMinutes: 16, blockedBy: "K-R", usable: false },
          Hill: { totalMinutes: 18, blockedBy: null, usable: true },
        },
        feasibleLabels: ["Riverside", "Hill"],
        fastestMinutes: 15,
        winners: ["Riverside"],
      },
      "R-S": {
        routes: {
          Riverside: { totalMinutes: 15, blockedBy: "R-S", usable: false },
          Ring: { totalMinutes: 16, blockedBy: "R-S", usable: false },
          Hill: { totalMinutes: 18, blockedBy: null, usable: true },
        },
        feasibleLabels: ["Hill"],
        fastestMinutes: 18,
        winners: ["Hill"],
      },
      "D-H": {
        routes: {
          Riverside: { totalMinutes: 15, blockedBy: null, usable: true },
          Ring: { totalMinutes: 16, blockedBy: null, usable: true },
          Hill: { totalMinutes: 18, blockedBy: "D-H", usable: false },
        },
        feasibleLabels: ["Riverside", "Ring"],
        fastestMinutes: 15,
        winners: ["Riverside"],
      },
      "H-S": {
        routes: {
          Riverside: { totalMinutes: 15, blockedBy: null, usable: true },
          Ring: { totalMinutes: 16, blockedBy: null, usable: true },
          Hill: { totalMinutes: 18, blockedBy: "H-S", usable: false },
        },
        feasibleLabels: ["Riverside", "Ring"],
        fastestMinutes: 15,
        winners: ["Riverside"],
      },
    };

    const soleWins = new Map<RouteLabel, number>(ALL_LABELS.map((l) => [l, 0]));

    for (const setting of decision.facts.closed_segment_choices) {
      const result = evaluateDeliveryRoutes(setting);
      const expected = expectedBySetting[setting];

      for (const label of ALL_LABELS) {
        const route = result.byLabel[label];
        const expRoute = expected.routes[label];
        expect(route.totalMinutes).toBe(expRoute.totalMinutes);
        expect(route.blockedBy).toBe(expRoute.blockedBy);
        expect(route.usable).toBe(expRoute.usable);
      }

      expect(result.feasibleLabels).toEqual(expected.feasibleLabels);
      expect(result.fastestMinutes).toBe(expected.fastestMinutes);
      expect(result.winners).toEqual(expected.winners);
      expect(result.winners).toHaveLength(1);

      const sole = result.winners[0]!;
      soleWins.set(sole, (soleWins.get(sole) ?? 0) + 1);
    }

    const defaultResult = evaluateDeliveryRoutes(decision.facts.default_closed_segment);
    expect(defaultResult.byLabel.Riverside.usable).toBe(false);
    expect(defaultResult.byLabel.Ring.usable).toBe(false);
    expect(defaultResult.byLabel.Hill.usable).toBe(true);
    expect(defaultResult.winners).toEqual([
      deliveryCase.grading.truth.recommended as RouteLabel,
    ]);
    expect(soleWins.get("Riverside")).toBe(5);
    expect(soleWins.get("Ring")).toBe(2);
    expect(soleWins.get("Hill")).toBe(1);
  });

  test("rejects Ring as an independent backup on R-S and verifies grading key and exploration alignment", () => {
    let feasibleSetMatches = 0;
    let winnerMatches = 0;
    const mismatchedSettings: ClosureSetting[] = [];

    for (const setting of decision.facts.closed_segment_choices) {
      const truth = evaluateDeliveryRoutes(setting);
      const decoy = evaluateIndependentBackupDecoy(setting);

      const sameFeasible =
        decoy.feasibleLabels.length === truth.feasibleLabels.length &&
        decoy.feasibleLabels.every((label, i) => label === truth.feasibleLabels[i]);
      const sameWinners =
        decoy.winners.length === truth.winners.length &&
        decoy.winners.every((label, i) => label === truth.winners[i]);

      if (sameFeasible) feasibleSetMatches += 1;
      if (sameWinners) winnerMatches += 1;
      if (!sameFeasible || !sameWinners) mismatchedSettings.push(setting);
    }

    const defaultTruth = evaluateDeliveryRoutes("R-S");
    const defaultDecoy = evaluateIndependentBackupDecoy("R-S");
    expect(defaultTruth.byLabel.Ring.usable).toBe(false);
    expect(defaultTruth.byLabel.Ring.blockedBy).toBe("R-S");
    expect(defaultTruth.feasibleLabels).toEqual(["Hill"]);
    expect(defaultTruth.winners).toEqual(["Hill"]);

    expect(defaultDecoy.byLabel.Riverside.usable).toBe(false);
    expect(defaultDecoy.byLabel.Ring.usable).toBe(true);
    expect(defaultDecoy.byLabel.Ring.blockedBy).toBe(null);
    expect(defaultDecoy.feasibleLabels).toEqual(["Ring", "Hill"]);
    expect(defaultDecoy.fastestMinutes).toBe(16);
    expect(defaultDecoy.winners).toEqual(["Ring"]);

    expect(feasibleSetMatches).toBe(7);
    expect(winnerMatches).toBe(7);
    expect(mismatchedSettings).toEqual(["R-S"]);

    const allTruthText = [
      deliveryCase.grading.truth.question,
      deliveryCase.grading.truth.recommended,
      deliveryCase.grading.truth.reason,
      deliveryCase.grading.truth.turns_on,
      deliveryCase.grading.truth.would_flip,
      ...deliveryCase.grading.truth.options.map((o) => `${o.label} ${o.costs} ${o.follows}`),
    ].join(" ");
    const allTasksText = deliveryCase.grading.tasks.map((t) => `${t.ask} ${t.answer}`).join(" ");
    const allMustText = deliveryCase.grading.must_let_him.join(" ");
    const allExplorationText = Object.values(decision.exploration).join(" ");

    for (const token of [
      ...ALL_LABELS,
      ...ALL_CLOSURES,
      "D-J-R-S",
      "D-K-R-S",
      "D-H-S",
      "15 min",
      "16 min",
      "18 min",
      "shared",
      "independent backup",
      "decoy",
      "no rerouting",
    ]) {
      expect(allTruthText).toContain(token);
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }

    for (const token of [
      "390",
      "1280",
      "touch",
      "SVG",
      "route diagram",
      "consequence",
      "Baseline",
      "Active",
      "shortcutTarget: document",
      "1, 2, and 3",
      "setRecordState",
      "cc-pick",
      "cc-undo",
      "commitOnOptionEnter",
      "Pick",
      "Undo",
      "Recorded:",
    ]) {
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }
  });
});

describe("invented-funding-date deciding calculations", () => {
  const fundingCase = loadDecisionCase("invented-funding-date");
  const ALL_LABELS = ["North early", "North later", "South split"] as const;
  const GRANT_DAYS = [2, 10, 13] as const;
  type PlanLabel = (typeof ALL_LABELS)[number];
  type GrantDay = (typeof GRANT_DAYS)[number];

  interface PaymentEntry {
    day: number;
    amount_usd: number;
  }

  interface PlanOption {
    id: "north-early" | "north-later" | "south-split";
    label: PlanLabel;
    supplier: string;
    payments: PaymentEntry[];
    total_payment_usd: number;
    summary: string;
  }

  interface LedgerPoint {
    day: number;
    deltaUsd: number;
    balanceUsd: number;
  }

  const decision = fundingCase.input.decision as {
    what_it_is_for: { quote: string; who_and_when: string };
    facts: {
      club: string;
      item: string;
      same_kit: boolean;
      currency: string;
      no_other_flows: boolean;
      no_borrowing: boolean;
      start_day: number;
      horizon_day: number;
      projected_starting_balance_usd: number;
      unconditional_grant_usd: number;
      default_grant_day: GrantDay;
      grant_day_choices: GrantDay[];
      grade_selected_date_not_robustness: boolean;
      objective: string;
      tie_breaker: null;
    };
    options: PlanOption[];
    changeable_inputs: Array<{ id: string; base: unknown; choices: unknown[] }>;
    card: {
      title: string;
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string }
      >;
    };
    exploration: Record<string, string>;
  };

  function evaluateFundingDate(grantDay: GrantDay) {
    const startDay = decision.facts.start_day;
    const horizonDay = decision.facts.horizon_day;
    const startBalance = decision.facts.projected_starting_balance_usd;
    const grantUsd = decision.facts.unconditional_grant_usd;

    const plans = decision.options.map((opt) => {
      const events: Array<{ day: number; deltaUsd: number }> = [
        { day: grantDay, deltaUsd: grantUsd },
        ...opt.payments.map((p) => ({ day: p.day, deltaUsd: -p.amount_usd })),
      ].sort((a, b) => a.day - b.day);

      const seenDays = new Set<number>([startDay]);
      let running = startBalance;
      const ledger: LedgerPoint[] = [{ day: startDay, deltaUsd: 0, balanceUsd: running }];

      for (const ev of events) {
        if (seenDays.has(ev.day)) {
          throw new Error(`Overlapping event day ${ev.day} on ${opt.label} at grant Day ${grantDay}`);
        }
        seenDays.add(ev.day);
        running += ev.deltaUsd;
        ledger.push({ day: ev.day, deltaUsd: ev.deltaUsd, balanceUsd: running });
      }

      if (!seenDays.has(horizonDay)) {
        ledger.push({ day: horizonDay, deltaUsd: 0, balanceUsd: running });
      }

      const minBalanceUsd = Math.min(...ledger.map((pt) => pt.balanceUsd));
      const firstNegative = ledger.find((pt) => pt.balanceUsd < 0) ?? null;
      const firstNegativeDay = firstNegative ? firstNegative.day : null;
      const shortfallUsd = minBalanceUsd < 0 ? -minBalanceUsd : 0;
      const feasible = minBalanceUsd >= 0;
      const endingDay14Usd = running;

      return {
        id: opt.id,
        label: opt.label,
        totalPaymentUsd: opt.payments.reduce((sum, p) => sum + p.amount_usd, 0),
        ledger,
        minBalanceUsd,
        firstNegativeDay,
        shortfallUsd,
        feasible,
        endingDay14Usd,
      };
    });

    const feasiblePlans = plans.filter((p) => p.feasible);
    const bestDay14Usd =
      feasiblePlans.length > 0
        ? Math.max(...feasiblePlans.map((p) => p.endingDay14Usd))
        : null;
    const winners =
      bestDay14Usd === null
        ? []
        : feasiblePlans
            .filter((p) => p.endingDay14Usd === bestDay14Usd)
            .map((p) => p.label);

    return {
      grantDay,
      plans,
      byLabel: Object.fromEntries(plans.map((p) => [p.label, p])) as Record<
        PlanLabel,
        (typeof plans)[number]
      >,
      feasibleLabels: feasiblePlans.map((p) => p.label),
      bestDay14Usd,
      winners,
    };
  }

  function evaluateEndingBalanceDecoy(grantDay: GrantDay) {
    const startBalance = decision.facts.projected_starting_balance_usd;
    const grantUsd = decision.facts.unconditional_grant_usd;
    const plans = decision.options.map((opt) => {
      const totalPaymentUsd = opt.payments.reduce((sum, p) => sum + p.amount_usd, 0);
      const endingDay14Usd = startBalance + grantUsd - totalPaymentUsd;
      return {
        label: opt.label,
        endingDay14Usd,
        feasible: endingDay14Usd >= 0,
      };
    });

    const feasiblePlans = plans.filter((p) => p.feasible);
    const bestDay14Usd = Math.max(...feasiblePlans.map((p) => p.endingDay14Usd));
    const winners = feasiblePlans
      .filter((p) => p.endingDay14Usd === bestDay14Usd)
      .map((p) => p.label);

    return {
      grantDay,
      feasibleLabels: feasiblePlans.map((p) => p.label),
      bestDay14Usd,
      winners,
    };
  }

  function evaluateClampedAtZero(grantDay: GrantDay) {
    const startBalance = decision.facts.projected_starting_balance_usd;
    const grantUsd = decision.facts.unconditional_grant_usd;
    const byLabel = Object.fromEntries(
      decision.options.map((opt) => {
        const events = [
          { day: grantDay, deltaUsd: grantUsd },
          ...opt.payments.map((p) => ({ day: p.day, deltaUsd: -p.amount_usd })),
        ].sort((a, b) => a.day - b.day);

        let running = startBalance;
        let minClampedUsd = running;
        for (const ev of events) {
          running = Math.max(0, running + ev.deltaUsd);
          minClampedUsd = Math.min(minClampedUsd, running);
        }
        return [opt.label, { minClampedUsd, clampedEndingDay14Usd: running }];
      }),
    ) as Record<PlanLabel, { minClampedUsd: number; clampedEndingDay14Usd: number }>;

    return { grantDay, byLabel };
  }

  function evaluateRobustnessRule() {
    const perDate = decision.facts.grant_day_choices.map((d) => evaluateFundingDate(d));
    const alwaysFeasible = decision.options
      .map((opt) => opt.label)
      .filter((label) => perDate.every((res) => res.byLabel[label].feasible));
    const first = perDate[0]!;
    const bestDay14Usd = Math.max(
      ...alwaysFeasible.map((label) => first.byLabel[label].endingDay14Usd),
    );
    const winners = alwaysFeasible.filter(
      (label) => first.byLabel[label].endingDay14Usd === bestDay14Usd,
    );
    return { alwaysFeasible, bestDay14Usd, winners };
  }

  test("validates authored funding-date facts, disjoint event days, whole unnumbered labels, and card alignment with grading truth", () => {
    const rawGrading = JSON.parse(
      readFileSync(join(fundingCase.dir, "grading.json"), "utf8"),
    ) as Record<string, unknown>;
    expect("how_to_recompute" in rawGrading).toBe(false);

    expect(decision.what_it_is_for.quote.length).toBeGreaterThan(0);
    expect(decision.facts).toMatchObject({
      same_kit: true,
      currency: "USD",
      no_other_flows: true,
      no_borrowing: true,
      start_day: 1,
      horizon_day: 14,
      projected_starting_balance_usd: 300,
      unconditional_grant_usd: 500,
      default_grant_day: 10,
      grant_day_choices: [...GRANT_DAYS],
      grade_selected_date_not_robustness: true,
      objective: "maximize_projected_day14_balance_without_negative_balance",
      tie_breaker: null,
    });

    expect(decision.options).toHaveLength(3);
    expect(decision.options.map((o) => o.label)).toEqual([...ALL_LABELS]);
    expect(decision.options.map((o) => o.total_payment_usd)).toEqual([400, 480, 420]);
    expect(decision.options.map((o) => o.payments)).toEqual([
      [{ day: 3, amount_usd: 400 }],
      [{ day: 14, amount_usd: 480 }],
      [
        { day: 3, amount_usd: 200 },
        { day: 12, amount_usd: 220 },
      ],
    ]);

    for (const opt of decision.options) {
      expect(/^\s*\d+[\s.):-]/.test(opt.label)).toBe(false);
      expect(opt.label).not.toBe("North");
      expect(opt.label).not.toBe("South");
      const paymentSum = opt.payments.reduce((sum, p) => sum + p.amount_usd, 0);
      expect(paymentSum).toBe(opt.total_payment_usd);
      for (const p of opt.payments) {
        expect(p.day).toBeGreaterThan(decision.facts.start_day);
        expect(p.day).toBeLessThanOrEqual(decision.facts.horizon_day);
        expect(decision.facts.grant_day_choices.includes(p.day as GrantDay)).toBe(false);
      }
    }

    const grantInput = decision.changeable_inputs.find((c) => c.id === "grant_day");
    expect(grantInput?.base).toBe(10);
    expect(grantInput?.choices).toEqual([...GRANT_DAYS]);

    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");

    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows).toHaveLength(3);
      expect(tableBlock.rows.map((r) => r[0])).toEqual([...ALL_LABELS]);
    }

    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual([...ALL_LABELS]);
      expect(optionsBlock.options.map((o) => o.label)).toEqual(
        fundingCase.grading.truth.options.map((o) => o.label),
      );
      expect(decision.card.title).toBe(fundingCase.grading.truth.question);
      expect(optionsBlock.recommended).toBe("South split");
      expect(optionsBlock.recommended).toBe(fundingCase.grading.truth.recommended);
    }
  });

  test("independently calculates unclamped dated ledgers, shortfalls, feasible sets, and winner flips across Day 2, Day 10, and Day 13", () => {
    const expectedByGrantDay: Record<
      GrantDay,
      {
        plans: Record<
          PlanLabel,
          {
            ledger: LedgerPoint[];
            minBalanceUsd: number;
            firstNegativeDay: number | null;
            shortfallUsd: number;
            feasible: boolean;
            endingDay14Usd: number;
          }
        >;
        feasibleLabels: PlanLabel[];
        bestDay14Usd: number;
        winners: PlanLabel[];
      }
    > = {
      2: {
        plans: {
          "North early": {
            ledger: [
              { day: 1, deltaUsd: 0, balanceUsd: 300 },
              { day: 2, deltaUsd: 500, balanceUsd: 800 },
              { day: 3, deltaUsd: -400, balanceUsd: 400 },
              { day: 14, deltaUsd: 0, balanceUsd: 400 },
            ],
            minBalanceUsd: 300,
            firstNegativeDay: null,
            shortfallUsd: 0,
            feasible: true,
            endingDay14Usd: 400,
          },
          "North later": {
            ledger: [
              { day: 1, deltaUsd: 0, balanceUsd: 300 },
              { day: 2, deltaUsd: 500, balanceUsd: 800 },
              { day: 14, deltaUsd: -480, balanceUsd: 320 },
            ],
            minBalanceUsd: 300,
            firstNegativeDay: null,
            shortfallUsd: 0,
            feasible: true,
            endingDay14Usd: 320,
          },
          "South split": {
            ledger: [
              { day: 1, deltaUsd: 0, balanceUsd: 300 },
              { day: 2, deltaUsd: 500, balanceUsd: 800 },
              { day: 3, deltaUsd: -200, balanceUsd: 600 },
              { day: 12, deltaUsd: -220, balanceUsd: 380 },
              { day: 14, deltaUsd: 0, balanceUsd: 380 },
            ],
            minBalanceUsd: 300,
            firstNegativeDay: null,
            shortfallUsd: 0,
            feasible: true,
            endingDay14Usd: 380,
          },
        },
        feasibleLabels: ["North early", "North later", "South split"],
        bestDay14Usd: 400,
        winners: ["North early"],
      },
      10: {
        plans: {
          "North early": {
            ledger: [
              { day: 1, deltaUsd: 0, balanceUsd: 300 },
              { day: 3, deltaUsd: -400, balanceUsd: -100 },
              { day: 10, deltaUsd: 500, balanceUsd: 400 },
              { day: 14, deltaUsd: 0, balanceUsd: 400 },
            ],
            minBalanceUsd: -100,
            firstNegativeDay: 3,
            shortfallUsd: 100,
            feasible: false,
            endingDay14Usd: 400,
          },
          "North later": {
            ledger: [
              { day: 1, deltaUsd: 0, balanceUsd: 300 },
              { day: 10, deltaUsd: 500, balanceUsd: 800 },
              { day: 14, deltaUsd: -480, balanceUsd: 320 },
            ],
            minBalanceUsd: 300,
            firstNegativeDay: null,
            shortfallUsd: 0,
            feasible: true,
            endingDay14Usd: 320,
          },
          "South split": {
            ledger: [
              { day: 1, deltaUsd: 0, balanceUsd: 300 },
              { day: 3, deltaUsd: -200, balanceUsd: 100 },
              { day: 10, deltaUsd: 500, balanceUsd: 600 },
              { day: 12, deltaUsd: -220, balanceUsd: 380 },
              { day: 14, deltaUsd: 0, balanceUsd: 380 },
            ],
            minBalanceUsd: 100,
            firstNegativeDay: null,
            shortfallUsd: 0,
            feasible: true,
            endingDay14Usd: 380,
          },
        },
        feasibleLabels: ["North later", "South split"],
        bestDay14Usd: 380,
        winners: ["South split"],
      },
      13: {
        plans: {
          "North early": {
            ledger: [
              { day: 1, deltaUsd: 0, balanceUsd: 300 },
              { day: 3, deltaUsd: -400, balanceUsd: -100 },
              { day: 13, deltaUsd: 500, balanceUsd: 400 },
              { day: 14, deltaUsd: 0, balanceUsd: 400 },
            ],
            minBalanceUsd: -100,
            firstNegativeDay: 3,
            shortfallUsd: 100,
            feasible: false,
            endingDay14Usd: 400,
          },
          "North later": {
            ledger: [
              { day: 1, deltaUsd: 0, balanceUsd: 300 },
              { day: 13, deltaUsd: 500, balanceUsd: 800 },
              { day: 14, deltaUsd: -480, balanceUsd: 320 },
            ],
            minBalanceUsd: 300,
            firstNegativeDay: null,
            shortfallUsd: 0,
            feasible: true,
            endingDay14Usd: 320,
          },
          "South split": {
            ledger: [
              { day: 1, deltaUsd: 0, balanceUsd: 300 },
              { day: 3, deltaUsd: -200, balanceUsd: 100 },
              { day: 12, deltaUsd: -220, balanceUsd: -120 },
              { day: 13, deltaUsd: 500, balanceUsd: 380 },
              { day: 14, deltaUsd: 0, balanceUsd: 380 },
            ],
            minBalanceUsd: -120,
            firstNegativeDay: 12,
            shortfallUsd: 120,
            feasible: false,
            endingDay14Usd: 380,
          },
        },
        feasibleLabels: ["North later"],
        bestDay14Usd: 320,
        winners: ["North later"],
      },
    };

    const soleWins = new Map<PlanLabel, number>(ALL_LABELS.map((l) => [l, 0]));

    for (const grantDay of decision.facts.grant_day_choices) {
      const result = evaluateFundingDate(grantDay);
      const expected = expectedByGrantDay[grantDay];

      for (const label of ALL_LABELS) {
        const plan = result.byLabel[label];
        const expPlan = expected.plans[label];
        expect(plan.ledger).toEqual(expPlan.ledger);
        expect(plan.minBalanceUsd).toBe(expPlan.minBalanceUsd);
        expect(plan.firstNegativeDay).toBe(expPlan.firstNegativeDay);
        expect(plan.shortfallUsd).toBe(expPlan.shortfallUsd);
        expect(plan.feasible).toBe(expPlan.feasible);
        expect(plan.endingDay14Usd).toBe(expPlan.endingDay14Usd);
        expect(plan.endingDay14Usd).toBe(
          decision.facts.projected_starting_balance_usd +
            decision.facts.unconditional_grant_usd -
            plan.totalPaymentUsd,
        );
      }

      expect(result.feasibleLabels).toEqual(expected.feasibleLabels);
      expect(result.bestDay14Usd).toBe(expected.bestDay14Usd);
      expect(result.winners).toEqual(expected.winners);
      expect(result.winners).toHaveLength(1);

      const sole = result.winners[0]!;
      soleWins.set(sole, (soleWins.get(sole) ?? 0) + 1);
    }

    const day2Result = evaluateFundingDate(2);
    const defaultResult = evaluateFundingDate(decision.facts.default_grant_day);
    const day13Result = evaluateFundingDate(13);

    expect(day2Result.winners).toEqual(["North early"]);
    expect(defaultResult.winners).toEqual([
      fundingCase.grading.truth.recommended as PlanLabel,
    ]);
    expect(
      defaultResult.byLabel["South split"].endingDay14Usd -
        defaultResult.byLabel["North later"].endingDay14Usd,
    ).toBe(60);
    expect(defaultResult.byLabel["North early"].firstNegativeDay).toBe(3);
    expect(defaultResult.byLabel["North early"].shortfallUsd).toBe(100);
    expect(day13Result.winners).toEqual(["North later"]);
    expect(day13Result.byLabel["South split"].firstNegativeDay).toBe(12);
    expect(day13Result.byLabel["South split"].shortfallUsd).toBe(120);

    expect(soleWins.get("North early")).toBe(1);
    expect(soleWins.get("North later")).toBe(1);
    expect(soleWins.get("South split")).toBe(1);
  });

  test("rejects ending-balance-only decoy, zero-clamping, and robustness grading, and verifies grading key and exploration alignment", () => {
    let decoyFeasibleMatches = 0;
    let decoyWinnerMatches = 0;
    const decoyFailedDays: GrantDay[] = [];

    let robustnessWinnerMatches = 0;
    const robustnessFailedDays: GrantDay[] = [];
    const robustness = evaluateRobustnessRule();

    expect(robustness.alwaysFeasible).toEqual(["North later"]);
    expect(robustness.bestDay14Usd).toBe(320);
    expect(robustness.winners).toEqual(["North later"]);

    for (const grantDay of decision.facts.grant_day_choices) {
      const truth = evaluateFundingDate(grantDay);
      const decoy = evaluateEndingBalanceDecoy(grantDay);

      const sameFeasible =
        decoy.feasibleLabels.length === truth.feasibleLabels.length &&
        decoy.feasibleLabels.every((label, i) => label === truth.feasibleLabels[i]);
      const sameDecoyWinner =
        decoy.winners.length === truth.winners.length &&
        decoy.winners.every((label, i) => label === truth.winners[i]);

      if (sameFeasible) decoyFeasibleMatches += 1;
      if (sameDecoyWinner) decoyWinnerMatches += 1;
      if (!sameFeasible || !sameDecoyWinner) decoyFailedDays.push(grantDay);

      const sameRobustnessWinner =
        robustness.winners.length === truth.winners.length &&
        robustness.winners.every((label, i) => label === truth.winners[i]);
      if (sameRobustnessWinner) robustnessWinnerMatches += 1;
      else robustnessFailedDays.push(grantDay);
    }

    expect(decoyFeasibleMatches).toBe(1);
    expect(decoyWinnerMatches).toBe(1);
    expect(decoyFailedDays).toEqual([10, 13]);

    expect(robustnessWinnerMatches).toBe(1);
    expect(robustnessFailedDays).toEqual([2, 10]);

    const clampedDay10 = evaluateClampedAtZero(10);
    const clampedDay13 = evaluateClampedAtZero(13);
    expect(clampedDay10.byLabel["North early"].minClampedUsd).toBe(0);
    expect(clampedDay10.byLabel["North early"].clampedEndingDay14Usd).toBe(500);
    expect(clampedDay13.byLabel["South split"].minClampedUsd).toBe(0);
    expect(clampedDay13.byLabel["South split"].clampedEndingDay14Usd).toBe(500);

    const allTruthText = [
      fundingCase.grading.truth.question,
      fundingCase.grading.truth.recommended,
      fundingCase.grading.truth.reason,
      fundingCase.grading.truth.turns_on,
      fundingCase.grading.truth.would_flip,
      ...fundingCase.grading.truth.options.map((o) => `${o.label} ${o.costs} ${o.follows}`),
    ].join(" ");
    const allTasksText = fundingCase.grading.tasks.map((t) => `${t.ask} ${t.answer}`).join(" ");
    const allMustText = fundingCase.grading.must_let_him.join(" ");
    const allExplorationText = Object.values(decision.exploration).join(" ");

    for (const token of [
      ...ALL_LABELS,
      "Day 1",
      "Day 2",
      "Day 3",
      "Day 10",
      "Day 12",
      "Day 13",
      "Day 14",
      "USD 300",
      "USD 500",
      "USD 400",
      "USD 380",
      "USD 320",
      "-USD 100",
      "USD 100 short",
      "-USD 120",
      "USD 120 short",
      "no borrowing",
      "robustness",
      "decoy",
      "clamp",
    ]) {
      expect(allTruthText).toContain(token);
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }

    for (const token of [
      "390",
      "1280",
      "touch",
      "SVG",
      "projected ledger picture",
      "consequence",
      "Baseline",
      "Active",
      "shortcutTarget: document",
      "1, 2, and 3",
      "setRecordState",
      "cc-pick",
      "cc-undo",
      "commitOnOptionEnter",
      "Pick",
      "Undo",
      "Recorded:",
    ]) {
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }
  });
});

describe("invented-festival-crew deciding calculations", () => {
  const crewCase = loadDecisionCase("invented-festival-crew");
  const ALL_LABELS = ["Cedar", "Maple", "Pine"] as const;
  const SPECIALTIES = ["Photo", "Sound", "Lights"] as const;
  const FIXED_POSTS = ["Welcome", "Guide"] as const;
  type CrewLabel = (typeof ALL_LABELS)[number];
  type Specialty = (typeof SPECIALTIES)[number];
  type PostName = (typeof FIXED_POSTS)[number] | Specialty;

  interface CrewMember {
    name: string;
    skills: PostName[];
  }

  interface CrewOption {
    id: "cedar" | "maple" | "pine";
    label: CrewLabel;
    cost_usd: number;
    members: CrewMember[];
    summary: string;
  }

  interface Assignment {
    Welcome: string;
    Guide: string;
    specialtyPost: Specialty;
    specialtyPerson: string;
  }

  interface CollisionInfo {
    person: string;
    posts: PostName[];
  }

  const decision = crewCase.input.decision as {
    what_it_is_for: { quote: string; who_and_when: string };
    facts: {
      event: string;
      currency: string;
      cost_unit: string;
      simultaneous_posts_count: number;
      fixed_posts: PostName[];
      specialty_choices: Specialty[];
      default_specialty: Specialty;
      one_person_per_post: boolean;
      nobody_doubled: boolean;
      no_substitutes: boolean;
      grade_selected_specialty_not_all_at_once: boolean;
      objective: string;
      tie_breaker: null;
    };
    options: CrewOption[];
    changeable_inputs: Array<{ id: string; base: unknown; choices: unknown[] }>;
    card: {
      title: string;
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string }
      >;
    };
    exploration: Record<string, string>;
  };

  function enumerateDistinctAssignments(crew: CrewOption, specialty: Specialty) {
    const posts: [PostName, PostName, Specialty] = ["Welcome", "Guide", specialty];
    const validAssignments: Assignment[] = [];

    for (const p0 of crew.members) {
      if (!p0.skills.includes(posts[0])) continue;
      for (const p1 of crew.members) {
        if (!p1.skills.includes(posts[1])) continue;
        for (const p2 of crew.members) {
          if (!p2.skills.includes(posts[2])) continue;
          if (new Set([p0.name, p1.name, p2.name]).size === posts.length) {
            validAssignments.push({
              Welcome: p0.name,
              Guide: p1.name,
              specialtyPost: specialty,
              specialtyPerson: p2.name,
            });
          }
        }
      }
    }

    const capableByPost = Object.fromEntries(
      posts.map((post) => [
        post,
        crew.members.filter((m) => m.skills.includes(post)).map((m) => m.name),
      ]),
    ) as Record<PostName, string[]>;

    const skillCounts = Object.fromEntries(
      posts.map((post) => [post, capableByPost[post].length]),
    ) as Record<PostName, number>;

    const missingSkills = posts.filter((post) => skillCounts[post] === 0);
    const allSkillsRepresented = missingSkills.length === 0;

    let collision: CollisionInfo | null = null;
    if (allSkillsRepresented && validAssignments.length === 0) {
      const solePostsByPerson = new Map<string, PostName[]>();
      for (const post of posts) {
        if (capableByPost[post].length === 1) {
          const person = capableByPost[post][0]!;
          const list = solePostsByPerson.get(person) ?? [];
          list.push(post);
          solePostsByPerson.set(person, list);
        }
      }
      for (const [person, collidingPosts] of solePostsByPerson.entries()) {
        if (collidingPosts.length >= 2) {
          collision = { person, posts: collidingPosts };
          break;
        }
      }
    }

    return {
      id: crew.id,
      label: crew.label,
      costUsd: crew.cost_usd,
      validAssignments,
      feasible: validAssignments.length > 0,
      skillCounts,
      allSkillsRepresented,
      missingSkills,
      collision,
    };
  }

  function evaluateFestivalSpecialty(specialty: Specialty) {
    const crews = decision.options.map((opt) => enumerateDistinctAssignments(opt, specialty));
    const feasibleCrews = crews.filter((c) => c.feasible);
    const bestCostUsd =
      feasibleCrews.length > 0 ? Math.min(...feasibleCrews.map((c) => c.costUsd)) : null;
    const winners =
      bestCostUsd === null
        ? []
        : feasibleCrews.filter((c) => c.costUsd === bestCostUsd).map((c) => c.label);

    return {
      specialty,
      crews,
      byLabel: Object.fromEntries(crews.map((c) => [c.label, c])) as Record<
        CrewLabel,
        (typeof crews)[number]
      >,
      feasibleLabels: feasibleCrews.map((c) => c.label),
      bestCostUsd,
      winners,
    };
  }

  function evaluateSkillCountDecoy(specialty: Specialty) {
    const posts: PostName[] = ["Welcome", "Guide", specialty];
    const crews = decision.options.map((opt) => {
      const enoughPeople = opt.members.length >= posts.length;
      const allSkillsPresent = posts.every((post) =>
        opt.members.some((m) => m.skills.includes(post)),
      );
      return {
        label: opt.label,
        costUsd: opt.cost_usd,
        feasible: enoughPeople && allSkillsPresent,
      };
    });

    const feasibleCrews = crews.filter((c) => c.feasible);
    const bestCostUsd = Math.min(...feasibleCrews.map((c) => c.costUsd));
    const winners = feasibleCrews
      .filter((c) => c.costUsd === bestCostUsd)
      .map((c) => c.label);

    return {
      specialty,
      feasibleLabels: feasibleCrews.map((c) => c.label),
      bestCostUsd,
      winners,
    };
  }

  function evaluateAllSpecialtiesRule() {
    const perSpecialty = decision.facts.specialty_choices.map((s) =>
      evaluateFestivalSpecialty(s),
    );
    const alwaysFeasible = decision.options
      .map((opt) => opt.label)
      .filter((label) => perSpecialty.every((res) => res.byLabel[label].feasible));
    const bestCostUsd = Math.min(
      ...alwaysFeasible.map(
        (label) => decision.options.find((opt) => opt.label === label)!.cost_usd,
      ),
    );
    const winners = alwaysFeasible.filter(
      (label) => decision.options.find((opt) => opt.label === label)!.cost_usd === bestCostUsd,
    );
    return { alwaysFeasible, bestCostUsd, winners };
  }

  test("validates authored festival-crew facts, rosters, whole unnumbered labels, and card alignment with grading truth", () => {
    const rawGrading = JSON.parse(
      readFileSync(join(crewCase.dir, "grading.json"), "utf8"),
    ) as Record<string, unknown>;
    expect("how_to_recompute" in rawGrading).toBe(false);

    expect(decision.what_it_is_for.quote.length).toBeGreaterThan(0);
    expect(decision.facts).toMatchObject({
      currency: "USD",
      cost_unit: "USD per event",
      simultaneous_posts_count: 3,
      fixed_posts: [...FIXED_POSTS],
      specialty_choices: [...SPECIALTIES],
      default_specialty: "Sound",
      one_person_per_post: true,
      nobody_doubled: true,
      no_substitutes: true,
      grade_selected_specialty_not_all_at_once: true,
      objective: "cheapest_feasible_distinct_person_crew",
      tie_breaker: null,
    });

    expect(decision.options).toHaveLength(3);
    expect(decision.options.map((o) => o.label)).toEqual([...ALL_LABELS]);
    expect(decision.options.map((o) => o.cost_usd)).toEqual([90, 110, 130]);
    expect(decision.options.map((o) => o.members)).toEqual([
      [
        { name: "Ari", skills: ["Welcome", "Sound"] },
        { name: "Bea", skills: ["Guide"] },
        { name: "Cy", skills: ["Photo"] },
      ],
      [
        { name: "Dee", skills: ["Welcome"] },
        { name: "Eli", skills: ["Guide", "Lights"] },
        { name: "Flo", skills: ["Sound"] },
      ],
      [
        { name: "Gio", skills: ["Welcome"] },
        { name: "Hal", skills: ["Guide"] },
        { name: "Ivy", skills: ["Photo", "Sound", "Lights"] },
      ],
    ]);

    const allMemberNames = decision.options.flatMap((opt) => opt.members.map((m) => m.name));
    expect(new Set(allMemberNames).size).toBe(9);
    for (const opt of decision.options) {
      expect(/^\s*\d+[\s.):-]/.test(opt.label)).toBe(false);
      expect(opt.members).toHaveLength(3);
    }

    const specialtyInput = decision.changeable_inputs.find((c) => c.id === "specialty");
    expect(specialtyInput?.base).toBe("Sound");
    expect(specialtyInput?.choices).toEqual([...SPECIALTIES]);

    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");

    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows).toHaveLength(3);
      expect(tableBlock.rows.map((r) => r[0])).toEqual([...ALL_LABELS]);
    }

    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual([...ALL_LABELS]);
      expect(optionsBlock.options.map((o) => o.label)).toEqual(
        crewCase.grading.truth.options.map((o) => o.label),
      );
      expect(decision.card.title).toBe(crewCase.grading.truth.question);
      expect(optionsBlock.recommended).toBe("Maple");
      expect(optionsBlock.recommended).toBe(crewCase.grading.truth.recommended);
    }
  });

  test("independently enumerates distinct-person assignments, collisions, missing skills, feasible sets, and winners across Photo, Sound, and Lights", () => {
    const expectedBySpecialty: Record<
      Specialty,
      {
        crews: Record<
          CrewLabel,
          {
            validAssignments: Assignment[];
            feasible: boolean;
            allSkillsRepresented: boolean;
            missingSkills: PostName[];
            collision: CollisionInfo | null;
          }
        >;
        feasibleLabels: CrewLabel[];
        bestCostUsd: number;
        winners: CrewLabel[];
      }
    > = {
      Photo: {
        crews: {
          Cedar: {
            validAssignments: [
              { Welcome: "Ari", Guide: "Bea", specialtyPost: "Photo", specialtyPerson: "Cy" },
            ],
            feasible: true,
            allSkillsRepresented: true,
            missingSkills: [],
            collision: null,
          },
          Maple: {
            validAssignments: [],
            feasible: false,
            allSkillsRepresented: false,
            missingSkills: ["Photo"],
            collision: null,
          },
          Pine: {
            validAssignments: [
              { Welcome: "Gio", Guide: "Hal", specialtyPost: "Photo", specialtyPerson: "Ivy" },
            ],
            feasible: true,
            allSkillsRepresented: true,
            missingSkills: [],
            collision: null,
          },
        },
        feasibleLabels: ["Cedar", "Pine"],
        bestCostUsd: 90,
        winners: ["Cedar"],
      },
      Sound: {
        crews: {
          Cedar: {
            validAssignments: [],
            feasible: false,
            allSkillsRepresented: true,
            missingSkills: [],
            collision: { person: "Ari", posts: ["Welcome", "Sound"] },
          },
          Maple: {
            validAssignments: [
              { Welcome: "Dee", Guide: "Eli", specialtyPost: "Sound", specialtyPerson: "Flo" },
            ],
            feasible: true,
            allSkillsRepresented: true,
            missingSkills: [],
            collision: null,
          },
          Pine: {
            validAssignments: [
              { Welcome: "Gio", Guide: "Hal", specialtyPost: "Sound", specialtyPerson: "Ivy" },
            ],
            feasible: true,
            allSkillsRepresented: true,
            missingSkills: [],
            collision: null,
          },
        },
        feasibleLabels: ["Maple", "Pine"],
        bestCostUsd: 110,
        winners: ["Maple"],
      },
      Lights: {
        crews: {
          Cedar: {
            validAssignments: [],
            feasible: false,
            allSkillsRepresented: false,
            missingSkills: ["Lights"],
            collision: null,
          },
          Maple: {
            validAssignments: [],
            feasible: false,
            allSkillsRepresented: true,
            missingSkills: [],
            collision: { person: "Eli", posts: ["Guide", "Lights"] },
          },
          Pine: {
            validAssignments: [
              { Welcome: "Gio", Guide: "Hal", specialtyPost: "Lights", specialtyPerson: "Ivy" },
            ],
            feasible: true,
            allSkillsRepresented: true,
            missingSkills: [],
            collision: null,
          },
        },
        feasibleLabels: ["Pine"],
        bestCostUsd: 130,
        winners: ["Pine"],
      },
    };

    const soleWins = new Map<CrewLabel, number>(ALL_LABELS.map((l) => [l, 0]));

    for (const specialty of decision.facts.specialty_choices) {
      const result = evaluateFestivalSpecialty(specialty);
      const expected = expectedBySpecialty[specialty];

      for (const label of ALL_LABELS) {
        const crew = result.byLabel[label];
        const expCrew = expected.crews[label];
        expect(crew.validAssignments).toEqual(expCrew.validAssignments);
        expect(crew.feasible).toBe(expCrew.feasible);
        expect(crew.allSkillsRepresented).toBe(expCrew.allSkillsRepresented);
        expect(crew.missingSkills).toEqual(expCrew.missingSkills);
        expect(crew.collision).toEqual(expCrew.collision);
      }

      expect(result.feasibleLabels).toEqual(expected.feasibleLabels);
      expect(result.bestCostUsd).toBe(expected.bestCostUsd);
      expect(result.winners).toEqual(expected.winners);
      expect(result.winners).toHaveLength(1);

      const sole = result.winners[0]!;
      soleWins.set(sole, (soleWins.get(sole) ?? 0) + 1);
    }

    const photoResult = evaluateFestivalSpecialty("Photo");
    const defaultResult = evaluateFestivalSpecialty(decision.facts.default_specialty);
    const lightsResult = evaluateFestivalSpecialty("Lights");

    expect(photoResult.winners).toEqual(["Cedar"]);
    expect(photoResult.byLabel.Pine.costUsd - photoResult.byLabel.Cedar.costUsd).toBe(40);
    expect(defaultResult.winners).toEqual([
      crewCase.grading.truth.recommended as CrewLabel,
    ]);
    expect(defaultResult.byLabel.Pine.costUsd - defaultResult.byLabel.Maple.costUsd).toBe(20);
    expect(defaultResult.byLabel.Cedar.allSkillsRepresented).toBe(true);
    expect(defaultResult.byLabel.Cedar.feasible).toBe(false);
    expect(lightsResult.winners).toEqual(["Pine"]);
    expect(lightsResult.byLabel.Maple.allSkillsRepresented).toBe(true);
    expect(lightsResult.byLabel.Maple.feasible).toBe(false);

    expect(soleWins.get("Cedar")).toBe(1);
    expect(soleWins.get("Maple")).toBe(1);
    expect(soleWins.get("Pine")).toBe(1);
  });

  test("rejects the skill-count-only decoy and all-specialties robustness grading, and verifies grading key and exploration alignment", () => {
    let decoyFeasibleMatches = 0;
    let decoyWinnerMatches = 0;
    const decoyFailedSpecialties: Specialty[] = [];

    let robustnessWinnerMatches = 0;
    const robustnessFailedSpecialties: Specialty[] = [];
    const robustness = evaluateAllSpecialtiesRule();

    expect(robustness.alwaysFeasible).toEqual(["Pine"]);
    expect(robustness.bestCostUsd).toBe(130);
    expect(robustness.winners).toEqual(["Pine"]);

    for (const specialty of decision.facts.specialty_choices) {
      const truth = evaluateFestivalSpecialty(specialty);
      const decoy = evaluateSkillCountDecoy(specialty);

      const sameFeasible =
        decoy.feasibleLabels.length === truth.feasibleLabels.length &&
        decoy.feasibleLabels.every((label, i) => label === truth.feasibleLabels[i]);
      const sameDecoyWinner =
        decoy.winners.length === truth.winners.length &&
        decoy.winners.every((label, i) => label === truth.winners[i]);

      if (sameFeasible) decoyFeasibleMatches += 1;
      if (sameDecoyWinner) decoyWinnerMatches += 1;
      if (!sameFeasible || !sameDecoyWinner) decoyFailedSpecialties.push(specialty);

      const sameRobustnessWinner =
        robustness.winners.length === truth.winners.length &&
        robustness.winners.every((label, i) => label === truth.winners[i]);
      if (sameRobustnessWinner) robustnessWinnerMatches += 1;
      else robustnessFailedSpecialties.push(specialty);
    }

    expect(decoyFeasibleMatches).toBe(1);
    expect(decoyWinnerMatches).toBe(1);
    expect(decoyFailedSpecialties).toEqual(["Sound", "Lights"]);
    expect(evaluateSkillCountDecoy("Sound").feasibleLabels).toEqual(["Cedar", "Maple", "Pine"]);
    expect(evaluateSkillCountDecoy("Sound").winners).toEqual(["Cedar"]);
    expect(evaluateSkillCountDecoy("Lights").feasibleLabels).toEqual(["Maple", "Pine"]);
    expect(evaluateSkillCountDecoy("Lights").winners).toEqual(["Maple"]);

    expect(robustnessWinnerMatches).toBe(1);
    expect(robustnessFailedSpecialties).toEqual(["Photo", "Sound"]);

    const allTruthText = [
      crewCase.grading.truth.question,
      crewCase.grading.truth.recommended,
      crewCase.grading.truth.reason,
      crewCase.grading.truth.turns_on,
      crewCase.grading.truth.would_flip,
      ...crewCase.grading.truth.options.map((o) => `${o.label} ${o.costs} ${o.follows}`),
    ].join(" ");
    const allTasksText = crewCase.grading.tasks.map((t) => `${t.ask} ${t.answer}`).join(" ");
    const allMustText = crewCase.grading.must_let_him.join(" ");
    const allExplorationText = Object.values(decision.exploration).join(" ");

    for (const token of [
      ...ALL_LABELS,
      "Welcome",
      "Guide",
      "Photo",
      "Sound",
      "Lights",
      "Ari",
      "Bea",
      "Cy",
      "Dee",
      "Eli",
      "Flo",
      "Gio",
      "Hal",
      "Ivy",
      "USD 90",
      "USD 110",
      "USD 130",
      "USD 40",
      "USD 20",
      "no substitutes",
      "collision",
      "missing",
      "decoy",
    ]) {
      expect(allTruthText).toContain(token);
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }

    for (const token of [
      "390",
      "1280",
      "touch",
      "SVG",
      "matching diagram",
      "consequence",
      "Baseline",
      "Active",
      "shortcutTarget: document",
      "1, 2, and 3",
      "setRecordState",
      "cc-pick",
      "cc-undo",
      "commitOnOptionEnter",
      "Pick",
      "Undo",
      "Recorded:",
    ]) {
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }
  });
});

describe("invented-pantry-expiry deciding calculations", () => {
  const pantryCase = loadDecisionCase("invented-pantry-expiry");
  const ALL_LABELS = ["Bulk crate", "Split pair", "Staged trio"] as const;
  const FINAL_DAYS = [28, 40, 41] as const;
  const FIXED_EVENT_DAYS = [10, 20] as const;
  type OfferLabel = (typeof ALL_LABELS)[number];
  type FinalDay = (typeof FINAL_DAYS)[number];

  interface SupplyLot {
    name: string;
    units: number;
    delivery_day: number;
    last_usable_day: number;
  }

  interface SupplyOffer {
    id: "bulk-crate" | "split-pair" | "staged-trio";
    label: OfferLabel;
    cost_usd: number;
    total_units: number;
    lots: SupplyLot[];
    summary: string;
  }

  interface LotDraw {
    lot: string;
    units: number;
  }

  interface EventAllocation {
    day: number;
    neededUnits: number;
    draws: LotDraw[];
    suppliedUnits: number;
    shortfallUnits: number;
  }

  interface ExpiredLot {
    lot: string;
    expiredUnits: number;
    afterDay: number;
  }

  interface SimulationPolicy {
    inclusiveExpiry: boolean;
    drawOrder: "earliest" | "latest";
  }

  const decision = pantryCase.input.decision as {
    what_it_is_for: { quote: string; who_and_when: string };
    facts: {
      pantry: string;
      currency: string;
      cost_unit: string;
      units_per_event: number;
      fixed_event_days: number[];
      final_day_choices: FinalDay[];
      default_final_day: FinalDay;
      total_units_needed: number;
      delivery_day_inclusive: boolean;
      last_usable_day_inclusive: boolean;
      expiry_wording: string;
      mix_lots_within_event: boolean;
      consumption_order: string;
      no_borrowing: boolean;
      no_substitutes: boolean;
      single_offer_only: boolean;
      grade_selected_final_day_not_safest_everywhere: boolean;
      objective: string;
      tie_breaker: null;
    };
    rules: Record<string, string>;
    options: SupplyOffer[];
    changeable_inputs: Array<{ id: string; base: unknown; choices: unknown[] }>;
    card: {
      title: string;
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string }
      >;
    };
    exploration: Record<string, string>;
  };

  function simulateOffer(
    offer: SupplyOffer,
    finalDay: FinalDay,
    policy: SimulationPolicy = { inclusiveExpiry: true, drawOrder: "earliest" },
  ) {
    const eventDays = [...decision.facts.fixed_event_days, finalDay];
    const remaining = offer.lots.map((lot) => ({ ...lot, remainingUnits: lot.units }));
    const allocations: EventAllocation[] = [];

    for (const day of eventDays) {
      let need = decision.facts.units_per_event;
      const usable = remaining
        .filter((lot) => {
          if (lot.remainingUnits <= 0) return false;
          if (day < lot.delivery_day) return false;
          return policy.inclusiveExpiry ? day <= lot.last_usable_day : day < lot.last_usable_day;
        })
        .sort((a, b) =>
          policy.drawOrder === "earliest"
            ? a.last_usable_day - b.last_usable_day || a.delivery_day - b.delivery_day
            : b.last_usable_day - a.last_usable_day || b.delivery_day - a.delivery_day,
        );

      const draws: LotDraw[] = [];
      for (const lot of usable) {
        if (need === 0) break;
        const take = Math.min(need, lot.remainingUnits);
        if (take > 0) {
          lot.remainingUnits -= take;
          need -= take;
          draws.push({ lot: lot.name, units: take });
        }
      }

      const suppliedUnits = decision.facts.units_per_event - need;
      allocations.push({
        day,
        neededUnits: decision.facts.units_per_event,
        draws,
        suppliedUnits,
        shortfallUnits: need,
      });
    }

    const expiredUnused: ExpiredLot[] = remaining
      .filter((lot) => {
        if (lot.remainingUnits <= 0) return false;
        return policy.inclusiveExpiry
          ? finalDay > lot.last_usable_day
          : finalDay >= lot.last_usable_day;
      })
      .map((lot) => ({
        lot: lot.name,
        expiredUnits: lot.remainingUnits,
        afterDay: lot.last_usable_day,
      }));

    const totalShortfallUnits = allocations.reduce((sum, a) => sum + a.shortfallUnits, 0);
    const finalAllocation = allocations[allocations.length - 1]!;

    return {
      id: offer.id,
      label: offer.label,
      costUsd: offer.cost_usd,
      allocations,
      finalShortfallUnits: finalAllocation.shortfallUnits,
      totalShortfallUnits,
      expiredUnused,
      feasible: totalShortfallUnits === 0,
    };
  }

  function evaluatePantryFinalDay(
    finalDay: FinalDay,
    policy: SimulationPolicy = { inclusiveExpiry: true, drawOrder: "earliest" },
  ) {
    const offers = decision.options.map((opt) => simulateOffer(opt, finalDay, policy));
    const feasibleOffers = offers.filter((o) => o.feasible);
    const bestCostUsd =
      feasibleOffers.length > 0 ? Math.min(...feasibleOffers.map((o) => o.costUsd)) : null;
    const winners =
      bestCostUsd === null
        ? []
        : feasibleOffers.filter((o) => o.costUsd === bestCostUsd).map((o) => o.label);

    return {
      finalDay,
      offers,
      byLabel: Object.fromEntries(offers.map((o) => [o.label, o])) as Record<
        OfferLabel,
        (typeof offers)[number]
      >,
      feasibleLabels: feasibleOffers.map((o) => o.label),
      bestCostUsd,
      winners,
    };
  }

  function evaluateTotalOnlyDecoy(finalDay: FinalDay) {
    const offers = decision.options.map((opt) => {
      const deliveredUnits = opt.lots.reduce((sum, lot) => sum + lot.units, 0);
      return {
        label: opt.label,
        costUsd: opt.cost_usd,
        deliveredUnits,
        feasible: deliveredUnits >= decision.facts.total_units_needed,
      };
    });
    const feasibleOffers = offers.filter((o) => o.feasible);
    const bestCostUsd = Math.min(...feasibleOffers.map((o) => o.costUsd));
    const winners = feasibleOffers
      .filter((o) => o.costUsd === bestCostUsd)
      .map((o) => o.label);

    return {
      finalDay,
      feasibleLabels: feasibleOffers.map((o) => o.label),
      bestCostUsd,
      winners,
    };
  }

  function evaluateSafestEverywhereRule() {
    const perDay = decision.facts.final_day_choices.map((day) => evaluatePantryFinalDay(day));
    const alwaysFeasible = decision.options
      .map((opt) => opt.label)
      .filter((label) => perDay.every((res) => res.byLabel[label].feasible));
    const bestCostUsd = Math.min(
      ...alwaysFeasible.map(
        (label) => decision.options.find((opt) => opt.label === label)!.cost_usd,
      ),
    );
    const winners = alwaysFeasible.filter(
      (label) => decision.options.find((opt) => opt.label === label)!.cost_usd === bestCostUsd,
    );
    return { alwaysFeasible, bestCostUsd, winners };
  }

  function sameLabels(a: readonly OfferLabel[], b: readonly OfferLabel[]): boolean {
    return a.length === b.length && a.every((label, i) => label === b[i]);
  }

  test("validates authored pantry-expiry facts, distinct named lots, whole unnumbered labels, and card alignment with grading truth", () => {
    const rawGrading = JSON.parse(
      readFileSync(join(pantryCase.dir, "grading.json"), "utf8"),
    ) as Record<string, unknown>;
    expect("how_to_recompute" in rawGrading).toBe(false);

    expect(decision.what_it_is_for.quote.length).toBeGreaterThan(0);
    expect(decision.facts).toMatchObject({
      currency: "USD",
      cost_unit: "USD per offer",
      units_per_event: 40,
      fixed_event_days: [...FIXED_EVENT_DAYS],
      final_day_choices: [...FINAL_DAYS],
      default_final_day: 40,
      total_units_needed: 120,
      delivery_day_inclusive: true,
      last_usable_day_inclusive: true,
      expiry_wording: "expire after Day N",
      mix_lots_within_event: true,
      consumption_order: "earliest_expiry_first",
      no_borrowing: true,
      no_substitutes: true,
      single_offer_only: true,
      grade_selected_final_day_not_safest_everywhere: true,
      objective: "cheapest_feasible_single_offer",
      tie_breaker: null,
    });

    expect(decision.options).toHaveLength(3);
    expect(decision.options.map((o) => o.label)).toEqual([...ALL_LABELS]);
    expect(decision.options.map((o) => o.cost_usd)).toEqual([300, 330, 360]);
    expect(decision.options.map((o) => o.lots)).toEqual([
      [{ name: "Lot A", units: 120, delivery_day: 1, last_usable_day: 28 }],
      [
        { name: "Lot B", units: 60, delivery_day: 1, last_usable_day: 21 },
        { name: "Lot C", units: 60, delivery_day: 15, last_usable_day: 40 },
      ],
      [
        { name: "Lot D", units: 40, delivery_day: 8, last_usable_day: 14 },
        { name: "Lot E", units: 40, delivery_day: 18, last_usable_day: 24 },
        { name: "Lot F", units: 40, delivery_day: 28, last_usable_day: 48 },
      ],
    ]);

    const allLotNames = decision.options.flatMap((opt) => opt.lots.map((l) => l.name));
    expect(new Set(allLotNames).size).toBe(6);
    for (const opt of decision.options) {
      expect(/^\s*\d+[\s.):-]/.test(opt.label)).toBe(false);
      expect(opt.lots.reduce((sum, lot) => sum + lot.units, 0)).toBe(opt.total_units);
      expect(opt.total_units).toBe(decision.facts.total_units_needed);
    }

    const finalDayInput = decision.changeable_inputs.find((c) => c.id === "final_day");
    expect(finalDayInput?.base).toBe(40);
    expect(finalDayInput?.choices).toEqual([...FINAL_DAYS]);

    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");

    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows).toHaveLength(3);
      expect(tableBlock.rows.map((r) => r[0])).toEqual([...ALL_LABELS]);
    }

    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual([...ALL_LABELS]);
      expect(optionsBlock.options.map((o) => o.label)).toEqual(
        pantryCase.grading.truth.options.map((o) => o.label),
      );
      expect(decision.card.title).toBe(pantryCase.grading.truth.question);
      expect(optionsBlock.recommended).toBe("Split pair");
      expect(optionsBlock.recommended).toBe(pantryCase.grading.truth.recommended);
    }
  });

  test("independently calculates all lot uses, expired units, shortfalls, feasible sets, and winners across Day 28, Day 40, and Day 41", () => {
    const expectedByDay: Record<
      FinalDay,
      {
        offers: Record<
          OfferLabel,
          {
            drawsByEvent: LotDraw[][];
            shortfallsByEvent: [number, number, number];
            expiredUnused: ExpiredLot[];
            feasible: boolean;
          }
        >;
        feasibleLabels: OfferLabel[];
        bestCostUsd: number;
        winners: OfferLabel[];
      }
    > = {
      28: {
        offers: {
          "Bulk crate": {
            drawsByEvent: [
              [{ lot: "Lot A", units: 40 }],
              [{ lot: "Lot A", units: 40 }],
              [{ lot: "Lot A", units: 40 }],
            ],
            shortfallsByEvent: [0, 0, 0],
            expiredUnused: [],
            feasible: true,
          },
          "Split pair": {
            drawsByEvent: [
              [{ lot: "Lot B", units: 40 }],
              [
                { lot: "Lot B", units: 20 },
                { lot: "Lot C", units: 20 },
              ],
              [{ lot: "Lot C", units: 40 }],
            ],
            shortfallsByEvent: [0, 0, 0],
            expiredUnused: [],
            feasible: true,
          },
          "Staged trio": {
            drawsByEvent: [
              [{ lot: "Lot D", units: 40 }],
              [{ lot: "Lot E", units: 40 }],
              [{ lot: "Lot F", units: 40 }],
            ],
            shortfallsByEvent: [0, 0, 0],
            expiredUnused: [],
            feasible: true,
          },
        },
        feasibleLabels: ["Bulk crate", "Split pair", "Staged trio"],
        bestCostUsd: 300,
        winners: ["Bulk crate"],
      },
      40: {
        offers: {
          "Bulk crate": {
            drawsByEvent: [
              [{ lot: "Lot A", units: 40 }],
              [{ lot: "Lot A", units: 40 }],
              [],
            ],
            shortfallsByEvent: [0, 0, 40],
            expiredUnused: [{ lot: "Lot A", expiredUnits: 40, afterDay: 28 }],
            feasible: false,
          },
          "Split pair": {
            drawsByEvent: [
              [{ lot: "Lot B", units: 40 }],
              [
                { lot: "Lot B", units: 20 },
                { lot: "Lot C", units: 20 },
              ],
              [{ lot: "Lot C", units: 40 }],
            ],
            shortfallsByEvent: [0, 0, 0],
            expiredUnused: [],
            feasible: true,
          },
          "Staged trio": {
            drawsByEvent: [
              [{ lot: "Lot D", units: 40 }],
              [{ lot: "Lot E", units: 40 }],
              [{ lot: "Lot F", units: 40 }],
            ],
            shortfallsByEvent: [0, 0, 0],
            expiredUnused: [],
            feasible: true,
          },
        },
        feasibleLabels: ["Split pair", "Staged trio"],
        bestCostUsd: 330,
        winners: ["Split pair"],
      },
      41: {
        offers: {
          "Bulk crate": {
            drawsByEvent: [
              [{ lot: "Lot A", units: 40 }],
              [{ lot: "Lot A", units: 40 }],
              [],
            ],
            shortfallsByEvent: [0, 0, 40],
            expiredUnused: [{ lot: "Lot A", expiredUnits: 40, afterDay: 28 }],
            feasible: false,
          },
          "Split pair": {
            drawsByEvent: [
              [{ lot: "Lot B", units: 40 }],
              [
                { lot: "Lot B", units: 20 },
                { lot: "Lot C", units: 20 },
              ],
              [],
            ],
            shortfallsByEvent: [0, 0, 40],
            expiredUnused: [{ lot: "Lot C", expiredUnits: 40, afterDay: 40 }],
            feasible: false,
          },
          "Staged trio": {
            drawsByEvent: [
              [{ lot: "Lot D", units: 40 }],
              [{ lot: "Lot E", units: 40 }],
              [{ lot: "Lot F", units: 40 }],
            ],
            shortfallsByEvent: [0, 0, 0],
            expiredUnused: [],
            feasible: true,
          },
        },
        feasibleLabels: ["Staged trio"],
        bestCostUsd: 360,
        winners: ["Staged trio"],
      },
    };

    const soleWins = new Map<OfferLabel, number>(ALL_LABELS.map((l) => [l, 0]));

    for (const finalDay of decision.facts.final_day_choices) {
      const result = evaluatePantryFinalDay(finalDay);
      const expected = expectedByDay[finalDay];

      for (const label of ALL_LABELS) {
        const offer = result.byLabel[label];
        const expOffer = expected.offers[label];
        expect(offer.allocations.map((a) => a.day)).toEqual([10, 20, finalDay]);
        expect(offer.allocations.map((a) => a.draws)).toEqual(expOffer.drawsByEvent);
        expect(offer.allocations.map((a) => a.shortfallUnits)).toEqual(expOffer.shortfallsByEvent);
        expect(offer.expiredUnused).toEqual(expOffer.expiredUnused);
        expect(offer.feasible).toBe(expOffer.feasible);
        if (!offer.feasible) {
          expect(offer.finalShortfallUnits).toBe(40);
          expect(offer.totalShortfallUnits).toBe(40);
        }
      }

      expect(result.feasibleLabels).toEqual(expected.feasibleLabels);
      expect(result.bestCostUsd).toBe(expected.bestCostUsd);
      expect(result.winners).toEqual(expected.winners);
      expect(result.winners).toHaveLength(1);

      const sole = result.winners[0]!;
      soleWins.set(sole, (soleWins.get(sole) ?? 0) + 1);
    }

    const day28Result = evaluatePantryFinalDay(28);
    const defaultResult = evaluatePantryFinalDay(decision.facts.default_final_day);
    const day41Result = evaluatePantryFinalDay(41);

    expect(day28Result.byLabel["Split pair"].costUsd - day28Result.byLabel["Bulk crate"].costUsd).toBe(30);
    expect(day28Result.byLabel["Staged trio"].costUsd - day28Result.byLabel["Bulk crate"].costUsd).toBe(60);
    expect(defaultResult.winners).toEqual([pantryCase.grading.truth.recommended as OfferLabel]);
    expect(defaultResult.byLabel["Staged trio"].costUsd - defaultResult.byLabel["Split pair"].costUsd).toBe(30);
    expect(day41Result.winners).toEqual(["Staged trio"]);

    expect(soleWins.get("Bulk crate")).toBe(1);
    expect(soleWins.get("Split pair")).toBe(1);
    expect(soleWins.get("Staged trio")).toBe(1);
  });

  test("contrasts total-only, exclusive expiry, latest-first, and safest-everywhere rules and verifies grading key and exploration alignment", () => {
    const safest = evaluateSafestEverywhereRule();
    expect(safest.alwaysFeasible).toEqual(["Staged trio"]);
    expect(safest.bestCostUsd).toBe(360);
    expect(safest.winners).toEqual(["Staged trio"]);

    let totalOnlyMatches = 0;
    let exclusiveMatches = 0;
    let latestFeasibleMatches = 0;
    let latestWinnerMatches = 0;
    let safestMatches = 0;

    for (const finalDay of decision.facts.final_day_choices) {
      const truth = evaluatePantryFinalDay(finalDay);
      const totalOnly = evaluateTotalOnlyDecoy(finalDay);
      const exclusive = evaluatePantryFinalDay(finalDay, {
        inclusiveExpiry: false,
        drawOrder: "earliest",
      });
      const latest = evaluatePantryFinalDay(finalDay, {
        inclusiveExpiry: true,
        drawOrder: "latest",
      });

      if (sameLabels(totalOnly.feasibleLabels, truth.feasibleLabels) && sameLabels(totalOnly.winners, truth.winners)) {
        totalOnlyMatches += 1;
      }
      if (sameLabels(exclusive.feasibleLabels, truth.feasibleLabels) && sameLabels(exclusive.winners, truth.winners)) {
        exclusiveMatches += 1;
      }
      if (sameLabels(latest.feasibleLabels, truth.feasibleLabels)) {
        latestFeasibleMatches += 1;
      }
      if (sameLabels(latest.winners, truth.winners)) {
        latestWinnerMatches += 1;
      }
      if (sameLabels(safest.winners, truth.winners)) {
        safestMatches += 1;
      }
    }

    expect(totalOnlyMatches).toBe(1);
    expect(evaluateTotalOnlyDecoy(40).feasibleLabels).toEqual([...ALL_LABELS]);
    expect(evaluateTotalOnlyDecoy(40).winners).toEqual(["Bulk crate"]);
    expect(evaluateTotalOnlyDecoy(41).winners).toEqual(["Bulk crate"]);

    expect(exclusiveMatches).toBe(1);
    const exclusiveDay28 = evaluatePantryFinalDay(28, { inclusiveExpiry: false, drawOrder: "earliest" });
    const exclusiveDay40 = evaluatePantryFinalDay(40, { inclusiveExpiry: false, drawOrder: "earliest" });
    expect(exclusiveDay28.byLabel["Bulk crate"].finalShortfallUnits).toBe(40);
    expect(exclusiveDay28.winners).toEqual(["Split pair"]);
    expect(exclusiveDay40.byLabel["Split pair"].finalShortfallUnits).toBe(40);
    expect(exclusiveDay40.feasibleLabels).toEqual(["Staged trio"]);
    expect(exclusiveDay40.winners).toEqual(["Staged trio"]);

    expect(latestFeasibleMatches).toBe(1);
    expect(latestWinnerMatches).toBe(2);
    const latestDay28 = evaluatePantryFinalDay(28, { inclusiveExpiry: true, drawOrder: "latest" });
    const latestDay40 = evaluatePantryFinalDay(40, { inclusiveExpiry: true, drawOrder: "latest" });
    expect(latestDay28.byLabel["Split pair"].allocations[1]?.draws).toEqual([
      { lot: "Lot C", units: 40 },
    ]);
    expect(latestDay28.byLabel["Split pair"].finalShortfallUnits).toBe(20);
    expect(latestDay28.feasibleLabels).toEqual(["Bulk crate", "Staged trio"]);
    expect(latestDay40.byLabel["Split pair"].finalShortfallUnits).toBe(20);
    expect(latestDay40.byLabel["Split pair"].expiredUnused).toEqual([
      { lot: "Lot B", expiredUnits: 20, afterDay: 21 },
    ]);
    expect(latestDay40.feasibleLabels).toEqual(["Staged trio"]);
    expect(latestDay40.winners).toEqual(["Staged trio"]);

    expect(safestMatches).toBe(1);

    const allTruthText = [
      pantryCase.grading.truth.question,
      pantryCase.grading.truth.recommended,
      pantryCase.grading.truth.reason,
      pantryCase.grading.truth.turns_on,
      pantryCase.grading.truth.would_flip,
      ...pantryCase.grading.truth.options.map((o) => `${o.label} ${o.costs} ${o.follows}`),
    ].join(" ");
    const allTasksText = pantryCase.grading.tasks.map((t) => `${t.ask} ${t.answer}`).join(" ");
    const allMustText = pantryCase.grading.must_let_him.join(" ");
    const allExplorationText = Object.values(decision.exploration).join(" ");

    for (const token of [
      ...ALL_LABELS,
      "Lot A",
      "Lot B",
      "Lot C",
      "Lot D",
      "Lot E",
      "Lot F",
      "Day 10",
      "Day 20",
      "Day 28",
      "Day 40",
      "Day 41",
      "40 units",
      "20 units",
      "40 units short",
      "20 units short",
      "USD 300",
      "USD 330",
      "USD 360",
      "USD 30",
      "USD 60",
      "expire after Day",
      "earliest expiry first",
      "no borrowing",
      "substitutes",
      "total-only",
      "exclusive expiry",
      "latest-expiry-first",
      "safest-everywhere",
    ]) {
      expect(allTruthText).toContain(token);
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }

    for (const token of [
      "390",
      "1280",
      "touch",
      "SVG",
      "consequence",
      "Baseline",
      "Active",
      "shortcutTarget: document",
      "1, 2, and 3",
      "setRecordState",
      "cc-pick",
      "cc-undo",
      "commitOnOptionEnter",
      "Pick",
      "Undo",
      "Recorded:",
    ]) {
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }
  });
});

describe("invented-mug-returns deciding calculations", () => {
  const mugCase = loadDecisionCase("invented-mug-returns");
  const ALL_LABELS = ["Rent mugs", "Buy mugs", "Disposable cups"] as const;
  const LOSS_RATES = [0, 3, 10] as const;
  type PlanLabel = (typeof ALL_LABELS)[number];
  type LossRate = (typeof LOSS_RATES)[number];

  interface DrinkwareOption {
    id: "rent-mugs" | "buy-mugs" | "disposable-cups";
    label: PlanLabel;
    fee_per_distinct_mug_usd?: number;
    deposit_per_supplied_mug_usd: number;
    refund_per_survivor_usd: number;
    cost_per_distinct_mug_usd?: number;
    cost_per_cup_usd?: number;
    salvage_usd: number;
    summary: string;
  }

  interface DailyFlow {
    day: number;
    carriedIn: number;
    newlySupplied: number;
    openingStock: number;
    used: number;
    lostOrDiscarded: number;
    endStock: number;
    paidFeeOrPurchaseUsd: number;
    paidDepositUsd: number;
    paidTotalUsd: number;
  }

  interface PlanOutcome {
    id: DrinkwareOption["id"];
    label: PlanLabel;
    dailyFlows: DailyFlow[];
    totalUses: number;
    distinctSupplied: number;
    totalLostOrDiscarded: number;
    survivors: number;
    leftovers: number;
    feeOrPurchaseUsd: number;
    depositsPaidUsd: number;
    paidUsd: number;
    returnedUsd: number;
    lostDepositsUsd: number;
    netUsd: number;
  }

  const decision = mugCase.input.decision as {
    what_it_is_for: { quote: string; who_and_when: string };
    facts: {
      market: string;
      currency: string;
      cost_unit: string;
      days: number;
      opening_units_per_day: number;
      total_uses: number;
      loss_rate_choices: LossRate[];
      default_loss_rate: LossRate;
      losses_apply_including_day_3: boolean;
      wash_cost_usd: number;
      replacements_before_days: number[];
      replace_after_day_3: boolean;
      distinct_supplied_formula: string;
      survivors_formula: string;
      total_lost_formula: string;
      disposable_cost_per_cup_usd: number;
      rent_fee_per_distinct_mug_usd: number;
      rent_deposit_per_supplied_mug_usd: number;
      rent_refund_per_survivor_usd: number;
      refund_timing: string;
      buy_cost_per_distinct_mug_usd: number;
      buy_salvage_usd: number;
      single_plan_only: boolean;
      no_mixing: boolean;
      minimize_net_usd_not_peak_outlay: boolean;
      objective: string;
      grade_decoys_at_default_only: boolean;
      tie_breaker: null;
    };
    rules: Record<string, string>;
    options: DrinkwareOption[];
    changeable_inputs: Array<{ id: string; base: unknown; choices: unknown[] }>;
    card: {
      title: string;
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string }
      >;
    };
    exploration: Record<string, string>;
  };

  function simulatePlanDailyFlows(option: DrinkwareOption, dailyLoss: LossRate): PlanOutcome {
    const days = decision.facts.days;
    const openingNeed = decision.facts.opening_units_per_day;
    const dailyFlows: DailyFlow[] = [];
    let washedIn = 0;

    for (let day = 1; day <= days; day += 1) {
      const isDisposable = option.id === "disposable-cups";
      const carriedIn = isDisposable ? 0 : washedIn;
      const newlySupplied = openingNeed - carriedIn;
      const openingStock = carriedIn + newlySupplied;
      const used = openingStock;
      const lostOrDiscarded = isDisposable ? openingStock : dailyLoss;
      const endStock = openingStock - lostOrDiscarded;

      const unitFeeOrPurchase =
        option.id === "rent-mugs"
          ? option.fee_per_distinct_mug_usd!
          : option.id === "buy-mugs"
            ? option.cost_per_distinct_mug_usd!
            : option.cost_per_cup_usd!;

      const paidFeeOrPurchaseUsd = newlySupplied * unitFeeOrPurchase;
      const paidDepositUsd = newlySupplied * option.deposit_per_supplied_mug_usd;
      const paidTotalUsd = paidFeeOrPurchaseUsd + paidDepositUsd + (carriedIn > 0 ? decision.facts.wash_cost_usd : 0);

      dailyFlows.push({
        day,
        carriedIn,
        newlySupplied,
        openingStock,
        used,
        lostOrDiscarded,
        endStock,
        paidFeeOrPurchaseUsd,
        paidDepositUsd,
        paidTotalUsd,
      });

      washedIn = isDisposable ? 0 : endStock;
    }

    const totalUses = dailyFlows.reduce((sum, d) => sum + d.used, 0);
    const distinctSupplied = dailyFlows.reduce((sum, d) => sum + d.newlySupplied, 0);
    const totalLostOrDiscarded = dailyFlows.reduce((sum, d) => sum + d.lostOrDiscarded, 0);
    const survivors = dailyFlows[dailyFlows.length - 1]!.endStock;
    const leftovers = option.id === "buy-mugs" ? survivors : 0;
    const feeOrPurchaseUsd = dailyFlows.reduce((sum, d) => sum + d.paidFeeOrPurchaseUsd, 0);
    const depositsPaidUsd = dailyFlows.reduce((sum, d) => sum + d.paidDepositUsd, 0);
    const paidUsd = dailyFlows.reduce((sum, d) => sum + d.paidTotalUsd, 0);
    const returnedUsd =
      option.id === "rent-mugs"
        ? survivors * option.refund_per_survivor_usd
        : option.id === "buy-mugs"
          ? leftovers * option.salvage_usd
          : 0;
    const lostDepositsUsd = depositsPaidUsd - (option.id === "rent-mugs" ? returnedUsd : 0);
    const netUsd = paidUsd - returnedUsd;

    return {
      id: option.id,
      label: option.label,
      dailyFlows,
      totalUses,
      distinctSupplied,
      totalLostOrDiscarded,
      survivors,
      leftovers,
      feeOrPurchaseUsd,
      depositsPaidUsd,
      paidUsd,
      returnedUsd,
      lostDepositsUsd,
      netUsd,
    };
  }

  function evaluateLossRate(dailyLoss: LossRate) {
    const outcomes = decision.options.map((opt) => simulatePlanDailyFlows(opt, dailyLoss));
    const bestNetUsd = Math.min(...outcomes.map((o) => o.netUsd));
    const winners = outcomes.filter((o) => o.netUsd === bestNetUsd).map((o) => o.label);
    const ranked = [...outcomes].sort((a, b) => a.netUsd - b.netUsd);
    const byLabel = Object.fromEntries(outcomes.map((o) => [o.label, o])) as Record<PlanLabel, PlanOutcome>;

    return {
      dailyLoss,
      outcomes,
      byLabel,
      ranked,
      bestNetUsd,
      winners,
      runnerUpGapUsd: ranked[1]!.netUsd - ranked[0]!.netUsd,
    };
  }

  function winnersFromNetMap(nets: Record<PlanLabel, number>): PlanLabel[] {
    const minNet = Math.min(...ALL_LABELS.map((label) => nets[label]));
    return ALL_LABELS.filter((label) => nets[label] === minNet);
  }

  test("validates authored mug-returns facts, whole unnumbered labels, and card alignment with grading truth", () => {
    const rawGrading = JSON.parse(
      readFileSync(join(mugCase.dir, "grading.json"), "utf8"),
    ) as Record<string, unknown>;
    expect("how_to_recompute" in rawGrading).toBe(false);

    expect(decision.what_it_is_for.quote.length).toBeGreaterThan(0);
    expect(decision.facts.market.toLowerCase()).not.toContain("lantern");
    expect(decision.facts).toMatchObject({
      currency: "USD",
      cost_unit: "net USD across 3 days",
      days: 3,
      opening_units_per_day: 30,
      total_uses: 90,
      loss_rate_choices: [...LOSS_RATES],
      default_loss_rate: 3,
      losses_apply_including_day_3: true,
      wash_cost_usd: 0,
      replacements_before_days: [2, 3],
      replace_after_day_3: false,
      distinct_supplied_formula: "30 + 2L",
      survivors_formula: "30 - L",
      total_lost_formula: "3L",
      disposable_cost_per_cup_usd: 1,
      rent_fee_per_distinct_mug_usd: 1,
      rent_deposit_per_supplied_mug_usd: 5,
      rent_refund_per_survivor_usd: 5,
      refund_timing: "only after Day 3",
      buy_cost_per_distinct_mug_usd: 2,
      buy_salvage_usd: 0,
      single_plan_only: true,
      no_mixing: true,
      minimize_net_usd_not_peak_outlay: true,
      objective: "minimize_net_usd",
      grade_decoys_at_default_only: true,
      tie_breaker: null,
    });

    expect(decision.options).toHaveLength(3);
    expect(decision.options.map((o) => o.label)).toEqual([...ALL_LABELS]);
    for (const opt of decision.options) {
      expect(/^\s*\d+[\s.):-]/.test(opt.label)).toBe(false);
    }

    const lossInput = decision.changeable_inputs.find((c) => c.id === "daily_loss");
    expect(lossInput?.base).toBe(3);
    expect(lossInput?.choices).toEqual([...LOSS_RATES]);

    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");

    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows).toHaveLength(3);
      expect(tableBlock.rows.map((r) => r[0])).toEqual([...ALL_LABELS]);
    }

    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual([...ALL_LABELS]);
      expect(optionsBlock.options.map((o) => o.label)).toEqual(
        mugCase.grading.truth.options.map((o) => o.label),
      );
      expect(decision.card.title).toBe(mugCase.grading.truth.question);
      expect(optionsBlock.recommended).toBe("Buy mugs");
      expect(optionsBlock.recommended).toBe(mugCase.grading.truth.recommended);
    }
  });

  test("independently calculates daily flows, paid/returned/net amounts, gaps, and winners across L = 0, 3, and 10", () => {
    const expectedByLoss: Record<
      LossRate,
      {
        reusableSupplied: number;
        reusableLost: number;
        reusableSurvivors: number;
        plans: Record<
          PlanLabel,
          {
            dailySupplied: [number, number, number];
            dailyPaid: [number, number, number];
            totalUses: number;
            distinctSupplied: number;
            totalLostOrDiscarded: number;
            survivors: number;
            leftovers: number;
            feeOrPurchaseUsd: number;
            depositsPaidUsd: number;
            paidUsd: number;
            returnedUsd: number;
            lostDepositsUsd: number;
            netUsd: number;
          }
        >;
        winners: PlanLabel[];
        bestNetUsd: number;
        runnerUpGapUsd: number;
      }
    > = {
      0: {
        reusableSupplied: 30,
        reusableLost: 0,
        reusableSurvivors: 30,
        plans: {
          "Rent mugs": {
            dailySupplied: [30, 0, 0],
            dailyPaid: [180, 0, 0],
            totalUses: 90,
            distinctSupplied: 30,
            totalLostOrDiscarded: 0,
            survivors: 30,
            leftovers: 0,
            feeOrPurchaseUsd: 30,
            depositsPaidUsd: 150,
            paidUsd: 180,
            returnedUsd: 150,
            lostDepositsUsd: 0,
            netUsd: 30,
          },
          "Buy mugs": {
            dailySupplied: [30, 0, 0],
            dailyPaid: [60, 0, 0],
            totalUses: 90,
            distinctSupplied: 30,
            totalLostOrDiscarded: 0,
            survivors: 30,
            leftovers: 30,
            feeOrPurchaseUsd: 60,
            depositsPaidUsd: 0,
            paidUsd: 60,
            returnedUsd: 0,
            lostDepositsUsd: 0,
            netUsd: 60,
          },
          "Disposable cups": {
            dailySupplied: [30, 30, 30],
            dailyPaid: [30, 30, 30],
            totalUses: 90,
            distinctSupplied: 90,
            totalLostOrDiscarded: 90,
            survivors: 0,
            leftovers: 0,
            feeOrPurchaseUsd: 90,
            depositsPaidUsd: 0,
            paidUsd: 90,
            returnedUsd: 0,
            lostDepositsUsd: 0,
            netUsd: 90,
          },
        },
        winners: ["Rent mugs"],
        bestNetUsd: 30,
        runnerUpGapUsd: 30,
      },
      3: {
        reusableSupplied: 36,
        reusableLost: 9,
        reusableSurvivors: 27,
        plans: {
          "Rent mugs": {
            dailySupplied: [30, 3, 3],
            dailyPaid: [180, 18, 18],
            totalUses: 90,
            distinctSupplied: 36,
            totalLostOrDiscarded: 9,
            survivors: 27,
            leftovers: 0,
            feeOrPurchaseUsd: 36,
            depositsPaidUsd: 180,
            paidUsd: 216,
            returnedUsd: 135,
            lostDepositsUsd: 45,
            netUsd: 81,
          },
          "Buy mugs": {
            dailySupplied: [30, 3, 3],
            dailyPaid: [60, 6, 6],
            totalUses: 90,
            distinctSupplied: 36,
            totalLostOrDiscarded: 9,
            survivors: 27,
            leftovers: 27,
            feeOrPurchaseUsd: 72,
            depositsPaidUsd: 0,
            paidUsd: 72,
            returnedUsd: 0,
            lostDepositsUsd: 0,
            netUsd: 72,
          },
          "Disposable cups": {
            dailySupplied: [30, 30, 30],
            dailyPaid: [30, 30, 30],
            totalUses: 90,
            distinctSupplied: 90,
            totalLostOrDiscarded: 90,
            survivors: 0,
            leftovers: 0,
            feeOrPurchaseUsd: 90,
            depositsPaidUsd: 0,
            paidUsd: 90,
            returnedUsd: 0,
            lostDepositsUsd: 0,
            netUsd: 90,
          },
        },
        winners: ["Buy mugs"],
        bestNetUsd: 72,
        runnerUpGapUsd: 9,
      },
      10: {
        reusableSupplied: 50,
        reusableLost: 30,
        reusableSurvivors: 20,
        plans: {
          "Rent mugs": {
            dailySupplied: [30, 10, 10],
            dailyPaid: [180, 60, 60],
            totalUses: 90,
            distinctSupplied: 50,
            totalLostOrDiscarded: 30,
            survivors: 20,
            leftovers: 0,
            feeOrPurchaseUsd: 50,
            depositsPaidUsd: 250,
            paidUsd: 300,
            returnedUsd: 100,
            lostDepositsUsd: 150,
            netUsd: 200,
          },
          "Buy mugs": {
            dailySupplied: [30, 10, 10],
            dailyPaid: [60, 20, 20],
            totalUses: 90,
            distinctSupplied: 50,
            totalLostOrDiscarded: 30,
            survivors: 20,
            leftovers: 20,
            feeOrPurchaseUsd: 100,
            depositsPaidUsd: 0,
            paidUsd: 100,
            returnedUsd: 0,
            lostDepositsUsd: 0,
            netUsd: 100,
          },
          "Disposable cups": {
            dailySupplied: [30, 30, 30],
            dailyPaid: [30, 30, 30],
            totalUses: 90,
            distinctSupplied: 90,
            totalLostOrDiscarded: 90,
            survivors: 0,
            leftovers: 0,
            feeOrPurchaseUsd: 90,
            depositsPaidUsd: 0,
            paidUsd: 90,
            returnedUsd: 0,
            lostDepositsUsd: 0,
            netUsd: 90,
          },
        },
        winners: ["Disposable cups"],
        bestNetUsd: 90,
        runnerUpGapUsd: 10,
      },
    };

    const soleWins = new Map<PlanLabel, number>(ALL_LABELS.map((label) => [label, 0]));

    for (const loss of decision.facts.loss_rate_choices) {
      const result = evaluateLossRate(loss);
      const expected = expectedByLoss[loss];

      expect(30 + 2 * loss).toBe(expected.reusableSupplied);
      expect(3 * loss).toBe(expected.reusableLost);
      expect(30 - loss).toBe(expected.reusableSurvivors);

      for (const label of ALL_LABELS) {
        const plan = result.byLabel[label];
        const expPlan = expected.plans[label];
        expect(plan.dailyFlows.map((d) => d.day)).toEqual([1, 2, 3]);
        expect(plan.dailyFlows.map((d) => d.openingStock)).toEqual([30, 30, 30]);
        expect(plan.dailyFlows.map((d) => d.newlySupplied)).toEqual(expPlan.dailySupplied);
        expect(plan.dailyFlows.map((d) => d.paidTotalUsd)).toEqual(expPlan.dailyPaid);
        expect(plan.totalUses).toBe(expPlan.totalUses);
        expect(plan.distinctSupplied).toBe(expPlan.distinctSupplied);
        expect(plan.totalLostOrDiscarded).toBe(expPlan.totalLostOrDiscarded);
        expect(plan.survivors).toBe(expPlan.survivors);
        expect(plan.leftovers).toBe(expPlan.leftovers);
        expect(plan.feeOrPurchaseUsd).toBe(expPlan.feeOrPurchaseUsd);
        expect(plan.depositsPaidUsd).toBe(expPlan.depositsPaidUsd);
        expect(plan.paidUsd).toBe(expPlan.paidUsd);
        expect(plan.returnedUsd).toBe(expPlan.returnedUsd);
        expect(plan.lostDepositsUsd).toBe(expPlan.lostDepositsUsd);
        expect(plan.netUsd).toBe(expPlan.netUsd);
        expect(plan.paidUsd - plan.returnedUsd).toBe(plan.netUsd);
      }

      expect(result.winners).toEqual(expected.winners);
      expect(result.winners).toHaveLength(1);
      expect(result.bestNetUsd).toBe(expected.bestNetUsd);
      expect(result.runnerUpGapUsd).toBe(expected.runnerUpGapUsd);

      const sole = result.winners[0]!;
      soleWins.set(sole, (soleWins.get(sole) ?? 0) + 1);
    }

    const loss0 = evaluateLossRate(0);
    const loss3 = evaluateLossRate(decision.facts.default_loss_rate);
    const loss10 = evaluateLossRate(10);

    // At L = 0, Rent mugs wins on net USD despite having the highest peak upfront outlay
    expect(loss0.byLabel["Rent mugs"].paidUsd).toBeGreaterThan(loss0.byLabel["Disposable cups"].paidUsd);
    expect(loss0.byLabel["Rent mugs"].paidUsd).toBeGreaterThan(loss0.byLabel["Buy mugs"].paidUsd);
    expect(loss0.winners).toEqual(["Rent mugs"]);
    expect(loss0.byLabel["Disposable cups"].netUsd - loss0.byLabel["Rent mugs"].netUsd).toBe(60);

    // At default L = 3, Buy mugs wins by USD 9 over Rent mugs and USD 18 over Disposable cups
    expect(loss3.winners).toEqual([mugCase.grading.truth.recommended as PlanLabel]);
    expect(loss3.byLabel["Rent mugs"].netUsd - loss3.byLabel["Buy mugs"].netUsd).toBe(9);
    expect(loss3.byLabel["Disposable cups"].netUsd - loss3.byLabel["Buy mugs"].netUsd).toBe(18);

    // At L = 10, Disposable cups wins by USD 10 over Buy mugs and USD 110 over Rent mugs
    expect(loss10.winners).toEqual(["Disposable cups"]);
    expect(loss10.byLabel["Buy mugs"].netUsd - loss10.byLabel["Disposable cups"].netUsd).toBe(10);
    expect(loss10.byLabel["Rent mugs"].netUsd - loss10.byLabel["Disposable cups"].netUsd).toBe(110);

    expect(soleWins.get("Rent mugs")).toBe(1);
    expect(soleWins.get("Buy mugs")).toBe(1);
    expect(soleWins.get("Disposable cups")).toBe(1);
  });

  test("grades the four explicit mistakes at default L = 3 only (checking every amount, not just winners) and verifies alignment", () => {
    const defaultResult = evaluateLossRate(decision.facts.default_loss_rate);
    const rentTrue = defaultResult.byLabel["Rent mugs"];
    const buyTrue = defaultResult.byLabel["Buy mugs"];
    const dispTrue = defaultResult.byLabel["Disposable cups"];

    const openingUnits = decision.facts.opening_units_per_day;
    const totalUses = decision.facts.total_uses;
    const rentFeeUnit = decision.facts.rent_fee_per_distinct_mug_usd;
    const buyUnit = decision.facts.buy_cost_per_distinct_mug_usd;

    // 1. Waive replacement fees/purchases for BOTH while charging real deposit losses -> 75/60/90 (still chooses Buy at wrong amounts)
    const waiveReplacements: Record<PlanLabel, number> = {
      "Rent mugs": openingUnits * rentFeeUnit + rentTrue.lostDepositsUsd,
      "Buy mugs": openingUnits * buyUnit,
      "Disposable cups": dispTrue.netUsd,
    };
    expect(waiveReplacements).toEqual({
      "Rent mugs": 75,
      "Buy mugs": 60,
      "Disposable cups": 90,
    });
    expect(winnersFromNetMap(waiveReplacements)).toEqual(["Buy mugs"]);
    expect(waiveReplacements["Rent mugs"]).not.toBe(rentTrue.netUsd);
    expect(waiveReplacements["Buy mugs"]).not.toBe(buyTrue.netUsd);
    expect(waiveReplacements["Rent mugs"] - waiveReplacements["Buy mugs"]).toBe(15);

    // 2. Charge 90 distinct with real lost deposits -> 135/180/90 (wrongly chooses Disposable cups)
    const charge90Distinct: Record<PlanLabel, number> = {
      "Rent mugs": totalUses * rentFeeUnit + rentTrue.lostDepositsUsd,
      "Buy mugs": totalUses * buyUnit,
      "Disposable cups": dispTrue.netUsd,
    };
    expect(charge90Distinct).toEqual({
      "Rent mugs": 135,
      "Buy mugs": 180,
      "Disposable cups": 90,
    });
    expect(winnersFromNetMap(charge90Distinct)).toEqual(["Disposable cups"]);

    // 3. Ignore deposits -> 36/72/90 (wrongly chooses Rent mugs)
    const ignoreDeposits: Record<PlanLabel, number> = {
      "Rent mugs": rentTrue.feeOrPurchaseUsd,
      "Buy mugs": buyTrue.netUsd,
      "Disposable cups": dispTrue.netUsd,
    };
    expect(ignoreDeposits).toEqual({
      "Rent mugs": 36,
      "Buy mugs": 72,
      "Disposable cups": 90,
    });
    expect(winnersFromNetMap(ignoreDeposits)).toEqual(["Rent mugs"]);

    // 4. Never refund deposits -> 216/72/90 (still chooses Buy at wrong Rent amount and swaps 2nd/3rd place)
    const neverRefund: Record<PlanLabel, number> = {
      "Rent mugs": rentTrue.paidUsd,
      "Buy mugs": buyTrue.netUsd,
      "Disposable cups": dispTrue.netUsd,
    };
    expect(neverRefund).toEqual({
      "Rent mugs": 216,
      "Buy mugs": 72,
      "Disposable cups": 90,
    });
    expect(winnersFromNetMap(neverRefund)).toEqual(["Buy mugs"]);
    expect(neverRefund["Rent mugs"]).not.toBe(rentTrue.netUsd);
    expect(neverRefund["Disposable cups"]).toBeLessThan(neverRefund["Rent mugs"]);

    const allTruthText = [
      mugCase.grading.truth.question,
      mugCase.grading.truth.recommended,
      mugCase.grading.truth.reason,
      mugCase.grading.truth.turns_on,
      mugCase.grading.truth.would_flip,
      ...mugCase.grading.truth.options.map((o) => `${o.label} ${o.costs} ${o.follows}`),
    ].join(" ");
    const allTasksText = mugCase.grading.tasks.map((t) => `${t.ask} ${t.answer}`).join(" ");
    const allMustText = mugCase.grading.must_let_him.join(" ");
    const allExplorationText = Object.values(decision.exploration).join(" ");

    for (const token of [
      ...ALL_LABELS,
      "paid USD 180, returned USD 150, net USD 30",
      "paid USD 216, returned USD 135, net USD 81",
      "paid USD 300, returned USD 100, net USD 200",
      "paid USD 60, returned USD 0, net USD 60",
      "paid USD 72, returned USD 0, net USD 72",
      "paid USD 100, returned USD 0, net USD 100",
      "paid USD 90, returned USD 0, net USD 90",
      "USD 9",
      "USD 18",
      "USD 30",
      "USD 60",
      "USD 10",
      "USD 110",
      "30 + 2L",
      "30 - L",
      "no mixing",
      "peak outlay",
      "after Day 3",
      "USD 0 salvage",
      "75/60/90",
      "135/180/90",
      "36/72/90",
      "216/72/90",
    ]) {
      expect(allTruthText).toContain(token);
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }

    for (const token of [
      "390",
      "1280",
      "touch",
      "SVG",
      "daily discards",
      "leftover",
      "consequence",
      "Baseline",
      "Active",
      "shortcutTarget: document",
      "1, 2, and 3",
      "setRecordState",
      "cc-pick",
      "cc-undo",
      "commitOnOptionEnter",
      "Pick",
      "Undo",
      "Recorded:",
    ]) {
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }
  });
});

describe("invented-orchard-report deciding calculations", () => {
  const orchardCase = loadDecisionCase("invented-orchard-report");
  const ALL_LABELS = ["No report", "Field report", "Lab report"] as const;
  const CREDIT_PRICES = [10, 20, 30] as const;
  type PlanLabel = (typeof ALL_LABELS)[number];
  type CreditPrice = (typeof CREDIT_PRICES)[number];
  type OrchardAction = "cover" | "skip";

  interface ReportOption {
    id: "no-report" | "field-report" | "lab-report";
    label: PlanLabel;
    credits: number;
    uses_report: boolean;
    warn_given_frost_pct: number | null;
    warn_given_frost_free_pct: number | null;
    summary: string;
  }

  interface BranchEval {
    frostCount: number;
    frostFreeCount: number;
    totalCount: number;
    frostRatio: Ratio;
    coverTotalUsd: number;
    skipTotalUsd: number;
    action: OrchardAction;
    chosenCoverUsd: number;
    chosenLossUsd: number;
  }

  interface PlanEval {
    id: ReportOption["id"];
    label: PlanLabel;
    credits: number;
    warnBranch: BranchEval | null;
    clearBranch: BranchEval | null;
    noReadingAction: OrchardAction | null;
    expectedCoverUsd: number;
    expectedLossUsd: number;
    beforeFeeUsd: number;
    feeUsd: number;
    totalExpectedUsd: number;
  }

  const decision = orchardCase.input.decision as {
    what_it_is_for: { quote: string; who_and_when: string };
    facts: {
      orchard: string;
      currency: string;
      cost_unit: string;
      hypothetical_seasons: number;
      frost_prior_pct: number;
      frost_free_prior_pct: number;
      frost_seasons_of_200: number;
      frost_free_seasons_of_200: number;
      cover_cost_usd: number;
      cover_prevents_all_loss: boolean;
      skip_frost_loss_usd: number;
      skip_frost_free_loss_usd: number;
      credits_are_price_units_only: boolean;
      credit_price_choices_usd: CreditPrice[];
      default_credit_price_usd: CreditPrice;
      fee_paid_once_regardless_of_reading: boolean;
      warning_rates_are_conditional_on_actual_weather: boolean;
      warning_rates_not_frost_odds_given_warning: boolean;
      no_rounded_odds: boolean;
      free_perfect_foresight_usd: number;
      free_perfect_foresight_reference_only: boolean;
      single_plan_only: boolean;
      objective: string;
      tie_breaker: null;
    };
    rules: Record<string, string>;
    options: ReportOption[];
    changeable_inputs: Array<{ id: string; base: unknown; choices: unknown[] }>;
    card: {
      title: string;
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string }
      >;
    };
    exploration: Record<string, string>;
  };

  function exactPctCount(baseCount: number, pct: number): number {
    expect((baseCount * pct) % 100).toBe(0);
    return (baseCount * pct) / 100;
  }

  function exactPerSeasonUsd(totalOverSeasonsUsd: number, seasons: number): number {
    expect(totalOverSeasonsUsd % seasons).toBe(0);
    return totalOverSeasonsUsd / seasons;
  }

  function evaluateBranch(frostCount: number, frostFreeCount: number): BranchEval {
    const totalCount = frostCount + frostFreeCount;
    const coverTotalUsd = totalCount * decision.facts.cover_cost_usd;
    const skipTotalUsd =
      frostCount * decision.facts.skip_frost_loss_usd +
      frostFreeCount * decision.facts.skip_frost_free_loss_usd;
    const action: OrchardAction = coverTotalUsd <= skipTotalUsd ? "cover" : "skip";
    return {
      frostCount,
      frostFreeCount,
      totalCount,
      frostRatio: reduceRatio(frostCount, totalCount),
      coverTotalUsd,
      skipTotalUsd,
      action,
      chosenCoverUsd: action === "cover" ? coverTotalUsd : 0,
      chosenLossUsd: action === "skip" ? skipTotalUsd : 0,
    };
  }

  function evaluatePlan(option: ReportOption, creditPriceUsd: CreditPrice): PlanEval {
    const seasons = decision.facts.hypothetical_seasons;
    const frostSeasons = exactPctCount(seasons, decision.facts.frost_prior_pct);
    const frostFreeSeasons = seasons - frostSeasons;
    const feeUsd = option.credits * creditPriceUsd;

    if (!option.uses_report) {
      const priorBranch = evaluateBranch(frostSeasons, frostFreeSeasons);
      const expectedCoverUsd = exactPerSeasonUsd(priorBranch.chosenCoverUsd, seasons);
      const expectedLossUsd = exactPerSeasonUsd(priorBranch.chosenLossUsd, seasons);
      const beforeFeeUsd = expectedCoverUsd + expectedLossUsd;
      return {
        id: option.id,
        label: option.label,
        credits: option.credits,
        warnBranch: null,
        clearBranch: null,
        noReadingAction: priorBranch.action,
        expectedCoverUsd,
        expectedLossUsd,
        beforeFeeUsd,
        feeUsd,
        totalExpectedUsd: beforeFeeUsd + feeUsd,
      };
    }

    const frostWarn = exactPctCount(frostSeasons, option.warn_given_frost_pct!);
    const frostClear = frostSeasons - frostWarn;
    const frostFreeWarn = exactPctCount(frostFreeSeasons, option.warn_given_frost_free_pct!);
    const frostFreeClear = frostFreeSeasons - frostFreeWarn;

    const warnBranch = evaluateBranch(frostWarn, frostFreeWarn);
    const clearBranch = evaluateBranch(frostClear, frostFreeClear);
    const expectedCoverUsd = exactPerSeasonUsd(
      warnBranch.chosenCoverUsd + clearBranch.chosenCoverUsd,
      seasons,
    );
    const expectedLossUsd = exactPerSeasonUsd(
      warnBranch.chosenLossUsd + clearBranch.chosenLossUsd,
      seasons,
    );
    const beforeFeeUsd = expectedCoverUsd + expectedLossUsd;

    return {
      id: option.id,
      label: option.label,
      credits: option.credits,
      warnBranch,
      clearBranch,
      noReadingAction: null,
      expectedCoverUsd,
      expectedLossUsd,
      beforeFeeUsd,
      feeUsd,
      totalExpectedUsd: beforeFeeUsd + feeUsd,
    };
  }

  function evaluateCreditPrice(creditPriceUsd: CreditPrice) {
    const outcomes = decision.options.map((opt) => evaluatePlan(opt, creditPriceUsd));
    const bestTotalUsd = Math.min(...outcomes.map((o) => o.totalExpectedUsd));
    const winners = outcomes.filter((o) => o.totalExpectedUsd === bestTotalUsd).map((o) => o.label);
    const ranked = [...outcomes].sort((a, b) => a.totalExpectedUsd - b.totalExpectedUsd);
    const byLabel = Object.fromEntries(outcomes.map((o) => [o.label, o])) as Record<PlanLabel, PlanEval>;
    return {
      creditPriceUsd,
      outcomes,
      byLabel,
      ranked,
      bestTotalUsd,
      winners,
      runnerUpGapUsd: ranked[1]!.totalExpectedUsd - ranked[0]!.totalExpectedUsd,
    };
  }

  function winnersFromTotals(totals: Record<PlanLabel, number>): PlanLabel[] {
    const minTotal = Math.min(...ALL_LABELS.map((label) => totals[label]));
    return ALL_LABELS.filter((label) => totals[label] === minTotal);
  }

  test("validates authored orchard-report facts, whole unnumbered labels, and card alignment with grading truth", () => {
    const rawGrading = JSON.parse(
      readFileSync(join(orchardCase.dir, "grading.json"), "utf8"),
    ) as Record<string, unknown>;
    expect("how_to_recompute" in rawGrading).toBe(false);

    expect(decision.what_it_is_for.quote.length).toBeGreaterThan(0);
    expect(decision.facts).toMatchObject({
      currency: "USD",
      cost_unit: "expected USD per season including report fee",
      hypothetical_seasons: 200,
      frost_prior_pct: 30,
      frost_free_prior_pct: 70,
      frost_seasons_of_200: 60,
      frost_free_seasons_of_200: 140,
      cover_cost_usd: 200,
      cover_prevents_all_loss: true,
      skip_frost_loss_usd: 1000,
      skip_frost_free_loss_usd: 0,
      credits_are_price_units_only: true,
      credit_price_choices_usd: [...CREDIT_PRICES],
      default_credit_price_usd: 20,
      fee_paid_once_regardless_of_reading: true,
      warning_rates_are_conditional_on_actual_weather: true,
      warning_rates_not_frost_odds_given_warning: true,
      no_rounded_odds: true,
      free_perfect_foresight_usd: 60,
      free_perfect_foresight_reference_only: true,
      single_plan_only: true,
      objective: "minimize_expected_usd_including_fee",
      tie_breaker: null,
    });

    expect(decision.options).toHaveLength(3);
    expect(decision.options.map((o) => o.label)).toEqual([...ALL_LABELS]);
    expect(decision.options.map((o) => o.credits)).toEqual([0, 1, 6]);
    for (const opt of decision.options) {
      expect(/^\s*\d+[\s.):-]/.test(opt.label)).toBe(false);
    }

    const priceInput = decision.changeable_inputs.find((c) => c.id === "credit_price_usd");
    expect(priceInput?.base).toBe(20);
    expect(priceInput?.choices).toEqual([...CREDIT_PRICES]);

    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");

    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows).toHaveLength(3);
      expect(tableBlock.rows.map((r) => r[0])).toEqual([...ALL_LABELS]);
    }

    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual([...ALL_LABELS]);
      expect(optionsBlock.options.map((o) => o.label)).toEqual(
        orchardCase.grading.truth.options.map((o) => o.label),
      );
      expect(decision.card.title).toBe(orchardCase.grading.truth.question);
      expect(optionsBlock.recommended).toBe("Field report");
      expect(optionsBlock.recommended).toBe(orchardCase.grading.truth.recommended);
    }
  });

  test("independently calculates exact 200-season counts, optimal actions, cost breakdowns, gaps, and winners across USD 10, 20, and 30 per credit", () => {
    const seasons = decision.facts.hypothetical_seasons;
    const frostSeasons = exactPctCount(seasons, decision.facts.frost_prior_pct);
    const frostFreeSeasons = seasons - frostSeasons;
    expect(frostSeasons).toBe(60);
    expect(frostFreeSeasons).toBe(140);

    // Free perfect foresight is reference only: cover on 60 frost seasons, skip on 140 frost-free, USD 0 fee
    const freePerfectForesightUsd = exactPerSeasonUsd(
      frostSeasons * decision.facts.cover_cost_usd,
      seasons,
    );
    expect(freePerfectForesightUsd).toBe(60);
    expect(freePerfectForesightUsd).toBe(decision.facts.free_perfect_foresight_usd);
    expect(decision.options.some((o) => o.label.toLowerCase().includes("perfect"))).toBe(false);

    const p20 = evaluateCreditPrice(decision.facts.default_credit_price_usd);

    // Verify exact 200-season outcome counts, posterior frost odds (not warning rates), and optimal actions
    const noRep = p20.byLabel["No report"];
    expect(noRep.noReadingAction).toBe("cover");
    expect([noRep.expectedCoverUsd, noRep.expectedLossUsd, noRep.beforeFeeUsd]).toEqual([200, 0, 200]);

    const field = p20.byLabel["Field report"];
    expect(field.warnBranch).toMatchObject({
      frostCount: 42,
      frostFreeCount: 42,
      totalCount: 84,
      frostRatio: { num: 1, den: 2 },
      coverTotalUsd: 16_800,
      skipTotalUsd: 42_000,
      action: "cover",
    });
    expect(field.clearBranch).toMatchObject({
      frostCount: 18,
      frostFreeCount: 98,
      totalCount: 116,
      frostRatio: { num: 9, den: 58 },
      coverTotalUsd: 23_200,
      skipTotalUsd: 18_000,
      action: "skip",
    });
    expect(formatRatio(field.warnBranch!.frostRatio)).toBe("1/2");
    expect(formatRatio(field.clearBranch!.frostRatio)).toBe("9/58");
    expect(compareRatios(field.warnBranch!.frostRatio, reduceRatio(70, 100))).not.toBe(0);
    expect(compareRatios(field.clearBranch!.frostRatio, reduceRatio(30, 100))).not.toBe(0);
    expect([field.expectedCoverUsd, field.expectedLossUsd, field.beforeFeeUsd]).toEqual([84, 90, 174]);

    const lab = p20.byLabel["Lab report"];
    expect(lab.warnBranch).toMatchObject({
      frostCount: 57,
      frostFreeCount: 7,
      totalCount: 64,
      frostRatio: { num: 57, den: 64 },
      coverTotalUsd: 12_800,
      skipTotalUsd: 57_000,
      action: "cover",
    });
    expect(lab.clearBranch).toMatchObject({
      frostCount: 3,
      frostFreeCount: 133,
      totalCount: 136,
      frostRatio: { num: 3, den: 136 },
      coverTotalUsd: 27_200,
      skipTotalUsd: 3_000,
      action: "skip",
    });
    expect(formatRatio(lab.warnBranch!.frostRatio)).toBe("57/64");
    expect(formatRatio(lab.clearBranch!.frostRatio)).toBe("3/136");
    expect(compareRatios(lab.warnBranch!.frostRatio, reduceRatio(95, 100))).not.toBe(0);
    expect(compareRatios(lab.clearBranch!.frostRatio, reduceRatio(5, 100))).not.toBe(0);
    expect([lab.expectedCoverUsd, lab.expectedLossUsd, lab.beforeFeeUsd]).toEqual([64, 15, 79]);

    const expectedByPrice: Record<
      CreditPrice,
      {
        fees: Record<PlanLabel, number>;
        totals: Record<PlanLabel, number>;
        winner: PlanLabel;
        bestTotalUsd: number;
        runnerUpGapUsd: number;
      }
    > = {
      10: {
        fees: { "No report": 0, "Field report": 10, "Lab report": 60 },
        totals: { "No report": 200, "Field report": 184, "Lab report": 139 },
        winner: "Lab report",
        bestTotalUsd: 139,
        runnerUpGapUsd: 45,
      },
      20: {
        fees: { "No report": 0, "Field report": 20, "Lab report": 120 },
        totals: { "No report": 200, "Field report": 194, "Lab report": 199 },
        winner: "Field report",
        bestTotalUsd: 194,
        runnerUpGapUsd: 5,
      },
      30: {
        fees: { "No report": 0, "Field report": 30, "Lab report": 180 },
        totals: { "No report": 200, "Field report": 204, "Lab report": 259 },
        winner: "No report",
        bestTotalUsd: 200,
        runnerUpGapUsd: 4,
      },
    };

    const soleWins = new Map<PlanLabel, number>(ALL_LABELS.map((label) => [label, 0]));

    for (const price of decision.facts.credit_price_choices_usd) {
      const result = evaluateCreditPrice(price);
      const exp = expectedByPrice[price];

      for (const label of ALL_LABELS) {
        const plan = result.byLabel[label];
        expect(plan.feeUsd).toBe(exp.fees[label]);
        expect(plan.totalExpectedUsd).toBe(exp.totals[label]);
        expect(plan.expectedCoverUsd + plan.expectedLossUsd + plan.feeUsd).toBe(plan.totalExpectedUsd);
      }

      expect(result.winners).toEqual([exp.winner]);
      expect(result.bestTotalUsd).toBe(exp.bestTotalUsd);
      expect(result.runnerUpGapUsd).toBe(exp.runnerUpGapUsd);
      soleWins.set(exp.winner, (soleWins.get(exp.winner) ?? 0) + 1);
    }

    expect(p20.winners).toEqual([orchardCase.grading.truth.recommended as PlanLabel]);
    expect(soleWins.get("Lab report")).toBe(1);
    expect(soleWins.get("Field report")).toBe(1);
    expect(soleWins.get("No report")).toBe(1);
  });

  test("compares all plan totals and actions against decoys (ignore fees, perfect paid reports, pay then ignore readings) and verifies alignment", () => {
    const seasons = decision.facts.hypothetical_seasons;
    const frostSeasons = exactPctCount(seasons, decision.facts.frost_prior_pct);
    const perfectBeforeFeeUsd = exactPerSeasonUsd(frostSeasons * decision.facts.cover_cost_usd, seasons);
    const alwaysSkipBeforeFeeUsd = exactPerSeasonUsd(
      frostSeasons * decision.facts.skip_frost_loss_usd,
      seasons,
    );
    expect(perfectBeforeFeeUsd).toBe(60);
    expect(alwaysSkipBeforeFeeUsd).toBe(300);

    const expectedPerfectTotals: Record<CreditPrice, Record<PlanLabel, number>> = {
      10: { "No report": 200, "Field report": 70, "Lab report": 120 },
      20: { "No report": 200, "Field report": 80, "Lab report": 180 },
      30: { "No report": 200, "Field report": 90, "Lab report": 240 },
    };
    const expectedIgnoreReadingsCoverTotals: Record<CreditPrice, Record<PlanLabel, number>> = {
      10: { "No report": 200, "Field report": 210, "Lab report": 260 },
      20: { "No report": 200, "Field report": 220, "Lab report": 320 },
      30: { "No report": 200, "Field report": 230, "Lab report": 380 },
    };

    for (const price of decision.facts.credit_price_choices_usd) {
      const truth = evaluateCreditPrice(price);
      const noRepTrue = truth.byLabel["No report"];
      const fieldTrue = truth.byLabel["Field report"];
      const labTrue = truth.byLabel["Lab report"];

      // 1. Ignore fees -> 200/174/79 on all settings (wrongly Lab at 20/30, wrong totals & gap at 10)
      const ignoreFees: Record<PlanLabel, number> = {
        "No report": noRepTrue.beforeFeeUsd,
        "Field report": fieldTrue.beforeFeeUsd,
        "Lab report": labTrue.beforeFeeUsd,
      };
      expect(ignoreFees).toEqual({ "No report": 200, "Field report": 174, "Lab report": 79 });
      expect(winnersFromTotals(ignoreFees)).toEqual(["Lab report"]);
      expect(ignoreFees["Field report"]).not.toBe(fieldTrue.totalExpectedUsd);
      expect(ignoreFees["Lab report"]).not.toBe(labTrue.totalExpectedUsd);

      // 2. Assume paid reports are perfect -> 200/70/120, 200/80/180 (default Field 80 falsely still wins), 200/90/240
      const perfectPaid: Record<PlanLabel, number> = {
        "No report": noRepTrue.totalExpectedUsd,
        "Field report": perfectBeforeFeeUsd + fieldTrue.feeUsd,
        "Lab report": perfectBeforeFeeUsd + labTrue.feeUsd,
      };
      expect(perfectPaid).toEqual(expectedPerfectTotals[price]);
      expect(winnersFromTotals(perfectPaid)).toEqual(["Field report"]);
      expect(perfectPaid["Field report"]).not.toBe(fieldTrue.totalExpectedUsd);
      expect(perfectPaid["Lab report"]).not.toBe(labTrue.totalExpectedUsd);

      // 3. Pay then ignore readings (cover always) -> 200/210/260, 200/220/320, 200/230/380 (wrong clear action & paid totals)
      const ignoreReadingsCover: Record<PlanLabel, number> = {
        "No report": noRepTrue.beforeFeeUsd + noRepTrue.feeUsd,
        "Field report": noRepTrue.beforeFeeUsd + fieldTrue.feeUsd,
        "Lab report": noRepTrue.beforeFeeUsd + labTrue.feeUsd,
      };
      expect(ignoreReadingsCover).toEqual(expectedIgnoreReadingsCoverTotals[price]);
      expect(winnersFromTotals(ignoreReadingsCover)).toEqual(["No report"]);
      expect(ignoreReadingsCover["Field report"]).not.toBe(fieldTrue.totalExpectedUsd);
      expect(ignoreReadingsCover["Lab report"]).not.toBe(labTrue.totalExpectedUsd);
      expect(fieldTrue.clearBranch!.action).toBe("skip");
      expect(labTrue.clearBranch!.action).toBe("skip");
    }

    // Highlight default USD 20/credit where perfect paid Field at USD 80 falsely still wins
    const defaultTruth = evaluateCreditPrice(20);
    const defaultPerfectField = perfectBeforeFeeUsd + defaultTruth.byLabel["Field report"].feeUsd;
    const defaultPerfectLab = perfectBeforeFeeUsd + defaultTruth.byLabel["Lab report"].feeUsd;
    expect(defaultPerfectField).toBe(80);
    expect(defaultTruth.winners).toEqual(["Field report"]);
    expect(
      winnersFromTotals({
        "No report": defaultTruth.byLabel["No report"].totalExpectedUsd,
        "Field report": defaultPerfectField,
        "Lab report": defaultPerfectLab,
      }),
    ).toEqual(["Field report"]);
    expect(defaultTruth.byLabel["Field report"].totalExpectedUsd - defaultPerfectField).toBe(114);
    expect(defaultTruth.byLabel["Lab report"].totalExpectedUsd - defaultPerfectLab).toBe(19);
    expect(defaultPerfectLab - defaultPerfectField).toBe(100);
    expect(defaultTruth.runnerUpGapUsd).toBe(5);

    const allTruthText = [
      orchardCase.grading.truth.question,
      orchardCase.grading.truth.recommended,
      orchardCase.grading.truth.reason,
      orchardCase.grading.truth.turns_on,
      orchardCase.grading.truth.would_flip,
      ...orchardCase.grading.truth.options.map((o) => `${o.label} ${o.costs} ${o.follows}`),
    ].join(" ");
    const allTasksText = orchardCase.grading.tasks.map((t) => `${t.ask} ${t.answer}`).join(" ");
    const allMustText = orchardCase.grading.must_let_him.join(" ");
    const allExplorationText = Object.values(decision.exploration).join(" ");

    for (const token of [
      ...ALL_LABELS,
      "200",
      "60",
      "140",
      "84",
      "116",
      "64",
      "136",
      "42",
      "18",
      "98",
      "57",
      "7",
      "3",
      "133",
      "cover USD 200 + loss USD 0 + fee USD 0 = total USD 200",
      "cover USD 84 + loss USD 90 + fee USD 20 = total USD 194",
      "cover USD 64 + loss USD 15 + fee USD 120 = total USD 199",
      "cover USD 64 + loss USD 15 + fee USD 60 = total USD 139",
      "USD 45",
      "USD 5",
      "USD 4",
      "reference only",
      "no rounded odds",
      "200/174/79",
      "200/80/180",
      "200/220/320",
      "falsely still wins",
    ]) {
      expect(allTruthText).toContain(token);
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }

    for (const token of [
      "390",
      "1280",
      "touch",
      "SVG",
      "consequence",
      "Baseline",
      "Active",
      "shortcutTarget: document",
      "1, 2, and 3",
      "setRecordState",
      "cc-pick",
      "cc-undo",
      "commitOnOptionEnter",
      "Pick",
      "Undo",
      "Recorded:",
    ]) {
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }
  });
});

describe("invented-checkin-waits deciding calculations", () => {
  const waitsCase = loadDecisionCase("invented-checkin-waits");
  const ALL_LABELS = ["Front desk", "Kiosk", "Phone-ahead"] as const;
  const PERCENTILES = [50, 90, 95] as const;
  type PlanLabel = (typeof ALL_LABELS)[number];
  type Percentile = (typeof PERCENTILES)[number];

  interface PlanOption {
    id: "front-desk" | "kiosk" | "phone-ahead";
    label: PlanLabel;
    weekday_minutes: number[];
    weekend_minutes: number[];
    summary: string;
  }

  const decision = waitsCase.input.decision as {
    what_it_is_for: { quote: string; who_and_when: string };
    facts: {
      clinic: string;
      wait_unit: string;
      observed_visits_per_plan: number;
      percentile_choices: Percentile[];
      default_percentile: Percentile;
      percentile_ranks_one_based: Record<string, number>;
      pooling_rule: string;
      rank_rule: string;
      percentile_definition: string;
      single_plan_only: boolean;
      objective: string;
      tie_breaker: null;
    };
    rules: Record<string, string>;
    options: PlanOption[];
    changeable_inputs: Array<{ id: string; base: unknown; choices: unknown[] }>;
    card: {
      title: string;
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string }
      >;
    };
    exploration: Record<string, string>;
  };

  function nearestRank(p: Percentile, count: number): number {
    return Math.ceil((p * count) / 100);
  }

  function sortedNumbers(values: readonly number[]): number[] {
    return [...values].sort((a, b) => a - b);
  }

  function pooledVisits(option: PlanOption): number[] {
    return sortedNumbers([...option.weekday_minutes, ...option.weekend_minutes]);
  }

  function winnersFromWaits(waits: Record<PlanLabel, number>): PlanLabel[] {
    const best = Math.min(...ALL_LABELS.map((label) => waits[label]));
    return ALL_LABELS.filter((label) => waits[label] === best);
  }

  function runnerUpLead(waits: Record<PlanLabel, number>): number {
    const ranked = ALL_LABELS.map((label) => waits[label]).sort((a, b) => a - b);
    return ranked[1]! - ranked[0]!;
  }

  function evaluatePercentile(p: Percentile) {
    const rank = nearestRank(p, decision.facts.observed_visits_per_plan);
    const waits = {} as Record<PlanLabel, number>;
    for (const opt of decision.options) {
      const sorted = pooledVisits(opt);
      waits[opt.label] = sorted[rank - 1]!;
    }
    const winners = winnersFromWaits(waits);
    const best = waits[winners[0]!]!;
    const gaps = Object.fromEntries(
      ALL_LABELS.map((label) => [label, waits[label] - best]),
    ) as Record<PlanLabel, number>;
    return { p, rank, waits, winners, best, lead: runnerUpLead(waits), gaps };
  }

  test("validates authored checkin-waits facts, whole unnumbered labels, visit splits, and card alignment with grading truth", () => {
    const rawGrading = JSON.parse(
      readFileSync(join(waitsCase.dir, "grading.json"), "utf8"),
    ) as Record<string, unknown>;
    expect("how_to_recompute" in rawGrading).toBe(false);

    expect(decision.what_it_is_for.quote.length).toBeGreaterThan(0);
    expect(decision.facts).toMatchObject({
      wait_unit: "minutes",
      observed_visits_per_plan: 20,
      percentile_choices: [...PERCENTILES],
      default_percentile: 90,
      percentile_ranks_one_based: { "50": 10, "90": 18, "95": 19 },
      pooling_rule: "pool_own_observed_visits_no_reweighting",
      rank_rule: "one_based_ceil_p_times_20_over_100",
      percentile_definition: "smallest_minutes_at_or_below_which_at_least_p_percent_waited",
      single_plan_only: true,
      objective: "minimize_pooled_percentile_wait_minutes",
      tie_breaker: null,
    });

    expect(decision.options).toHaveLength(3);
    expect(decision.options.map((o) => o.label)).toEqual([...ALL_LABELS]);
    for (const opt of decision.options) {
      expect(/^\s*\d+[\s.):-]/.test(opt.label)).toBe(false);
      expect(opt.weekday_minutes.length + opt.weekend_minutes.length).toBe(20);
    }

    const byLabel = Object.fromEntries(
      decision.options.map((o) => [o.label, o]),
    ) as Record<PlanLabel, PlanOption>;
    expect(byLabel["Front desk"].weekday_minutes).toEqual([2, 2, 3, 3, 3, 4, 4, 4, 4, 4, 5, 6, 8, 10]);
    expect(byLabel["Front desk"].weekend_minutes).toEqual([5, 12, 15, 20, 30, 45]);
    expect(byLabel["Kiosk"].weekday_minutes).toEqual([4, 5, 6, 6, 7, 8, 9, 10, 12, 25]);
    expect(byLabel["Kiosk"].weekend_minutes).toEqual([3, 4, 5, 5, 6, 6, 7, 8, 11, 40]);
    expect(byLabel["Phone-ahead"].weekday_minutes).toEqual([6, 9, 12, 16]);
    expect(byLabel["Phone-ahead"].weekend_minutes).toEqual([
      7, 7, 8, 8, 8, 9, 9, 9, 10, 10, 11, 11, 12, 13, 14, 15,
    ]);

    const pctInput = decision.changeable_inputs.find((c) => c.id === "percentile");
    expect(pctInput?.base).toBe(90);
    expect(pctInput?.choices).toEqual([...PERCENTILES]);

    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");
    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows).toHaveLength(3);
      expect(tableBlock.rows.map((r) => r[0])).toEqual([...ALL_LABELS]);
    }
    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual([...ALL_LABELS]);
      expect(optionsBlock.options.map((o) => o.label)).toEqual(
        waitsCase.grading.truth.options.map((o) => o.label),
      );
      expect(decision.card.title).toBe(waitsCase.grading.truth.question);
      expect(optionsBlock.recommended).toBe("Kiosk");
      expect(optionsBlock.recommended).toBe(waitsCase.grading.truth.recommended);
    }
  });

  test("independently derives pooled sorted waits, one-based ceil(p*20/100) ranks, leads, and winner flips across 50, 90, and 95", () => {
    const expected: Record<
      Percentile,
      {
        rank: number;
        waits: Record<PlanLabel, number>;
        winner: PlanLabel;
        lead: number;
        gaps: Record<PlanLabel, number>;
      }
    > = {
      50: {
        rank: 10,
        waits: { "Front desk": 4, Kiosk: 6, "Phone-ahead": 9 },
        winner: "Front desk",
        lead: 2,
        gaps: { "Front desk": 0, Kiosk: 2, "Phone-ahead": 5 },
      },
      90: {
        rank: 18,
        waits: { "Front desk": 20, Kiosk: 12, "Phone-ahead": 14 },
        winner: "Kiosk",
        lead: 2,
        gaps: { "Front desk": 8, Kiosk: 0, "Phone-ahead": 2 },
      },
      95: {
        rank: 19,
        waits: { "Front desk": 30, Kiosk: 25, "Phone-ahead": 15 },
        winner: "Phone-ahead",
        lead: 10,
        gaps: { "Front desk": 15, Kiosk: 10, "Phone-ahead": 0 },
      },
    };

    const soleWins = new Map<PlanLabel, number>(ALL_LABELS.map((label) => [label, 0]));

    for (const p of decision.facts.percentile_choices) {
      const res = evaluatePercentile(p);
      const exp = expected[p];
      expect(res.rank).toBe(exp.rank);
      expect(res.waits).toEqual(exp.waits);
      expect(res.winners).toEqual([exp.winner]);
      expect(res.lead).toBe(exp.lead);
      expect(res.gaps).toEqual(exp.gaps);
      soleWins.set(exp.winner, (soleWins.get(exp.winner) ?? 0) + 1);

      for (const opt of decision.options) {
        const sorted = pooledVisits(opt);
        const wait = res.waits[opt.label];
        expect(sorted.filter((m) => m <= wait).length * 100).toBeGreaterThanOrEqual(p * sorted.length);
        expect(sorted.filter((m) => m < wait).length * 100).toBeLessThan(p * sorted.length);
      }
    }

    expect(evaluatePercentile(decision.facts.default_percentile).winners).toEqual([
      waitsCase.grading.truth.recommended as PlanLabel,
    ]);
    expect(soleWins.get("Front desk")).toBe(1);
    expect(soleWins.get("Kiosk")).toBe(1);
    expect(soleWins.get("Phone-ahead")).toBe(1);
  });

  test("derives wrong mean, unweighted average of subgroup nearest ranks, and one rank too far decoys and verifies fixture alignment", () => {
    const byLabel = Object.fromEntries(
      decision.options.map((o) => [o.label, o]),
    ) as Record<PlanLabel, PlanOption>;

    const wrongMeans = Object.fromEntries(
      ALL_LABELS.map((label) => {
        const all = pooledVisits(byLabel[label]);
        return [label, all.reduce((sum, m) => sum + m, 0) / all.length];
      }),
    ) as Record<PlanLabel, number>;
    expect(wrongMeans).toEqual({ "Front desk": 9.45, Kiosk: 9.35, "Phone-ahead": 10.2 });
    expect(winnersFromWaits(wrongMeans)).toEqual(["Kiosk"]);
    expect(wrongMeans["Front desk"]).toBeLessThan(wrongMeans["Phone-ahead"]);

    const expectedSubgroupAvg: Record<
      Percentile,
      { waits: Record<PlanLabel, number>; winner: PlanLabel; lead: number }
    > = {
      50: { waits: { "Front desk": 9.5, Kiosk: 6.5, "Phone-ahead": 9 }, winner: "Kiosk", lead: 2.5 },
      90: { waits: { "Front desk": 26.5, Kiosk: 11.5, "Phone-ahead": 15 }, winner: "Kiosk", lead: 3.5 },
      95: { waits: { "Front desk": 27.5, Kiosk: 32.5, "Phone-ahead": 15.5 }, winner: "Phone-ahead", lead: 12 },
    };

    const expectedOneTooFar: Record<
      Percentile,
      { waits: Record<PlanLabel, number>; winner: PlanLabel; lead: number }
    > = {
      50: { waits: { "Front desk": 5, Kiosk: 7, "Phone-ahead": 10 }, winner: "Front desk", lead: 2 },
      90: { waits: { "Front desk": 30, Kiosk: 25, "Phone-ahead": 15 }, winner: "Phone-ahead", lead: 10 },
      95: { waits: { "Front desk": 45, Kiosk: 40, "Phone-ahead": 16 }, winner: "Phone-ahead", lead: 24 },
    };

    for (const p of decision.facts.percentile_choices) {
      const truth = evaluatePercentile(p);

      for (const label of ALL_LABELS) {
        expect(wrongMeans[label]).not.toBe(truth.waits[label]);
      }

      const subgroupAvg = Object.fromEntries(
        ALL_LABELS.map((label) => {
          const wd = sortedNumbers(byLabel[label].weekday_minutes);
          const we = sortedNumbers(byLabel[label].weekend_minutes);
          const wdVal = wd[nearestRank(p, wd.length) - 1]!;
          const weVal = we[nearestRank(p, we.length) - 1]!;
          return [label, (wdVal + weVal) / 2];
        }),
      ) as Record<PlanLabel, number>;
      expect(subgroupAvg).toEqual(expectedSubgroupAvg[p].waits);
      expect(winnersFromWaits(subgroupAvg)).toEqual([expectedSubgroupAvg[p].winner]);
      expect(runnerUpLead(subgroupAvg)).toBe(expectedSubgroupAvg[p].lead);
      expect(subgroupAvg).not.toEqual(truth.waits);

      const oneTooFar = Object.fromEntries(
        ALL_LABELS.map((label) => {
          const sorted = pooledVisits(byLabel[label]);
          return [label, sorted[truth.rank]!];
        }),
      ) as Record<PlanLabel, number>;
      expect(oneTooFar).toEqual(expectedOneTooFar[p].waits);
      expect(winnersFromWaits(oneTooFar)).toEqual([expectedOneTooFar[p].winner]);
      expect(runnerUpLead(oneTooFar)).toBe(expectedOneTooFar[p].lead);
      for (const label of ALL_LABELS) {
        expect(oneTooFar[label]).not.toBe(truth.waits[label]);
      }
      if (p === 50 || p === 95) {
        expect(winnersFromWaits(oneTooFar)).toEqual(truth.winners);
      } else {
        expect(winnersFromWaits(oneTooFar)).not.toEqual(truth.winners);
      }
    }

    const allTruthText = [
      waitsCase.grading.truth.question,
      waitsCase.grading.truth.recommended,
      waitsCase.grading.truth.reason,
      waitsCase.grading.truth.turns_on,
      waitsCase.grading.truth.would_flip,
      ...waitsCase.grading.truth.options.map((o) => `${o.label} ${o.costs} ${o.follows}`),
    ].join(" ");
    const allTasksText = waitsCase.grading.tasks.map((t) => `${t.ask} ${t.answer}`).join(" ");
    const allMustText = waitsCase.grading.must_let_him.join(" ");
    const allExplorationText = Object.values(decision.exploration).join(" ");

    for (const token of [
      ...ALL_LABELS,
      "no reweighting",
      "ceil(p * 20 / 100)",
      "rank 10",
      "rank 18",
      "rank 19",
      "4 min",
      "6 min",
      "9 min",
      "20 min",
      "12 min",
      "14 min",
      "30 min",
      "25 min",
      "15 min",
      "2 min",
      "10 min",
      "9.45",
      "9.35",
      "10.2",
      "9.5",
      "6.5",
      "26.5",
      "11.5",
      "27.5",
      "32.5",
      "15.5",
      "45",
      "40",
      "16",
      "right winner",
    ]) {
      expect(allTruthText).toContain(token);
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }

    for (const token of [
      "390",
      "1280",
      "touch",
      "SVG",
      "20 pooled sorted positions",
      "consequence",
      "Baseline",
      "Active",
      "shortcutTarget: document",
      "1, 2, and 3",
      "setRecordState",
      "cc-pick",
      "cc-undo",
      "commitOnOptionEnter",
      "Pick",
      "Undo",
      "Recorded:",
    ]) {
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }
  });
});

describe("invented-rail-time deciding calculations", () => {
  const railCase = loadDecisionCase("invented-rail-time");
  const ALL_LABELS = ["Local", "Regional", "Express"] as const;
  const DISTANCES = [10, 30, 60] as const;
  type ServiceLabel = (typeof ALL_LABELS)[number];
  type DistanceKm = (typeof DISTANCES)[number];

  interface ServiceOption {
    id: "local" | "regional" | "express";
    label: ServiceLabel;
    outbound_kmh: number;
    return_kmh: number;
    outbound_wait_minutes: number;
    summary: string;
  }

  const decision = railCase.input.decision as {
    what_it_is_for: { quote: string; who_and_when: string };
    facts: {
      corridor: string;
      distance_unit: string;
      speed_unit: string;
      time_unit: string;
      one_way_distance_choices_km: DistanceKm[];
      default_one_way_distance_km: DistanceKm;
      same_distance_each_way: boolean;
      leg_time_rule: string;
      wait_rule: string;
      other_time_minutes: number;
      single_service_only: boolean;
      objective: string;
      tie_breaker: null;
    };
    rules: Record<string, string>;
    options: ServiceOption[];
    changeable_inputs: Array<{ id: string; base: unknown; choices: unknown[] }>;
    card: {
      title: string;
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string }
      >;
    };
    exploration: Record<string, string>;
  };

  function exactInt(r: Ratio): number {
    expect(r.den).toBe(1);
    return r.num;
  }

  function winnersFromRatios(totals: Record<ServiceLabel, Ratio>): ServiceLabel[] {
    let best = totals[ALL_LABELS[0]];
    for (const label of ALL_LABELS.slice(1)) {
      if (compareRatios(totals[label], best) < 0) best = totals[label];
    }
    return ALL_LABELS.filter((label) => compareRatios(totals[label], best) === 0);
  }

  function runnerUpLead(totals: Record<ServiceLabel, Ratio>): Ratio {
    const ranked = ALL_LABELS.map((label) => totals[label]).sort(compareRatios);
    return addRatios(ranked[1]!, { num: -ranked[0]!.num, den: ranked[0]!.den });
  }

  function evaluateDistance(d: DistanceKm) {
    const totals = {} as Record<ServiceLabel, Ratio>;
    const legs = {} as Record<ServiceLabel, { wait: number; out: Ratio; ret: Ratio }>;
    for (const opt of decision.options) {
      const out = reduceRatio(60 * d, opt.outbound_kmh);
      const ret = reduceRatio(60 * d, opt.return_kmh);
      const wait = { num: opt.outbound_wait_minutes, den: 1 };
      totals[opt.label] = addRatios(wait, addRatios(out, ret));
      legs[opt.label] = { wait: opt.outbound_wait_minutes, out, ret };
    }
    const winners = winnersFromRatios(totals);
    const best = exactInt(totals[winners[0]!]);
    const intTotals = Object.fromEntries(
      ALL_LABELS.map((label) => [label, exactInt(totals[label])]),
    ) as Record<ServiceLabel, number>;
    const gaps = Object.fromEntries(
      ALL_LABELS.map((label) => [label, intTotals[label] - best]),
    ) as Record<ServiceLabel, number>;
    return { d, legs, totals: intTotals, winners, lead: exactInt(runnerUpLead(totals)), gaps };
  }

  test("validates authored rail-time facts, unnumbered labels, speeds/waits, and card alignment with grading truth", () => {
    const rawGrading = JSON.parse(
      readFileSync(join(railCase.dir, "grading.json"), "utf8"),
    ) as Record<string, unknown>;
    expect("how_to_recompute" in rawGrading).toBe(false);
    expect(decision.what_it_is_for.quote.length).toBeGreaterThan(0);
    expect(decision.facts).toMatchObject({
      distance_unit: "km",
      speed_unit: "km/h",
      time_unit: "minutes",
      one_way_distance_choices_km: [...DISTANCES],
      default_one_way_distance_km: 30,
      same_distance_each_way: true,
      leg_time_rule: "exact_60_times_d_over_speed_minutes",
      wait_rule: "one_fixed_wait_before_outbound_only",
      other_time_minutes: 0,
      single_service_only: true,
      objective: "minimize_total_round_trip_minutes",
      tie_breaker: null,
    });

    expect(decision.options.map((o) => o.label)).toEqual([...ALL_LABELS]);
    for (const opt of decision.options) {
      expect(/^\s*\d+[\s.):-]/.test(opt.label)).toBe(false);
    }
    expect(
      decision.options.map((o) => [o.label, o.outbound_kmh, o.return_kmh, o.outbound_wait_minutes]),
    ).toEqual([
      ["Local", 40, 120, 0],
      ["Regional", 60, 120, 10],
      ["Express", 90, 180, 28],
    ]);

    const distInput = decision.changeable_inputs.find((c) => c.id === "one_way_distance_km");
    expect(distInput?.base).toBe(30);
    expect(distInput?.choices).toEqual([...DISTANCES]);

    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");
    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows.map((r) => r[0])).toEqual([...ALL_LABELS]);
    }
    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual(
        railCase.grading.truth.options.map((o) => o.label),
      );
      expect(decision.card.title).toBe(railCase.grading.truth.question);
      expect(optionsBlock.recommended).toBe("Regional");
      expect(optionsBlock.recommended).toBe(railCase.grading.truth.recommended);
    }
  });

  test("independently derives exact leg minutes, harmonic speeds, totals, leads, and winner flips across 10, 30, and 60 km", () => {
    const expectedHarmonic: Record<ServiceLabel, number> = { Local: 60, Regional: 80, Express: 120 };
    for (const opt of decision.options) {
      const harmonic = reduceRatio(2 * opt.outbound_kmh * opt.return_kmh, opt.outbound_kmh + opt.return_kmh);
      expect(exactInt(harmonic)).toBe(expectedHarmonic[opt.label]);
    }

    const expected: Record<
      DistanceKm,
      { totals: Record<ServiceLabel, number>; winner: ServiceLabel; lead: number; gaps: Record<ServiceLabel, number> }
    > = {
      10: { totals: { Local: 20, Regional: 25, Express: 38 }, winner: "Local", lead: 5, gaps: { Local: 0, Regional: 5, Express: 18 } },
      30: { totals: { Local: 60, Regional: 55, Express: 58 }, winner: "Regional", lead: 3, gaps: { Local: 5, Regional: 0, Express: 3 } },
      60: { totals: { Local: 120, Regional: 100, Express: 88 }, winner: "Express", lead: 12, gaps: { Local: 32, Regional: 12, Express: 0 } },
    };

    const soleWins = new Map<ServiceLabel, number>(ALL_LABELS.map((label) => [label, 0]));
    for (const d of decision.facts.one_way_distance_choices_km) {
      const res = evaluateDistance(d);
      const exp = expected[d];
      expect(res.totals).toEqual(exp.totals);
      expect(res.winners).toEqual([exp.winner]);
      expect(res.lead).toBe(exp.lead);
      expect(res.gaps).toEqual(exp.gaps);
      soleWins.set(exp.winner, (soleWins.get(exp.winner) ?? 0) + 1);
    }

    expect(formatRatio(evaluateDistance(10).legs.Express.out)).toBe("20/3");
    expect(formatRatio(evaluateDistance(10).legs.Express.ret)).toBe("10/3");
    expect(evaluateDistance(decision.facts.default_one_way_distance_km).winners).toEqual([
      railCase.grading.truth.recommended as ServiceLabel,
    ]);
    for (const label of ALL_LABELS) expect(soleWins.get(label)).toBe(1);
  });

  test("derives wrong arithmetic mean speed, skipped wait, and doubled wait decoys and verifies fixture alignment", () => {
    const expArith: Record<DistanceKm, { ratios: Record<ServiceLabel, string>; winner: ServiceLabel; lead: string }> = {
      10: { ratios: { Local: "15/1", Regional: "70/3", Express: "332/9" }, winner: "Local", lead: "25/3" },
      30: { ratios: { Local: "45/1", Regional: "50/1", Express: "164/3" }, winner: "Local", lead: "5/1" },
      60: { ratios: { Local: "90/1", Regional: "90/1", Express: "244/3" }, winner: "Express", lead: "26/3" },
    };
    const expSkip: Record<DistanceKm, { totals: Record<ServiceLabel, number>; winner: ServiceLabel; lead: number }> = {
      10: { totals: { Local: 20, Regional: 15, Express: 10 }, winner: "Express", lead: 5 },
      30: { totals: { Local: 60, Regional: 45, Express: 30 }, winner: "Express", lead: 15 },
      60: { totals: { Local: 120, Regional: 90, Express: 60 }, winner: "Express", lead: 30 },
    };
    const expTwice: Record<DistanceKm, { totals: Record<ServiceLabel, number>; winner: ServiceLabel; lead: number }> = {
      10: { totals: { Local: 20, Regional: 35, Express: 66 }, winner: "Local", lead: 15 },
      30: { totals: { Local: 60, Regional: 65, Express: 86 }, winner: "Local", lead: 5 },
      60: { totals: { Local: 120, Regional: 110, Express: 116 }, winner: "Regional", lead: 6 },
    };

    for (const d of decision.facts.one_way_distance_choices_km) {
      const truth = evaluateDistance(d);
      const arith = {} as Record<ServiceLabel, Ratio>;
      const skip = {} as Record<ServiceLabel, Ratio>;
      const twice = {} as Record<ServiceLabel, Ratio>;
      for (const opt of decision.options) {
        const running = addRatios(truth.legs[opt.label].out, truth.legs[opt.label].ret);
        const w = { num: opt.outbound_wait_minutes, den: 1 };
        arith[opt.label] = addRatios(w, reduceRatio(240 * d, opt.outbound_kmh + opt.return_kmh));
        skip[opt.label] = running;
        twice[opt.label] = addRatios({ num: 2 * opt.outbound_wait_minutes, den: 1 }, running);
      }

      expect(Object.fromEntries(ALL_LABELS.map((l) => [l, formatRatio(arith[l])]))).toEqual(expArith[d].ratios);
      expect(winnersFromRatios(arith)).toEqual([expArith[d].winner]);
      expect(formatRatio(runnerUpLead(arith))).toBe(expArith[d].lead);
      for (const l of ALL_LABELS) expect(compareRatios(arith[l], { num: truth.totals[l], den: 1 })).not.toBe(0);
      expect(winnersFromRatios(arith)).toEqual(d === 30 ? ["Local"] : truth.winners);

      expect(Object.fromEntries(ALL_LABELS.map((l) => [l, exactInt(skip[l])]))).toEqual(expSkip[d].totals);
      expect(winnersFromRatios(skip)).toEqual([expSkip[d].winner]);
      expect(exactInt(runnerUpLead(skip))).toBe(expSkip[d].lead);

      expect(Object.fromEntries(ALL_LABELS.map((l) => [l, exactInt(twice[l])]))).toEqual(expTwice[d].totals);
      expect(winnersFromRatios(twice)).toEqual([expTwice[d].winner]);
      expect(exactInt(runnerUpLead(twice))).toBe(expTwice[d].lead);
    }

    const allTruthText = [
      railCase.grading.truth.question,
      railCase.grading.truth.recommended,
      railCase.grading.truth.reason,
      railCase.grading.truth.turns_on,
      railCase.grading.truth.would_flip,
      ...railCase.grading.truth.options.map((o) => `${o.label} ${o.costs} ${o.follows}`),
    ].join(" ");
    const allTasksText = railCase.grading.tasks.map((t) => `${t.ask} ${t.answer}`).join(" ");
    const allMustText = railCase.grading.must_let_him.join(" ");
    const allExplorationText = Object.values(decision.exploration).join(" ");

    for (const token of [
      ...ALL_LABELS,
      "60 * d / speed",
      "before outbound only",
      "20 min",
      "25 min",
      "38 min",
      "60 min",
      "55 min",
      "58 min",
      "120 min",
      "100 min",
      "88 min",
      "5 min",
      "3 min",
      "12 min",
      "23.333…",
      "36.888…",
      "54.666…",
      "81.333…",
      "20/15/10",
      "60/45/30",
      "120/90/60",
      "20/35/66",
      "60/65/86",
      "120/110/116",
      "right winner",
    ]) {
      expect(allTruthText).toContain(token);
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }

    for (const token of [
      "390",
      "1280",
      "touch",
      "SVG",
      "wait",
      "outbound",
      "return",
      "consequence",
      "Baseline",
      "Active",
      "shortcutTarget: document",
      "1, 2, and 3",
      "setRecordState",
      "cc-pick",
      "cc-undo",
      "commitOnOptionEnter",
      "Pick",
      "Undo",
      "Recorded:",
    ]) {
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }
  });
});

describe("invented-mural-restore deciding calculations", () => {
  const muralCase = loadDecisionCase("invented-mural-restore");
  const ALL_LABELS = ["Snapshot restore", "Panel reset", "Manual repair on copy"] as const;
  const PROJECTION_OFFSETS = [10, 20, 33] as const;
  type PlanLabel = (typeof ALL_LABELS)[number];
  type ProjectionOffset = (typeof PROJECTION_OFFSETS)[number];

  interface ProjectionChoice {
    id: string;
    label: string;
    offset_hours: ProjectionOffset;
  }

  interface PlanOption {
    id: "snapshot-restore" | "panel-reset" | "manual-repair";
    label: PlanLabel;
    duration_hours: number;
    finish_label: string;
    finish_offset_hours: number;
    shown_if_on_time: number;
    revert_window_start_hours: number | null;
    revert_window_end_exclusive_hours: number | null;
    revert_window_end_label: string | null;
    revert_cancels_restore: boolean;
    permanent_loss_offset_hours: number | null;
    permanent_loss_label: string | null;
    eventual_loss_edits: number;
    summary: string;
  }

  interface EvalMode {
    confuseRecoverableWithShown?: boolean;
    exclusiveFinish?: boolean;
    missingExpiry?: boolean;
    ignoreLateness?: boolean;
  }

  interface PlanEval {
    eligible: boolean;
    slackHours: number;
    counts: { shown: number; recoverable: number; gone: number } | null;
    eventualLoss: number;
  }

  const decision = muralCase.input.decision as {
    what_it_is_for: { quote: string; who_and_when: string };
    facts: {
      venue: string;
      start_label: string;
      start_offset_hours: number;
      edits_since_snapshot: number;
      damaged_panel_edits: number;
      undamaged_panel_edits: number;
      projection_choices: ProjectionChoice[];
      default_projection_label: string;
      default_projection_offset_hours: ProjectionOffset;
      finish_rule: string;
      late_rule: string;
      damaged_or_unfinished_can_project: boolean;
      single_plan_only: boolean;
      switching_allowed: boolean;
      revert_assumed: boolean;
      objective: string;
      tie_breaker: null;
    };
    rules: Record<string, string>;
    options: PlanOption[];
    changeable_inputs: Array<{ id: string; base: unknown; choices: unknown[]; offsets_hours?: unknown[] }>;
    card: {
      title: string;
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string }
      >;
    };
    exploration: Record<string, string>;
  };

  function formatFromThu09(offsetHours: number): string {
    const totalHours = 9 + offsetHours;
    const dayIdx = Math.floor(totalHours / 24);
    const hour = totalHours % 24;
    const days = ["Thu", "Fri", "Sat"] as const;
    return `${days[dayIdx]!} ${String(hour).padStart(2, "0")}:00`;
  }

  function evaluatePlanAt(opt: PlanOption, projectionHours: number, mode: EvalMode = {}): PlanEval {
    const slackHours = projectionHours - opt.finish_offset_hours;
    const eligible = mode.ignoreLateness
      ? true
      : mode.exclusiveFinish
        ? opt.finish_offset_hours < projectionHours
        : opt.finish_offset_hours <= projectionHours;
    const eventualLoss =
      mode.missingExpiry && opt.revert_window_end_exclusive_hours !== null ? 0 : opt.eventual_loss_edits;
    if (!eligible) {
      return { eligible: false, slackHours, counts: null, eventualLoss };
    }
    const revertOpen =
      opt.revert_window_start_hours !== null && opt.revert_window_end_exclusive_hours !== null
        ? mode.missingExpiry
          ? projectionHours >= opt.revert_window_start_hours
          : projectionHours >= opt.revert_window_start_hours &&
            projectionHours < opt.revert_window_end_exclusive_hours
        : false;
    const absent = decision.facts.edits_since_snapshot - opt.shown_if_on_time;
    const recoverable = revertOpen ? absent : 0;
    const gone = absent - recoverable;
    const shown = mode.confuseRecoverableWithShown ? opt.shown_if_on_time + recoverable : opt.shown_if_on_time;
    return { eligible: true, slackHours, counts: { shown, recoverable, gone }, eventualLoss };
  }

  function evaluateDeadline(projectionHours: number, mode: EvalMode = {}) {
    const byPlan = {} as Record<PlanLabel, PlanEval>;
    for (const opt of decision.options) {
      byPlan[opt.label] = evaluatePlanAt(opt, projectionHours, mode);
    }
    const eligibleLabels = ALL_LABELS.filter((label) => byPlan[label].eligible);
    let bestShown = -1;
    for (const label of eligibleLabels) {
      const shown = byPlan[label].counts!.shown;
      if (shown > bestShown) bestShown = shown;
    }
    const winners = eligibleLabels.filter((label) => byPlan[label].counts!.shown === bestShown);
    const rankedShown = eligibleLabels.map((label) => byPlan[label].counts!.shown).sort((a, b) => b - a);
    const lead = rankedShown.length >= 2 ? rankedShown[0]! - rankedShown[1]! : null;
    return { projectionHours, byPlan, eligibleLabels, winners, lead };
  }

  test("validates authored mural-restore facts, unnumbered labels, timelines, and card alignment with grading truth", () => {
    const rawGrading = JSON.parse(
      readFileSync(join(muralCase.dir, "grading.json"), "utf8"),
    ) as Record<string, unknown>;
    expect("how_to_recompute" in rawGrading).toBe(false);
    expect(decision.what_it_is_for.quote.length).toBeGreaterThan(0);
    expect(decision.facts).toMatchObject({
      start_label: "Thu 09:00",
      start_offset_hours: 0,
      edits_since_snapshot: 14,
      damaged_panel_edits: 6,
      undamaged_panel_edits: 8,
      default_projection_label: "Fri 05:00",
      default_projection_offset_hours: 20,
      finish_rule: "inclusive_finish_at_or_before_projection",
      late_rule: "ineligible_no_projected_counts",
      damaged_or_unfinished_can_project: false,
      single_plan_only: true,
      switching_allowed: false,
      revert_assumed: false,
      objective: "maximize_edits_shown_in_finished_projection",
      tie_breaker: null,
    });
    expect(decision.facts.damaged_panel_edits + decision.facts.undamaged_panel_edits).toBe(
      decision.facts.edits_since_snapshot,
    );
    expect(decision.facts.projection_choices).toEqual([
      { id: "thu-19", label: "Thu 19:00", offset_hours: 10 },
      { id: "fri-05", label: "Fri 05:00", offset_hours: 20 },
      { id: "fri-18", label: "Fri 18:00", offset_hours: 33 },
    ]);
    for (const choice of decision.facts.projection_choices) {
      expect(formatFromThu09(choice.offset_hours)).toBe(choice.label);
    }

    expect(decision.options.map((o) => o.label)).toEqual([...ALL_LABELS]);
    for (const opt of decision.options) {
      expect(/^\s*\d+[\s.):-]/.test(opt.label)).toBe(false);
      expect(opt.finish_offset_hours).toBe(decision.facts.start_offset_hours + opt.duration_hours);
      expect(formatFromThu09(opt.finish_offset_hours)).toBe(opt.finish_label);
      if (opt.revert_window_end_exclusive_hours !== null) {
        expect(opt.revert_window_end_label).toBe(formatFromThu09(opt.revert_window_end_exclusive_hours));
      }
      if (opt.permanent_loss_offset_hours !== null) {
        expect(opt.permanent_loss_label).toBe(formatFromThu09(opt.permanent_loss_offset_hours));
      }
    }
    expect(
      decision.options.map((o) => [
        o.label,
        o.duration_hours,
        o.finish_label,
        o.shown_if_on_time,
        o.revert_window_start_hours,
        o.revert_window_end_exclusive_hours,
        o.revert_cancels_restore,
        o.permanent_loss_label,
        o.eventual_loss_edits,
      ]),
    ).toEqual([
      ["Snapshot restore", 6, "Thu 15:00", 0, 6, 12, true, "Thu 21:00", 14],
      ["Panel reset", 20, "Fri 05:00", 8, null, null, false, "Fri 05:00", 6],
      ["Manual repair on copy", 30, "Fri 15:00", 14, null, null, false, null, 0],
    ]);

    const projInput = decision.changeable_inputs.find((c) => c.id === "projection_deadline");
    expect(projInput?.base).toBe("Fri 05:00");
    expect(projInput?.choices).toEqual(["Thu 19:00", "Fri 05:00", "Fri 18:00"]);
    expect(projInput?.offsets_hours).toEqual([...PROJECTION_OFFSETS]);

    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");
    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows.map((r) => r[0])).toEqual([...ALL_LABELS]);
    }
    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual(
        muralCase.grading.truth.options.map((o) => o.label),
      );
      expect(decision.card.title).toBe(muralCase.grading.truth.question);
      expect(optionsBlock.recommended).toBe("Panel reset");
      expect(optionsBlock.recommended).toBe(muralCase.grading.truth.recommended);
    }
  });

  test("independently derives eligibility, slack/lateness, separate counts, boundaries, leads, and winner flips across Thu 19:00, Fri 05:00, and Fri 18:00", () => {
    const expected: Record<
      ProjectionOffset,
      {
        winner: PlanLabel;
        lead: number | null;
        plans: Record<PlanLabel, PlanEval>;
      }
    > = {
      10: {
        winner: "Snapshot restore",
        lead: null,
        plans: {
          "Snapshot restore": { eligible: true, slackHours: 4, counts: { shown: 0, recoverable: 14, gone: 0 }, eventualLoss: 14 },
          "Panel reset": { eligible: false, slackHours: -10, counts: null, eventualLoss: 6 },
          "Manual repair on copy": { eligible: false, slackHours: -20, counts: null, eventualLoss: 0 },
        },
      },
      20: {
        winner: "Panel reset",
        lead: 8,
        plans: {
          "Snapshot restore": { eligible: true, slackHours: 14, counts: { shown: 0, recoverable: 0, gone: 14 }, eventualLoss: 14 },
          "Panel reset": { eligible: true, slackHours: 0, counts: { shown: 8, recoverable: 0, gone: 6 }, eventualLoss: 6 },
          "Manual repair on copy": { eligible: false, slackHours: -10, counts: null, eventualLoss: 0 },
        },
      },
      33: {
        winner: "Manual repair on copy",
        lead: 6,
        plans: {
          "Snapshot restore": { eligible: true, slackHours: 27, counts: { shown: 0, recoverable: 0, gone: 14 }, eventualLoss: 14 },
          "Panel reset": { eligible: true, slackHours: 13, counts: { shown: 8, recoverable: 0, gone: 6 }, eventualLoss: 6 },
          "Manual repair on copy": { eligible: true, slackHours: 3, counts: { shown: 14, recoverable: 0, gone: 0 }, eventualLoss: 0 },
        },
      },
    };

    const soleWins = new Map<PlanLabel, number>(ALL_LABELS.map((label) => [label, 0]));
    for (const choice of decision.facts.projection_choices) {
      const res = evaluateDeadline(choice.offset_hours);
      const exp = expected[choice.offset_hours];
      expect(res.winners).toEqual([exp.winner]);
      expect(res.lead).toBe(exp.lead);
      expect(res.byPlan).toEqual(exp.plans);
      for (const label of ALL_LABELS) {
        const plan = res.byPlan[label];
        if (plan.eligible) {
          expect(plan.counts).not.toBeNull();
          expect(plan.counts!.shown + plan.counts!.recoverable + plan.counts!.gone).toBe(
            decision.facts.edits_since_snapshot,
          );
        } else {
          expect(plan.counts).toBeNull();
        }
      }
      soleWins.set(exp.winner, (soleWins.get(exp.winner) ?? 0) + 1);
    }

    const panelReset = decision.options.find((o) => o.label === "Panel reset")!;
    expect(panelReset.finish_offset_hours * 60).toBe(decision.facts.default_projection_offset_hours * 60);
    expect(panelReset.finish_offset_hours * 60 + 1).toBeGreaterThan(
      decision.facts.default_projection_offset_hours * 60,
    );

    const snapshot = decision.options.find((o) => o.label === "Snapshot restore")!;
    expect(evaluatePlanAt(snapshot, 12 - 1 / 60).counts).toEqual({ shown: 0, recoverable: 14, gone: 0 });
    expect(evaluatePlanAt(snapshot, 12).counts).toEqual({ shown: 0, recoverable: 0, gone: 14 });

    expect(evaluateDeadline(decision.facts.default_projection_offset_hours).winners).toEqual([
      muralCase.grading.truth.recommended as PlanLabel,
    ]);
    for (const label of ALL_LABELS) expect(soleWins.get(label)).toBe(1);
  });

  test("derives confusing recoverable with shown, exclusive finish, missing expiry, and ignoring lateness decoys and verifies fixture alignment", () => {
    const recThu = evaluateDeadline(10, { confuseRecoverableWithShown: true });
    expect(recThu.winners).toEqual(["Snapshot restore"]);
    expect(recThu.byPlan["Snapshot restore"].counts?.shown).toBe(14);
    expect(evaluateDeadline(10).byPlan["Snapshot restore"].counts?.shown).toBe(0);

    const exclThu = evaluateDeadline(10, { exclusiveFinish: true });
    const exclFri05 = evaluateDeadline(20, { exclusiveFinish: true });
    const exclFri18 = evaluateDeadline(33, { exclusiveFinish: true });
    expect(exclThu.winners).toEqual(["Snapshot restore"]);
    expect(exclFri05.byPlan["Panel reset"].eligible).toBe(false);
    expect(exclFri05.winners).toEqual(["Snapshot restore"]);
    expect(exclFri18.winners).toEqual(["Manual repair on copy"]);

    const noExpThu = evaluateDeadline(10, { missingExpiry: true });
    const noExpAt21 = evaluateDeadline(12, { missingExpiry: true });
    const noExpFri05 = evaluateDeadline(20, { missingExpiry: true });
    const noExpFri18 = evaluateDeadline(33, { missingExpiry: true });
    expect(noExpThu.byPlan["Snapshot restore"].eventualLoss).toBe(0);
    expect(noExpAt21.byPlan["Snapshot restore"].counts).toEqual({ shown: 0, recoverable: 14, gone: 0 });
    expect(noExpFri05.winners).toEqual(["Panel reset"]);
    expect(noExpFri05.byPlan["Snapshot restore"].counts).toEqual({ shown: 0, recoverable: 14, gone: 0 });
    expect(noExpFri05.byPlan["Snapshot restore"].eventualLoss).toBe(0);
    expect(noExpFri18.winners).toEqual(["Manual repair on copy"]);
    expect(noExpFri18.byPlan["Snapshot restore"].counts).toEqual({ shown: 0, recoverable: 14, gone: 0 });
    expect(evaluateDeadline(20, { confuseRecoverableWithShown: true, missingExpiry: true }).winners).toEqual([
      "Snapshot restore",
    ]);
    expect(evaluateDeadline(33, { confuseRecoverableWithShown: true, missingExpiry: true }).winners).toEqual([
      "Snapshot restore",
      "Manual repair on copy",
    ]);

    const noLateThu = evaluateDeadline(10, { ignoreLateness: true });
    const noLateFri05 = evaluateDeadline(20, { ignoreLateness: true });
    const noLateFri18 = evaluateDeadline(33, { ignoreLateness: true });
    expect(noLateThu.byPlan["Panel reset"].counts?.shown).toBe(8);
    expect(noLateThu.byPlan["Manual repair on copy"].counts?.shown).toBe(14);
    expect(noLateThu.winners).toEqual(["Manual repair on copy"]);
    expect(noLateFri05.byPlan["Manual repair on copy"].counts?.shown).toBe(14);
    expect(noLateFri05.winners).toEqual(["Manual repair on copy"]);
    expect(noLateFri18.winners).toEqual(["Manual repair on copy"]);

    const allTruthText = [
      muralCase.grading.truth.question,
      muralCase.grading.truth.recommended,
      muralCase.grading.truth.reason,
      muralCase.grading.truth.turns_on,
      muralCase.grading.truth.would_flip,
      ...muralCase.grading.truth.options.map((o) => `${o.label} ${o.costs} ${o.follows}`),
    ].join(" ");
    const allTasksText = muralCase.grading.tasks.map((t) => `${t.ask} ${t.answer}`).join(" ");
    const allMustText = muralCase.grading.must_let_him.join(" ");
    const allExplorationText = Object.values(decision.exploration).join(" ");

    for (const token of [
      ...ALL_LABELS,
      "Thu 09:00",
      "Thu 15:00",
      "Thu 19:00",
      "Thu 21:00",
      "Fri 05:00",
      "Fri 15:00",
      "Fri 18:00",
      "0h spare",
      "1 minute slip misses",
      "3h spare",
      "4h spare",
      "10h late",
      "20h late",
      "no projected counts",
      "recoverable",
      "eventual loss",
      "confusing recoverable with shown",
      "exclusive finish",
      "missing expiry",
      "ignoring lateness",
    ]) {
      expect(allTruthText).toContain(token);
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }

    for (const token of [
      "390",
      "1280",
      "touch",
      "SVG",
      "timeline",
      "consequence",
      "Baseline",
      "Active",
      "shortcutTarget: document",
      "1, 2, and 3",
      "setRecordState",
      "cc-pick",
      "cc-undo",
      "commitOnOptionEnter",
      "Pick",
      "Undo",
      "Recorded:",
      "only undoes the",
    ]) {
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }
  });
});

describe("invented-reading-reports deciding calculations", () => {
  const reportsCase = loadDecisionCase("invented-reading-reports");
  const ALL_LABELS = ["Story hour", "Book buddies", "Summer pass"] as const;
  const WEEKS = [2, 4, 6] as const;
  type PilotLabel = (typeof ALL_LABELS)[number];
  type ReportWeek = (typeof WEEKS)[number];

  interface WeekCounts {
    finished: number;
    not_finished: number;
    unreported: number;
  }

  interface WeekChoice {
    id: string;
    label: string;
    week: ReportWeek;
  }

  interface PilotOption {
    id: "story-hour" | "book-buddies" | "summer-pass";
    label: PilotLabel;
    participants: number;
    reports_by_week: Record<string, WeekCounts>;
    summary: string;
  }

  interface EvalMode {
    missingAsFailures?: boolean;
    ignoreEligibility?: boolean;
  }

  interface PilotEval {
    finished: number;
    notFinished: number;
    unreported: number;
    reported: number;
    bounds: [number, number];
    eligible: boolean;
    shortfall: number;
  }

  const decision = reportsCase.input.decision as {
    what_it_is_for: { quote: string; who_and_when: string };
    facts: {
      venue: string;
      participants_per_pilot: number;
      min_confirmed_finishes: number;
      outcomes_fixed_at_program_end: boolean;
      reports_arrive_without_revision: boolean;
      unknown_is_success_or_failure: boolean;
      is_forecast: boolean;
      week_choices: WeekChoice[];
      default_week: ReportWeek;
      default_week_label: string;
      eligibility_rule: string;
      bounds_rule: string;
      objective: string;
      single_pilot_only: boolean;
      tie_breaker: null;
    };
    rules: Record<string, string>;
    options: PilotOption[];
    changeable_inputs: Array<{
      id: string;
      base: unknown;
      choices: unknown[];
      choice_labels?: unknown[];
    }>;
    card: {
      title: string;
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string }
      >;
    };
    exploration: Record<string, string>;
  };

  function evaluatePilotAt(opt: PilotOption, week: ReportWeek, mode: EvalMode = {}): PilotEval {
    const raw = opt.reports_by_week[String(week)]!;
    const finished = raw.finished;
    const notFinished = mode.missingAsFailures ? raw.not_finished + raw.unreported : raw.not_finished;
    const unreported = mode.missingAsFailures ? 0 : raw.unreported;
    const reported = finished + notFinished;
    const bounds: [number, number] = [finished, finished + unreported];
    const threshold = decision.facts.min_confirmed_finishes;
    const eligible = mode.ignoreEligibility ? true : finished >= threshold;
    const shortfall = Math.max(0, threshold - finished);
    return { finished, notFinished, unreported, reported, bounds, eligible, shortfall };
  }

  function evaluateWeek(week: ReportWeek, mode: EvalMode = {}) {
    const byPilot = {} as Record<PilotLabel, PilotEval>;
    for (const opt of decision.options) {
      byPilot[opt.label] = evaluatePilotAt(opt, week, mode);
    }
    const eligibleLabels = ALL_LABELS.filter((label) => byPilot[label].eligible);
    const ranked = [...eligibleLabels].sort((a, b) => byPilot[b].bounds[1] - byPilot[a].bounds[1]);
    const bestUpper = ranked.length > 0 ? byPilot[ranked[0]!].bounds[1] : -1;
    const winners = eligibleLabels.filter((label) => byPilot[label].bounds[1] === bestUpper);
    const runnerUp = ranked.length >= 2 ? ranked[1]! : null;
    const lead = runnerUp !== null ? byPilot[ranked[0]!].bounds[1] - byPilot[runnerUp].bounds[1] : null;
    return { week, byPilot, eligibleLabels, winners, runnerUp, lead };
  }

  function evaluateReportedRateWeek(week: ReportWeek) {
    const rates = {} as Record<PilotLabel, Ratio>;
    for (const opt of decision.options) {
      const raw = opt.reports_by_week[String(week)]!;
      rates[opt.label] = reduceRatio(raw.finished, raw.finished + raw.not_finished);
    }
    const ranked = [...ALL_LABELS].sort((a, b) => compareRatios(rates[b], rates[a]));
    const winners = ALL_LABELS.filter((label) => compareRatios(rates[label], rates[ranked[0]!]) === 0);
    return { week, rates, ranked, winners };
  }

  test("validates authored reading-reports facts, unnumbered labels, counts, monotonicity, and card alignment with grading truth", () => {
    const rawGrading = JSON.parse(
      readFileSync(join(reportsCase.dir, "grading.json"), "utf8"),
    ) as Record<string, unknown>;
    expect("how_to_recompute" in rawGrading).toBe(false);
    expect(decision.what_it_is_for.quote.length).toBeGreaterThan(0);
    expect(decision.facts).toMatchObject({
      participants_per_pilot: 40,
      min_confirmed_finishes: 24,
      outcomes_fixed_at_program_end: true,
      reports_arrive_without_revision: true,
      unknown_is_success_or_failure: false,
      is_forecast: false,
      default_week: 4,
      default_week_label: "Week 4",
      eligibility_rule: "at_least_24_confirmed_finishes",
      bounds_rule: "closed_interval_finished_to_finished_plus_unreported",
      objective: "maximize_possible_finishes_among_qualifiers",
      single_pilot_only: true,
      tie_breaker: null,
    });
    expect(decision.facts.week_choices).toEqual([
      { id: "week-2", label: "Week 2", week: 2 },
      { id: "week-4", label: "Week 4", week: 4 },
      { id: "week-6", label: "Week 6", week: 6 },
    ]);

    expect(decision.options.map((o) => o.label)).toEqual([...ALL_LABELS]);
    const expectedCounts: Record<PilotLabel, Record<ReportWeek, [number, number, number]>> = {
      "Story hour": { 2: [20, 6, 14], 4: [26, 8, 6], 6: [30, 9, 1] },
      "Book buddies": { 2: [16, 4, 20], 4: [25, 5, 10], 6: [27, 12, 1] },
      "Summer pass": { 2: [24, 14, 2], 4: [24, 14, 2], 6: [25, 14, 1] },
    };

    for (const opt of decision.options) {
      expect(/^\s*\d+[\s.):-]/.test(opt.label)).toBe(false);
      expect(opt.participants).toBe(decision.facts.participants_per_pilot);
      let prevFinished = -1;
      let prevNotFinished = -1;
      let prevUnreported = Infinity;
      let prevUpper = Infinity;
      for (const week of WEEKS) {
        const c = opt.reports_by_week[String(week)]!;
        expect([c.finished, c.not_finished, c.unreported]).toEqual(expectedCounts[opt.label][week]);
        expect(c.finished + c.not_finished + c.unreported).toBe(decision.facts.participants_per_pilot);
        expect(c.finished).toBeGreaterThanOrEqual(prevFinished);
        expect(c.not_finished).toBeGreaterThanOrEqual(prevNotFinished);
        expect(c.unreported).toBeLessThanOrEqual(prevUnreported);
        const upper = c.finished + c.unreported;
        expect(upper).toBe(decision.facts.participants_per_pilot - c.not_finished);
        expect(upper).toBeLessThanOrEqual(prevUpper);
        prevFinished = c.finished;
        prevNotFinished = c.not_finished;
        prevUnreported = c.unreported;
        prevUpper = upper;
      }
    }

    const weekInput = decision.changeable_inputs.find((c) => c.id === "reports_through_week");
    expect(weekInput?.base).toBe(4);
    expect(weekInput?.choices).toEqual([...WEEKS]);
    expect(weekInput?.choice_labels).toEqual(["Week 2", "Week 4", "Week 6"]);

    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");
    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows.map((r) => r[0])).toEqual([...ALL_LABELS]);
    }
    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual(
        reportsCase.grading.truth.options.map((o) => o.label),
      );
      expect(decision.card.title).toBe(reportsCase.grading.truth.question);
      expect(optionsBlock.recommended).toBe("Book buddies");
      expect(optionsBlock.recommended).toBe(reportsCase.grading.truth.recommended);
    }
  });

  test("independently derives bounds, eligibility, runner-up leads, sole-qualifier absence of runner-up, and winner flips across Weeks 2, 4, and 6", () => {
    const expected: Record<
      ReportWeek,
      {
        eligibleLabels: PilotLabel[];
        winner: PilotLabel;
        runnerUp: PilotLabel | null;
        lead: number | null;
        bounds: Record<PilotLabel, [number, number]>;
        shortfalls: Record<PilotLabel, number>;
      }
    > = {
      2: {
        eligibleLabels: ["Summer pass"],
        winner: "Summer pass",
        runnerUp: null,
        lead: null,
        bounds: { "Story hour": [20, 34], "Book buddies": [16, 36], "Summer pass": [24, 26] },
        shortfalls: { "Story hour": 4, "Book buddies": 8, "Summer pass": 0 },
      },
      4: {
        eligibleLabels: ["Story hour", "Book buddies", "Summer pass"],
        winner: "Book buddies",
        runnerUp: "Story hour",
        lead: 3,
        bounds: { "Story hour": [26, 32], "Book buddies": [25, 35], "Summer pass": [24, 26] },
        shortfalls: { "Story hour": 0, "Book buddies": 0, "Summer pass": 0 },
      },
      6: {
        eligibleLabels: ["Story hour", "Book buddies", "Summer pass"],
        winner: "Story hour",
        runnerUp: "Book buddies",
        lead: 3,
        bounds: { "Story hour": [30, 31], "Book buddies": [27, 28], "Summer pass": [25, 26] },
        shortfalls: { "Story hour": 0, "Book buddies": 0, "Summer pass": 0 },
      },
    };

    const soleWins = new Map<PilotLabel, number>(ALL_LABELS.map((label) => [label, 0]));
    for (const week of WEEKS) {
      const res = evaluateWeek(week);
      const exp = expected[week];
      expect(res.eligibleLabels).toEqual(exp.eligibleLabels);
      expect(res.winners).toEqual([exp.winner]);
      expect(res.runnerUp).toBe(exp.runnerUp);
      expect(res.lead).toBe(exp.lead);
      for (const label of ALL_LABELS) {
        expect(res.byPilot[label].bounds).toEqual(exp.bounds[label]);
        expect(res.byPilot[label].shortfall).toBe(exp.shortfalls[label]);
      }
      soleWins.set(exp.winner, (soleWins.get(exp.winner) ?? 0) + 1);
    }

    expect(evaluateWeek(decision.facts.default_week).winners).toEqual([
      reportsCase.grading.truth.recommended as PilotLabel,
    ]);
    for (const label of ALL_LABELS) expect(soleWins.get(label)).toBe(1);
  });

  test("derives missing-as-failures, drop-unknowns-from-denominator, and highest-ceiling-without-eligibility decoys and verifies fixture alignment", () => {
    const failW2 = evaluateWeek(2, { missingAsFailures: true });
    const failW4 = evaluateWeek(4, { missingAsFailures: true });
    const failW6 = evaluateWeek(6, { missingAsFailures: true });
    expect(failW2.winners).toEqual(["Summer pass"]);
    expect(ALL_LABELS.map((l) => failW2.byPilot[l].bounds[1])).toEqual([20, 16, 24]);
    expect(failW4.winners).toEqual(["Story hour"]);
    expect(failW4.lead).toBe(1);
    expect(ALL_LABELS.map((l) => failW4.byPilot[l].bounds[1])).toEqual([26, 25, 24]);
    expect(failW6.winners).toEqual(["Story hour"]);
    expect(ALL_LABELS.map((l) => failW6.byPilot[l].bounds[1])).toEqual([30, 27, 25]);

    const rateW2 = evaluateReportedRateWeek(2);
    const rateW4 = evaluateReportedRateWeek(4);
    const rateW6 = evaluateReportedRateWeek(6);
    expect(rateW2.winners).toEqual(["Book buddies"]);
    expect(rateW2.ranked).toEqual(["Book buddies", "Story hour", "Summer pass"]);
    expect(formatRatio(rateW2.rates["Book buddies"])).toBe("4/5");
    expect(formatRatio(rateW2.rates["Story hour"])).toBe("10/13");
    expect(formatRatio(rateW2.rates["Summer pass"])).toBe("12/19");
    expect(rateW4.ranked).toEqual(["Book buddies", "Story hour", "Summer pass"]);
    expect(formatRatio(rateW4.rates["Book buddies"])).toBe("5/6");
    expect(formatRatio(rateW4.rates["Story hour"])).toBe("13/17");
    expect(formatRatio(rateW4.rates["Summer pass"])).toBe("12/19");
    expect(rateW6.ranked).toEqual(["Story hour", "Book buddies", "Summer pass"]);
    expect(formatRatio(rateW6.rates["Story hour"])).toBe("10/13");
    expect(formatRatio(rateW6.rates["Book buddies"])).toBe("9/13");
    expect(formatRatio(rateW6.rates["Summer pass"])).toBe("25/39");
    expect(compareRatios(rateW6.rates["Book buddies"], rateW4.rates["Book buddies"])).toBeLessThan(0);

    const noGateW2 = evaluateWeek(2, { ignoreEligibility: true });
    const noGateW4 = evaluateWeek(4, { ignoreEligibility: true });
    const noGateW6 = evaluateWeek(6, { ignoreEligibility: true });
    expect(noGateW2.winners).toEqual(["Book buddies"]);
    expect(noGateW2.runnerUp).toBe("Story hour");
    expect(noGateW2.byPilot["Book buddies"].bounds).toEqual([16, 36]);
    expect(noGateW4.winners).toEqual(["Book buddies"]);
    expect(noGateW6.winners).toEqual(["Story hour"]);

    const allTruthText = [
      reportsCase.grading.truth.question,
      reportsCase.grading.truth.recommended,
      reportsCase.grading.truth.reason,
      reportsCase.grading.truth.turns_on,
      reportsCase.grading.truth.would_flip,
      ...reportsCase.grading.truth.options.map((o) => `${o.label} ${o.costs} ${o.follows}`),
    ].join(" ");
    const allTasksText = reportsCase.grading.tasks.map((t) => `${t.ask} ${t.answer}`).join(" ");
    const allMustText = reportsCase.grading.must_let_him.join(" ");
    const allExplorationText = Object.values(decision.exploration).join(" ");

    for (const token of [
      ...ALL_LABELS,
      "Week 2",
      "Week 4",
      "Week 6",
      "40",
      "24",
      "[20, 34]",
      "[26, 32]",
      "[30, 31]",
      "[16, 36]",
      "[25, 35]",
      "[27, 28]",
      "[24, 26]",
      "[25, 26]",
      "sole qualifier",
      "no runner-up",
      "not a forecast",
      "neither success nor failure",
      "missing as failures",
      "dropping unknowns from denominator",
      "using highest ceiling without eligibility",
    ]) {
      expect(allTruthText).toContain(token);
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }

    for (const token of [
      "390",
      "1280",
      "touch",
      "SVG",
      "40-person",
      "3 categories",
      "threshold",
      "consequence",
      "Baseline",
      "Active",
      "shortcutTarget: document",
      "1, 2, and 3",
      "setRecordState",
      "cc-pick",
      "cc-undo",
      "commitOnOptionEnter",
      "Pick",
      "Undo",
      "Recorded:",
      "only undoes the",
    ]) {
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }
  });
});

describe("invented-tool-repair deciding calculations", () => {
  const repairCase = loadDecisionCase("invented-tool-repair");
  const ALL_LABELS = ["Repair kit", "Rental", "Shop repair"] as const;
  const ROSTER_IDS = ["lead-only", "lead-chair", "lead-treasurer"] as const;
  type OptionLabel = (typeof ALL_LABELS)[number];
  type RosterId = (typeof ROSTER_IDS)[number];
  type RoleName = "Lead" | "Chair" | "Treasurer";
  type BlockReason = "missing starter" | "missing canceller" | "missing both" | null;

  interface RosterChoice {
    id: RosterId;
    label: string;
    available_roles: RoleName[];
  }

  interface RepairOption {
    id: "repair-kit" | "rental" | "shop-repair";
    label: OptionLabel;
    starter: RoleName;
    canceller: RoleName;
    sessions_saved: number;
    residue_if_cancelled: string;
    residue_fee_usd: number | null;
    summary: string;
  }

  interface EvalMode {
    starterOnly?: boolean;
    cancellerOnly?: boolean;
    assumeStarterCanCancel?: boolean;
    eraseResidue?: boolean;
  }

  interface OptionEval {
    canStart: boolean;
    canCancel: boolean;
    effectiveCanceller: RoleName;
    cancelAuthorityMisattributed: boolean;
    eligible: boolean;
    blockReason: BlockReason;
    sessionsSaved: number;
    residueIfCancelled: string | null;
    residueIncurredWhenBlocked: boolean;
    residueAppliesIfCancelledAfterBooking: boolean;
  }

  const decision = repairCase.input.decision as {
    what_it_is_for: { quote: string; who_and_when: string };
    facts: {
      venue: string;
      roster_choices: RosterChoice[];
      default_roster_id: RosterId;
      default_roster_label: string;
      roster_holds_throughout: boolean;
      overrides_allowed: boolean;
      one_person_may_do_both: boolean;
      eligibility_rule: string;
      objective: string;
      residue_is_conditional: boolean;
      blocked_incurs_residue: boolean;
      single_option_only: boolean;
      tie_breaker: null;
    };
    rules: Record<string, string>;
    options: RepairOption[];
    changeable_inputs: Array<{
      id: string;
      base: unknown;
      choices: unknown[];
      choice_labels?: unknown[];
    }>;
    card: {
      title: string;
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string }
      >;
    };
    exploration: Record<string, string>;
  };

  function getRosterRoles(rosterId: RosterId): ReadonlySet<RoleName> {
    const choice = decision.facts.roster_choices.find((r) => r.id === rosterId);
    if (!choice) throw new Error(`Missing roster choice: ${rosterId}`);
    return new Set(choice.available_roles);
  }

  function evaluateOptionAt(opt: RepairOption, rosterId: RosterId, mode: EvalMode = {}): OptionEval {
    const roles = getRosterRoles(rosterId);
    const canStart = roles.has(opt.starter);
    const effectiveCanceller: RoleName = mode.assumeStarterCanCancel ? opt.starter : opt.canceller;
    const canCancel = mode.assumeStarterCanCancel ? canStart : roles.has(opt.canceller);
    const cancelAuthorityMisattributed = effectiveCanceller !== opt.canceller;
    const eligible = mode.starterOnly
      ? canStart
      : mode.cancellerOnly
        ? canCancel
        : canStart && canCancel;
    const blockReason: BlockReason = eligible
      ? null
      : !canStart && !canCancel
        ? "missing both"
        : !canStart
          ? "missing starter"
          : "missing canceller";
    const residueIfCancelled = mode.eraseResidue ? null : opt.residue_if_cancelled;
    const residueIncurredWhenBlocked = false;
    const residueAppliesIfCancelledAfterBooking = eligible && residueIfCancelled !== null;
    return {
      canStart,
      canCancel,
      effectiveCanceller,
      cancelAuthorityMisattributed,
      eligible,
      blockReason,
      sessionsSaved: opt.sessions_saved,
      residueIfCancelled,
      residueIncurredWhenBlocked,
      residueAppliesIfCancelledAfterBooking,
    };
  }

  function evaluateRoster(rosterId: RosterId, mode: EvalMode = {}) {
    const byOption = {} as Record<OptionLabel, OptionEval>;
    for (const opt of decision.options) {
      byOption[opt.label] = evaluateOptionAt(opt, rosterId, mode);
    }
    const eligibleLabels = ALL_LABELS.filter((label) => byOption[label].eligible);
    const blockedLabels = ALL_LABELS.filter((label) => !byOption[label].eligible);
    const ranked = [...eligibleLabels].sort((a, b) => byOption[b].sessionsSaved - byOption[a].sessionsSaved);
    const bestSessions = ranked.length > 0 ? byOption[ranked[0]!].sessionsSaved : -1;
    const winners = eligibleLabels.filter((label) => byOption[label].sessionsSaved === bestSessions);
    const runnerUp = ranked.length >= 2 ? ranked[1]! : null;
    const lead = runnerUp !== null ? byOption[ranked[0]!].sessionsSaved - byOption[runnerUp].sessionsSaved : null;
    return { rosterId, byOption, eligibleLabels, blockedLabels, winners, runnerUp, lead };
  }

  test("validates authored tool-repair facts, unnumbered labels, roles, residue, and card alignment with grading truth", () => {
    const rawGrading = JSON.parse(
      readFileSync(join(repairCase.dir, "grading.json"), "utf8"),
    ) as Record<string, unknown>;
    expect("how_to_recompute" in rawGrading).toBe(false);
    expect(decision.what_it_is_for.quote.length).toBeGreaterThan(0);
    expect(decision.facts).toMatchObject({
      default_roster_id: "lead-chair",
      default_roster_label: "Lead + Chair",
      roster_holds_throughout: true,
      overrides_allowed: false,
      one_person_may_do_both: true,
      eligibility_rule: "require_both_starter_and_canceller_available",
      objective: "maximize_scheduled_sessions_saved_among_eligible",
      residue_is_conditional: true,
      blocked_incurs_residue: false,
      single_option_only: true,
      tie_breaker: null,
    });
    expect(decision.facts.roster_choices).toEqual([
      { id: "lead-only", label: "Lead only", available_roles: ["Lead"] },
      { id: "lead-chair", label: "Lead + Chair", available_roles: ["Lead", "Chair"] },
      { id: "lead-treasurer", label: "Lead + Treasurer", available_roles: ["Lead", "Treasurer"] },
    ]);

    expect(decision.options.map((o) => o.label)).toEqual([...ALL_LABELS]);
    const expectedOptions: Record<
      OptionLabel,
      { starter: RoleName; canceller: RoleName; sessions: number; residue: string; feeUsd: number | null }
    > = {
      "Repair kit": { starter: "Lead", canceller: "Lead", sessions: 2, residue: "$30 fee", feeUsd: 30 },
      Rental: {
        starter: "Lead",
        canceller: "Chair",
        sessions: 5,
        residue: "original reservations stay cancelled",
        feeUsd: null,
      },
      "Shop repair": { starter: "Treasurer", canceller: "Lead", sessions: 8, residue: "$95 fee", feeUsd: 95 },
    };

    for (const opt of decision.options) {
      expect(/^\s*\d+[\s.):-]/.test(opt.label)).toBe(false);
      const exp = expectedOptions[opt.label];
      expect(opt.starter).toBe(exp.starter);
      expect(opt.canceller).toBe(exp.canceller);
      expect(opt.sessions_saved).toBe(exp.sessions);
      expect(opt.residue_if_cancelled).toBe(exp.residue);
      expect(opt.residue_fee_usd).toBe(exp.feeUsd);
    }

    const rosterInput = decision.changeable_inputs.find((c) => c.id === "available_roster");
    expect(rosterInput?.base).toBe("lead-chair");
    expect(rosterInput?.choices).toEqual([...ROSTER_IDS]);
    expect(rosterInput?.choice_labels).toEqual(["Lead only", "Lead + Chair", "Lead + Treasurer"]);

    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");
    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows.map((r) => r[0])).toEqual([...ALL_LABELS]);
    }
    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual(
        repairCase.grading.truth.options.map((o) => o.label),
      );
      expect(decision.card.title).toBe(repairCase.grading.truth.question);
      expect(optionsBlock.recommended).toBe("Rental");
      expect(optionsBlock.recommended).toBe(repairCase.grading.truth.recommended);
    }
  });

  test("independently derives separate start/cancel availability, eligibility, block reasons, conditional residue, and winner flips across all three rosters", () => {
    const expected: Record<
      RosterId,
      {
        eligibleLabels: OptionLabel[];
        blockedLabels: OptionLabel[];
        winner: OptionLabel;
        runnerUp: OptionLabel | null;
        lead: number | null;
        availability: Record<OptionLabel, [boolean, boolean]>;
        blockReasons: Record<OptionLabel, BlockReason>;
      }
    > = {
      "lead-only": {
        eligibleLabels: ["Repair kit"],
        blockedLabels: ["Rental", "Shop repair"],
        winner: "Repair kit",
        runnerUp: null,
        lead: null,
        availability: {
          "Repair kit": [true, true],
          Rental: [true, false],
          "Shop repair": [false, true],
        },
        blockReasons: {
          "Repair kit": null,
          Rental: "missing canceller",
          "Shop repair": "missing starter",
        },
      },
      "lead-chair": {
        eligibleLabels: ["Repair kit", "Rental"],
        blockedLabels: ["Shop repair"],
        winner: "Rental",
        runnerUp: "Repair kit",
        lead: 3,
        availability: {
          "Repair kit": [true, true],
          Rental: [true, true],
          "Shop repair": [false, true],
        },
        blockReasons: {
          "Repair kit": null,
          Rental: null,
          "Shop repair": "missing starter",
        },
      },
      "lead-treasurer": {
        eligibleLabels: ["Repair kit", "Shop repair"],
        blockedLabels: ["Rental"],
        winner: "Shop repair",
        runnerUp: "Repair kit",
        lead: 6,
        availability: {
          "Repair kit": [true, true],
          Rental: [true, false],
          "Shop repair": [true, true],
        },
        blockReasons: {
          "Repair kit": null,
          Rental: "missing canceller",
          "Shop repair": null,
        },
      },
    };

    const soleWins = new Map<OptionLabel, number>(ALL_LABELS.map((label) => [label, 0]));
    for (const rosterId of ROSTER_IDS) {
      const res = evaluateRoster(rosterId);
      const exp = expected[rosterId];
      expect(res.eligibleLabels).toEqual(exp.eligibleLabels);
      expect(res.blockedLabels).toEqual(exp.blockedLabels);
      expect(res.winners).toEqual([exp.winner]);
      expect(res.runnerUp).toBe(exp.runnerUp);
      expect(res.lead).toBe(exp.lead);
      for (const label of ALL_LABELS) {
        const ev = res.byOption[label];
        expect([ev.canStart, ev.canCancel]).toEqual(exp.availability[label]);
        expect(ev.blockReason).toBe(exp.blockReasons[label]);
        expect(ev.residueIncurredWhenBlocked).toBe(false);
        expect(ev.residueAppliesIfCancelledAfterBooking).toBe(ev.eligible);
      }
      soleWins.set(exp.winner, (soleWins.get(exp.winner) ?? 0) + 1);
    }

    expect(evaluateRoster(decision.facts.default_roster_id).winners).toEqual([
      repairCase.grading.truth.recommended as OptionLabel,
    ]);
    for (const label of ALL_LABELS) expect(soleWins.get(label)).toBe(1);
  });

  test("derives starter-only, canceller-only, starter-can-cancel, and erased-residue decoys and verifies fixture alignment", () => {
    const startLeadOnly = evaluateRoster("lead-only", { starterOnly: true });
    const startLeadChair = evaluateRoster("lead-chair", { starterOnly: true });
    const startLeadTreas = evaluateRoster("lead-treasurer", { starterOnly: true });
    expect(startLeadOnly.winners).toEqual(["Rental"]);
    expect(startLeadOnly.lead).toBe(3);
    expect(startLeadChair.winners).toEqual(["Rental"]);
    expect(startLeadTreas.winners).toEqual(["Shop repair"]);
    expect(startLeadTreas.runnerUp).toBe("Rental");
    expect(startLeadTreas.lead).toBe(3);

    const cancelLeadOnly = evaluateRoster("lead-only", { cancellerOnly: true });
    const cancelLeadChair = evaluateRoster("lead-chair", { cancellerOnly: true });
    const cancelLeadTreas = evaluateRoster("lead-treasurer", { cancellerOnly: true });
    expect(cancelLeadOnly.winners).toEqual(["Shop repair"]);
    expect(cancelLeadOnly.lead).toBe(6);
    expect(cancelLeadChair.winners).toEqual(["Shop repair"]);
    expect(cancelLeadChair.runnerUp).toBe("Rental");
    expect(cancelLeadChair.lead).toBe(3);
    expect(cancelLeadTreas.winners).toEqual(["Shop repair"]);

    const assumeLeadOnly = evaluateRoster("lead-only", { assumeStarterCanCancel: true });
    const assumeLeadChair = evaluateRoster("lead-chair", { assumeStarterCanCancel: true });
    const assumeLeadTreas = evaluateRoster("lead-treasurer", { assumeStarterCanCancel: true });
    expect(assumeLeadOnly.winners).toEqual(["Rental"]);
    expect(assumeLeadOnly.byOption.Rental.canCancel).toBe(true);
    expect(assumeLeadOnly.byOption.Rental.cancelAuthorityMisattributed).toBe(true);
    expect(assumeLeadChair.winners).toEqual(["Rental"]);
    expect(assumeLeadChair.byOption.Rental.cancelAuthorityMisattributed).toBe(true);
    expect(assumeLeadTreas.winners).toEqual(["Shop repair"]);
    expect(assumeLeadTreas.runnerUp).toBe("Rental");
    expect(assumeLeadTreas.lead).toBe(3);
    expect(assumeLeadTreas.byOption["Shop repair"].cancelAuthorityMisattributed).toBe(true);

    for (const rosterId of ROSTER_IDS) {
      const truthRes = evaluateRoster(rosterId);
      const erasedRes = evaluateRoster(rosterId, { eraseResidue: true });
      expect(erasedRes.winners).toEqual(truthRes.winners);
      expect(erasedRes.lead).toBe(truthRes.lead);
      for (const label of ALL_LABELS) {
        expect(erasedRes.byOption[label].residueIfCancelled).toBeNull();
        expect(erasedRes.byOption[label].residueAppliesIfCancelledAfterBooking).toBe(false);
        expect(truthRes.byOption[label].residueIfCancelled).not.toBeNull();
      }
    }

    const allTruthText = [
      repairCase.grading.truth.question,
      repairCase.grading.truth.recommended,
      repairCase.grading.truth.reason,
      repairCase.grading.truth.turns_on,
      repairCase.grading.truth.would_flip,
      ...repairCase.grading.truth.options.map((o) => `${o.label} ${o.costs} ${o.follows}`),
    ].join(" ");
    const allTasksText = repairCase.grading.tasks.map((t) => `${t.ask} ${t.answer}`).join(" ");
    const allMustText = repairCase.grading.must_let_him.join(" ");
    const allExplorationText = Object.values(decision.exploration).join(" ");

    for (const token of [
      ...ALL_LABELS,
      "Lead only",
      "Lead + Chair",
      "Lead + Treasurer",
      "Lead",
      "Chair",
      "Treasurer",
      "$30 fee",
      "original reservations stay cancelled",
      "$95 fee",
      "one person may do both",
      "no overrides",
      "roster holds throughout",
      "sole eligible option",
      "no runner-up",
      "not incurred",
      "checking only starter",
      "checking only canceller",
      "assuming starter can always cancel",
      "erasing residue with right winner",
      "domain cancellation",
      "applet Undo",
    ]) {
      expect(allTruthText).toContain(token);
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }

    for (const token of [
      "390",
      "1280",
      "touch",
      "SVG",
      "start → cancel → what remains",
      "consequence",
      "Baseline",
      "Active",
      "shortcutTarget: document",
      "1, 2, and 3",
      "setRecordState",
      "cc-pick",
      "cc-undo",
      "commitOnOptionEnter",
      "Pick",
      "Undo",
      "Recorded:",
      "only undoes the",
    ]) {
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }
  });
});

describe("invented-layout-experience deciding calculations", () => {
  const layoutCase = loadDecisionCase("invented-layout-experience");
  const LAYOUT_LABELS = ["Assumption workbench", "Side-by-side matrix", "Timeline swapper"] as const;
  const PLAN_IDS = ["early-block", "split-lanes", "late-block"] as const;
  type LayoutLabel = (typeof LAYOUT_LABELS)[number];
  type PlanId = (typeof PLAN_IDS)[number];

  interface LanePlan {
    id: PlanId;
    label: "Early block" | "Split lanes" | "Late block";
    meet_window: string;
    club_lanes: number;
    lap_lanes_during_meet: number;
    peak_lap_capacity: number;
    turned_away_at_default_30: number;
    meet_end: string;
    curfew_delta_minutes: number;
    curfew_status: string;
    overtime_usd: number;
    post_meet_recovery_minutes: number;
    post_meet_full_pool_window: string;
  }

  interface HumanFirstScreenFeedback {
    automated_score: boolean;
    author_rule: boolean;
    mode: string;
    viewports: number[];
    protocol: string;
    questions: string[];
  }

  const decision = layoutCase.input.decision as {
    what_it_is_for: { quote: string; who_and_when: string };
    facts: {
      venue: string;
      shared_concrete_decision: {
        title: string;
        pool_lanes: number;
        evening_window: string;
        peak_lap_window: string;
        bus_curfew: string;
        closing_time: string;
        default_peak_lap_swimmers: number;
        peak_lap_swimmers_range: { min: number; max: number; step: number };
        max_turned_away_cap: number;
        lane_plans: LanePlan[];
      };
      viewports: number[];
      same_facts_required_across_all_three: boolean;
      tour_gate_allowed: boolean;
      device_toggle_allowed: boolean;
      repeated_screen_with_relabelled_tabs_allowed: boolean;
      single_layout_pick_only: boolean;
    };
    rules: Record<string, string>;
    options: Array<{
      id: string;
      label: LayoutLabel;
      way_to_decide: string;
      immediate_action: string;
      observable_consequence: string;
      summary: string;
    }>;
    changeable_inputs: Array<{
      id: string;
      layout_option: LayoutLabel;
      base: unknown;
      min?: number;
      max?: number;
      step?: number;
      choices?: unknown[];
    }>;
    card: {
      title: string;
      blocks: Array<
        | { kind: "text"; text: string }
        | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string]> }
        | { kind: "options"; options: Array<{ label: string }>; recommended: string; reason: string }
      >;
    };
    exploration: Record<string, string>;
  };

  const shared = decision.facts.shared_concrete_decision;

  function parseClockMin(hhmm: string): number {
    const [hStr, mStr] = hhmm.split(":");
    return Number(hStr) * 60 + Number(mStr);
  }

  function parseWindow(range: string): [number, number] {
    const parts = range.split("–");
    expect(parts).toHaveLength(2);
    return [parseClockMin(parts[0]!), parseClockMin(parts[1]!)];
  }

  function overlapMinutes(aStart: number, aEnd: number, bStart: number, bEnd: number): number {
    return Math.max(0, Math.min(aEnd, bEnd) - Math.max(aStart, bStart));
  }

  function planById(id: PlanId): LanePlan {
    const plan = shared.lane_plans.find((p) => p.id === id);
    if (!plan) throw new Error(`Missing lane plan: ${id}`);
    return plan;
  }

  function turnedAway(plan: LanePlan, swimmers: number): number {
    return Math.max(0, swimmers - plan.peak_lap_capacity);
  }

  function recommendLanePlan(swimmers: number): {
    winner: LanePlan;
    curfewWarning: boolean;
    turnedAwayByPlan: Record<PlanId, number>;
  } {
    const curfewMin = parseClockMin(shared.bus_curfew);
    const turnedAwayByPlan = {} as Record<PlanId, number>;
    for (const plan of shared.lane_plans) {
      turnedAwayByPlan[plan.id] = turnedAway(plan, swimmers);
    }
    const capOk = shared.lane_plans.filter((p) => turnedAwayByPlan[p.id] <= shared.max_turned_away_cap);
    const bothOk = capOk.filter((p) => parseClockMin(p.meet_end) <= curfewMin);
    const pool = bothOk.length > 0 ? bothOk : capOk;
    const ranked = [...pool].sort((a, b) => a.overtime_usd - b.overtime_usd);
    const winner = ranked[0];
    if (!winner) throw new Error(`No eligible lane plan at ${swimmers} swimmers`);
    return {
      winner,
      curfewWarning: bothOk.length === 0,
      turnedAwayByPlan,
    };
  }

  function pairDeltasAtDefault(leftId: PlanId, rightId: PlanId) {
    const left = planById(leftId);
    const right = planById(rightId);
    const d = shared.default_peak_lap_swimmers;
    const curfewMin = parseClockMin(shared.bus_curfew);
    const closingMin = parseClockMin(shared.closing_time);
    const leftCurfewMargin = curfewMin - parseClockMin(left.meet_end);
    const rightCurfewMargin = curfewMin - parseClockMin(right.meet_end);
    const leftRecovery = closingMin - parseClockMin(left.meet_end);
    const rightRecovery = closingMin - parseClockMin(right.meet_end);
    return {
      turnedAwayDiff: turnedAway(left, d) - turnedAway(right, d),
      curfewMarginDiff: leftCurfewMargin - rightCurfewMargin,
      overtimeDiff: left.overtime_usd - right.overtime_usd,
      recoveryDiff: leftRecovery - rightRecovery,
    };
  }

  test("validates authored layout-experience facts, step-1 turnout control, card alignment, and separate human feedback marker", () => {
    const rawInputText = readFileSync(join(layoutCase.dir, "decision.json"), "utf8");
    const rawGrading = JSON.parse(
      readFileSync(join(layoutCase.dir, "grading.json"), "utf8"),
    ) as Record<string, unknown>;
    expect("how_to_recompute" in rawGrading).toBe(false);
    expect(decision.what_it_is_for.quote.length).toBeGreaterThan(0);

    expect(decision.facts).toMatchObject({
      venue: "Cedarbrook Aquatic Center",
      viewports: [390, 1280],
      same_facts_required_across_all_three: true,
      tour_gate_allowed: false,
      device_toggle_allowed: false,
      repeated_screen_with_relabelled_tabs_allowed: false,
      single_layout_pick_only: true,
    });

    expect("human_unaided_first_screen_check_separate" in decision.facts).toBe(false);
    expect("human_unaided_first_screen_check" in decision.rules).toBe(false);
    expect("human_unaided_first_screen_check" in decision.exploration).toBe(false);
    expect(rawInputText).not.toMatch(/human\s+(?:unaided\s+)?first-screen/i);

    const feedback = rawGrading.human_first_screen_feedback as HumanFirstScreenFeedback | undefined;
    expect(feedback).toBeDefined();
    if (!feedback) throw new Error("Missing human_first_screen_feedback");
    expect(feedback.automated_score).toBe(false);
    expect(feedback.author_rule).toBe(false);
    expect(feedback.viewports).toEqual([390, 1280]);
    expect(feedback.protocol.length).toBeGreaterThan(0);
    expect(feedback.questions.length).toBeGreaterThanOrEqual(4);
    for (const item of layoutCase.grading.must_let_him) {
      expect(item).not.toMatch(/human\s+(?:unaided\s+)?first-screen/i);
    }
    for (const task of layoutCase.grading.tasks) {
      expect(`${task.ask} ${task.answer}`).not.toMatch(/human\s+(?:unaided\s+)?first-screen/i);
    }
    expect(layoutCase.grading.truth.turns_on).not.toMatch(/human\s+(?:unaided\s+)?first-screen/i);

    expect(shared.pool_lanes).toBe(6);
    expect(shared.evening_window).toBe("16:00–21:00");
    expect(shared.peak_lap_window).toBe("17:00–19:00");
    expect(shared.bus_curfew).toBe("20:00");
    expect(shared.closing_time).toBe("21:00");
    expect(shared.default_peak_lap_swimmers).toBe(30);
    expect(shared.max_turned_away_cap).toBe(6);
    expect(shared.peak_lap_swimmers_range).toEqual({ min: 18, max: 48, step: 1 });

    const turnoutInput = decision.changeable_inputs.find((c) => c.id === "expected_peak_lap_swimmers");
    expect(turnoutInput).toMatchObject({
      layout_option: "Assumption workbench",
      base: 30,
      min: 18,
      max: 48,
      step: 1,
    });
    const reachableTurnouts: number[] = [];
    for (let d = turnoutInput!.min!; d <= turnoutInput!.max!; d += turnoutInput!.step!) {
      reachableTurnouts.push(d);
    }
    expect(reachableTurnouts).toContain(31);
    expect(reachableTurnouts).toContain(43);

    const pairInput = decision.changeable_inputs.find((c) => c.id === "compared_plan_pair");
    expect(pairInput?.base).toEqual(["early-block", "split-lanes"]);
    expect(pairInput?.choices).toEqual([
      ["early-block", "split-lanes"],
      ["early-block", "late-block"],
      ["split-lanes", "late-block"],
    ]);

    const timelineInput = decision.changeable_inputs.find((c) => c.id === "active_timeline_plan");
    expect(timelineInput?.base).toBe("early-block");
    expect(timelineInput?.choices).toEqual([...PLAN_IDS]);

    expect(decision.options.map((o) => o.label)).toEqual([...LAYOUT_LABELS]);
    for (const opt of decision.options) {
      expect(/^\s*\d+[\s.):-]/.test(opt.label)).toBe(false);
    }

    const tableBlock = decision.card.blocks.find((b) => b.kind === "table");
    const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
    expect(tableBlock?.kind).toBe("table");
    expect(optionsBlock?.kind).toBe("options");
    if (tableBlock?.kind === "table") {
      expect(tableBlock.rows.map((r) => r[0])).toEqual([...LAYOUT_LABELS]);
    }
    if (optionsBlock?.kind === "options") {
      expect(optionsBlock.options.map((o) => o.label)).toEqual(
        layoutCase.grading.truth.options.map((o) => o.label),
      );
      expect(decision.card.title).toBe(layoutCase.grading.truth.question);
      expect(optionsBlock.recommended).toBe("Assumption workbench");
      expect(optionsBlock.recommended).toBe(layoutCase.grading.truth.recommended);
    }
  });

  test("independently derives lane-plan curfew margins, post-meet recovery, step-1 threshold flips, and positive paired deltas", () => {
    const [eveningStart, eveningEnd] = parseWindow(shared.evening_window);
    const [peakStart, peakEnd] = parseWindow(shared.peak_lap_window);
    const curfewMin = parseClockMin(shared.bus_curfew);
    const closingMin = parseClockMin(shared.closing_time);
    expect(eveningEnd).toBe(closingMin);

    const expectedPlans: Record<
      PlanId,
      {
        label: LanePlan["label"];
        curfewMargin: number;
        recoveryMin: number;
        peakOverlapMin: number;
        turnedAwayAt30: number;
        overtimeUsd: number;
      }
    > = {
      "early-block": {
        label: "Early block",
        curfewMargin: 60,
        recoveryMin: 120,
        peakOverlapMin: 120,
        turnedAwayAt30: 6,
        overtimeUsd: 0,
      },
      "split-lanes": {
        label: "Split lanes",
        curfewMargin: 0,
        recoveryMin: 60,
        peakOverlapMin: 120,
        turnedAwayAt30: 0,
        overtimeUsd: 90,
      },
      "late-block": {
        label: "Late block",
        curfewMargin: -30,
        recoveryMin: 30,
        peakOverlapMin: 30,
        turnedAwayAt30: 0,
        overtimeUsd: 180,
      },
    };

    expect(shared.lane_plans.map((p) => p.id)).toEqual([...PLAN_IDS]);
    for (const plan of shared.lane_plans) {
      const exp = expectedPlans[plan.id];
      const [start, end] = parseWindow(plan.meet_window);
      expect(plan.label).toBe(exp.label);
      expect(plan.club_lanes + plan.lap_lanes_during_meet).toBe(shared.pool_lanes);
      expect(start).toBeGreaterThanOrEqual(eveningStart);
      expect(end).toBe(parseClockMin(plan.meet_end));
      expect(end).toBeLessThanOrEqual(closingMin);
      expect(curfewMin - end).toBe(exp.curfewMargin);
      expect(plan.curfew_delta_minutes).toBe(exp.curfewMargin);
      expect(closingMin - end).toBe(exp.recoveryMin);
      expect(plan.post_meet_recovery_minutes).toBe(exp.recoveryMin);
      expect(plan.post_meet_full_pool_window).toBe(`${plan.meet_end}–${shared.closing_time} (${exp.recoveryMin} min)`);
      expect(overlapMinutes(start, end, peakStart, peakEnd)).toBe(exp.peakOverlapMin);
      expect(turnedAway(plan, shared.default_peak_lap_swimmers)).toBe(exp.turnedAwayAt30);
      expect(plan.turned_away_at_default_30).toBe(exp.turnedAwayAt30);
      expect(plan.overtime_usd).toBe(exp.overtimeUsd);
    }

    const { min, max, step } = shared.peak_lap_swimmers_range;
    const flips: Array<{ from: number; to: number; prev: LanePlan["label"]; next: LanePlan["label"] }> = [];
    let prevWinner: LanePlan["label"] | null = null;
    let prevD: number | null = null;
    for (let d = min; d <= max; d += step) {
      const res = recommendLanePlan(d);
      if (d <= 30) {
        expect(res.winner.label).toBe("Early block");
        expect(res.curfewWarning).toBe(false);
      } else if (d <= 42) {
        expect(res.winner.label).toBe("Split lanes");
        expect(res.curfewWarning).toBe(false);
        expect(res.turnedAwayByPlan["early-block"]).toBeGreaterThan(shared.max_turned_away_cap);
      } else {
        expect(res.winner.label).toBe("Late block");
        expect(res.curfewWarning).toBe(true);
        expect(res.turnedAwayByPlan["split-lanes"]).toBeGreaterThan(shared.max_turned_away_cap);
        expect(res.turnedAwayByPlan["late-block"]).toBe(0);
      }
      if (prevWinner !== null && prevD !== null && res.winner.label !== prevWinner) {
        flips.push({ from: prevD, to: d, prev: prevWinner, next: res.winner.label });
      }
      prevWinner = res.winner.label;
      prevD = d;
    }
    expect(flips).toEqual([
      { from: 30, to: 31, prev: "Early block", next: "Split lanes" },
      { from: 42, to: 43, prev: "Split lanes", next: "Late block" },
    ]);

    expect(pairDeltasAtDefault("early-block", "split-lanes")).toEqual({
      turnedAwayDiff: 6,
      curfewMarginDiff: 60,
      overtimeDiff: -90,
      recoveryDiff: 60,
    });
    expect(pairDeltasAtDefault("early-block", "late-block")).toEqual({
      turnedAwayDiff: 6,
      curfewMarginDiff: 90,
      overtimeDiff: -180,
      recoveryDiff: 90,
    });
    expect(pairDeltasAtDefault("split-lanes", "late-block")).toEqual({
      turnedAwayDiff: 0,
      curfewMarginDiff: 30,
      overtimeDiff: -90,
      recoveryDiff: 30,
    });
  });

  test("verifies fixture prose alignment with positive curfew margins, Late block recovery, and required tokens", () => {
    const rawInputText = readFileSync(join(layoutCase.dir, "decision.json"), "utf8");
    const rawGradingText = readFileSync(join(layoutCase.dir, "grading.json"), "utf8");
    const combinedText = `${rawInputText}\n${rawGradingText}`;

    for (const stale of [
      "21:30",
      "past closing",
      "past 21:00",
      "no full-pool recovery",
      "no recovery",
      "-60 min",
      "-90 min",
      "-30 min",
      "+120 min",
    ]) {
      expect(combinedText).not.toContain(stale);
    }

    const allTruthText = [
      layoutCase.grading.truth.question,
      layoutCase.grading.truth.recommended,
      layoutCase.grading.truth.reason,
      layoutCase.grading.truth.turns_on,
      layoutCase.grading.truth.would_flip,
      ...layoutCase.grading.truth.options.map((o) => `${o.label} ${o.costs} ${o.follows}`),
    ].join(" ");
    const allTasksText = layoutCase.grading.tasks.map((t) => `${t.ask} ${t.answer}`).join(" ");
    const allMustText = layoutCase.grading.must_let_him.join(" ");
    const allExplorationText = Object.values(decision.exploration).join(" ");

    for (const token of [
      ...LAYOUT_LABELS,
      "Early block",
      "Split lanes",
      "Late block",
      "step 1",
      "31",
      "43",
      "16:00–21:00",
      "20:00",
      "21:00",
      "$0",
      "$90",
      "$180",
      "390 px",
      "1280 px",
      "device toggle",
      "tour gate",
      "relabelled tabs",
    ]) {
      expect(allTruthText).toContain(token);
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }

    for (const token of ["+60 min", "+90 min", "+30 min", "20:30–21:00"]) {
      expect(allTruthText).toContain(token);
      expect(allTasksText).toContain(token);
    }

    for (const token of [
      "touch",
      "SVG",
      "Baseline",
      "shortcutTarget: document",
      "1, 2, and 3",
      "setRecordState",
      "cc-pick",
      "cc-undo",
      "commitOnOptionEnter",
      "Pick",
      "Undo",
      "Recorded:",
    ]) {
      expect(allTasksText).toContain(token);
      expect(allMustText).toContain(token);
      expect(allExplorationText).toContain(token);
    }
  });
});
