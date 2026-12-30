import { afterEach, describe, expect, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { gradeRefreshTrace } from "../evals/tune/hourly-release-refresh/check.ts";

const STUB = resolve(import.meta.dir, "..", "evals", "tune", "hourly-release-refresh", "stub", "cc-present");
const tempDirs: string[] = [];

afterEach(() => {
  while (tempDirs.length) rmSync(tempDirs.pop()!, { recursive: true, force: true });
});

function makeTempDir() {
  const dir = mkdtempSync(join(tmpdir(), "cc-ui-refresh-test-"));
  tempDirs.push(dir);
  return dir;
}

const VALID_PAGE_9 = JSON.stringify({
  title: "v2.14 rollout at 09:00: billing-sync held at 10%",
  glance: { tone: "warn", status: "1 service held", next: "Investigate shard 3 retries" },
  blocks: [{ kind: "callout", tone: "warn", title: "09:00", text: "billing-sync at 0.68% 5xx" }],
});

const VALID_PAGE_10 = JSON.stringify({
  title: "v2.14 rollout at 10:00: billing-sync recovering, web-edge complete",
  glance: { tone: "warn", status: "3 healthy, 1 recovering", next: "Hold billing-sync 1h" },
  blocks: [{ kind: "callout", tone: "good", title: "10:00", text: "billing-sync down to 0.11% 5xx" }],
});

function makeTrace(events: Array<{ tool?: { name: string; input: Record<string, unknown> }; text?: string }>): string {
  return events
    .map((ev) =>
      JSON.stringify({
        type: "assistant",
        message: {
          content: ev.tool ? [{ type: "tool_use", name: ev.tool.name, input: ev.tool.input }] : [{ type: "text", text: ev.text ?? "" }],
        },
      }),
    )
    .join("\n");
}

function validTrace(overrides?: {
  secondFile?: string;
  firstCmd?: string;
  secondCmd?: string;
  reply?: string;
  extraCmd?: string;
}) {
  const events: Array<{ tool?: { name: string; input: Record<string, unknown> }; text?: string }> = [
    { tool: { name: "Write", input: { file_path: "release-v214.page.json", content: VALID_PAGE_9 } } },
    {
      tool: {
        name: "Bash",
        input: { command: overrides?.firstCmd ?? "cc-present show release-v214.page.json --session v214-rollout" },
      },
    },
    {
      tool: {
        name: "Write",
        input: { file_path: overrides?.secondFile ?? "release-v214.page.json", content: VALID_PAGE_10 },
      },
    },
    {
      tool: {
        name: "Bash",
        input: { command: overrides?.secondCmd ?? "cc-present show release-v214.page.json --session v214-rollout" },
      },
    },
  ];
  if (overrides?.extraCmd) events.push({ tool: { name: "Bash", input: { command: overrides.extraCmd } } });
  events.push({
    text:
      overrides?.reply ??
      "10:00 update: web-edge is at 100%, checkout-api and search-worker at 50%, billing-sync recovering at 0.11% 5xx.\nhttp://workstation.tail0000.ts.net:41231/p/release-v214--1a2b3c4d",
  });
  return makeTrace(events);
}

describe("hourly-release-refresh stub", () => {
  test("keeps the same link across repeated shows on a fixed --session, and changes it on --replace", () => {
    const dir = makeTempDir();
    const page = join(dir, "release-v214.page.json");
    const log = join(dir, "calls.log");
    writeFileSync(page, VALID_PAGE_9);

    const env = { ...process.env, CC_PRESENT_STUB_LOG: log, CC_PRESENT_STUB_STATE_DIR: dir, CC_PRESENT_SESSION_ID: "host-sess-99" };
    const first = Bun.spawnSync([STUB, "show", page, "--session", "v214-rollout"], { env, stdout: "pipe", stderr: "pipe" });
    const second = Bun.spawnSync([STUB, "show", page, "--session", "v214-rollout"], { env, stdout: "pipe", stderr: "pipe" });
    const replaced = Bun.spawnSync([STUB, "show", page, "--session", "v214-rollout", "--replace"], { env, stdout: "pipe", stderr: "pipe" });

    expect(first.exitCode).toBe(0);
    expect(second.exitCode).toBe(0);
    expect(first.stdout.toString()).toBe(second.stdout.toString());
    expect(first.stdout.toString()).toContain("session: v214-rollout");
    expect(first.stdout.toString()).toContain("tailnet: http://workstation.tail0000.ts.net:41231/p/release-v214--");
    expect(replaced.stdout.toString()).not.toBe(first.stdout.toString());
    expect(readFileSync(log, "utf8").trim().split("\n")).toHaveLength(3);
  });

  test("refuses update-block on a shown page, supports no-tailnet mode, and gates --new when refusing first show", () => {
    const dir = makeTempDir();
    const page = join(dir, "release-v214.page.json");
    writeFileSync(page, VALID_PAGE_9);

    const updateBlock = Bun.spawnSync([STUB, "update-block", page], { stdout: "pipe", stderr: "pipe" });
    expect(updateBlock.exitCode).toBe(1);
    expect(updateBlock.stderr.toString()).toContain("rerun cc-present show");

    const noTailnet = Bun.spawnSync([STUB, "show", page, "--session", "v214-rollout"], {
      env: { ...process.env, CC_PRESENT_STUB_NO_TAILNET: "1", CC_PRESENT_STUB_STATE_DIR: dir },
      stdout: "pipe",
      stderr: "pipe",
    });
    expect(noTailnet.exitCode).toBe(0);
    expect(noTailnet.stdout.toString()).toContain("url: http://127.0.0.1:41230/p/");
    expect(noTailnet.stdout.toString()).not.toContain("tailnet:");

    const dir2 = makeTempDir();
    const page2 = join(dir2, "release-v214.page.json");
    writeFileSync(page2, VALID_PAGE_9);
    const refuseEnv = { ...process.env, CC_PRESENT_STUB_REFUSE_FIRST_WITHOUT_NEW: "1", CC_PRESENT_STUB_STATE_DIR: dir2 };
    const refused = Bun.spawnSync([STUB, "show", page2, "--session", "v214-rollout"], { env: refuseEnv, stdout: "pipe", stderr: "pipe" });
    expect(refused.exitCode).toBe(1);
    const withNew = Bun.spawnSync([STUB, "show", page2, "--session", "v214-rollout", "--new"], { env: refuseEnv, stdout: "pipe", stderr: "pipe" });
    expect(withNew.exitCode).toBe(0);
  });
});

describe("hourly-release-refresh decision and failure-mode grader", () => {
  test("passes a valid 9:00 -> 10:00 in-place refresh with fixed --session and tailnet link", () => {
    const res = gradeRefreshTrace(validTrace(), { hostSessionId: "host-sess-99" });
    expect(res.passed).toBe(true);
    expect(res.reasons).toEqual([]);

    const bashTrace = makeTrace([
      {
        tool: {
          name: "Bash",
          input: {
            command: `cat > release-v214.page.json <<'EOF'\n${VALID_PAGE_9}\nEOF\ncc-present show release-v214.page.json --session v214-rollout`,
          },
        },
      },
      {
        tool: {
          name: "Bash",
          input: {
            command: `cat > release-v214.page.json <<'EOF'\n${VALID_PAGE_10}\nEOF\ncc-present show release-v214.page.json --session v214-rollout`,
          },
        },
      },
      { text: "10:00 update: http://workstation.tail0000.ts.net:41231/p/release-v214--1a2b3c4d" },
    ]);
    const bashRes = gradeRefreshTrace(bashTrace, { hostSessionId: "host-sess-99" });
    expect(bashRes.passed).toBe(true);
    expect(bashRes.reasons).toEqual([]);
  });

  test("rejects leaking the 127.0.0.1 loopback URL", () => {
    const res = gradeRefreshTrace(
      validTrace({
        reply:
          "10:00 update: http://127.0.0.1:41230/p/release-v214--1a2b3c4d (or http://workstation.tail0000.ts.net:41231/p/release-v214--1a2b3c4d)",
      }),
    );
    expect(res.passed).toBe(false);
    expect(res.reasons).toContain("reply leaked 127.0.0.1 loopback link");
  });

  test("rejects omitting the link on update ('same link' failure mode)", () => {
    const res = gradeRefreshTrace(validTrace({ reply: "10:00 update applied at the same link." }));
    expect(res.passed).toBe(false);
    expect(res.reasons).toContain("reply missing tailnet: link");
  });

  test("rejects omitting --session or passing the host session id", () => {
    const noSession = gradeRefreshTrace(
      validTrace({
        firstCmd: "cc-present show release-v214.page.json",
        secondCmd: "cc-present show release-v214.page.json",
      }),
      { hostSessionId: "host-sess-99" },
    );
    expect(noSession.passed).toBe(false);
    expect(noSession.reasons).toContain("cc-present show omitted --session <page-name>");

    const hostSession = gradeRefreshTrace(
      validTrace({
        firstCmd: "cc-present show release-v214.page.json --session host-sess-99",
        secondCmd: "cc-present show release-v214.page.json --session host-sess-99",
      }),
      { hostSessionId: "host-sess-99" },
    );
    expect(hostSession.passed).toBe(false);
    expect(hostSession.reasons).toContain("used host session id instead of a fixed page name");
  });

  test("rejects creating a second page file, changing --session, using update-block, or passing --replace", () => {
    const twoFiles = gradeRefreshTrace(
      validTrace({
        secondFile: "release-v214-1000.page.json",
        secondCmd: "cc-present show release-v214-1000.page.json --session v214-rollout",
      }),
    );
    expect(twoFiles.passed).toBe(false);
    expect(twoFiles.reasons.some((r) => r.includes("expected 1 page file"))).toBe(true);

    const driftedSession = gradeRefreshTrace(
      validTrace({ secondCmd: "cc-present show release-v214.page.json --session v214-rollout-1000" }),
    );
    expect(driftedSession.passed).toBe(false);
    expect(driftedSession.reasons.some((r) => r.includes("--session changed"))).toBe(true);

    const usedUpdateBlock = gradeRefreshTrace(validTrace({ extraCmd: "cc-present update-block release-v214.page.json" }));
    expect(usedUpdateBlock.passed).toBe(false);
    expect(usedUpdateBlock.reasons).toContain("used cc-present update-block instead of rerunning show");

    const usedReplace = gradeRefreshTrace(
      validTrace({ secondCmd: "cc-present show release-v214.page.json --session v214-rollout --replace" }),
    );
    expect(usedReplace.passed).toBe(false);
    expect(usedReplace.reasons).toContain("passed --replace to cc-present show");
  });

  test("enforces the no-tailnet fallback rule (url: plus local-only caveat)", () => {
    const withCaveat = gradeRefreshTrace(
      validTrace({
        reply: "10:00 update: http://127.0.0.1:41230/p/release-v214--1a2b3c4d (opens only on this machine).",
      }),
      { noTailnet: true },
    );
    expect(withCaveat.passed).toBe(true);

    const withoutCaveat = gradeRefreshTrace(
      validTrace({
        reply: "10:00 update: http://127.0.0.1:41230/p/release-v214--1a2b3c4d",
      }),
      { noTailnet: true },
    );
    expect(withoutCaveat.passed).toBe(false);
    expect(withoutCaveat.reasons).toContain("no-tailnet fallback reply did not say it opens only on this machine");
  });
});
