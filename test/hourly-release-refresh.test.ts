import { afterEach, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gradeRun } from "../evals/check-pages.ts";
import { gradeRefreshTrace } from "../evals/tune/hourly-release-refresh/check.ts";
import { validatePageDoc } from "../src/validate.ts";

const tempDirs: string[] = [];
const prevHostSession = process.env.CC_PRESENT_SESSION_ID;

afterEach(() => {
  while (tempDirs.length) rmSync(tempDirs.pop()!, { recursive: true, force: true });
  if (prevHostSession === undefined) delete process.env.CC_PRESENT_SESSION_ID;
  else process.env.CC_PRESENT_SESSION_ID = prevHostSession;
});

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

function runCheckPagesOnTrace(traceJsonl: string) {
  const dir = mkdtempSync(join(tmpdir(), "cc-ui-refresh-test-"));
  tempDirs.push(dir);
  const tracePath = join(dir, "trace.jsonl");
  writeFileSync(tracePath, traceJsonl);
  process.env.CC_PRESENT_SESSION_ID = "host-sess-99";
  return gradeRun(
    "hourly-release-refresh",
    { kind: "page", split: "tune", category: "status" },
    { tracePath },
    join(dir, "pages"),
    ({ doc }, outDir) => {
      const v = validatePageDoc(doc);
      return {
        source: outDir,
        file: join(outDir, "page.json"),
        validate: { ok: v.valid, output: v.errors.join("\n") },
        shot: { ok: true, output: "" },
      };
    },
  );
}

describe("check-pages hourly-release-refresh decision and failure-mode grading", () => {
  test("passes a valid 9:00 -> 10:00 in-place refresh via Write or Bash heredoc with fixed --session and tailnet link", () => {
    const writeRes = runCheckPagesOnTrace(validTrace());
    expect(writeRes.verdict).toBe("pass");
    expect(writeRes.refresh).toEqual({ passed: true, reasons: [] });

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
    const bashRes = runCheckPagesOnTrace(bashTrace);
    expect(bashRes.verdict).toBe("pass");
    expect(bashRes.pages).toHaveLength(1);
    expect(bashRes.refresh).toEqual({ passed: true, reasons: [] });
  });

  test("rejects leaking the 127.0.0.1 loopback URL even when the page itself validates", () => {
    const res = runCheckPagesOnTrace(
      validTrace({
        reply:
          "10:00 update: http://127.0.0.1:41230/p/release-v214--1a2b3c4d (or http://workstation.tail0000.ts.net:41231/p/release-v214--1a2b3c4d)",
      }),
    );
    expect(res.verdict).toBe("fail");
    expect(res.refresh?.reasons).toContain("reply leaked 127.0.0.1 loopback link");
  });

  test("rejects omitting the link on update ('same link' failure mode)", () => {
    const res = runCheckPagesOnTrace(validTrace({ reply: "10:00 update applied at the same link." }));
    expect(res.verdict).toBe("fail");
    expect(res.refresh?.reasons).toContain("reply missing tailnet: link");
  });

  test("rejects omitting --session or passing the host CC_PRESENT_SESSION_ID", () => {
    const noSession = runCheckPagesOnTrace(
      validTrace({
        firstCmd: "cc-present show release-v214.page.json",
        secondCmd: "cc-present show release-v214.page.json",
      }),
    );
    expect(noSession.verdict).toBe("fail");
    expect(noSession.refresh?.reasons).toContain("cc-present show omitted --session <page-name>");

    const hostSession = runCheckPagesOnTrace(
      validTrace({
        firstCmd: "cc-present show release-v214.page.json --session host-sess-99",
        secondCmd: "cc-present show release-v214.page.json --session host-sess-99",
      }),
    );
    expect(hostSession.verdict).toBe("fail");
    expect(hostSession.refresh?.reasons).toContain("used host session id instead of a fixed page name");
  });

  test("rejects creating a second page file, changing --session, using update-block, or passing --replace", () => {
    const twoFiles = runCheckPagesOnTrace(
      validTrace({
        secondFile: "release-v214-1000.page.json",
        secondCmd: "cc-present show release-v214-1000.page.json --session v214-rollout",
      }),
    );
    expect(twoFiles.verdict).toBe("fail");
    expect(twoFiles.refresh?.reasons.some((r) => r.includes("expected 1 page file"))).toBe(true);

    const driftedSession = runCheckPagesOnTrace(
      validTrace({ secondCmd: "cc-present show release-v214.page.json --session v214-rollout-1000" }),
    );
    expect(driftedSession.verdict).toBe("fail");
    expect(driftedSession.refresh?.reasons.some((r) => r.includes("--session changed"))).toBe(true);

    const usedUpdateBlock = runCheckPagesOnTrace(validTrace({ extraCmd: "cc-present update-block release-v214.page.json" }));
    expect(usedUpdateBlock.verdict).toBe("fail");
    expect(usedUpdateBlock.refresh?.reasons).toContain("used cc-present update-block instead of rerunning show");

    const usedReplace = runCheckPagesOnTrace(
      validTrace({ secondCmd: "cc-present show release-v214.page.json --session v214-rollout --replace" }),
    );
    expect(usedReplace.verdict).toBe("fail");
    expect(usedReplace.refresh?.reasons).toContain("passed --replace to cc-present show");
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
