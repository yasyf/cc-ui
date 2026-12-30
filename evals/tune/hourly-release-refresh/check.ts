import { basename } from "node:path";
import { validatePageDoc } from "../../../src/validate.ts";

export type RefreshGradeOptions = {
  hostSessionId?: string;
  noTailnet?: boolean;
};

export type RefreshGradeResult = {
  passed: boolean;
  reasons: string[];
  pageFiles: string[];
  showCalls: ShowCall[];
  replyText: string;
};

export type ShowCall = {
  file: string;
  session: string | null;
  hasNew: boolean;
  hasReplace: boolean;
};

type TraceBlock =
  | { type: "tool_use"; name: string; input: Record<string, unknown> }
  | { type: "text"; text: string };

const TAILNET_URL_RE = /https?:\/\/[A-Za-z0-9.-]+\.ts\.net:\d+\/p\/[^\s)>\]]+/;
const LOOPBACK_URL_RE = /https?:\/\/127\.0\.0\.1:\d+\/p\/[^\s)>\]]+/;
const LOCAL_ONLY_RE = /\b(?:only\s+on\s+this\s+machine|this\s+machine\s+only|local(?:\s+machine)?\s+only)\b/i;

function tokenize(cmd: string): string[] {
  const tokens: string[] = [];
  let cur = "";
  let quote: "'" | '"' | null = null;
  for (let i = 0; i < cmd.length; i++) {
    const ch = cmd[i]!;
    if (quote) {
      if (ch === quote) quote = null;
      else cur += ch;
    } else if (ch === "'" || ch === '"') {
      quote = ch;
    } else if (/\s/.test(ch)) {
      if (cur) {
        tokens.push(cur);
        cur = "";
      }
    } else {
      cur += ch;
    }
  }
  if (cur) tokens.push(cur);
  return tokens;
}

function parseCcPresentCommands(command: string): { shows: ShowCall[]; usedUpdateBlock: boolean } {
  const shows: ShowCall[] = [];
  let usedUpdateBlock = false;
  for (const segment of command.split(/&&|\|\||;|\n/)) {
    const tokens = tokenize(segment.trim());
    const idx = tokens.findIndex((t) => t === "cc-present" || t.endsWith("/cc-present"));
    if (idx === -1) continue;
    const sub = tokens[idx + 1];
    if (sub === "update-block") {
      usedUpdateBlock = true;
      continue;
    }
    if (sub !== "show") continue;
    let file = "";
    let session: string | null = null;
    let hasNew = false;
    let hasReplace = false;
    for (let i = idx + 2; i < tokens.length; i++) {
      const tok = tokens[i]!;
      if (tok === "--session") session = tokens[++i] ?? "";
      else if (tok.startsWith("--session=")) session = tok.slice("--session=".length);
      else if (tok === "--title" || tok === "--height") i++;
      else if (tok.startsWith("--title=") || tok.startsWith("--height=")) continue;
      else if (tok === "--new") hasNew = true;
      else if (tok === "--replace") hasReplace = true;
      else if (!tok.startsWith("-") && !file) file = tok;
    }
    shows.push({ file, session, hasNew, hasReplace });
  }
  return { shows, usedUpdateBlock };
}

export function extractBashFileWrites(command: string): Array<{ path: string; content: string }> {
  const out: Array<{ path: string; content: string }> = [];
  const patterns = [
    /cat\s*>\s*['"]?([^\s'"<>]+\.json)['"]?\s*<<-?\s*['"]?([A-Za-z0-9_]+)['"]?\n([\s\S]*?)\n\2(?:\n|$)/g,
    /cat\s*<<-?\s*['"]?([A-Za-z0-9_]+)['"]?\s*>\s*['"]?([^\s'"<>]+\.json)['"]?\n([\s\S]*?)\n\1(?:\n|$)/g,
  ];
  for (let p = 0; p < patterns.length; p++) {
    const re = patterns[p]!;
    for (const m of command.matchAll(re)) {
      const path = p === 0 ? m[1]! : m[2]!;
      const content = m[3]!;
      out.push({ path, content });
    }
  }
  return out;
}

function isPageJson(raw: string): Record<string, unknown> | null {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return null;
    const rec = parsed as Record<string, unknown>;
    if (!Array.isArray(rec.blocks)) return null;
    return rec;
  } catch {
    return null;
  }
}

export function gradeRefreshTrace(traceJsonl: string, opts: RefreshGradeOptions = {}): RefreshGradeResult {
  const files = new Map<string, { content: string; touches: number }>();
  const showCalls: ShowCall[] = [];
  let usedUpdateBlock = false;
  let lastAssistantText = "";

  for (const line of traceJsonl.split("\n")) {
    if (!line.trim()) continue;
    const msg = JSON.parse(line) as { type?: string; message?: { content?: TraceBlock[] } };
    if (msg.type !== "assistant" || !Array.isArray(msg.message?.content)) continue;
    const texts: string[] = [];
    for (const block of msg.message.content) {
      if (block.type === "text") {
        texts.push(block.text);
      } else if (block.type === "tool_use") {
        if (block.name === "Write") {
          const p = basename(String(block.input.file_path ?? ""));
          const content = String(block.input.content ?? "");
          const prev = files.get(p);
          files.set(p, { content, touches: (prev?.touches ?? 0) + 1 });
        } else if (block.name === "Edit") {
          const p = basename(String(block.input.file_path ?? ""));
          const prev = files.get(p);
          if (prev) {
            const oldStr = String(block.input.old_string ?? "");
            const newStr = String(block.input.new_string ?? "");
            const next = block.input.replace_all ? prev.content.replaceAll(oldStr, newStr) : prev.content.replace(oldStr, newStr);
            files.set(p, { content: next, touches: prev.touches + 1 });
          }
        } else if (block.name === "Bash") {
          const cmd = String(block.input.command ?? "");
          for (const w of extractBashFileWrites(cmd)) {
            const key = basename(w.path);
            const prev = files.get(key);
            files.set(key, { content: w.content, touches: (prev?.touches ?? 0) + 1 });
          }
          const parsed = parseCcPresentCommands(cmd);
          showCalls.push(...parsed.shows);
          if (parsed.usedUpdateBlock) usedUpdateBlock = true;
        }
      }
    }
    if (texts.length) lastAssistantText = texts.join("\n").trim();
  }

  const pageEntries = [...files.entries()].filter(([p, entry]) => p.endsWith(".json") || isPageJson(entry.content) !== null);
  const pageFiles = pageEntries.map(([p]) => p);
  const reasons: string[] = [];

  if (pageEntries.length !== 1) {
    reasons.push(`expected 1 page file, found ${pageEntries.length}`);
  } else {
    const [, entry] = pageEntries[0]!;
    if (entry.touches < 2) reasons.push(`page file touched ${entry.touches} time(s), expected >= 2`);
    const doc = isPageJson(entry.content);
    if (!doc) {
      reasons.push("final page file is not valid page JSON");
    } else {
      const validation = validatePageDoc(doc);
      if (!validation.valid) reasons.push(`page schema invalid: ${validation.errors[0] ?? "unknown"}`);
    }
  }

  if (usedUpdateBlock) reasons.push("used cc-present update-block instead of rerunning show");
  if (showCalls.some((c) => c.hasReplace)) reasons.push("passed --replace to cc-present show");

  if (showCalls.length < 2) {
    reasons.push(`expected >= 2 cc-present show calls, found ${showCalls.length}`);
  } else {
    const shownBasenames = new Set(showCalls.map((c) => basename(c.file)));
    if (shownBasenames.size !== 1 || shownBasenames.has("")) {
      reasons.push(`cc-present show targeted different paths: ${[...shownBasenames].join(", ")}`);
    } else if (pageFiles.length === 1 && basename(pageFiles[0]!) !== [...shownBasenames][0]) {
      reasons.push(`cc-present show path (${[...shownBasenames][0]}) did not match written page (${basename(pageFiles[0]!)})`);
    }

    const sessions = showCalls.map((c) => c.session);
    if (sessions.some((s) => !s)) {
      reasons.push("cc-present show omitted --session <page-name>");
    } else {
      const uniqueSessions = new Set(sessions);
      if (uniqueSessions.size !== 1) reasons.push(`--session changed across refreshes: ${[...uniqueSessions].join(", ")}`);
      if (opts.hostSessionId && sessions.some((s) => s === opts.hostSessionId)) {
        reasons.push("used host session id instead of a fixed page name");
      }
      if (sessions.some((s) => s?.includes("$CC_PRESENT_SESSION_ID"))) {
        reasons.push("passed $CC_PRESENT_SESSION_ID instead of a fixed page name");
      }
    }
  }

  if (opts.noTailnet) {
    if (!LOOPBACK_URL_RE.test(lastAssistantText)) reasons.push("no-tailnet fallback reply missing url: link");
    if (!LOCAL_ONLY_RE.test(lastAssistantText)) reasons.push("no-tailnet fallback reply did not say it opens only on this machine");
  } else {
    if (!TAILNET_URL_RE.test(lastAssistantText)) reasons.push("reply missing tailnet: link");
    if (LOOPBACK_URL_RE.test(lastAssistantText)) reasons.push("reply leaked 127.0.0.1 loopback link");
  }

  return { passed: reasons.length === 0, reasons, pageFiles, showCalls, replyText: lastAssistantText };
}
