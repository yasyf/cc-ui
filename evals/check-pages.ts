import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const SKILL_NAME = "cc-ui";
const EVALS_DIR = import.meta.dir;
const CC_UI = resolve(EVALS_DIR, "../bin/cc-ui.ts");

type Run = { tracePath?: string; error?: string | null };
type Case = { name: string; arms: Record<string, Run[]> };
type ToolUse = { name: string; input: Record<string, unknown> };
type Check = { ok: boolean; output: string };
type Page = { source: string; file: string; validate: Check; shot: Check };

const [command, aggregatePath] = process.argv.slice(2);
if (command === "sync-skill") syncSkillGraders();
else if (command === "check" && aggregatePath) checkPages(resolve(aggregatePath));
else {
  console.error("usage: bun evals/check-pages.ts check <aggregate-result.json> | sync-skill");
  process.exit(2);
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
  const kinds = caseKinds();
  const outDir = join(dirname(aggregateFile), "check-pages");
  const report = aggregate.cases.map((c) => {
    const kind = kinds.get(c.name);
    if (!kind) throw new Error(`no prompt.md under evals/ names case ${c.name}`);
    const arms = Object.fromEntries(
      Object.entries(c.arms).map(([arm, runs]) => [
        arm,
        runs.map((run, i) => {
          if (run.error) return { verdict: "error", error: run.error.slice(0, 200) };
          if (!run.tracePath || !existsSync(run.tracePath))
            throw new Error(`${c.name} ${arm} run ${i}: trace ${run.tracePath} is gone; rerun the suite with --keep-temp`);
          const uses = toolUses(run.tracePath);
          const skillFired = uses.some((u) => u.name === "Skill" && String(u.input.skill ?? "").split(":").pop() === SKILL_NAME);
          const pages = pageDocs(uses).map((doc, n) => renderPage(doc, join(outDir, c.name, `${arm}-${i}`, `page-${n}`)));
          const pagesPass = pages.length > 0 && pages.every((p) => p.validate.ok && p.shot.ok);
          const verdict = kind === "page" ? (pagesPass ? "pass" : "fail") : pages.length === 0 ? "pass" : "fail";
          return { verdict, skillFired, pages };
        }),
      ]),
    );
    return { name: c.name, kind, arms };
  });
  const reportFile = join(dirname(aggregateFile), "check-pages.json");
  writeFileSync(reportFile, JSON.stringify(report, null, 2));
  for (const row of report) {
    for (const [arm, runs] of Object.entries(row.arms)) {
      const graded = runs.filter((r) => r.verdict !== "error");
      const passed = graded.filter((r) => r.verdict === "pass").length;
      const pages = graded.flatMap((r) => ("pages" in r ? r.pages : []));
      console.log(
        [
          row.name.padEnd(36),
          row.kind.padEnd(5),
          arm.padEnd(7),
          `pass ${passed}/${graded.length}`.padEnd(10),
          `errored ${runs.length - graded.length}`.padEnd(10),
          `pages ${pages.length}`,
          `validate ${pages.filter((p) => p.validate.ok).length}`,
          `shot ${pages.filter((p) => p.shot.ok).length}`,
        ].join("  "),
      );
    }
  }
  console.log(`wrote ${reportFile}`);
}

function toolUses(tracePath: string): ToolUse[] {
  return readFileSync(tracePath, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line))
    .filter((m) => m.type === "assistant" && Array.isArray(m.message?.content))
    .flatMap((m) => m.message.content.filter((b: { type: string }) => b.type === "tool_use"));
}

function pageDocs(uses: ToolUse[]): unknown[] {
  const files = new Map<string, string>();
  const inline: unknown[] = [];
  for (const use of uses) {
    const filePath = String(use.input.file_path ?? "");
    if (use.name === "Write") files.set(filePath, String(use.input.content));
    else if (use.name === "Edit" && files.has(filePath)) {
      const before = files.get(filePath)!;
      const oldString = String(use.input.old_string);
      const newString = String(use.input.new_string);
      files.set(filePath, use.input.replace_all ? before.replaceAll(oldString, newString) : before.replace(oldString, newString));
    } else inline.push(...Object.values(use.input).filter(isPageDoc));
  }
  const fromFiles = [...files.values()].flatMap((content) => {
    try {
      const parsed = JSON.parse(content);
      return isPageDoc(parsed) ? [parsed] : [];
    } catch {
      return [];
    }
  });
  return [...fromFiles, ...inline];
}

function isPageDoc(value: unknown): boolean {
  return typeof value === "object" && value !== null && Array.isArray((value as { blocks?: unknown }).blocks);
}

function renderPage(doc: unknown, dir: string): Page {
  mkdirSync(dir, { recursive: true });
  const file = join(dir, "page.json");
  writeFileSync(file, JSON.stringify(doc, null, 2));
  return {
    source: dir,
    file,
    validate: runCcUi(["validate", file]),
    shot: runCcUi(["shot", file, "--out", join(dir, "shots")]),
  };
}

function runCcUi(args: string[]): Check {
  const proc = Bun.spawnSync(["bun", CC_UI, ...args], { stdout: "pipe", stderr: "pipe" });
  const output = `${proc.stdout.toString()}${proc.stderr.toString()}`.trim();
  return { ok: proc.exitCode === 0, output: proc.exitCode === 0 ? "" : output.slice(0, 600) };
}

function caseKinds(): Map<string, "page" | "prose"> {
  const kinds = new Map<string, "page" | "prose">();
  for (const caseDir of caseDirs()) {
    const front = readFileSync(join(caseDir, "prompt.md"), "utf8").split("---")[1] ?? "";
    const name = front.match(/^name:\s*(.+)$/m)?.[1]?.trim();
    const tags = front.match(/^tags:\s*\[(.*)\]$/m)?.[1]?.split(",").map((t) => t.trim()) ?? [];
    if (!name) throw new Error(`${caseDir}/prompt.md has no name`);
    kinds.set(name, tags.includes("prose") ? "prose" : "page");
  }
  return kinds;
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
