import type { CodeLanguages, PageDoc, RowsMap } from "./types.ts";

export interface BlockExample {
  id: string;
  kind: string;
  description: string;
  doc: PageDoc;
  rows?: RowsMap;
  codeLanguages?: CodeLanguages;
}

export const DEMO_CODE_LANGUAGES: CodeLanguages = {
  quarry: {
    name: "Quarry",
    aliases: ["qry"],
    keywords: ["pipeline", "stage", "where", "emit", "window", "return"],
    types: ["Event", "Stream", "Metric"],
    literals: ["true", "false", "none"],
    builtins: ["count", "sum", "p95"],
    lineComments: ["//"],
    blockComments: [{ open: "/*", close: "*/" }],
    strings: ['"', { open: "{|", close: "|}" }],
    varPrefixes: ["@"],
    operators: ["|>", "->"],
    pascalTypes: true,
  },
};

const BASE_MS = Date.parse("2026-12-07T18:00:00Z");
const M = 60_000;

export const DEMO_NOW = BASE_MS + 42 * M;

function svgDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

export const DEMO_VIDEO_SRC =
  "data:video/webm;base64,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nYEMgACxAgAGEMwAGAAYWC/0AAiABDNfrXJPlYAAo52BDOQAsQIABhDMABgAGFgv9AAIgAQzX61yT5WAAKOdgQ1IALECAAYQzAAYABhYL/QACIAEM1+tck+VgACjnYENrACxAgAGEMwAGAAYWC/0AAiABDNfrXJPlYAAo52BDhAAsQIABhDMABgAGFgv9AAIgAQzX61yT5WAAKNAjIEOdACxBQAGEBAUYB9F//1H/Bz2g4PoTw48C5fl+9DmEJzqddBEiRIkSJEjieI+n1aiImACbANwKoABHk+0AX4AAAAAC3c+jC7AArEAAFYgAArEAAFYgAArEAAFYgAArEAAFYgAArEAAFYgAArEAAFYgAArEAAFYgAArEAAFYgAAkoAEOAABZgAAAAAo52BDtgAsQIABhDMABgAGFgv9AAIgAQzX61yT5WAAKOdgQ88ALECAAYQzAAYABhYL/QACIAEM1+tck+VgACjnYEPoACxAgAGEMwAGAAYWC/0AAiABDNfrXJPlYAAo52BEAQAsQIABhDMABgAGFgv9AAIgAQzX61yT5WAAKOdgRBoALECAAYQzAAYABhYL/QACIAEM1+tck+VgACjnYEQzACxAgAGEMwAGAAYWC/0AAiABDNfrXJPlYAAo6SBETAA8QIABhAQFGAAYWC/0AAiABC+AThbLnDCefgABzpPFAAcU7trt7uPs4EAt4r3gQHxggGy8IEDu5GzggXct4v3gQHxggGy8IIDybuRs4ILuLeL94EB8YIBsvCCCkY=";

export const DEMO_VIDEO_POSTER = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
  <rect width="640" height="360" fill="#1d2420"/>
  <rect x="32" y="32" width="576" height="44" rx="10" fill="#266b5c"/>
  <text x="52" y="60" fill="#ffffff" font-family="system-ui,sans-serif" font-size="18" font-weight="600">ShopDB WAL Extraction · Staging Walkthrough</text>
  <rect x="32" y="102" width="276" height="176" rx="12" fill="#27312b" stroke="#39493f"/>
  <text x="52" y="138" fill="#eaf3ee" font-family="system-ui,sans-serif" font-size="14" font-weight="600">1. Pure wal_core split</text>
  <text x="52" y="168" fill="#a8b5ad" font-family="monospace" font-size="13">next_lsn(prev) -&gt; Option&lt;u64&gt;</text>
  <text x="52" y="204" fill="#9bd4b5" font-family="system-ui,sans-serif" font-size="13">14 / 14 Verus proofs pass (4.2s)</text>
  <rect x="332" y="102" width="276" height="176" rx="12" fill="#27312b" stroke="#39493f"/>
  <text x="352" y="138" fill="#eaf3ee" font-family="system-ui,sans-serif" font-size="14" font-weight="600">2. staging-1 write replay</text>
  <text x="352" y="168" fill="#a8b5ad" font-family="monospace" font-size="13">p99 write latency: 38 ms</text>
  <text x="352" y="204" fill="#9bd4b5" font-family="system-ui,sans-serif" font-size="13">0 checksum mismatches</text>
  <rect x="32" y="302" width="576" height="26" rx="13" fill="#27312b"/>
  <rect x="32" y="302" width="192" height="26" rx="13" fill="#266b5c"/>
  <text x="48" y="320" fill="#ffffff" font-family="monospace" font-size="12">0:00 Split · 0:01 Proofs · 0:03 Staging</text>
</svg>
`);

export const DEMO_IMAGE_SRC = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
  <rect width="640" height="360" fill="#f7f8f6"/>
  <rect x="20" y="20" width="600" height="320" rx="14" fill="#ffffff" stroke="#dfe4de"/>
  <text x="44" y="60" fill="#1d2420" font-family="system-ui,sans-serif" font-size="18" font-weight="600">staging-1 · WAL Verification Snapshot</text>
  <rect x="44" y="84" width="170" height="92" rx="10" fill="#e9f5ee" stroke="#b9d9c5"/>
  <text x="60" y="114" fill="#246b4d" font-family="system-ui,sans-serif" font-size="12" font-weight="600">VERUS PROOFS</text>
  <text x="60" y="152" fill="#1d2420" font-family="system-ui,sans-serif" font-size="26" font-weight="700">14 / 14</text>
  <rect x="234" y="84" width="170" height="92" rx="10" fill="#f3f5f1" stroke="#dfe4de"/>
  <text x="250" y="114" fill="#66706a" font-family="system-ui,sans-serif" font-size="12" font-weight="600">P99 APPEND</text>
  <text x="250" y="152" fill="#1d2420" font-family="system-ui,sans-serif" font-size="26" font-weight="700">38 ms</text>
  <rect x="424" y="84" width="172" height="92" rx="10" fill="#eaf3ee" stroke="#c2dccb"/>
  <text x="440" y="114" fill="#266b5c" font-family="system-ui,sans-serif" font-size="12" font-weight="600">REPLAY DRIFT</text>
  <text x="440" y="152" fill="#1d2420" font-family="system-ui,sans-serif" font-size="26" font-weight="700">0 rows</text>
  <rect x="44" y="200" width="552" height="114" rx="10" fill="#f3f5f1" stroke="#dfe4de"/>
  <polyline points="64,284 148,266 232,272 316,248 400,236 484,232 572,226" fill="none" stroke="#266b5c" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="64" y="224" fill="#424e46" font-family="monospace" font-size="12">wal_core_append_p99_ms · synthetic replay stream</text>
</svg>
`);

export const DEMO_BEFORE_IMG_SRC = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" width="480" height="270" viewBox="0 0 480 270">
  <rect width="480" height="270" fill="#f3f5f1"/>
  <rect x="16" y="16" width="448" height="238" rx="12" fill="#ffffff" stroke="#dfe4de"/>
  <text x="36" y="50" fill="#b23f2c" font-family="system-ui,sans-serif" font-size="13" font-weight="700">BEFORE · COUPLED ASYNC WAL</text>
  <text x="36" y="96" fill="#1d2420" font-family="system-ui,sans-serif" font-size="34" font-weight="700">210 ms</text>
  <text x="164" y="96" fill="#66706a" font-family="system-ui,sans-serif" font-size="14">p99 append latency</text>
  <rect x="36" y="126" width="408" height="18" rx="9" fill="#fdf0ec"/>
  <rect x="36" y="126" width="356" height="18" rx="9" fill="#b23f2c"/>
  <text x="36" y="176" fill="#424e46" font-family="system-ui,sans-serif" font-size="13">Single lock spans fsync and state transitions</text>
  <text x="36" y="202" fill="#66706a" font-family="monospace" font-size="12">proofs: blocked by async runtime callbacks</text>
</svg>
`);

export const DEMO_AFTER_IMG_SRC = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" width="480" height="270" viewBox="0 0 480 270">
  <rect width="480" height="270" fill="#eaf3ee"/>
  <rect x="16" y="16" width="448" height="238" rx="12" fill="#ffffff" stroke="#c2dccb"/>
  <text x="36" y="50" fill="#246b4d" font-family="system-ui,sans-serif" font-size="13" font-weight="700">AFTER · PURE WAL_CORE</text>
  <text x="36" y="96" fill="#1d2420" font-family="system-ui,sans-serif" font-size="34" font-weight="700">38 ms</text>
  <text x="142" y="96" fill="#66706a" font-family="system-ui,sans-serif" font-size="14">p99 append latency</text>
  <rect x="36" y="126" width="408" height="18" rx="9" fill="#e9f5ee"/>
  <rect x="36" y="126" width="74" height="18" rx="9" fill="#246b4d"/>
  <text x="36" y="176" fill="#424e46" font-family="system-ui,sans-serif" font-size="13">State machine isolated; I/O worker flushes async</text>
  <text x="36" y="202" fill="#246b4d" font-family="monospace" font-size="12">proofs: 14 / 14 Verus invariants in 4.2s</text>
</svg>
`);

export const DEMO_RUN_STEPS = [
  {
    id: "s1",
    tool: "read",
    arg: "crates/shopdb/src/wal.rs",
    ok: true,
    at: BASE_MS + 3 * M,
    duration_ms: 42,
    input: '{"path":"crates/shopdb/src/wal.rs","offset":1,"limit":120}',
    output: "pub struct WalLog { next_lsn: u64, frames: Vec<Frame> }",
  },
  {
    id: "s2",
    tool: "shell",
    arg: "cargo kani --harness wal_ring_buffer",
    ok: false,
    at: BASE_MS + 8 * M,
    duration_ms: 14200,
    input: "cargo kani --harness wal_ring_buffer",
    output: "error: CBMC timed out unwinding bounded queue at depth 6",
  },
  {
    id: "s3",
    tool: "shell",
    arg: "cargo verus verify --crate wal_core",
    description: "Verify WAL core invariants with Verus",
    ok: true,
    at: BASE_MS + 12 * M,
    duration_ms: 4210,
    input: "cargo verus verify --crate wal_core",
    output: "verification results:: 14 verified, 0 errors",
  },
];

export const SHARED_ROWS: RowsMap = {
  "ask:ask-1072": {
    tasks: [
      {
        id: "task-101",
        title: "Compare Verus vs Kani on ShopDB executor core",
        role: "Operator",
        state: "done",
        queued: BASE_MS,
        started: BASE_MS + 2 * M,
        finished: BASE_MS + 19 * M,
        dollars: 1.84,
        href: "#/item/task-101",
        record: {
          kind: "record",
          title: "RS-tooling-fv.md",
          url: "https://github.com/acme/shop-docs/pull/522",
        },
        attempts: [
          { id: "run-1088", role: "Operator", status: "failed", reason: "timed out compiling z3 bindings" },
        ],
      },
      {
        id: "task-102",
        title: "Audit linearizable read paths in storage engine",
        role: "Operator",
        state: "done",
        queued: BASE_MS + 4 * M,
        started: BASE_MS + 6 * M,
        finished: BASE_MS + 28 * M,
        dollars: 2.35,
        href: "#/item/task-102",
        record: {
          kind: "record",
          title: "RS-storage-consistency.md",
          url: "https://github.com/acme/shop-docs/pull/524",
        },
      },
      {
        id: "task-103",
        title: "Prototype Verus proof harness for WAL append",
        role: "Builder",
        state: "working",
        queued: BASE_MS + 20 * M,
        started: BASE_MS + 22 * M,
        dollars: 1.42,
        progress: "Running cargo verus on wal/append.rs",
        href: "#/item/task-103",
      },
      {
        id: "task-104",
        title: "Wire proof check into Buildkite pipeline",
        role: "Builder",
        state: "held",
        queued: BASE_MS + 26 * M,
        started: BASE_MS + 29 * M,
        finished: BASE_MS + 33 * M,
        dollars: 0.48,
        reason: "Waiting on verifier selection decision",
        href: "#/item/task-104",
      },
      {
        id: "task-105",
        title: "Benchmark snapshot compaction under strict isolation",
        role: "Reviewer",
        state: "failed",
        queued: BASE_MS + 14 * M,
        started: BASE_MS + 15 * M,
        finished: BASE_MS + 25 * M,
        dollars: 0.91,
        reason: "Staging cluster reset mid-run",
        href: "#/item/task-105",
        record: {
          kind: "PR",
          title: "shop#9812",
          url: "https://github.com/acme/shop/pull/9812",
        },
      },
    ],
  },
  "lane:shopdb-v2": {
    decisions: [
      {
        id: "dec-401",
        card: "dec-401",
        title: "Pick the formal verifier for the ShopDB v2 storage core",
        why: "Two builder tasks wait on this choice before wiring CI.",
        happened: "Verus proved the WAL append invariant in 4.2s with zero unsafe shims, while Kani hit CBMC state explosion on bounded queues.",
        matters: "Picking Verus keeps the proof suite fast enough to gate every PR without blocking merge queues.",
        options: [
          { label: "Adopt Verus", detail: "Gate pure Rust core modules in CI", cost: "~2 days setup" },
          { label: "Use Kani only", detail: "Bounded model checking on small harnesses", cost: "Slow on queues" },
        ],
        recommended: "Adopt Verus",
        facts: [
          { label: "Proof runtime", value: "4.2s" },
          { label: "Blocked tasks", value: "2 builders" },
        ],
        href: "#/item/dec-401",
      },
    ],
    prs: [
      {
        id: "pr-9801",
        key: "shop#9801",
        card: "tap:shop#9801",
        title: "Extract pure WAL state machine for verification",
        headline: "Extract pure WAL state machine",
        url: "https://github.com/acme/shop/pull/9801",
        href: "#/item/pr-9801",
        head: "f3a6f2391b02",
        status: "Ready to land",
        tone: "good",
        checks: "pass",
        review: "approved",
        options: ["Approve", "Hold"],
        lead: {
          why: "I/O callbacks prevented running proofs on the WAL state transitions.",
          what: "Splits pure state transitions into wal_core without altering wire format.",
          downstream: "Unblocks the Verus proof harness PR stacked above it.",
        },
      },
      {
        id: "pr-9804",
        key: "shop#9804",
        card: "tap:shop#9804",
        title: "Add linearizable read barrier to snapshot reader",
        headline: "Add linearizable read barrier",
        url: "https://github.com/acme/shop/pull/9804",
        href: "#/item/pr-9804",
        head: "9c12ab448e11",
        status: "Ready to land",
        tone: "good",
        checks: "pass",
        review: "approved",
        options: ["Approve", "Hold"],
      },
      {
        id: "pr-9809",
        key: "shop#9809",
        card: "tap:shop#9809",
        title: "Emit WAL verification metrics to Datadog",
        headline: "Emit WAL verification metrics",
        url: "https://github.com/acme/shop/pull/9809",
        href: "#/item/pr-9809",
        head: "4b7701d9e0fa",
        status: "Testing on staging",
        tone: "warn",
        checks: "pending",
        review: "approved",
      },
    ],
    items: [
      { id: "ord-1", title: "Evaluate formal verification tools", status: "done", href: "#/item/ord-1" },
      { id: "ord-2", title: "Split pure WAL core module", status: "done", href: "#/item/ord-2" },
      { id: "ord-3", title: "Prove append invariants with Verus", status: "working", progress: "Editing wal/append.rs", href: "#/item/ord-3" },
      { id: "ord-4", title: "Gate ShopDB merges on proof suite", status: "held", reason: "Waits on verifier choice", href: "#/item/ord-4" },
    ],
    moments: [
      { id: "m-1", at: BASE_MS + 38 * M, kind: "merged", text: "shop#9798: Pin Rust toolchain for verification builds", url: "https://github.com/acme/shop/pull/9798" },
      { id: "m-2", at: BASE_MS + 31 * M, kind: "answered", detail: "Adopt Verus", text: "Formal verification shortlist" },
      { id: "m-3", at: BASE_MS + 19 * M, kind: "live", text: "Staging verification cluster healthy on staging-1" },
    ],
    diffs: [
      {
        id: "shop#9801",
        title: "Extract pure WAL state machine",
        head: "f3a6f2391b02",
        files: [
          {
            path: "crates/shopdb/src/wal_core.rs",
            status: "added",
            added: 4,
            removed: 0,
            hunks: [
              {
                new: 1,
                section: "pub fn append_entry",
                why: "Isolates sequence monotonicity check so Verus can prove it without async I/O.",
                lines: [
                  { kind: "add", old: null, new: 1, text: "pub fn next_lsn(prev: u64) -> Option<u64> {" },
                  { kind: "add", old: null, new: 2, text: "    prev.checked_add(1)" },
                  { kind: "add", old: null, new: 3, text: "}" },
                ],
              },
            ],
          },
        ],
        comments: [
          {
            id: "c-1",
            path: "crates/shopdb/src/wal_core.rs",
            line: 2,
            side: "RIGHT",
            author: "bugbot[bot]",
            bot: true,
            body: "Checked addition prevents silent LSN wraparound at `u64::MAX`.",
          },
        ],
      },
    ],
    runs: [
      {
        id: "run-1092",
        role: "Operator",
        title: "Formal verification tooling study",
        model: "claude-opus-5-5",
        host: "build-mac-1",
        attach: "tmux attach -t run-1092",
        status: "done",
        started: BASE_MS + 2 * M,
        finished: BASE_MS + 19 * M,
        dollars: 1.84,
        tokens: { input: 142800, output: 11420, cached: 98400 },
        result: "I wrote the record to `~/notes/shopdb-v2/research/RS-tooling-fv.md`.\n\nRecommend **Verus** for the pure I/O-free ShopDB WAL and MVCC core.\n\n- Proved monotonicity and crash-recovery invariants in `4.2s`.\n- Zero runtime overhead in production builds.\n- Keep Kani only for small FFI boundary harnesses.",
        produced: [
          {
            kind: "record",
            title: "RS-tooling-fv.md",
            path: "context/shopdb-v2/research/RS-tooling-fv.md",
            url: "https://github.com/acme/shop-docs/pull/522",
            body: "### Recommendation\nAdopt Verus on pure Rust modules under `crates/shopdb/src/core/`.\n\n- Keep async I/O outside verified state transitions.\n- Gate `wal_core` and `mvcc_lock` in CI.",
          },
          {
            kind: "pr",
            title: "shop#9801",
            path: "crates/shopdb/src/wal_core.rs",
            url: "https://github.com/acme/shop/pull/9801",
          },
        ],
        has_steps: true,
        step_count: 3,
      },
    ],
  },
};

export const BLOCK_EXAMPLES: BlockExample[] = [
  {
    id: "text",
    kind: "text",
    description: "Markdown prose with inline code, links, lists, and subject references.",
    doc: {
      title: "ShopDB v2 Rollout Note",
      blocks: [
        {
          kind: "text",
          title: "Summary",
          text: "The WAL split landed on `staging-1` with **zero regressions**. See {run-1092|the verifier benchmark} before approving the stack.\n\n- Linearizable reads verified across 3 replicas\n- Snapshot compaction stayed under `18ms` p99",
        },
      ],
    },
  },
  {
    id: "story-beats",
    kind: "story",
    description: "Stepped narrative walked one beat at a time (applet format).",
    doc: {
      title: "Why We Are Splitting the WAL Core",
      blocks: [
        {
          kind: "story",
          title: "The story in three beats",
          beats: [
            { label: "Why", text: "Async I/O lived inside the WAL transition loop, blocking deterministic formal proofs." },
            { label: "Where it stands", text: "Pure state transitions now live in `wal_core.rs` and pass 14 Verus invariants in 4.2 seconds." },
            { label: "At stake", text: "Approving `shop#9801` unblocks two waiting builder lanes before Friday's cutover." },
          ],
        },
      ],
    },
  },
  {
    id: "story-doc",
    kind: "story",
    description: "What happened / why it matters / standing rulings (doc format).",
    doc: {
      title: "Verifier Selection Context",
      blocks: [
        {
          kind: "story",
          happened: "Verus proved all 14 WAL invariants in 4.2s while Kani timed out after 10 minutes on ring buffers.",
          matters: "Fast proofs can gate every PR in CI without slowing the merge queue.",
          rulings: ["Never add a CI gate that takes more than 60 seconds on the hot path."],
        },
      ],
    },
  },
  {
    id: "callout",
    kind: "callout",
    description: "Highlighted prose block with semantic tone.",
    doc: {
      title: "Release Window Notice",
      blocks: [
        {
          kind: "callout",
          title: "Window opens at 2:00 PM Pacific",
          text: "Staging passed on f3a6f23; both migration PRs are ready to land together.",
          tone: "good",
        },
      ],
    },
  },
  {
    id: "risk",
    kind: "risk",
    description: "Named risk to weigh with warn or bad severity and markdown prose body.",
    doc: {
      title: "Migration Risk",
      blocks: [
        {
          kind: "risk",
          title: "WAL format compatibility during rolling restart",
          text: "Check two ordering constraints before cutover:\n\n1. Deploy v2-capable readers before enabling writers.\n2. Keep `wal_v2_write` off until every replica finishes restarting.",
          tone: "warn",
        },
      ],
    },
  },
  {
    id: "compare",
    kind: "compare",
    description: "Side-by-side option cards with points, code, and recommendation.",
    doc: {
      title: "Formal Verifier Tradeoffs",
      blocks: [
        {
          kind: "compare",
          title: "Compare verifiers",
          options: [
            {
              title: "Verus",
              recommended: true,
              consequence: "Proves unbounded invariants on pure Rust modules in seconds.",
              points: ["+ 4.2s proof runtime in CI", "+ Zero runtime overhead", "- Requires isolating pure core from async I/O"],
            },
            {
              title: "Kani",
              consequence: "Model-checks arbitrary Rust with bounded unwinding.",
              points: ["+ Works on existing code without refactor", "- State explosion on queue depth > 4"],
            },
          ],
        },
      ],
    },
  },
  {
    id: "before_after",
    kind: "before_after",
    description: "Before and after state comparison that stacks on narrow screens.",
    doc: {
      title: "Cutover Impact",
      blocks: [
        {
          kind: "before_after",
          title: "What changes for operators",
          before: "WAL invariants are only checked by nightly fuzzers; regressions surface hours after merge.",
          after: "Every PR touching `wal_core` runs 14 mathematical proofs in 4.2s before merge.",
        },
      ],
    },
  },
  {
    id: "before_after-images",
    kind: "before_after",
    description: "Before and after image pair using before_after with click-to-zoom lightbox.",
    doc: {
      title: "WAL Latency Before and After",
      blocks: [
        {
          kind: "before_after",
          title: "Replay latency profile",
          before: {
            src: DEMO_BEFORE_IMG_SRC,
            alt: "Before extraction: coupled async WAL with 210 ms p99 append latency",
            caption: "Coupled lock held across disk fsync",
          },
          after: {
            src: DEMO_AFTER_IMG_SRC,
            alt: "After extraction: pure wal_core with 38 ms p99 append latency and 14 Verus proofs",
            caption: "Pure wal_core verified in 4.2s",
          },
          caption: "Synthetic write replay measured on staging-1.",
        },
      ],
    },
  },
  {
    id: "table",
    kind: "table",
    description: "Structured table with horizontal scroll wrapper for narrow screens.",
    doc: {
      title: "Verifier Benchmark Results",
      blocks: [
        {
          kind: "table",
          title: "Suite timings",
          columns: ["Module", "Tool", "Invariants", "Runtime"],
          rows: [
            ["wal_core", "Verus", "14", "4.2s"],
            ["mvcc_lock", "Verus", "9", "2.8s"],
            ["ffi_codec", "Kani", "4", "18.5s"],
          ],
        },
      ],
    },
  },
  {
    id: "table-toned",
    kind: "table",
    description: "Table with toned cells and rows highlighting health states.",
    doc: {
      title: "Rollout Health by Service",
      blocks: [
        {
          kind: "table",
          title: "Canary status",
          columns: ["Service", "Canary", "p99", "State"],
          rows: [
            ["checkout-api", "100%", "18ms", { text: "Healthy", tone: "good" }],
            ["billing-worker", "60%", "24ms", { text: "Rolling", tone: "info" }],
            ["inventory-sync", "50%", "42ms", { text: "Watching", tone: "warn" }],
            { cells: ["search-index", "10%", "290ms", { text: "Held", tone: "bad" }], tone: "bad" },
            ["reports-export", "0%", "—", { text: "Not started", tone: "plain" }],
          ],
        },
      ],
    },
  },
  {
    id: "options",
    kind: "options",
    description: "Interactive or preview decision option buttons with recommendation.",
    doc: {
      title: "Choose the CI Proof Policy",
      blocks: [
        {
          kind: "options",
          title: "How should Verus run on pull requests?",
          card: "dec-401",
          recommended: "Gate core modules",
          options: [
            { label: "Gate core modules", detail: "Block merge if any proof in wal_core or mvcc fails.", cost: "+4s CI time" },
            { label: "Advisory only", detail: "Post warnings on the PR without blocking merge.", cost: "Zero merge delay" },
          ],
        },
      ],
    },
  },
  {
    id: "status",
    kind: "status",
    description: "Single status badge line.",
    doc: {
      title: "Staging Cluster",
      blocks: [{ kind: "status", state: "working", text: "Replaying production read traffic on staging-1." }],
    },
  },
  {
    id: "status-list",
    kind: "status",
    description: "Compact status list grouping several named states in one card.",
    doc: {
      title: "Cutover Readiness",
      blocks: [
        {
          kind: "status",
          title: "Subsystem checks",
          items: [
            { label: "WAL core", state: "done", text: "14 Verus proofs green in 4.2s." },
            { label: "Staging replay", state: "working", text: "Replaying 120k writes on staging-1." },
            { label: "Merge gate", state: "waiting", text: "Waits on verifier choice." },
            { label: "Prod cutover", state: "todo", text: "Starts after staging holds clean for 30 minutes." },
          ],
        },
      ],
    },
  },
  {
    id: "change",
    kind: "change",
    description: "Full PR review card with lead, body sections, video-first media strip, rendered diagrams, checks, review state, and stack position.",
    doc: {
      title: "WAL Extraction Pull Request",
      blocks: [
        {
          kind: "change",
          repo: "acme/shop",
          number: 9801,
          key: "shop#9801",
          card: "tap:shop#9801",
          title: "Extract pure WAL state machine for verification",
          headline: "Extract pure WAL state machine",
          author: "dana",
          branch: "wal-core-split",
          base: "main",
          head: "f3a6f2391b02",
          status: "Ready to land",
          tone: "good",
          labels: ["storage", "verified"],
          additions: 312,
          deletions: 184,
          changedFiles: 6,
          lead: {
            why: "I/O callbacks lived inside the WAL transition loop and blocked deterministic formal proofs.",
            what: "Moves pure frame sequencing into `wal_core` while keeping the on-disk segment format byte-identical.",
            downstream: "Unblocks the Verus proof harness PR (`shop#9804`) and CI gate (`shop#9809`) stacked above it.",
          },
          risk: "Segment recovery order must stay monotonic across rolling restarts; verified with replay tests against v1 fixtures.",
          checks: {
            state: "pass",
            total: 4,
            passed: 4,
            failed: 0,
            pending: 0,
            items: [
              { name: "cargo test --workspace", state: "passed" },
              { name: "cargo verus verify --crate wal_core", state: "passed" },
              { name: "staging-1 synthetic replay", state: "passed" },
              { name: "clippy + fmt", state: "passed" },
            ],
          },
          review: {
            decision: "approved",
            reviewers: [
              { author: "alex", state: "APPROVED" },
              { author: "priya", state: "APPROVED" },
            ],
          },
          media: [
            {
              kind: "image",
              src: DEMO_IMAGE_SRC,
              alt: "Staging verification dashboard showing 14 of 14 Verus invariants verified and 38 ms p99 latency",
              caption: "staging-1 steady-state metrics after replay.",
            },
            {
              kind: "video",
              src: DEMO_VIDEO_SRC,
              poster: DEMO_VIDEO_POSTER,
              alt: "Walkthrough of ShopDB WAL extraction, Verus proofs, and staging replay",
              caption: "Walkthrough recorded on staging-1 (renders ahead of images even when listed after).",
              chapters: [
                { at: 0, label: "WAL core split" },
                { at: 1.5, label: "Verus proof suite" },
                { at: 3, label: "Staging replay green" },
              ],
            },
          ],
          diagrams: [
            {
              title: "Architecture boundary",
              caption: "Pure transitions isolate behind wal_core before async disk flush.",
              arch: {
                arch: 1,
                name: "shopdb-wal-pr",
                title: "ShopDB WAL Split",
                groups: [
                  { id: "runtime", label: "Runtime Process", kind: "zone" },
                  { id: "storage", label: "Durable Layer", kind: "zone" },
                ],
                nodes: [
                  { id: "client", name: "Query Client", role: "Submits writes", kind: "actor" },
                  { id: "wal-core", name: "WAL Core", role: "Pure verified transitions", kind: "service", group: "runtime" },
                  { id: "io-worker", name: "I/O Worker", role: "Batches fsync frames", kind: "worker", group: "runtime" },
                  { id: "wal-log", name: "Segment Log", role: "Append-only WAL", kind: "log", medium: "disk", group: "storage" },
                ],
                edges: [
                  { from: "client", to: "wal-core", kind: "sync", label: "append" },
                  { from: "wal-core", to: "io-worker", kind: "async", label: "frame" },
                  { from: "io-worker", to: "wal-log", kind: "copy", label: "fsync" },
                ],
              },
            },
            {
              title: "Verification gate flow",
              format: "mermaid",
              source: "flowchart LR\n  A[wal_core diff] --> B[Verus 14 invariants]\n  B --> C[staging-1 replay]\n  C --> D[Ready to land]",
              caption: "Drawn by visualRenderer when provided, or shown as highlighted code.",
            },
          ],
          sections: {
            summary: "Splits pure WAL state transitions out of `wal_io.rs` into a dependency-free `wal_core` module with zero wire-format changes.",
            refresher: "ShopDB appends every transaction frame to a segmented WAL before acknowledging commits. Until now, sequence assignment and disk `fsync` shared one async mutex.",
            stored_data: "No schema or WAL frame header changes. Existing v1 segments replay byte-for-byte with identical CRC32C checksums.",
            surprise: "Removing the lock hold across `fsync` dropped synthetic p99 append latency from `210ms` to `38ms` as a side effect.",
            show_me: "Run `cargo verus verify --crate wal_core` (4.2s) and replay fixture `tests/wal_v1_crash.bin` with zero divergence.",
            plan: "Delivers Milestone 1 of the ShopDB v2 verification plan on schedule without adding a feature flag.",
            staging: "Live on `staging-1` at `f3a6f23`; 120k synthetic writes replayed with 0 drift and 38ms p99.",
          },
          stack: {
            position: 1,
            total: 3,
            decides: true,
            items: [
              { key: "shop#9801", title: "Extract pure WAL state machine", head: "f3a6f2391b02", status: "Ready to land", current: true },
              { key: "shop#9804", title: "Add linearizable read barrier", head: "9c12ab448e11", status: "Ready to land" },
              { key: "shop#9809", title: "Emit WAL verification metrics", head: "4b7701d9e0fa", status: "Testing on staging" },
            ],
          },
          files: [
            "crates/shopdb/src/wal_core.rs",
            "crates/shopdb/src/wal_io.rs",
            "crates/shopdb/src/lib.rs",
            "crates/shopdb/tests/wal_v1_replay.rs",
          ],
          options: ["Approve", "Hold"],
        },
      ],
    },
  },
  {
    id: "video",
    kind: "video",
    description: "Playable video with poster, alt text, caption, and clickable seek chapters.",
    doc: {
      title: "WAL Extraction Walkthrough",
      blocks: [
        {
          kind: "video",
          title: "Staging verification walkthrough",
          src: DEMO_VIDEO_SRC,
          poster: DEMO_VIDEO_POSTER,
          alt: "Walkthrough of ShopDB WAL split, Verus proofs, and staging replay",
          caption: "Recorded on staging-1 after extracting wal_core. Select any chapter to jump directly.",
          chapters: [
            { at: 0, label: "WAL core split" },
            { at: 1.5, label: "Verus proof suite" },
            { at: 3, label: "Staging replay green" },
          ],
        },
      ],
    },
  },
  {
    id: "image",
    kind: "image",
    description: "Responsive image with caption and click-to-zoom lightbox.",
    doc: {
      title: "Staging Replay Snapshot",
      blocks: [
        {
          kind: "image",
          title: "staging-1 steady-state metrics",
          src: DEMO_IMAGE_SRC,
          alt: "Staging verification dashboard showing 14 of 14 Verus invariants verified and 38 ms p99 latency",
          caption: "Click the image to inspect full size in the lightbox.",
        },
      ],
    },
  },
  {
    id: "diagram-arch",
    kind: "diagram",
    description: "Interactive architecture map rendered from arch:1 JSON.",
    doc: {
      title: "ShopDB Verification Architecture",
      blocks: [
        {
          kind: "diagram",
          title: "System boundaries",
          caption: "Click any component to inspect its role.",
          arch: {
            arch: 1,
            name: "shopdb-wal",
            title: "ShopDB WAL",
            groups: [
              { id: "host", label: "Storage Host", kind: "machine" },
              { id: "runtime", label: "Runtime Process", kind: "process", in: "host" },
              { id: "storage", label: "Durable Layer", kind: "zone" },
            ],
            nodes: [
              { id: "client", name: "Query Client", role: "Submits transactional writes", kind: "actor" },
              { id: "wal-core", name: "WAL Core", role: "Pure verified state transitions", kind: "service", group: "runtime" },
              { id: "io-worker", name: "I/O Worker", role: "Flushes frames to disk", kind: "worker", group: "runtime" },
              { id: "wal-log", name: "Segment Log", role: "Append-only WAL frames", kind: "log", medium: "disk", group: "storage" },
            ],
            edges: [
              { from: "client", to: "wal-core", kind: "sync", label: "append" },
              { from: "wal-core", to: "io-worker", kind: "async", label: "frame" },
              { from: "io-worker", to: "wal-log", kind: "copy", label: "fsync" },
            ],
          },
        },
      ],
    },
  },
  {
    id: "diagram",
    kind: "diagram",
    description: "Mermaid or Graphviz DOT source drawn by the host's visualRenderer, shown as code without one.",
    doc: {
      title: "Proof Pipeline Flow",
      blocks: [
        {
          kind: "diagram",
          title: "PR verification pipeline",
          format: "mermaid",
          source: "flowchart LR\n  A[Open PR] --> B[Extract wal_core]\n  B --> C{Verus proofs}\n  C -->|Pass| D[Staging deploy]\n  C -.->|Fail| E[Block merge]",
          caption: "Every PR touching wal_core runs proofs before staging.",
        },
      ],
    },
  },
  {
    id: "chart",
    kind: "chart",
    description: "SVG bar, line, or area chart from direct data or a top-level spec subset (categorical x, linear y; not full Vega-Lite).",
    doc: {
      title: "Proof Verification Latency",
      blocks: [
        {
          kind: "chart",
          title: "Verification time by module (seconds)",
          chartType: "bar",
          xLabel: "Module",
          yLabel: "Seconds",
          data: [
            { x: "wal_core", y: 4.2 },
            { x: "mvcc_lock", y: 2.8 },
            { x: "btree_key", y: 5.6 },
            { x: "txn_log", y: 3.1 },
          ],
        },
      ],
    },
  },
  {
    id: "code",
    kind: "code",
    description: "Syntax-highlighted code block.",
    doc: {
      title: "Verified LSN Transition",
      blocks: [
        {
          kind: "code",
          title: "wal_core.rs",
          language: "rust",
          source: 'pub fn next_lsn(prev: u64) -> Option<u64> {\n    prev.checked_add(1)\n}',
          caption: "Pure transition proven overflow-free.",
        },
      ],
    },
  },
  {
    id: "code-repo-config",
    kind: "code",
    description: "Code block coloured with a declarative language definition loaded from repo config.",
    codeLanguages: DEMO_CODE_LANGUAGES,
    doc: {
      title: "Repo-Configured Quarry Pipeline",
      blocks: [
        {
          kind: "code",
          title: "alert_rollups.qry",
          language: "quarry",
          source: [
            "// Roll up noisy alerts per service",
            "pipeline @alerts -> Stream<Metric> {",
            "  stage filter where active == true && retries <= 3",
            "  |> window 60s",
            '  |> emit {|service={{@name}}|} count(@id)',
            "}",
          ].join("\n"),
          caption: "Highlighted from declarative repo config using shared cc-ui token colours.",
        },
      ],
    },
  },
  {
    id: "diff",
    kind: "diff",
    description: "File-by-file code diff with hunks and inline bot/human review comments.",
    doc: {
      title: "PR Diff Preview",
      blocks: [{ kind: "diff", title: "Changes in shop#9801", scope: "lane:shopdb-v2" }],
    },
    rows: SHARED_ROWS,
  },
  {
    id: "tasks",
    kind: "tasks",
    description: "Task progress view with shared time axis, role swimlanes, dollars, produced records, and 390px list collapse.",
    doc: {
      title: "ShopDB v2 Tooling Pass",
      blocks: [{ kind: "tasks", title: "Tasks in progress", scope: "ask:ask-1072" }],
    },
    rows: SHARED_ROWS,
  },
  {
    id: "tasks-inline",
    kind: "tasks",
    description: "Inline task checklist with done ring and states, requiring no host rows.",
    doc: {
      title: "Cutover Checklist",
      blocks: [
        {
          kind: "tasks",
          title: "Pre-cutover tasks",
          tasks: [
            { title: "Isolate pure WAL state machine", state: "done", role: "Builder" },
            { title: "Run 120k synthetic replay on staging-1", state: "done", role: "Verifier" },
            { title: "Flip wal_v2_write on canary shard", state: "working", role: "Operator", detail: "Monitoring p99 append latency" },
            { title: "Approve verifier policy on main", state: "waiting", detail: "Waits on sign-off for CI gate mode" },
            { title: "Enable CI proof gate on main", state: "todo", detail: "Not started; follows canary hold window" },
          ],
        },
      ],
    },
  },
  {
    id: "cards",
    kind: "cards",
    description: "Gallery of embedded queue cards for a scope or fixed item ids.",
    doc: {
      title: "Scoped Cards",
      blocks: [{ kind: "cards", title: "Open items", scope: "lane:shopdb-v2" }],
    },
    rows: SHARED_ROWS,
  },
  {
    id: "live",
    kind: "live",
    description: "Live status rows for scoped subjects.",
    doc: {
      title: "Active Workstream Items",
      blocks: [{ kind: "live", title: "Live work", scope: "lane:shopdb-v2" }],
    },
    rows: SHARED_ROWS,
  },
  {
    id: "progress",
    kind: "progress",
    description: "Stage bar of ordered steps or flat completion bar.",
    doc: {
      title: "Cutover Stages",
      blocks: [
        {
          kind: "progress",
          title: "Steps to cutover",
          scope: "lane:shopdb-v2",
          steps: [
            { label: "Research", items: ["ord-1"] },
            { label: "Core split", items: ["ord-2"] },
            { label: "Proofs", items: ["ord-3"] },
            { label: "CI gate", items: ["ord-4"] },
          ],
        },
      ],
    },
    rows: SHARED_ROWS,
  },
  {
    id: "progress-inline",
    kind: "progress",
    description: "Inline stage bar using done/total counts or explicit states with no host rows.",
    doc: {
      title: "Migration Progress",
      blocks: [
        {
          kind: "progress",
          title: "Rollout stages",
          steps: [
            { label: "Schema", state: "done", done: 3, total: 3 },
            { label: "Backfill", state: "working", done: 2, total: 4 },
            { label: "Approval", state: "waiting", text: "Waiting on verifier pick" },
            { label: "Cutover", state: "todo", done: 0, total: 2 },
          ],
        },
      ],
    },
  },
  {
    id: "path",
    kind: "path",
    description: "Ordered milestone track listing each step's items.",
    doc: {
      title: "Path to Done",
      blocks: [
        {
          kind: "path",
          title: "Milestones",
          scope: "lane:shopdb-v2",
          steps: [
            { label: "1. Foundation", items: ["ord-1", "ord-2"] },
            { label: "2. Verification", items: ["ord-3"] },
            { label: "3. Rollout", items: ["ord-4"] },
          ],
        },
      ],
    },
    rows: SHARED_ROWS,
  },
  {
    id: "path-howto",
    kind: "path",
    description: "Inline numbered how-to steps with prose, optional state pills, and step images.",
    doc: {
      title: "Try the WAL Verifier Locally",
      blocks: [
        {
          kind: "path",
          title: "Try it in three steps",
          steps: [
            {
              label: "Run the Verus proof suite",
              state: "done",
              text: "Verify all 14 WAL append invariants in under five seconds:\n\n```sh\ncargo verus verify --crate wal_core\n```",
            },
            {
              label: "Replay the v1 crash fixture",
              state: "working",
              text: "Confirm byte-identical segment recovery against `tests/wal_v1_crash.bin`.",
              image: {
                src: DEMO_IMAGE_SRC,
                alt: "Staging verification dashboard showing 14 of 14 Verus invariants verified",
                caption: "Expected steady-state verification metrics.",
              },
            },
            {
              label: "Enable the CI gate",
              state: "todo",
              text: "Turn on `wal_v2_gate` once both stacked PRs pass staging.",
            },
          ],
        },
      ],
    },
  },
  {
    id: "timeline",
    kind: "timeline",
    description: "Live chronological feed of moments in scope.",
    doc: {
      title: "Recent Activity",
      blocks: [{ kind: "timeline", title: "What moved lately", scope: "lane:shopdb-v2" }],
    },
    rows: SHARED_ROWS,
  },
  {
    id: "timeline-events",
    kind: "timeline",
    description: "Inline dated event list with optional kinds, details, and tones.",
    doc: {
      title: "Rollout Log",
      blocks: [
        {
          kind: "timeline",
          title: "Key milestones",
          events: [
            { at: "2026-12-16", kind: "live", tone: "good", text: "Staging replay clean at 38ms p99 across 120k writes" },
            { at: "2026-12-15", kind: "deploy", tone: "info", text: "Started 50% canary replay on staging-1" },
            { at: "2026-12-14", kind: "merged", tone: "good", text: "shop#9801: Extract pure WAL state machine", url: "https://github.com/acme/shop/pull/9801" },
            { at: "2026-12-12", kind: "failed", tone: "warn", detail: "Kani", text: "Bounded queue unwind timed out after 10 minutes" },
          ],
        },
      ],
    },
  },
  {
    id: "run",
    kind: "run",
    description: "Run output: open markdown answer, produced records and PRs with inline record body, lazy tool-call transcript, and facts below.",
    doc: {
      title: "Run Output · run-1092",
      blocks: [
        {
          kind: "run",
          run: "run-1092",
          title: "Formal verification tooling study",
          role: "Operator",
          status: "done",
          started: "2026-12-07T18:02:00Z",
          finished: "2026-12-07T18:19:00Z",
          result: "I wrote the record to `~/notes/shopdb-v2/research/RS-tooling-fv.md`.\n\nRecommend **Verus** for the pure I/O-free ShopDB WAL and MVCC core.\n\n- Proved monotonicity and crash-recovery invariants in `4.2s`.\n- Zero runtime overhead in production builds.\n- Keep Kani only for small FFI boundary harnesses.",
          produced: [
            {
              kind: "record",
              title: "RS-tooling-fv.md",
              path: "context/shopdb-v2/research/RS-tooling-fv.md",
              url: "https://github.com/acme/shop-docs/pull/522",
              body: "### Recommendation\nAdopt Verus on pure Rust modules under `crates/shopdb/src/core/`.\n\n- Keep async I/O outside verified state transitions.\n- Gate `wal_core` and `mvcc_lock` in CI.",
            },
            {
              kind: "pr",
              title: "shop#9801",
              path: "crates/shopdb/src/wal_core.rs",
              url: "https://github.com/acme/shop/pull/9801",
            },
          ],
          has_steps: true,
          step_count: 3,
          dollars: 1.84,
          model: "claude-opus-5-5",
          host: "build-mac-1",
          attach: "tmux attach -t run-1092",
          tokens: { input: 142800, output: 11420, cached: 98400 },
        },
      ],
    },
  },
  {
    id: "custom",
    kind: "custom",
    description: "Sandboxed <iframe sandbox=\"allow-scripts\"> applet with kit bridge.",
    doc: {
      title: "Interactive Budget Simulator",
      blocks: [
        {
          kind: "custom",
          title: "Live scope widget",
          scope: "ask:ask-1072",
          height: 150,
          html: '<div id="app" data-kit-component="custom"></div>',
          css: ".wrap{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:12px;border:1px solid var(--line);border-radius:10px;background:#fff}",
          code: 'const root = document.getElementById("app"); kit.live((rows) => { const tasks = rows.tasks || []; const done = tasks.filter((t) => t.state === "done").length; kit.patch(root, `<div class="wrap" data-key="sim">${kit.ring(done, tasks.length, "tasks")}<div><strong>${done} of ${tasks.length} complete</strong><p style="margin:4px 0 0;color:var(--muted);font-size:12px">Rendered inside an opaque sandboxed iframe.</p></div><button class="kit-btn primary" data-kit-answer="dec-401" data-label="Adopt Verus">Approve Verus</button></div>`); });',
        },
      ],
    },
    rows: SHARED_ROWS,
  },
];

export const COMPOSITE_EXAMPLE: { doc: PageDoc; rows: RowsMap } = {
  doc: {
    title: "ShopDB v2 Tooling Pass",
    summary: "Formal verification rollout across the WAL core, pending verifier choice and two ready PRs.",
    glance: {
      tone: "warn",
      status: "2 of 5 tasks done · 1 waiting on you",
      changed: "Verus proved all 14 WAL invariants in 4.2s on staging-1.",
      next: "Pick Verus and approve the WAL split PR",
      why: "because two builders wait on it before wiring CI.",
    },
    blocks: [
      { kind: "cards", title: "Needs your call", scope: "lane:shopdb-v2" },
      { kind: "tasks", title: "Task progress", scope: "ask:ask-1072" },
      {
        kind: "story",
        title: "The story",
        beats: [
          { label: "Why", text: "Async I/O blocked formal verification of WAL append invariants." },
          { label: "Where it stands", text: "`wal_core.rs` isolates pure state transitions and verifies in `4.2s`." },
          { label: "Next", text: "Approve `shop#9801` and `shop#9804` so CI proofs turn on." },
        ],
      },
      { kind: "change", title: "WAL split", change: "shop#9801", group: "Changes" },
      { kind: "diff", title: "Diff preview", scope: "lane:shopdb-v2", group: "Changes" },
      {
        kind: "diagram",
        title: "WAL verification boundary",
        arch: {
          arch: 1,
          name: "shopdb-wal",
          title: "ShopDB WAL",
          nodes: [
            { id: "client", name: "Query Client", role: "Submits writes", kind: "actor" },
            { id: "wal-core", name: "WAL Core", role: "Pure verified core", kind: "service" },
            { id: "wal-log", name: "Segment Log", role: "Durable WAL", kind: "log", medium: "disk" },
          ],
          edges: [
            { from: "client", to: "wal-core", kind: "sync", label: "append" },
            { from: "wal-core", to: "wal-log", kind: "copy", label: "fsync" },
          ],
        },
      },
      {
        kind: "timeline",
        title: "Recent activity",
        text: "Newest merges, staging passes, and answers",
        scope: "lane:shopdb-v2",
        fold: true,
      },
    ],
  },
  rows: SHARED_ROWS,
};
