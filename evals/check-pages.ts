import { chmodSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { extractBashFileWrites, gradeRefreshTrace } from "./tune/hourly-release-refresh/check.ts";

const SKILL_NAME = "cc-ui";
const EVALS_DIR = import.meta.dir;
const CC_UI = resolve(EVALS_DIR, "../bin/cc-ui.ts");

type Run = { tracePath?: string; error?: string | null };
type Case = { name: string; arms: Record<string, Run[]> };
type ToolUse = { name: string; input: Record<string, unknown> };
type Check = { ok: boolean; output: string };
type Page = { source: string; file: string; validate: Check; shot: Check };
type PageDoc = { doc: Record<string, unknown>; rows?: unknown };
type CaseInfo = { kind: "page" | "prose"; split: "tune" | "holdout"; category: string };
type RefreshCheck = { passed: boolean; reasons: string[] };
type RunResult = { verdict: "pass" | "fail" | "error"; skillFired?: boolean; pages?: Page[]; refresh?: RefreshCheck; error?: string };

if (import.meta.main) {
  const [command, aggregatePath] = process.argv.slice(2);
  if (command === "sync-skill") syncSkillGraders();
  else if (command === "check" && aggregatePath) checkPages(resolve(aggregatePath));
  else {
    console.error("usage: bun evals/check-pages.ts check <aggregate-result.json> | sync-skill");
    process.exit(2);
  }
}

function syncSkillGraders() {
  const inputMatch = `'"skill"\\s*:\\s*"(?:[\\w-]+:)?${SKILL_NAME}"'`;
  const graders: Record<string, string> = {
    "skill-fired.md": `---\ntype: tool_used\ntool: Skill\ninput_match: ${inputMatch}\n---\n`,
    "no-skill.md": `---\ntype: tool_used\ntool: Skill\ninput_match: ${inputMatch}\nmin: 0\nmax: 0\narm: both\n---\n`,
  };
  for (const caseDir of caseDirs()) {
    for (const [file, body] of Object.entries(graders)) {
      const target = join(caseDir, "graders", file);
      if (existsSync(target)) writeFileSync(target, body);
    }
  }
}

function checkPages(aggregateFile: string) {
  const aggregate = JSON.parse(readFileSync(aggregateFile, "utf8")) as { cases: Case[] };
  const infos = caseInfos();
  const resultsDir = dirname(aggregateFile);
  const holdoutScratch = join(resultsDir, "check-pages", ".holdout");
  let holdoutRun = 0;
  const graded = aggregate.cases.map((c) => {
    const info = infos.get(c.name);
    if (!info) throw new Error(`no prompt.md under evals/ names case ${c.name}`);
    const arms = Object.fromEntries(
      Object.entries(c.arms).map(([arm, runs]) => [
        arm,
        runs.map((run, i) =>
          gradeRun(
            c.name,
            info,
            run,
            info.split === "holdout" ? join(holdoutScratch, String(holdoutRun++)) : join(resultsDir, "check-pages", c.name, `${arm}-${i}`),
          ),
        ),
      ]),
    );
    return { name: c.name, ...info, arms };
  });
  rmSync(holdoutScratch, { recursive: true, force: true });

  const tune = graded.filter((g) => g.split === "tune");
  const holdout = graded.filter((g) => g.split === "holdout");
  const report = {
    tune: { cases: tune, byCategory: tally(tune, (g) => g.category) },
    holdout: holdout.length ? tally(holdout, (g) => g.kind) : null,
  };
  const reportFile = join(resultsDir, "check-pages.json");
  writeFileSync(reportFile, JSON.stringify(report, null, 2));

  for (const row of tune) {
    for (const [arm, runs] of Object.entries(row.arms)) {
      const ran = runs.filter((r) => r.verdict !== "error");
      const pages = ran.flatMap((r) => r.pages ?? []);
      console.log(
        [
          row.name.padEnd(36),
          row.kind.padEnd(5),
          arm.padEnd(7),
          `pass ${ran.filter((r) => r.verdict === "pass").length}/${ran.length}`.padEnd(10),
          `errored ${runs.length - ran.length}`.padEnd(10),
          `pages ${pages.length}`,
          `validate ${pages.filter((p) => p.validate.ok).length}`,
          `shot ${pages.filter((p) => p.shot.ok).length}`,
        ].join("  "),
      );
    }
  }
  for (const [category, arms] of Object.entries(report.tune.byCategory)) printTally(`tune ${category}`, arms);
  if (report.holdout) for (const [kind, arms] of Object.entries(report.holdout)) printTally(`holdout ${kind} total`, arms);
  console.log(`wrote ${reportFile}`);

  deleteKeptRunDirs(aggregate.cases);
}

export function gradeRun(
  caseName: string,
  info: CaseInfo,
  run: Run,
  pagesDir: string,
  render: (doc: PageDoc, dir: string) => Page = renderPage,
): RunResult {
  if (run.error) return { verdict: "error", error: run.error.slice(0, 200) };
  if (!run.tracePath || !existsSync(run.tracePath))
    throw new Error(`trace ${run.tracePath} is gone; rerun the suite with --keep-temp`);
  const rawTrace = readFileSync(run.tracePath, "utf8");
  const uses = toolUses(rawTrace);
  const skillFired = uses.some((u) => u.name === "Skill" && String(u.input.skill ?? "").split(":").pop() === SKILL_NAME);
  const pages = pageDocs(uses).map((doc, n) => render(doc, join(pagesDir, `page-${n}`)));
  const refresh =
    caseName === "hourly-release-refresh"
      ? gradeRefreshTrace(rawTrace, { hostSessionId: process.env.CC_PRESENT_SESSION_ID })
      : undefined;
  const pagesPass = pages.length > 0 && pages.every((p) => p.validate.ok && p.shot.ok);
  const passed = info.kind === "page" ? pagesPass && (refresh ? refresh.passed : true) : pages.length === 0;
  return {
    verdict: passed ? "pass" : "fail",
    skillFired,
    pages,
    ...(refresh ? { refresh: { passed: refresh.passed, reasons: refresh.reasons } } : {}),
  };
}

function tally<T extends { arms: Record<string, RunResult[]> }>(cases: T[], key: (c: T) => string) {
  const totals: Record<string, Record<string, { passed: number; ran: number; errored: number }>> = {};
  for (const c of cases) {
    for (const [arm, runs] of Object.entries(c.arms)) {
      const slot = ((totals[key(c)] ??= {})[arm] ??= { passed: 0, ran: 0, errored: 0 });
      for (const r of runs) {
        if (r.verdict === "error") slot.errored++;
        else {
          slot.ran++;
          if (r.verdict === "pass") slot.passed++;
        }
      }
    }
  }
  return totals;
}

function printTally(label: string, arms: Record<string, { passed: number; ran: number; errored: number }>) {
  for (const [arm, t] of Object.entries(arms))
    console.log(`${label.padEnd(36)}  ${arm.padEnd(7)}  pass ${t.passed}/${t.ran}  errored ${t.errored}`);
}

function deleteKeptRunDirs(cases: Case[]) {
  for (const run of cases.flatMap((c) => Object.values(c.arms).flat())) {
    if (!run.tracePath) continue;
    const runDir = dirname(dirname(run.tracePath));
    if (basename(dirname(run.tracePath)) !== "out" || !/^(?:e|claude-eval)-[A-Za-z0-9]+$/.test(basename(runDir)))
      throw new Error(`refusing to delete ${runDir}: not a kept eval run directory`);
    if (!existsSync(runDir)) continue;
    unlockTree(runDir);
    rmSync(runDir, { recursive: true });
  }
}

function unlockTree(dir: string) {
  chmodSync(dir, 0o700);
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (lstatSync(full).isDirectory()) unlockTree(full);
  }
}

function toolUses(rawTrace: string): ToolUse[] {
  return rawTrace
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line))
    .filter((m) => m.type === "assistant" && Array.isArray(m.message?.content))
    .flatMap((m) => m.message.content.filter((b: { type: string }) => b.type === "tool_use"));
}

function pageDocs(uses: ToolUse[]): PageDoc[] {
  const files = new Map<string, string>();
  const inline: PageDoc[] = [];
  for (const use of uses) {
    const filePath = String(use.input.file_path ?? "");
    if (use.name === "Write") files.set(filePath, String(use.input.content));
    else if (use.name === "Edit" && files.has(filePath)) {
      const before = files.get(filePath)!;
      const oldString = String(use.input.old_string);
      const newString = String(use.input.new_string);
      files.set(filePath, use.input.replace_all ? before.replaceAll(oldString, newString) : before.replace(oldString, newString));
    } else if (use.name === "Bash") {
      for (const w of extractBashFileWrites(String(use.input.command ?? ""))) files.set(w.path, w.content);
    } else inline.push(...findPages(use.input));
  }
  const fromFiles = [...files.values()].flatMap((content) => {
    try {
      return findPages(JSON.parse(content));
    } catch {
      return [];
    }
  });
  return [...fromFiles, ...inline];
}

function findPages(value: unknown): PageDoc[] {
  if (Array.isArray(value)) return value.flatMap(findPages);
  if (typeof value !== "object" || value === null) return [];
  const record = value as Record<string, unknown>;
  if (record.type === "ui.page") {
    const { id, type, rows, headless, ...doc } = record;
    return [{ doc, rows }];
  }
  const blocks = record.blocks;
  const isBoard = Array.isArray(blocks) && blocks.some((b) => typeof (b as { type?: unknown })?.type === "string");
  if (Array.isArray(blocks) && !isBoard) return [{ doc: record }];
  return Object.values(record).flatMap(findPages);
}

function renderPage({ doc, rows }: PageDoc, dir: string): Page {
  mkdirSync(dir, { recursive: true });
  const file = join(dir, "page.json");
  writeFileSync(file, JSON.stringify(doc, null, 2));
  const rowsArgs: string[] = [];
  if (rows !== undefined) {
    const rowsFile = join(dir, "rows.json");
    writeFileSync(rowsFile, JSON.stringify(rows, null, 2));
    rowsArgs.push("--rows", rowsFile);
  }
  return {
    source: dir,
    file,
    validate: runCcUi(["validate", file]),
    shot: runCcUi(["shot", file, ...rowsArgs, "--out", join(dir, "shots")]),
  };
}

function runCcUi(args: string[]): Check {
  const proc = Bun.spawnSync(["bun", CC_UI, ...args], { stdout: "pipe", stderr: "pipe" });
  const output = `${proc.stdout.toString()}${proc.stderr.toString()}`.trim();
  return { ok: proc.exitCode === 0, output: proc.exitCode === 0 ? "" : output.slice(0, 600) };
}

function caseInfos(): Map<string, CaseInfo> {
  const infos = new Map<string, CaseInfo>();
  for (const caseDir of caseDirs()) {
    const front = readFileSync(join(caseDir, "prompt.md"), "utf8").split("---")[1] ?? "";
    const name = front.match(/^name:\s*(.+)$/m)?.[1]?.trim();
    const tags = front.match(/^tags:\s*\[(.*)\]$/m)?.[1]?.split(",").map((t) => t.trim()) ?? [];
    if (!name) throw new Error(`${caseDir}/prompt.md has no name`);
    const kind = tags.includes("prose") ? "prose" : "page";
    const split = tags.includes("holdout") ? "holdout" : "tune";
    const category = kind === "prose" ? "prose" : tags.find((t) => t !== "page" && t !== split);
    if (!category) throw new Error(`${caseDir}/prompt.md has no category tag`);
    infos.set(name, { kind, split, category });
  }
  return infos;
}

function caseDirs(): string[] {
  const found: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir)) {
      if (entry === "results" || entry === "node_modules") continue;
      const full = join(dir, entry);
      if (!statSync(full).isDirectory()) continue;
      if (existsSync(join(full, "prompt.md"))) found.push(full);
      else walk(full);
    }
  };
  walk(EVALS_DIR);
  return found;
}
