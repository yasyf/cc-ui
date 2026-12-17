import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

export const DECISIONS_DIR = import.meta.dir;

const GRADING_ONLY_KEYS = ["truth", "tasks", "must_let_him"] as const;

export interface DecisionAuthorInput {
  id: string;
  kind_of_decision: string;
  source: "invented";
  decision: Record<string, unknown>;
}

export interface DecisionTruthOption {
  label: string;
  costs: string;
  follows: string;
}

export interface DecisionTruth {
  question: string;
  options: DecisionTruthOption[];
  recommended: string;
  reason: string;
  turns_on: string;
  would_flip: string;
}

export interface DecisionTask {
  ask: string;
  answer: string;
}

export interface DecisionGradingKey {
  id: string;
  truth: DecisionTruth;
  must_let_him: string[];
  tasks: DecisionTask[];
}

export interface DecisionEvalCase {
  id: string;
  dir: string;
  input: DecisionAuthorInput;
  grading: DecisionGradingKey;
}

export function listDecisionCaseIds(root = DECISIONS_DIR): string[] {
  return readdirSync(root)
    .filter((entry) => {
      const full = join(root, entry);
      return statSync(full).isDirectory() && existsSync(join(full, "decision.json"));
    })
    .sort();
}

export function loadDecisionInput(id: string, root = DECISIONS_DIR): DecisionAuthorInput {
  const file = join(root, id, "decision.json");
  const parsed = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
  for (const forbidden of GRADING_ONLY_KEYS) {
    if (forbidden in parsed) {
      throw new Error(`${file} must not contain grading key "${forbidden}"`);
    }
  }
  if (parsed.id !== id) {
    throw new Error(`${file} id "${String(parsed.id)}" does not match directory "${id}"`);
  }
  if (parsed.source !== "invented") {
    throw new Error(`${file} must have source "invented"`);
  }
  if (typeof parsed.kind_of_decision !== "string" || !parsed.kind_of_decision.trim()) {
    throw new Error(`${file} is missing kind_of_decision`);
  }
  if (!parsed.decision || typeof parsed.decision !== "object" || Array.isArray(parsed.decision)) {
    throw new Error(`${file} is missing decision object`);
  }
  return parsed as unknown as DecisionAuthorInput;
}

export function loadDecisionGrading(id: string, root = DECISIONS_DIR): DecisionGradingKey {
  const file = join(root, id, "grading.json");
  const parsed = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
  if ("decision" in parsed) {
    throw new Error(`${file} must stay separate from author decision input`);
  }
  if (parsed.id !== id) {
    throw new Error(`${file} id "${String(parsed.id)}" does not match directory "${id}"`);
  }
  if (!parsed.truth || typeof parsed.truth !== "object" || Array.isArray(parsed.truth)) {
    throw new Error(`${file} is missing truth`);
  }
  if (!Array.isArray(parsed.must_let_him) || parsed.must_let_him.length === 0) {
    throw new Error(`${file} is missing must_let_him`);
  }
  if (!Array.isArray(parsed.tasks) || parsed.tasks.length === 0) {
    throw new Error(`${file} is missing tasks`);
  }
  return parsed as unknown as DecisionGradingKey;
}

export function loadDecisionCase(id: string, root = DECISIONS_DIR): DecisionEvalCase {
  return {
    id,
    dir: join(root, id),
    input: loadDecisionInput(id, root),
    grading: loadDecisionGrading(id, root),
  };
}

export function loadDecisionCases(root = DECISIONS_DIR): DecisionEvalCase[] {
  return listDecisionCaseIds(root).map((id) => loadDecisionCase(id, root));
}
