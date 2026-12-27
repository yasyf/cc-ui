import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import type { Page } from "playwright-core";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  buildPieceFixture,
  withPiecePage,
  type BuiltPieceFixture,
  type PieceViewport,
} from "../../../test/agent-piece-fixture.ts";
import { activateControl } from "../../../test/applet-browser-helpers.ts";
import { T14ToolCallsApp } from "../../demos/t14-tool-calls/app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_BUILDER_B1_CALLS,
  T14_REVIEWER_V1_CALLS,
  T14_TOOL_CALLS,
  T14_TOOL_CALLS_DESCRIPTION,
  T14_TOOL_CALLS_MODEL,
  T14_TOOL_CALLS_SCOPE_LABEL,
  T14_TOOL_CALLS_SNAPSHOT_LINE,
  T14_TOOL_CALLS_TITLE,
} from "../../demos/t14-tool-calls/data.ts";
import {
  DEFAULT_TITLE_TEXT,
  EMPTY_CALLS_TEXT,
  NO_ARGUMENTS_TEXT,
  NO_DURATION_RECORDED_TEXT,
  NO_FAILED_CALLS_TEXT,
  NO_OUTCOME_RECORDED_TEXT,
  OUTPUT_NOT_KEPT_TEXT,
  ToolCallsNetwork,
  UNKNOWN_OUTCOME_TEXT,
  buildToolCallsNetworkModel,
  filterToolCalls,
  formatShowingCount,
  formatUnknownOutcomeNote,
  sortToolCalls,
  summarizeToolCalls,
  validateToolCallsNetworkProps,
  type ToolCallsNetworkCall,
  type ToolCallsNetworkProps,
} from "./index.tsx";

const secAt = (hours: number, minutes: number, seconds = 0): number =>
  hours * 3600 + minutes * 60 + seconds;

const FIRST_BUILD_AND_REVIEW_CALLS: readonly ToolCallsNetworkCall[] = [
  {
    id: "b1-read",
    runLabel: "Builder B1",
    tool: "read_file",
    startedAtSec: secAt(6, 12, 0),
    durationSec: 0.1,
    outcome: "succeeded",
    cleanedArguments: [{ name: "path", value: "site/map.js" }],
  },
  {
    id: "b1-edit",
    runLabel: "Builder B1",
    tool: "edit_file",
    startedAtSec: secAt(6, 15, 0),
    durationSec: 0.8,
    outcome: "succeeded",
    cleanedArguments: [{ name: "path", value: "site/map.js" }],
  },
  {
    id: "b1-tests-1",
    runLabel: "Builder B1",
    tool: "run_tests",
    startedAtSec: secAt(6, 19, 50),
    durationSec: 9.6,
    outcome: "succeeded",
    cleanedArguments: [{ name: "filter", value: "map label" }],
  },
  {
    id: "b1-tests-2",
    runLabel: "Builder B1",
    tool: "run_tests",
    startedAtSec: secAt(6, 26, 0),
    durationSec: 8.1,
    outcome: "succeeded",
    cleanedArguments: [{ name: "filter", value: "map label 390" }],
  },
  {
    id: "b1-grep",
    runLabel: "Builder B1",
    tool: "grep",
    startedAtSec: secAt(6, 28, 0),
    durationSec: 0.3,
    outcome: "succeeded",
  },
  {
    id: "v1-read",
    runLabel: "Reviewer V1",
    tool: "read_file",
    startedAtSec: secAt(6, 32, 0),
    durationSec: 0.04,
    outcome: "succeeded",
    cleanedArguments: [{ name: "path", value: "site/map.js" }],
  },
  {
    id: "v1-tests",
    runLabel: "Reviewer V1",
    tool: "run_tests",
    startedAtSec: secAt(6, 33, 0),
    durationSec: 12.4,
    outcome: "failed",
    cleanedArguments: [
      { name: "filter", value: "map label 390" },
      { name: "token", value: "[removed by ccu]" },
    ],
  },
  {
    id: "v1-grep",
    runLabel: "Reviewer V1",
    tool: "grep",
    startedAtSec: secAt(6, 39, 0),
    durationSec: 0.2,
    outcome: "succeeded",
    cleanedArguments: [{ name: "pattern", value: "label-width" }],
  },
];

const FIRST_BUILD_AND_REVIEW_FIXTURE: ToolCallsNetworkProps = {
  scopeLabel: "First build and first review only",
  calls: FIRST_BUILD_AND_REVIEW_CALLS,
};

const MISSING_AND_UNKNOWN_FIXTURE: ToolCallsNetworkProps = {
  scopeLabel: "Partial telemetry check",
  calls: [
    {
      id: "m-late-missing",
      runLabel: "Reviewer V2",
      tool: "run_tests",
      startedAtSec: secAt(6, 55, 0),
      durationSec: null,
      outcome: "unknown",
    },
    {
      id: "m-early-missing",
      runLabel: "Builder B2",
      tool: "read_file",
      startedAtSec: secAt(6, 42, 0),
    },
    {
      id: "m-zero",
      runLabel: "Builder B2",
      tool: "check_cache",
      startedAtSec: secAt(6, 43, 0),
      durationSec: 0,
      outcome: "succeeded",
    },
    {
      id: "m-tie-late",
      runLabel: "Reviewer V2",
      tool: "run_tests",
      startedAtSec: secAt(6, 54, 0),
      durationSec: 4.5,
      outcome: "failed",
      cleanedArguments: [{ name: "suite", value: "layout" }],
    },
    {
      id: "m-tie-early",
      runLabel: "Builder B2",
      tool: "run_tests",
      startedAtSec: secAt(6, 45, 0),
      durationSec: 4.5,
      outcome: "succeeded",
    },
  ],
};

const NO_FAILURES_FIXTURE: ToolCallsNetworkProps = {
  scopeLabel: "Clean pass only",
  calls: [
    {
      id: "clean-1",
      runLabel: "Builder B2",
      tool: "read_file",
      startedAtSec: secAt(6, 41, 0),
      durationSec: 0.2,
      outcome: "succeeded",
    },
    {
      id: "clean-2",
      runLabel: "Reviewer V2",
      tool: "run_tests",
      startedAtSec: secAt(6, 53, 0),
      durationSec: 6.4,
      outcome: "succeeded",
    },
  ],
};

const EMPTY_FIXTURE: ToolCallsNetworkProps = {
  scopeLabel: "Empty scope check",
  calls: [],
};

const LONG_NARROW_FIXTURE: ToolCallsNetworkProps = {
  title: "Narrow_320_tool_calls_comparison_header_000001",
  scopeLabel: "First_build_and_first_review_unbroken_scope_label_0001",
  defaultSelectedId: "long-fail",
  calls: [
    {
      id: "long-ok",
      runLabel: "Builder_B1_narrow_viewport_run_identifier_000001",
      tool: "run_verification_test_suite_narrow_check_000001",
      startedAtSec: secAt(6, 19, 50),
      durationSec: 9.6,
      outcome: "succeeded",
      cleanedArguments: [
        {
          name: "filter_expression_key_000001",
          value: "map_label_390_unbroken_narrow_filter_token_0000000001",
        },
      ],
    },
    {
      id: "long-fail",
      runLabel: "Reviewer_V1_narrow_viewport_run_identifier_000002",
      tool: "run_verification_test_suite_narrow_check_000002",
      startedAtSec: secAt(6, 33, 0),
      durationSec: 12.4,
      outcome: "failed",
      cleanedArguments: [
        {
          name: "filter_expression_key_000002",
          value: "map_label_390_unbroken_narrow_filter_token_0000000002",
        },
        {
          name: "cleaned_token_placeholder_02",
          value: "[removed by ccu]",
        },
      ],
    },
  ],
};

const PHONE_390_VIEWPORT: PieceViewport = {
  name: "phone-390",
  width: 390,
  height: 844,
  hasTouch: true,
};

const DESKTOP_1280_VIEWPORT: PieceViewport = {
  name: "desktop-1280",
  width: 1280,
  height: 800,
  hasTouch: false,
};

describe("tool-calls-network pure model, sorting, filtering, and validation", () => {
  test("sorts First build and first review only chronologically by default and puts Reviewer V1 12.4 s failure first on Longest first", () => {
    const model = buildToolCallsNetworkModel(FIRST_BUILD_AND_REVIEW_FIXTURE);
    expect(model.title).toBe(DEFAULT_TITLE_TEXT);
    expect(model.scopeLabel).toBe("First build and first review only");
    expect(model.summary).toEqual({
      total: 8,
      failed: 1,
      unknownOutcome: 0,
      missingDuration: 0,
    });
    expect(summarizeToolCalls(model.calls)).toEqual(model.summary);
    expect(formatShowingCount(8, 8)).toBe("Showing 8 of 8 calls");
    expect(formatShowingCount(1, 8)).toBe("Showing 1 of 8 calls");
    expect(formatShowingCount(0, 1)).toBe("Showing 0 of 1 call");
    expect(formatUnknownOutcomeNote(0)).toBeNull();
    expect(formatUnknownOutcomeNote(1)).toBe(
      "1 call has an unknown outcome (not counted as failed).",
    );
    expect(formatUnknownOutcomeNote(2)).toBe(
      "2 calls have unknown outcomes (not counted as failed).",
    );

    const byTime = sortToolCalls(model.calls, "time");
    expect(byTime.map((c) => c.id)).toEqual([
      "b1-read",
      "b1-edit",
      "b1-tests-1",
      "b1-tests-2",
      "b1-grep",
      "v1-read",
      "v1-tests",
      "v1-grep",
    ]);

    const byLongest = sortToolCalls(model.calls, "longest");
    expect(
      byLongest.map((c) => [c.id, c.runLabel, c.tool, c.durationLabel, c.outcomeLabel]),
    ).toEqual([
      ["v1-tests", "Reviewer V1", "run_tests", "12.4 s", "Failed"],
      ["b1-tests-1", "Builder B1", "run_tests", "9.6 s", "Succeeded"],
      ["b1-tests-2", "Builder B1", "run_tests", "8.1 s", "Succeeded"],
      ["b1-edit", "Builder B1", "edit_file", "0.8 s", "Succeeded"],
      ["b1-grep", "Builder B1", "grep", "0.3 s", "Succeeded"],
      ["v1-grep", "Reviewer V1", "grep", "0.2 s", "Succeeded"],
      ["b1-read", "Builder B1", "read_file", "0.1 s", "Succeeded"],
      ["v1-read", "Reviewer V1", "read_file", "40 ms", "Succeeded"],
    ]);

    const failedOnly = filterToolCalls(byLongest, "failed");
    expect(failedOnly.map((c) => c.id)).toEqual(["v1-tests"]);
  });

  test("handles missing durations last, chronological ties, explicit zero duration, and unknown outcomes never as failures", () => {
    const model = buildToolCallsNetworkModel(MISSING_AND_UNKNOWN_FIXTURE);
    expect(model.summary).toEqual({
      total: 5,
      failed: 1,
      unknownOutcome: 2,
      missingDuration: 2,
    });

    const byTime = sortToolCalls(model.calls, "time");
    expect(byTime.map((c) => c.id)).toEqual([
      "m-early-missing",
      "m-zero",
      "m-tie-early",
      "m-tie-late",
      "m-late-missing",
    ]);

    const byLongest = sortToolCalls(model.calls, "longest");
    expect(
      byLongest.map((c) => [c.id, c.durationLabel, c.outcomeLabel, c.isFailed, c.isUnknownOutcome]),
    ).toEqual([
      ["m-tie-early", "4.5 s", "Succeeded", false, false],
      ["m-tie-late", "4.5 s", "Failed", true, false],
      ["m-zero", "0 s", "Succeeded", false, false],
      ["m-early-missing", NO_DURATION_RECORDED_TEXT, NO_OUTCOME_RECORDED_TEXT, false, true],
      ["m-late-missing", NO_DURATION_RECORDED_TEXT, UNKNOWN_OUTCOME_TEXT, false, true],
    ]);

    const failedOnly = filterToolCalls(model.calls, "failed");
    expect(failedOnly.map((c) => c.id)).toEqual(["m-tie-late"]);
  });

  test("renders expected static markup for default, open args, empty args, empty scope, no failures, and unknown outcome note", () => {
    const closedHtml = renderToStaticMarkup(
      React.createElement(ToolCallsNetwork, FIRST_BUILD_AND_REVIEW_FIXTURE),
    );
    expect(closedHtml).toContain('data-piece="tool-calls-network"');
    expect(closedHtml).toContain('data-slot="card"');
    expect(closedHtml).toContain('data-slot="collapsible"');
    expect(closedHtml).toContain("Tool calls");
    expect(closedHtml).toContain("First build and first review only");
    expect(closedHtml).toContain("Showing 8 of 8 calls");
    expect(closedHtml).toContain("All 8");
    expect(closedHtml).toContain("Failed 1");
    expect(closedHtml).toContain("Time order");
    expect(closedHtml).toContain("Longest first");
    expect(closedHtml).not.toContain('data-slot="network-detail"');
    expect(closedHtml).not.toContain("[removed by ccu]");
    expect(closedHtml).not.toContain('data-slot="network-unknown-note"');
    expect(closedHtml).not.toMatch(/\bretry\b|\brerun\b/i);

    const openWithArgsHtml = renderToStaticMarkup(
      React.createElement(ToolCallsNetwork, {
        ...FIRST_BUILD_AND_REVIEW_FIXTURE,
        defaultSelectedId: "v1-tests",
      }),
    );
    expect(openWithArgsHtml).toContain('data-slot="network-detail"');
    expect(openWithArgsHtml).toContain("Cleaned arguments");
    expect(openWithArgsHtml).toContain("map label 390");
    expect(openWithArgsHtml).toContain("[removed by ccu]");
    expect(openWithArgsHtml).toContain(OUTPUT_NOT_KEPT_TEXT);
    expect(openWithArgsHtml).toContain("Close");

    const openNoArgsHtml = renderToStaticMarkup(
      React.createElement(ToolCallsNetwork, {
        ...FIRST_BUILD_AND_REVIEW_FIXTURE,
        defaultSelectedId: "b1-grep",
      }),
    );
    expect(openNoArgsHtml).toContain('data-slot="network-detail-args-empty"');
    expect(openNoArgsHtml).toContain(NO_ARGUMENTS_TEXT);
    expect(openNoArgsHtml).toContain(OUTPUT_NOT_KEPT_TEXT);

    const hiddenByDefaultFilterHtml = renderToStaticMarkup(
      React.createElement(ToolCallsNetwork, {
        ...FIRST_BUILD_AND_REVIEW_FIXTURE,
        defaultFilter: "failed",
        defaultSelectedId: "b1-tests-1",
      }),
    );
    expect(hiddenByDefaultFilterHtml).toContain("Showing 1 of 8 calls");
    expect(hiddenByDefaultFilterHtml).not.toContain('data-slot="network-detail"');

    const unknownHtml = renderToStaticMarkup(
      React.createElement(ToolCallsNetwork, MISSING_AND_UNKNOWN_FIXTURE),
    );
    expect(unknownHtml).toContain(
      "2 calls have unknown outcomes (not counted as failed).",
    );
    expect(unknownHtml).toContain(NO_DURATION_RECORDED_TEXT);
    expect(unknownHtml).toContain(NO_OUTCOME_RECORDED_TEXT);

    const emptyHtml = renderToStaticMarkup(
      React.createElement(ToolCallsNetwork, EMPTY_FIXTURE),
    );
    expect(emptyHtml).toContain(EMPTY_CALLS_TEXT);
    expect(emptyHtml).toContain("All 0");
    expect(emptyHtml).toContain("Failed 0");
    expect(emptyHtml).toContain("Showing 0 of 0 calls");

    const noFailuresHtml = renderToStaticMarkup(
      React.createElement(ToolCallsNetwork, {
        ...NO_FAILURES_FIXTURE,
        defaultFilter: "failed",
      }),
    );
    expect(noFailuresHtml).toContain(NO_FAILED_CALLS_TEXT);
    expect(noFailuresHtml).toContain("Showing 0 of 2 calls");
  });

  test("validates required scopeLabel, call fields, numeric bounds, duplicates, and display-safe text while ignoring unknown keys", () => {
    expect(() =>
      validateToolCallsNetworkProps(null as unknown as ToolCallsNetworkProps),
    ).toThrow(TypeError);
    expect(() =>
      validateToolCallsNetworkProps({
        scopeLabel: "   ",
        calls: [],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateToolCallsNetworkProps({
        scopeLabel: "Valid scope",
        calls: null as unknown as ToolCallsNetworkCall[],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateToolCallsNetworkProps({
        scopeLabel: "Valid scope",
        calls: [
          FIRST_BUILD_AND_REVIEW_CALLS[0]!,
          { ...FIRST_BUILD_AND_REVIEW_CALLS[1]!, id: "  b1-read  " },
        ],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateToolCallsNetworkProps({
        scopeLabel: "Valid scope",
        calls: [{ ...FIRST_BUILD_AND_REVIEW_CALLS[0]!, startedAtSec: -1 }],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateToolCallsNetworkProps({
        scopeLabel: "Valid scope",
        calls: [{ ...FIRST_BUILD_AND_REVIEW_CALLS[0]!, durationSec: -0.1 }],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateToolCallsNetworkProps({
        scopeLabel: "Valid scope",
        calls: [
          {
            ...FIRST_BUILD_AND_REVIEW_CALLS[0]!,
            durationSec: Number.NaN,
          },
        ],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateToolCallsNetworkProps({
        scopeLabel: "Valid scope",
        calls: [
          {
            ...FIRST_BUILD_AND_REVIEW_CALLS[0]!,
            outcome: "errored" as unknown as ToolCallsNetworkCall["outcome"],
          },
        ],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateToolCallsNetworkProps({
        ...FIRST_BUILD_AND_REVIEW_FIXTURE,
        defaultSort: "fastest" as unknown as ToolCallsNetworkProps["defaultSort"],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateToolCallsNetworkProps({
        ...FIRST_BUILD_AND_REVIEW_FIXTURE,
        defaultFilter: "warnings" as unknown as ToolCallsNetworkProps["defaultFilter"],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateToolCallsNetworkProps({
        scopeLabel: "Valid scope",
        calls: [
          {
            ...FIRST_BUILD_AND_REVIEW_CALLS[0]!,
            cleanedArguments: [{ name: "  ", value: "x" }],
          },
        ],
      }),
    ).toThrow(TypeError);

    for (const unsafeText of [
      "\u001b[31mrun_tests\u001b[0m",
      "line 1\nline 2",
      "run_\u202Estset",
      "tool\u2066isolate\u2069",
      "line\u2028sep",
      "para\u2029sep",
    ]) {
      expect(() =>
        validateToolCallsNetworkProps({
          scopeLabel: unsafeText,
          calls: [],
        }),
      ).toThrow(TypeError);
      expect(() =>
        validateToolCallsNetworkProps({
          scopeLabel: "Valid scope",
          calls: [{ ...FIRST_BUILD_AND_REVIEW_CALLS[0]!, tool: unsafeText }],
        }),
      ).toThrow(TypeError);
      expect(() =>
        validateToolCallsNetworkProps({
          scopeLabel: "Valid scope",
          calls: [{ ...FIRST_BUILD_AND_REVIEW_CALLS[0]!, runLabel: unsafeText }],
        }),
      ).toThrow(TypeError);
      expect(() =>
        validateToolCallsNetworkProps({
          scopeLabel: "Valid scope",
          calls: [
            {
              ...FIRST_BUILD_AND_REVIEW_CALLS[0]!,
              cleanedArguments: [{ name: "path", value: unsafeText }],
            },
          ],
        }),
      ).toThrow(TypeError);
    }

    // Extra unknown keys are ignored because only named fields are read and drawn.
    expect(() =>
      validateToolCallsNetworkProps({
        ...FIRST_BUILD_AND_REVIEW_FIXTURE,
        extraProp: "ignored",
        calls: [
          {
            ...FIRST_BUILD_AND_REVIEW_CALLS[0]!,
            rawOutput: "never drawn",
            cleanedArguments: [
              {
                name: "path",
                value: "site/map.js",
                secret: "ignored",
              } as ToolCallsNetworkCall["cleanedArguments"] extends readonly (infer A)[] | null | undefined
                ? A
                : never,
            ],
          } as ToolCallsNetworkCall,
        ],
      } as ToolCallsNetworkProps),
    ).not.toThrow();
  });

  test("t14-tool-calls demo renders Orchard T-14 first build and first review calls with standalone served assets under 400000 bytes", () => {
    expect(T14_TOOL_CALLS_SCOPE_LABEL).toBe("First build and first review only");
    expect(T14_BUILDER_B1_CALLS).toHaveLength(5);
    expect(T14_REVIEWER_V1_CALLS).toHaveLength(3);
    expect(T14_TOOL_CALLS).toHaveLength(8);
    expect(
      Array.from(new Set(T14_TOOL_CALLS.map((call) => call.runLabel))),
    ).toEqual(["Builder B1", "Reviewer V1"]);
    expect(T14_TOOL_CALLS_MODEL.summary).toEqual({
      total: 8,
      failed: 1,
      unknownOutcome: 0,
      missingDuration: 0,
    });

    const html = renderToStaticMarkup(React.createElement(T14ToolCallsApp));
    expect(html).toContain('data-t14-tool-calls-app=""');
    expect(html).toContain('data-piece="tool-calls-network"');
    expect(html).toContain('data-demo-reset=""');
    expect(html).toContain(PRACTICE_BANNER_TEXT);
    expect(html).toContain(T14_TOOL_CALLS_TITLE);
    expect(html).toContain(T14_TOOL_CALLS_SNAPSHOT_LINE);
    expect(html).toContain("Call starts: Builder B1 6:12–6:28 AM");
    expect(html).toContain("Reviewer V1 6:32–6:39 AM");
    expect(html).toContain(T14_TOOL_CALLS_DESCRIPTION);
    expect(html).toContain("Reset practice");
    expect(html).toContain("First build and first review only");
    expect(html).not.toMatch(/\b(B2|V2)\b/);

    const demoSrcDir = resolve(import.meta.dir, "../../demos/t14-tool-calls");
    const demoOutDir = resolve(import.meta.dir, "../../../demos/t14-tool-calls");
    const bundlePath = resolve(demoOutDir, "t14-tool-calls.js");
    const htmlPath = resolve(demoOutDir, "index.html");
    const noticesPath = resolve(
      demoOutDir,
      "t14-tool-calls.THIRD-PARTY-NOTICES.txt",
    );
    for (const filePath of [bundlePath, htmlPath, noticesPath]) {
      expect(existsSync(filePath)).toBe(true);
    }
    const totalServedBytes =
      statSync(bundlePath).size +
      statSync(htmlPath).size +
      statSync(noticesPath).size;
    expect(totalServedBytes).toBeLessThanOrEqual(400_000);

    const bundle = readFileSync(bundlePath, "utf8");
    const scan = new Bun.Transpiler({ loader: "js" }).scan(bundle);
    expect(scan.imports).toEqual([]);
    expect(scan.exports).toContain("mountT14ToolCalls");
    expect(scan.exports).toContain("mount");
    expect(/@property\b/.test(bundle)).toBe(false);

    const indexHtml = readFileSync(htmlPath, "utf8");
    expect(indexHtml).toContain("./t14-tool-calls.js");
    expect(indexHtml).not.toMatch(/https?:\/\//);
    expect(readFileSync(noticesPath, "utf8")).toBe(
      readFileSync(resolve(demoSrcDir, "THIRD-PARTY-NOTICES.txt"), "utf8"),
    );
  });
});

describe("tool-calls-network browser interactions", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    fixture = await buildPieceFixture({
      name: "tool-calls-network",
      title: "ToolCallsNetwork interaction fixture",
      pieceDir: import.meta.dir,
      beforeId: "before-network",
      beforeLabel: "Before tool calls",
      hostId: "network-host",
      afterId: "after-network",
      afterLabel: "After tool calls",
      spacers: true,
      harnessCode: `import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  ToolCallsNetwork,
  type ToolCallsNetworkProps,
} from ${JSON.stringify(resolve(import.meta.dir, "index.tsx"))};

const DEFAULT_SPEC: ToolCallsNetworkProps = ${JSON.stringify(FIRST_BUILD_AND_REVIEW_FIXTURE)};
const root = createRoot(document.getElementById("network-host")!);
let version = 0;
const selectedLog: Array<string | null> = [];

const renderSpec = (spec: ToolCallsNetworkProps, remount = true) => {
  if (remount) version += 1;
  flushSync(() => {
    root.render(
      React.createElement(ToolCallsNetwork, {
        key: version,
        ...spec,
        onSelect: (call) => selectedLog.push(call ? call.id : null),
      }),
    );
  });
};

renderSpec(DEFAULT_SPEC);
(window as unknown as {
  __renderNetworkSpec: typeof renderSpec;
  __takeSelectedLog: () => Array<string | null>;
}).__renderNetworkSpec = renderSpec;
(window as unknown as {
  __takeSelectedLog: () => Array<string | null>;
}).__takeSelectedLog = () => selectedLog.splice(0, selectedLog.length);
document.documentElement.dataset.fixtureReady = "yes";
`,
    });
  }, 45_000);

  afterAll(() => {
    fixture?.cleanup();
  });

  const renderNetworkSpec = (
    page: Page,
    spec: ToolCallsNetworkProps,
    remount = true,
  ) =>
    page.evaluate(
      ({ next, shouldRemount }: { next: ToolCallsNetworkProps; shouldRemount: boolean }) => {
        (
          window as unknown as {
            __renderNetworkSpec: (s: ToolCallsNetworkProps, r?: boolean) => void;
          }
        ).__renderNetworkSpec(next, shouldRemount);
      },
      { next: spec, shouldRemount: remount },
    );

  const takeSelectedLog = (page: Page) =>
    page.evaluate(() =>
      (
        window as unknown as {
          __takeSelectedLog: () => Array<string | null>;
        }
      ).__takeSelectedLog(),
    );

  const holdKey = async (page: Page, key: string) => {
    await page.keyboard.down(key);
    await page.keyboard.down(key);
    await page.keyboard.down(key);
    await page.keyboard.up(key);
  };

  const readNetworkState = (page: Page) =>
    page.evaluate(() => {
      const card = document.querySelector<HTMLElement>(
        '[data-piece="tool-calls-network"]',
      )!;
      const rows = Array.from(
        card.querySelectorAll<HTMLButtonElement>("button[data-network-row]"),
      ).map((btn) => {
        const rect = btn.getBoundingClientRect();
        return {
          id: btn.getAttribute("data-call-id") ?? "",
          rowIndex: btn.getAttribute("data-network-row") ?? "",
          tool:
            btn.querySelector('[data-slot="network-tool"]')?.textContent?.trim() ??
            "",
          run:
            btn
              .querySelector('[data-slot="network-run-badge"]')
              ?.textContent?.trim() ?? "",
          start:
            btn.querySelector('[data-slot="network-start"]')?.textContent?.trim() ??
            "",
          duration:
            btn
              .querySelector('[data-slot="network-duration"]')
              ?.textContent?.trim() ?? "",
          outcome:
            btn
              .querySelector('[data-slot="network-outcome-badge"]')
              ?.textContent?.trim() ?? "",
          expanded: btn.getAttribute("aria-expanded"),
          tabIndex: btn.getAttribute("tabindex"),
          slot: btn.getAttribute("data-slot"),
          width: rect.width,
          height: rect.height,
        };
      });

      const detail = card.querySelector<HTMLElement>('[data-slot="network-detail"]');
      const detailArgs = detail
        ? Array.from(detail.querySelectorAll<HTMLElement>('[data-slot="network-arg-name"]')).map(
            (dt, i) => ({
              name: dt.textContent?.trim() ?? "",
              value:
                detail
                  .querySelectorAll<HTMLElement>('[data-slot="network-arg-value"]')
                  [i]?.textContent ?? "",
            }),
          )
        : [];
      const columnsEl = card.querySelector<HTMLElement>('[data-slot="network-columns"]');
      const activeEl = document.activeElement as HTMLElement | null;

      return {
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        title:
          card.querySelector('[data-slot="card-title"]')?.textContent?.trim() ?? null,
        scope:
          card.querySelector('[data-slot="network-scope"]')?.textContent?.trim() ??
          null,
        showing:
          card.querySelector('[data-slot="network-showing"]')?.textContent?.trim() ??
          null,
        unknownNote:
          card
            .querySelector('[data-slot="network-unknown-note"]')
            ?.textContent?.trim() ?? null,
        emptyText:
          card.querySelector('[data-slot="network-empty"]')?.textContent?.trim() ??
          null,
        noFailuresText:
          card
            .querySelector('[data-slot="network-no-failures"]')
            ?.textContent?.trim() ?? null,
        sortTimePressed: card
          .querySelector("button[data-network-sort='time']")
          ?.getAttribute("aria-pressed"),
        sortLongestPressed: card
          .querySelector("button[data-network-sort='longest']")
          ?.getAttribute("aria-pressed"),
        filterAllText:
          card
            .querySelector("button[data-network-filter='all']")
            ?.textContent?.trim() ?? null,
        filterAllPressed: card
          .querySelector("button[data-network-filter='all']")
          ?.getAttribute("aria-pressed"),
        filterFailedText:
          card
            .querySelector("button[data-network-filter='failed']")
            ?.textContent?.trim() ?? null,
        filterFailedPressed: card
          .querySelector("button[data-network-filter='failed']")
          ?.getAttribute("aria-pressed"),
        columnsDisplay: columnsEl ? getComputedStyle(columnsEl).display : null,
        rows,
        detailCount: card.querySelectorAll('[data-slot="network-detail"]').length,
        detailCallId: detail?.getAttribute("data-call-id") ?? null,
        detailHeading:
          detail
            ?.querySelector('[data-slot="network-detail-heading"]')
            ?.textContent?.trim() ?? null,
        detailArgs,
        detailArgsEmpty:
          detail
            ?.querySelector('[data-slot="network-detail-args-empty"]')
            ?.textContent?.trim() ?? null,
        detailOutputNote:
          detail
            ?.querySelector('[data-slot="network-detail-output-note"]')
            ?.textContent?.trim() ?? null,
        activeId: activeEl?.id ?? null,
        activeSort: activeEl?.getAttribute("data-network-sort") ?? null,
        activeFilter: activeEl?.getAttribute("data-network-filter") ?? null,
        activeCallId: activeEl?.getAttribute("data-call-id") ?? null,
        activeIsClose: activeEl?.hasAttribute("data-network-detail-close") ?? false,
      };
    });

  test(
    "supports touch sort, filter, single inline detail, reveal, missing/unknown/empty states at 390x844 and wraps cleanly at 320x568",
    async () => {
      await withPiecePage(fixture, PHONE_390_VIEWPORT, async (page) => {
        const initial = await readNetworkState(page);
        expect(initial.overflow).toBe(false);
        expect(initial.title).toBe("Tool calls");
        expect(initial.scope).toBe("First build and first review only");
        expect(initial.showing).toBe("Showing 8 of 8 calls");
        expect(initial.unknownNote).toBeNull();
        expect(initial.sortTimePressed).toBe("true");
        expect(initial.sortLongestPressed).toBe("false");
        expect(initial.filterAllText).toBe("All 8");
        expect(initial.filterAllPressed).toBe("true");
        expect(initial.filterFailedText).toBe("Failed 1");
        expect(initial.filterFailedPressed).toBe("false");
        expect(initial.columnsDisplay).toBe("none");
        expect(initial.detailCount).toBe(0);
        expect(initial.rows.map((r) => r.id)).toEqual([
          "b1-read",
          "b1-edit",
          "b1-tests-1",
          "b1-tests-2",
          "b1-grep",
          "v1-read",
          "v1-tests",
          "v1-grep",
        ]);
        // Repeated run_tests calls are distinguished by run and start time.
        expect(
          initial.rows
            .filter((r) => r.tool === "run_tests")
            .map((r) => [r.run, r.start, r.duration, r.outcome]),
        ).toEqual([
          ["Builder B1", "6:19:50 AM", "9.6 s", "Succeeded"],
          ["Builder B1", "6:26:00 AM", "8.1 s", "Succeeded"],
          ["Reviewer V1", "6:33:00 AM", "12.4 s", "Failed"],
        ]);
        for (const row of initial.rows) {
          expect(row.slot).toBe("collapsible-trigger");
          expect(row.width).toBeGreaterThanOrEqual(44);
          expect(row.height).toBeGreaterThanOrEqual(44);
        }

        // Tap b1-tests-1 -> opens cleaned arguments + Output not kept.; tap b1-grep -> replaces open detail.
        await activateControl(
          page.locator('button[data-call-id="b1-tests-1"]'),
          true,
        );
        const openB1Tests = await readNetworkState(page);
        expect(openB1Tests.overflow).toBe(false);
        expect(openB1Tests.detailCount).toBe(1);
        expect(openB1Tests.detailCallId).toBe("b1-tests-1");
        expect(openB1Tests.detailArgs).toEqual([
          { name: "filter", value: "map label" },
        ]);
        expect(openB1Tests.detailOutputNote).toBe(OUTPUT_NOT_KEPT_TEXT);

        await activateControl(page.locator('button[data-call-id="b1-grep"]'), true);
        const openB1Grep = await readNetworkState(page);
        expect(openB1Grep.detailCount).toBe(1);
        expect(openB1Grep.detailCallId).toBe("b1-grep");
        expect(openB1Grep.detailArgsEmpty).toBe(NO_ARGUMENTS_TEXT);
        expect(openB1Grep.detailOutputNote).toBe(OUTPUT_NOT_KEPT_TEXT);
        expect(await takeSelectedLog(page)).toEqual(["b1-tests-1", "b1-grep"]);

        // Longest first puts Reviewer V1 12.4 s failed first and preserves open detail by id.
        await activateControl(
          page.locator('button[data-network-sort="longest"]'),
          true,
        );
        const afterSort = await readNetworkState(page);
        expect(afterSort.sortLongestPressed).toBe("true");
        expect(afterSort.rows.map((r) => r.id)).toEqual([
          "v1-tests",
          "b1-tests-1",
          "b1-tests-2",
          "b1-edit",
          "b1-grep",
          "v1-grep",
          "b1-read",
          "v1-read",
        ]);
        expect(afterSort.detailCount).toBe(1);
        expect(afterSort.detailCallId).toBe("b1-grep");

        // Filter to Failed 1 shows only Reviewer V1 12.4 s failed and closes hidden open detail permanently.
        await activateControl(
          page.locator('button[data-network-filter="failed"]'),
          true,
        );
        const failedView = await readNetworkState(page);
        expect(failedView.showing).toBe("Showing 1 of 8 calls");
        expect(failedView.rows.map((r) => r.id)).toEqual(["v1-tests"]);
        expect(failedView.detailCount).toBe(0);
        expect(await takeSelectedLog(page)).toEqual([null]);

        // Returning to All 8 does not reopen the previously closed call.
        await activateControl(
          page.locator('button[data-network-filter="all"]'),
          true,
        );
        const allAgain = await readNetworkState(page);
        expect(allAgain.showing).toBe("Showing 8 of 8 calls");
        expect(allAgain.detailCount).toBe(0);

        // Timing reveal pattern: opening a bottom-edge row brings row, detail, and Close into view;
        // opening an already-visible row does not scroll.
        const bottomTarget = await page.evaluate(() => {
          const btn = document.querySelector<HTMLButtonElement>(
            'button[data-call-id="v1-read"]',
          )!;
          const rect = btn.getBoundingClientRect();
          const targetScrollY = Math.max(
            0,
            Math.round(window.scrollY + rect.bottom - window.innerHeight + 12),
          );
          window.scrollTo(0, targetScrollY);
          const nextRect = btn.getBoundingClientRect();
          return {
            x: nextRect.left + nextRect.width / 2,
            y: nextRect.top + nextRect.height / 2,
          };
        });
        await page.touchscreen.tap(bottomTarget.x, bottomTarget.y);
        await page.waitForFunction(
          () =>
            document
              .querySelector('[data-slot="network-detail"]')
              ?.getAttribute("data-call-id") === "v1-read",
        );
        const revealed = await page.evaluate(() => {
          const entry = document.querySelector<HTMLElement>(
            '[data-slot="network-entry"][data-call-id="v1-read"]',
          )!;
          const detail = entry.querySelector<HTMLElement>(
            '[data-slot="network-detail"]',
          )!;
          const closeBtn = detail.querySelector<HTMLElement>(
            "button[data-network-detail-close]",
          )!;
          const vh = window.innerHeight;
          const er = entry.getBoundingClientRect();
          const dr = detail.getBoundingClientRect();
          const cr = closeBtn.getBoundingClientRect();
          return {
            vh,
            entryTop: er.top,
            entryBottom: er.bottom,
            detailBottom: dr.bottom,
            closeBottom: cr.bottom,
          };
        });
        expect(revealed.entryTop).toBeGreaterThanOrEqual(-1);
        expect(revealed.entryBottom).toBeLessThanOrEqual(revealed.vh + 1);
        expect(revealed.detailBottom).toBeLessThanOrEqual(revealed.vh + 1);
        expect(revealed.closeBottom).toBeLessThanOrEqual(revealed.vh + 1);

        // Already-visible row opens without scrolling.
        await activateControl(
          page.locator("button[data-network-detail-close]"),
          true,
        );
        const visibleTarget = await page.evaluate(() => {
          const btn = document.querySelector<HTMLButtonElement>(
            'button[data-call-id="v1-tests"]',
          )!;
          const r0 = btn.getBoundingClientRect();
          window.scrollTo(
            0,
            Math.max(0, Math.round(window.scrollY + r0.top - 120)),
          );
          const rect = btn.getBoundingClientRect();
          return {
            scrollBefore: window.scrollY,
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2,
          };
        });
        await page.touchscreen.tap(visibleTarget.x, visibleTarget.y);
        await page.waitForFunction(
          () =>
            document
              .querySelector('[data-slot="network-detail"]')
              ?.getAttribute("data-call-id") === "v1-tests",
        );
        expect(await page.evaluate(() => window.scrollY)).toBe(
          visibleTarget.scrollBefore,
        );

        // Missing duration/outcome, explicit zero, and unknown outcomes never counted as failures.
        await renderNetworkSpec(page, MISSING_AND_UNKNOWN_FIXTURE, true);
        const partial = await readNetworkState(page);
        expect(partial.overflow).toBe(false);
        expect(partial.filterAllText).toBe("All 5");
        expect(partial.filterFailedText).toBe("Failed 1");
        expect(partial.unknownNote).toBe(
          "2 calls have unknown outcomes (not counted as failed).",
        );
        await activateControl(
          page.locator('button[data-network-sort="longest"]'),
          true,
        );
        const partialLongest = await readNetworkState(page);
        expect(
          partialLongest.rows.map((r) => [r.id, r.duration, r.outcome]),
        ).toEqual([
          ["m-tie-early", "4.5 s", "Succeeded"],
          ["m-tie-late", "4.5 s", "Failed"],
          ["m-zero", "0 s", "Succeeded"],
          ["m-early-missing", NO_DURATION_RECORDED_TEXT, NO_OUTCOME_RECORDED_TEXT],
          ["m-late-missing", NO_DURATION_RECORDED_TEXT, UNKNOWN_OUTCOME_TEXT],
        ]);
        await activateControl(
          page.locator('button[data-network-filter="failed"]'),
          true,
        );
        const partialFailed = await readNetworkState(page);
        expect(partialFailed.showing).toBe("Showing 1 of 5 calls");
        expect(partialFailed.rows.map((r) => r.id)).toEqual(["m-tie-late"]);

        // Honest no-failures and empty states.
        await renderNetworkSpec(page, NO_FAILURES_FIXTURE, true);
        await activateControl(
          page.locator('button[data-network-filter="failed"]'),
          true,
        );
        const noFail = await readNetworkState(page);
        expect(noFail.filterFailedText).toBe("Failed 0");
        expect(noFail.showing).toBe("Showing 0 of 2 calls");
        expect(noFail.noFailuresText).toBe(NO_FAILED_CALLS_TEXT);
        expect(noFail.rows).toEqual([]);

        await renderNetworkSpec(page, EMPTY_FIXTURE, true);
        const emptyState = await readNetworkState(page);
        expect(emptyState.filterAllText).toBe("All 0");
        expect(emptyState.filterFailedText).toBe("Failed 0");
        expect(emptyState.showing).toBe("Showing 0 of 0 calls");
        expect(emptyState.emptyText).toBe(EMPTY_CALLS_TEXT);
        expect(emptyState.rows).toEqual([]);

        // Narrow 320x568 audit with long unbroken tokens (collapsed + open detail).
        await page.setViewportSize({ width: 320, height: 568 });
        await renderNetworkSpec(page, LONG_NARROW_FIXTURE, true);
        const narrowAudit = await page.evaluate(() => {
          const card = document.querySelector<HTMLElement>(
            '[data-piece="tool-calls-network"]',
          )!;
          const cardRect = card.getBoundingClientRect();
          const violations: string[] = [];
          if (cardRect.left < -0.5 || cardRect.right > window.innerWidth + 0.5) {
            violations.push(`card exceeds viewport ${window.innerWidth}`);
          }
          for (const el of [card, ...Array.from(card.querySelectorAll<Element>("*"))]) {
            if (el.namespaceURI === "http://www.w3.org/2000/svg" || el.closest("[hidden]")) {
              continue;
            }
            const style = getComputedStyle(el);
            if (style.display === "none") continue;
            const rect = el.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) continue;
            const slot = el.getAttribute("data-slot") ?? el.tagName.toLowerCase();
            if (style.overflowX === "hidden" || style.overflowX === "clip") {
              violations.push(`overflow-x=${style.overflowX} on ${slot}`);
            }
            if (style.textOverflow === "ellipsis") {
              violations.push(`text-overflow=ellipsis on ${slot}`);
            }
            const lineClamp = style.getPropertyValue("-webkit-line-clamp").trim();
            if (lineClamp && lineClamp !== "none") {
              violations.push(`line-clamp=${lineClamp} on ${slot}`);
            }
            if (rect.left < cardRect.left - 1 || rect.right > cardRect.right + 1) {
              violations.push(`element ${slot} exceeds card bounds`);
            }
            if (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1) {
              violations.push(
                `element ${slot} scrollWidth=${el.scrollWidth} > clientWidth=${el.clientWidth}`,
              );
            }
          }
          const minButton = Array.from(
            card.querySelectorAll<HTMLButtonElement>("button"),
          ).reduce(
            (acc, btn) => {
              const r = btn.getBoundingClientRect();
              return {
                width: Math.min(acc.width, r.width),
                height: Math.min(acc.height, r.height),
              };
            },
            { width: Infinity, height: Infinity },
          );
          return {
            overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            violations,
            minButton,
          };
        });
        expect(narrowAudit.overflow).toBe(false);
        expect(narrowAudit.violations).toEqual([]);
        expect(narrowAudit.minButton.width).toBeGreaterThanOrEqual(44);
        expect(narrowAudit.minButton.height).toBeGreaterThanOrEqual(44);
      });
    },
    30_000,
  );

  test(
    "aligns desktop columns and enforces Sequence keyboard list, Escape/Close focus return, sort/filter focus retention, and shared normal/forced focus at 1280x800",
    async () => {
      await withPiecePage(fixture, DESKTOP_1280_VIEWPORT, async (page) => {
        const initial = await readNetworkState(page);
        expect(initial.overflow).toBe(false);
        expect(initial.columnsDisplay).toBe("grid");
        expect(initial.rows).toHaveLength(8);
        expect(initial.rows.map((r) => r.tabIndex)).toEqual([
          "0",
          "-1",
          "-1",
          "-1",
          "-1",
          "-1",
          "-1",
          "-1",
        ]);

        // Verify desktop column alignment across header and all rows.
        const alignment = await page.evaluate(() => {
          const card = document.querySelector<HTMLElement>(
            '[data-piece="tool-calls-network"]',
          )!;
          const header = card.querySelector<HTMLElement>('[data-slot="network-columns"]')!;
          const headerRects = {
            toolLeft: header.querySelector('[data-slot="network-col-tool"]')!.getBoundingClientRect().left,
            runLeft: header.querySelector('[data-slot="network-col-run"]')!.getBoundingClientRect().left,
            startLeft: header.querySelector('[data-slot="network-col-start"]')!.getBoundingClientRect().left,
            durationRight: header.querySelector('[data-slot="network-col-duration"]')!.getBoundingClientRect().right,
            outcomeRight: header.querySelector('[data-slot="network-col-outcome"]')!.getBoundingClientRect().right,
          };
          const rowRects = Array.from(
            card.querySelectorAll<HTMLButtonElement>("button[data-network-row]"),
          ).map((btn) => ({
            toolLeft: btn.querySelector('[data-slot="network-tool"]')!.getBoundingClientRect().left,
            runLeft: btn.querySelector('[data-slot="network-run"]')!.getBoundingClientRect().left,
            startLeft: btn.querySelector('[data-slot="network-start"]')!.getBoundingClientRect().left,
            durationRight: btn.querySelector('[data-slot="network-duration"]')!.getBoundingClientRect().right,
            outcomeRight: btn.querySelector('[data-slot="network-outcome"]')!.getBoundingClientRect().right,
          }));
          return { headerRects, rowRects };
        });
        for (const r of alignment.rowRects) {
          expect(Math.abs(r.toolLeft - alignment.headerRects.toolLeft)).toBeLessThanOrEqual(1);
          expect(Math.abs(r.runLeft - alignment.headerRects.runLeft)).toBeLessThanOrEqual(1);
          expect(Math.abs(r.startLeft - alignment.headerRects.startLeft)).toBeLessThanOrEqual(1);
          expect(Math.abs(r.durationRight - alignment.headerRects.durationRight)).toBeLessThanOrEqual(1);
          expect(Math.abs(r.outcomeRight - alignment.headerRects.outcomeRight)).toBeLessThanOrEqual(1);
        }

        const measureStartContrast = (selector: string) =>
          page.evaluate((sel: string) => {
            const btn = document.querySelector<HTMLButtonElement>(sel)!;
            const el = btn.querySelector<HTMLElement>(
              '[data-slot="network-start"]',
            )!;
            const canvas = document.createElement("canvas");
            canvas.width = 1;
            canvas.height = 1;
            const ctx = canvas.getContext("2d")!;
            const lum = (rgb: readonly [number, number, number]) => {
              const lin = (c: number) => {
                const v = c / 255;
                return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
              };
              return (
                0.2126 * lin(rgb[0]) +
                0.7152 * lin(rgb[1]) +
                0.0722 * lin(rgb[2])
              );
            };
            const readRgb = (): readonly [number, number, number] => {
              const d = ctx.getImageData(0, 0, 1, 1).data;
              return [d[0]!, d[1]!, d[2]!];
            };
            const stack: string[] = [];
            for (let n: HTMLElement | null = el; n; n = n.parentElement) {
              stack.push(getComputedStyle(n).backgroundColor);
            }
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, 1, 1);
            for (let i = stack.length - 1; i >= 0; i -= 1) {
              ctx.fillStyle = stack[i]!;
              ctx.fillRect(0, 0, 1, 1);
            }
            const bg = readRgb();
            ctx.fillStyle = getComputedStyle(el).color;
            ctx.fillRect(0, 0, 1, 1);
            const fg = readRgb();
            const la = lum(fg);
            const lb = lum(bg);
            return {
              bg,
              contrast: (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05),
            };
          }, selector);

        const failedClosedStart = await measureStartContrast(
          'button[data-call-id="v1-tests"]',
        );
        expect(Math.min(...failedClosedStart.bg)).toBeLessThan(255);
        expect(failedClosedStart.contrast).toBeGreaterThanOrEqual(4.5);

        const unfocusedShadows = await page.evaluate(() => ({
          sort: getComputedStyle(
            document.querySelector("button[data-network-sort='time']")!,
          ).boxShadow,
          row: getComputedStyle(
            document.querySelector("button[data-call-id='b1-read']")!,
          ).boxShadow,
        }));

        const expectFocusedSharedOutline = async (
          selector: string,
          baseShadow?: string,
        ) => {
          const normal = await page.evaluate(
            ({ sel, shadow }: { sel: string; shadow: string | undefined }) => {
              const el = document.querySelector<HTMLElement>(sel)!;
              const style = getComputedStyle(el);
              return {
                isFocused: document.activeElement === el,
                focusVisible: el.matches(":focus-visible"),
                shadowChanged:
                  shadow === undefined ? style.boxShadow !== "none" : style.boxShadow !== shadow,
              };
            },
            { sel: selector, shadow: baseShadow },
          );
          expect(normal).toEqual({
            isFocused: true,
            focusVisible: true,
            shadowChanged: true,
          });

          await page.emulateMedia({ forcedColors: "active" });
          try {
            const forced = await page.evaluate((sel: string) => {
              const el = document.querySelector<HTMLElement>(sel)!;
              const style = getComputedStyle(el);
              return {
                forced: window.matchMedia("(forced-colors: active)").matches,
                focusVisible: el.matches(":focus-visible"),
                outlineStyle: style.outlineStyle,
                outlineWidth: parseFloat(style.outlineWidth),
                outlineOffset: parseFloat(style.outlineOffset),
                outlineColor: style.outlineColor,
              };
            }, selector);
            expect(forced.forced).toBe(true);
            expect(forced.focusVisible).toBe(true);
            expect(forced.outlineStyle).toBe("solid");
            expect(forced.outlineWidth).toBeGreaterThanOrEqual(2);
            expect(forced.outlineOffset).toBeGreaterThanOrEqual(2);
            expect(forced.outlineColor).not.toBe("rgba(0, 0, 0, 0)");
            expect(forced.outlineColor).not.toBe("transparent");
          } finally {
            await page.emulateMedia({ forcedColors: "none" });
          }
        };

        // One list Tab entry after sort/filter buttons.
        await page.locator("#before-network").focus();
        await page.keyboard.press("Tab");
        await expectFocusedSharedOutline(
          "button[data-network-sort='time']",
          unfocusedShadows.sort,
        );
        await page.keyboard.press("Tab");
        expect((await readNetworkState(page)).activeSort).toBe("longest");
        await page.keyboard.press("Tab");
        expect((await readNetworkState(page)).activeFilter).toBe("all");
        await page.keyboard.press("Tab");
        expect((await readNetworkState(page)).activeFilter).toBe("failed");
        await page.keyboard.press("Tab");
        await expectFocusedSharedOutline(
          "button[data-call-id='b1-read']",
          unfocusedShadows.row,
        );
        // Next Tab exits the entire list (roving tabIndex).
        await page.keyboard.press("Tab");
        expect((await readNetworkState(page)).activeId).toBe("after-network");

        // Shift+Tab back to list, verify ArrowDown, ArrowUp, End, Home without toggling.
        await page.keyboard.press("Shift+Tab");
        expect((await readNetworkState(page)).activeCallId).toBe("b1-read");
        await page.keyboard.press("ArrowDown");
        expect((await readNetworkState(page)).activeCallId).toBe("b1-edit");
        await page.keyboard.press("End");
        expect((await readNetworkState(page)).activeCallId).toBe("v1-grep");
        await page.keyboard.press("ArrowDown");
        expect((await readNetworkState(page)).activeCallId).toBe("v1-grep");
        await page.keyboard.press("Home");
        expect((await readNetworkState(page)).activeCallId).toBe("b1-read");
        await page.keyboard.press("ArrowUp");
        expect((await readNetworkState(page)).activeCallId).toBe("b1-read");
        expect((await readNetworkState(page)).detailCount).toBe(0);

        // Move to b1-tests-1, held Enter opens once, Tab reaches Close, Escape returns focus to row.
        await page.keyboard.press("ArrowDown");
        await page.keyboard.press("ArrowDown");
        expect((await readNetworkState(page)).activeCallId).toBe("b1-tests-1");
        await holdKey(page, "Enter");
        const openedByEnter = await readNetworkState(page);
        expect(openedByEnter.detailCallId).toBe("b1-tests-1");
        expect(openedByEnter.activeCallId).toBe("b1-tests-1");

        const openRowRing = await page.evaluate(() => {
          const btn = document.querySelector<HTMLButtonElement>(
            'button[data-call-id="b1-tests-1"]',
          )!;
          const detail = btn
            .closest('[data-slot="network-entry"]')!
            .querySelector<HTMLElement>('[data-slot="network-detail"]')!;
          const btnStyle = getComputedStyle(btn);
          const detailStyle = getComputedStyle(detail);
          return {
            focusVisible: btn.matches(":focus-visible"),
            shadow: btnStyle.boxShadow,
            btnPosition: btnStyle.position,
            btnZ: Number(btnStyle.zIndex),
            detailPosition: detailStyle.position,
            detailZ:
              detailStyle.zIndex === "auto" ? 0 : Number(detailStyle.zIndex),
          };
        });
        expect(openRowRing.focusVisible).toBe(true);
        expect(openRowRing.shadow).not.toBe("none");
        expect(openRowRing.btnPosition).not.toBe("static");
        expect(openRowRing.detailPosition).toBe("static");
        expect(openRowRing.btnZ).toBeGreaterThan(openRowRing.detailZ);

        await page.emulateMedia({ forcedColors: "active" });
        try {
          const stripeClearance = await page.evaluate(() => {
            const btn = document.querySelector<HTMLButtonElement>(
              'button[data-call-id="b1-tests-1"]',
            )!;
            const entry = btn.closest<HTMLElement>(
              '[data-slot="network-entry"]',
            )!;
            const btnStyle = getComputedStyle(btn);
            return {
              entryLeftBorder: parseFloat(
                getComputedStyle(entry).borderLeftWidth,
              ),
              outlineWidth: parseFloat(btnStyle.outlineWidth),
              outlineOffset: parseFloat(btnStyle.outlineOffset),
            };
          });
          expect(stripeClearance.entryLeftBorder).toBeGreaterThanOrEqual(3);
          expect(stripeClearance.outlineWidth).toBeGreaterThanOrEqual(2);
          expect(stripeClearance.outlineOffset).toBeGreaterThan(
            stripeClearance.entryLeftBorder,
          );
        } finally {
          await page.emulateMedia({ forcedColors: "none" });
        }

        const closeUnfocusedShadow = await page.evaluate(
          () =>
            getComputedStyle(
              document.querySelector("button[data-network-detail-close]")!,
            ).boxShadow,
        );
        await page.keyboard.press("Tab");
        await expectFocusedSharedOutline(
          "button[data-network-detail-close]",
          closeUnfocusedShadow,
        );
        await page.keyboard.press("Tab");
        expect((await readNetworkState(page)).activeId).toBe("after-network");
        await page.keyboard.press("Shift+Tab");
        expect((await readNetworkState(page)).activeIsClose).toBe(true);

        // Escape inside detail returns focus to row trigger.
        await holdKey(page, "Escape");
        const afterDetailEsc = await readNetworkState(page);
        expect(afterDetailEsc.detailCount).toBe(0);
        expect(afterDetailEsc.activeCallId).toBe("b1-tests-1");

        // Held Space opens once; Escape on row trigger closes and keeps focus on row trigger.
        await holdKey(page, "Space");
        expect((await readNetworkState(page)).detailCallId).toBe("b1-tests-1");
        await page.keyboard.press("Escape");
        const afterRowEsc = await readNetworkState(page);
        expect(afterRowEsc.detailCount).toBe(0);
        expect(afterRowEsc.activeCallId).toBe("b1-tests-1");

        // Close button Enter returns focus to row trigger.
        await page.keyboard.press("Enter");
        await page.keyboard.press("Tab");
        expect((await readNetworkState(page)).activeIsClose).toBe(true);
        await page.keyboard.press("Enter");
        const afterCloseBtn = await readNetworkState(page);
        expect(afterCloseBtn.detailCount).toBe(0);
        expect(afterCloseBtn.activeCallId).toBe("b1-tests-1");

        // Open b1-tests-1, Shift+Tab to Longest first -> preserves open by id & focus stays on sort button.
        await page.keyboard.press("Enter");
        expect((await readNetworkState(page)).detailCallId).toBe("b1-tests-1");
        await page.keyboard.press("Shift+Tab"); // Failed 1
        await page.keyboard.press("Shift+Tab"); // All 8
        await page.keyboard.press("Shift+Tab"); // Longest first
        expect((await readNetworkState(page)).activeSort).toBe("longest");
        await page.keyboard.press("Enter");
        const sortedState = await readNetworkState(page);
        expect(sortedState.activeSort).toBe("longest");
        expect(sortedState.sortLongestPressed).toBe("true");
        expect(sortedState.rows[0]?.id).toBe("v1-tests");
        expect(sortedState.detailCallId).toBe("b1-tests-1");

        // Tab to Failed 1 and activate -> hides b1-tests-1, closes permanently, focus stays on filter button.
        await page.keyboard.press("Tab"); // All 8
        await page.keyboard.press("Tab"); // Failed 1
        expect((await readNetworkState(page)).activeFilter).toBe("failed");
        await page.keyboard.press("Enter");
        const filteredClosed = await readNetworkState(page);
        expect(filteredClosed.activeFilter).toBe("failed");
        expect(filteredClosed.showing).toBe("Showing 1 of 8 calls");
        expect(filteredClosed.rows.map((r) => r.id)).toEqual(["v1-tests"]);
        expect(filteredClosed.detailCount).toBe(0);

        // Shift+Tab to All 8 and activate -> b1-tests-1 remains permanently closed, focus stays on All 8.
        await page.keyboard.press("Shift+Tab");
        expect((await readNetworkState(page)).activeFilter).toBe("all");
        await page.keyboard.press("Enter");
        const clearedFilter = await readNetworkState(page);
        expect(clearedFilter.activeFilter).toBe("all");
        expect(clearedFilter.showing).toBe("Showing 8 of 8 calls");
        expect(clearedFilter.detailCount).toBe(0);

        // Open v1-tests (the sole failure), then filter to Failed 1 -> stays open & focus stays on filter.
        await page.keyboard.press("Tab"); // Failed 1
        await page.keyboard.press("Tab"); // List roving entry (v1-tests or b1-tests-1)
        await page.keyboard.press("Home"); // v1-tests (row 0 in Longest first order)
        expect((await readNetworkState(page)).activeCallId).toBe("v1-tests");
        await page.keyboard.press("Enter");
        expect((await readNetworkState(page)).detailCallId).toBe("v1-tests");
        const failedOpenStart = await measureStartContrast(
          'button[data-call-id="v1-tests"]',
        );
        expect(Math.min(...failedOpenStart.bg)).toBeLessThan(255);
        expect(failedOpenStart.contrast).toBeGreaterThanOrEqual(4.5);
        await page.keyboard.press("Shift+Tab"); // Failed 1
        expect((await readNetworkState(page)).activeFilter).toBe("failed");
        await page.keyboard.press("Enter");
        const failedStillOpen = await readNetworkState(page);
        expect(failedStillOpen.activeFilter).toBe("failed");
        expect(failedStillOpen.rows.map((r) => r.id)).toEqual(["v1-tests"]);
        expect(failedStillOpen.detailCallId).toBe("v1-tests");
      });
    },
    30_000,
  );
});
