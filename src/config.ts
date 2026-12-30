import { existsSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, extname, isAbsolute, resolve, sep } from "node:path";
import type { CodeLanguages } from "./types.ts";
import { normalizeCodeLanguageConfig, normalizeCodeLanguages } from "./lib/visuals.ts";

export interface RepoCodeLanguagesOptions {
  startDir?: string;
  configPath?: string;
}

export interface RepoCodeLanguagesResult {
  languages: CodeLanguages;
  sources: string[];
}

const REPO_CONFIG_PATHS = [
  ".claude/unichat/config.toml",
  ".claude/cc-ui.json",
  ".claude/cc-ui.toml",
] as const;

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function parseDeclarativeFile(filePath: string): unknown {
  const ext = extname(filePath).toLowerCase();
  const raw = readFileSync(filePath, "utf8");
  if (ext === ".json") return JSON.parse(raw);
  if (ext === ".toml") return Bun.TOML.parse(raw);
  throw new Error(`Unsupported declarative code language config format: ${filePath} (expected .json or .toml)`);
}

function resolveSafeGrammarPath(baseDir: string, relPath: string): string | null {
  const trimmed = relPath.trim();
  if (!trimmed || isAbsolute(trimmed) || trimmed.startsWith("\\")) return null;
  const parts = trimmed.split(/[\\/]+/);
  if (parts.some((p) => p === "" || p === "." || p === "..")) return null;
  const ext = extname(trimmed).toLowerCase();
  if (ext !== ".json" && ext !== ".toml") return null;
  const root = resolve(baseDir);
  const target = resolve(root, trimmed);
  const prefix = root.endsWith(sep) ? root : `${root}${sep}`;
  if (!target.startsWith(prefix)) return null;
  return target;
}

function extractInlineMaps(doc: Record<string, unknown>): CodeLanguages {
  const merged: CodeLanguages = {};
  const candidates: unknown[] = [doc.codeLanguages, doc.code_languages, doc.languages];
  if (isPlainRecord(doc.code)) {
    candidates.push(doc.code.languages, doc.code.codeLanguages, doc.code.code_languages);
  }
  if (isPlainRecord(doc.site)) {
    candidates.push(doc.site.codeLanguages, doc.site.code_languages, doc.site.languages);
  }
  for (const candidate of candidates) {
    Object.assign(merged, normalizeCodeLanguages(candidate));
  }
  return merged;
}

function extractGrammarList(doc: Record<string, unknown>): string[] {
  const lists: unknown[] = [doc.grammars];
  if (isPlainRecord(doc.code)) lists.push(doc.code.grammars);
  if (isPlainRecord(doc.site)) lists.push(doc.site.grammars);
  const out: string[] = [];
  for (const list of lists) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      if (typeof item === "string" && item.trim()) out.push(item.trim());
    }
  }
  return out;
}

function looksLikeSingleLanguage(doc: Record<string, unknown>): boolean {
  return (
    "keywords" in doc ||
    "types" in doc ||
    "literals" in doc ||
    "builtins" in doc ||
    "lineComments" in doc ||
    "line_comments" in doc ||
    "blockComments" in doc ||
    "block_comments" in doc ||
    "strings" in doc ||
    "varPrefixes" in doc ||
    "var_prefixes" in doc ||
    "operators" in doc
  );
}

export function parseCodeLanguagesConfig(
  raw: unknown,
  options?: { baseDir?: string; filePath?: string },
): RepoCodeLanguagesResult {
  if (!isPlainRecord(raw)) return { languages: {}, sources: [] };
  const languages: CodeLanguages = {};
  const sources: string[] = [];
  const baseDir = options?.baseDir;

  if (baseDir) {
    for (const rel of extractGrammarList(raw)) {
      const target = resolveSafeGrammarPath(baseDir, rel);
      if (!target || !existsSync(target) || !statSync(target).isFile()) continue;
      const parsed = parseDeclarativeFile(target);
      if (!isPlainRecord(parsed)) continue;
      const nested = extractInlineMaps(parsed);
      if (Object.keys(nested).length) {
        Object.assign(languages, nested);
        sources.push(target);
      } else {
        const cfg = normalizeCodeLanguageConfig(parsed);
        const rawId = typeof parsed.id === "string" && parsed.id.trim() ? parsed.id : basename(target, extname(target));
        const id = rawId.trim().toLowerCase();
        if (cfg && id && !FORBIDDEN_KEYS.has(id)) {
          languages[id] = cfg;
          sources.push(target);
        }
      }
    }
  }

  const inline = extractInlineMaps(raw);
  if (Object.keys(inline).length) {
    Object.assign(languages, inline);
    if (options?.filePath) sources.push(options.filePath);
  } else if (options?.filePath && looksLikeSingleLanguage(raw)) {
    const cfg = normalizeCodeLanguageConfig(raw);
    const rawId =
      typeof raw.id === "string" && raw.id.trim()
        ? raw.id
        : basename(options.filePath, extname(options.filePath));
    const id = rawId.trim().toLowerCase();
    if (cfg && id && !FORBIDDEN_KEYS.has(id)) {
      languages[id] = cfg;
      sources.push(options.filePath);
    }
  }

  return { languages, sources: Array.from(new Set(sources)) };
}

function findRepoConfigDir(startDir: string): string | null {
  let cur = resolve(startDir);
  while (true) {
    for (const rel of REPO_CONFIG_PATHS) {
      const candidate = resolve(cur, rel);
      if (existsSync(candidate) && statSync(candidate).isFile()) return cur;
    }
    if (existsSync(resolve(cur, ".git"))) return cur;
    const parent = dirname(cur);
    if (parent === cur) return null;
    cur = parent;
  }
}

export function loadRepoCodeLanguages(options?: RepoCodeLanguagesOptions): RepoCodeLanguagesResult {
  if (options?.configPath) {
    const target = resolve(options.configPath);
    const parsed = parseDeclarativeFile(target);
    return parseCodeLanguagesConfig(parsed, { baseDir: dirname(target), filePath: target });
  }

  const startDir = options?.startDir ? resolve(options.startDir) : process.cwd();
  const repoDir = findRepoConfigDir(startDir);
  if (!repoDir) return { languages: {}, sources: [] };

  const languages: CodeLanguages = {};
  const sources: string[] = [];
  for (const rel of REPO_CONFIG_PATHS) {
    const candidate = resolve(repoDir, rel);
    if (!existsSync(candidate) || !statSync(candidate).isFile()) continue;
    const parsed = parseDeclarativeFile(candidate);
    const loaded = parseCodeLanguagesConfig(parsed, { baseDir: dirname(candidate), filePath: candidate });
    Object.assign(languages, loaded.languages);
    sources.push(...loaded.sources);
  }
  return { languages, sources: Array.from(new Set(sources)) };
}
