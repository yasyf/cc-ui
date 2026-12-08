import type { PageDoc, RowsMap } from "./types.ts";

export interface BlockExample {
  id: string;
  kind: string;
  description: string;
  doc: PageDoc;
  rows?: RowsMap;
}

const BASE_MS = Date.parse("2026-12-07T18:00:00Z");
const M = 60_000;

export const DEMO_NOW = BASE_MS + 42 * M;

export const DEMO_RUN_STEPS = [
  {
    id: "s1",
    tool: "read",
    arg: "crates/sandsql/src/wal.rs",
    ok: true,
    at: BASE_MS + 3 * M,
    duration_ms: 42,
    input: '{"path":"crates/sandsql/src/wal.rs","offset":1,"limit":120}',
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
        title: "Compare Verus vs Kani on SandSQL executor core",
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
          url: "https://github.com/Forge-AI/design-docs/pull/522",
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
          url: "https://github.com/Forge-AI/design-docs/pull/524",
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
          title: "monorepo#9812",
          url: "https://github.com/Forge-AI/monorepo/pull/9812",
        },
      },
    ],
  },
  "lane:ssql-v2": {
    decisions: [
      {
        id: "dec-401",
        card: "dec-401",
        title: "Pick the formal verifier for the SandSQL v2 storage core",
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
        key: "monorepo#9801",
        card: "tap:monorepo#9801",
        title: "Extract pure WAL state machine for verification",
        headline: "Extract pure WAL state machine",
        url: "https://github.com/Forge-AI/monorepo/pull/9801",
        href: "#/item/pr-9801",
        head: "f3a6f2391b02",
        status: "Ready to land",
        tone: "good",
        checks: "pass",
        review: "approved",
        staging: "Tested on staging-1 at f3a6f23, passed",
        staging_status: "Passed on staging",
        staging_tone: "good",
        staging_proof: "https://buildkite.com/forge/staging/builds/4412",
        approve_plain: "Approve queues it for merge at once",
        waiting: true,
        ready: true,
        options: ["Approve", "Hold"],
        lead: {
          why: "I/O callbacks prevented running proofs on the WAL state transitions.",
          what: "Splits pure state transitions into wal_core without altering wire format.",
          downstream: "Unblocks the Verus proof harness PR stacked above it.",
        },
      },
      {
        id: "pr-9804",
        key: "monorepo#9804",
        card: "tap:monorepo#9804",
        title: "Add linearizable read barrier to snapshot reader",
        headline: "Add linearizable read barrier",
        url: "https://github.com/Forge-AI/monorepo/pull/9804",
        href: "#/item/pr-9804",
        head: "9c12ab448e11",
        status: "Ready to land",
        tone: "good",
        checks: "pass",
        review: "approved",
        staging: "Tested on staging-2 at 9c12ab4, passed",
        staging_status: "Passed on staging",
        staging_tone: "good",
        approve_plain: "Lands right after monorepo#9801",
        waiting: true,
        ready: true,
        options: ["Approve", "Hold"],
      },
      {
        id: "pr-9809",
        key: "monorepo#9809",
        card: "tap:monorepo#9809",
        title: "Emit WAL verification metrics to Datadog",
        headline: "Emit WAL verification metrics",
        url: "https://github.com/Forge-AI/monorepo/pull/9809",
        href: "#/item/pr-9809",
        head: "4b7701d9e0fa",
        status: "Testing on staging",
        tone: "warn",
        checks: "pending",
        review: "approved",
        staging_status: "Running on staging",
        staging_tone: "warn",
        waiting: false,
        ready: false,
      },
    ],
    items: [
      { id: "ord-1", title: "Evaluate formal verification tools", status: "done", href: "#/item/ord-1" },
      { id: "ord-2", title: "Split pure WAL core module", status: "done", href: "#/item/ord-2" },
      { id: "ord-3", title: "Prove append invariants with Verus", status: "working", progress: "Editing wal/append.rs", href: "#/item/ord-3" },
      { id: "ord-4", title: "Gate SandSQL merges on proof suite", status: "held", reason: "Waits on verifier choice", href: "#/item/ord-4" },
    ],
    moments: [
      { id: "m-1", at: BASE_MS + 38 * M, kind: "merged", text: "monorepo#9798: Pin Rust toolchain for verification builds", url: "https://github.com/Forge-AI/monorepo/pull/9798" },
      { id: "m-2", at: BASE_MS + 31 * M, kind: "answered", detail: "Adopt Verus", text: "Formal verification shortlist" },
      { id: "m-3", at: BASE_MS + 19 * M, kind: "live", text: "Staging verification cluster healthy on staging-1" },
    ],
    metrics: {
      decisions: 1,
      approvals: 2,
      ready: 2,
      done: 5,
      total: 9,
      landed_14d: [1, 0, 2, 1, 3, 2, 0, 1, 4, 2, 3, 1, 2, 3],
    },
    cost: {
      dollars: 14.82,
      meta_share: 0.12,
      per_merged_change: 2.96,
      per_answered_ask: 1.85,
      by: {
        lane: { "SandSQL v2": 9.4, "Dashboard pages": 3.62, "System improvements": 1.8 },
        role: { Builder: 7.5, Operator: 4.9, Reviewer: 2.42 },
        model: { "claude-opus-5-5": 8.9, "gpt-5.6-sol": 4.12, "gemini-4-neon": 1.8 },
      },
      ceilings: {
        incident: [0, 50],
        priority: [13.02, 80],
        meta: [1.8, 15],
      },
    },
    diffs: [
      {
        id: "monorepo#9801",
        title: "Extract pure WAL state machine",
        head: "f3a6f2391b02",
        files: [
          {
            path: "crates/sandsql/src/wal_core.rs",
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
            path: "crates/sandsql/src/wal_core.rs",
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
        host: "forge-studio",
        status: "done",
        started: BASE_MS + 2 * M,
        finished: BASE_MS + 19 * M,
        dollars: 1.84,
        tokens: { input: 142800, output: 11420, cached: 98400 },
        result: "I wrote the record to `~/.vcache/scratch/ssql-v2/research/RS-tooling-fv.md`.\n\nRecommend **Verus** for the pure I/O-free SandSQL WAL and MVCC core.\n\n- Proved monotonicity and crash-recovery invariants in `4.2s`.\n- Zero runtime overhead in production builds.\n- Keep Kani only for small FFI boundary harnesses.",
        produced: [
          {
            kind: "record",
            title: "RS-tooling-fv.md",
            path: "context/ssql-v2/research/RS-tooling-fv.md",
            url: "https://github.com/Forge-AI/design-docs/pull/522",
            body: "### Recommendation\nAdopt Verus on pure Rust modules under `crates/sandsql/src/core/`.\n\n- Keep async I/O outside verified state transitions.\n- Gate `wal_core` and `mvcc_lock` in CI.",
          },
          {
            kind: "pr",
            title: "monorepo#9801",
            path: "crates/sandsql/src/wal_core.rs",
            url: "https://github.com/Forge-AI/monorepo/pull/9801",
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
      title: "SandSQL v2 Rollout Note",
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
            { label: "At stake", text: "Approving `monorepo#9801` unblocks two waiting builder lanes before Friday's cutover." },
          ],
        },
      ],
    },
  },
  {
    id: "story-doc",
    kind: "story",
    description: "What happened / why it matters / standing rulings (ccu Doc format).",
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
    description: "Single high-signal line with semantic tone.",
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
    description: "Named risk to weigh with warn or bad severity.",
    doc: {
      title: "Migration Risk",
      blocks: [
        {
          kind: "risk",
          title: "WAL format compatibility during rolling restart",
          text: "Old readers reject v2 checkpoint frames if upgraded out of order. Deploy readers before enabling writers; guarded by feature flag `wal_v2_write`.",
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
    id: "change",
    kind: "change",
    description: "Embedded pull request card bound to live change rows.",
    doc: {
      title: "WAL Extraction Change",
      blocks: [{ kind: "change", change: "monorepo#9801" }],
    },
    rows: { all: SHARED_ROWS["lane:ssql-v2"]! },
  },
  {
    id: "visual",
    kind: "visual",
    description: "ccu Doc visual block supporting arch, mermaid, dot, chart, compare, and code.",
    doc: {
      title: "Architecture Visual",
      blocks: [
        {
          kind: "visual",
          visual: "compare",
          caption: "Wire encoding options",
          source: JSON.stringify({
            options: [
              { name: "Compact binary", recommended: true, language: "rust", code: "struct Frame { lsn: u64, crc: u32 }", points: ["+ 40% smaller WAL segments", "+ Zero-copy decode"] },
              { name: "JSON lines", language: "json", code: '{"lsn": 42, "crc": 991}', points: ["+ Human readable", "- 3x disk footprint"] },
            ],
          }),
        },
      ],
    },
  },
  {
    id: "diagram",
    kind: "diagram",
    description: "Interactive architecture map rendered from arch:1 JSON.",
    doc: {
      title: "SandSQL Verification Architecture",
      blocks: [
        {
          kind: "diagram",
          title: "System boundaries",
          caption: "Click any component to inspect its role.",
          arch: {
            arch: 1,
            name: "sandsql-wal",
            title: "SandSQL WAL",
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
    id: "graph",
    kind: "graph",
    description: "Mermaid flowchart or Graphviz DOT graph rendered to SVG.",
    doc: {
      title: "Proof Pipeline Flow",
      blocks: [
        {
          kind: "graph",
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
    description: "SVG bar, line, or area chart (direct data or Vega-Lite spec).",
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
    id: "diff",
    kind: "diff",
    description: "File-by-file code diff with hunks and inline bot/human review comments.",
    doc: {
      title: "PR Diff Preview",
      blocks: [{ kind: "diff", title: "Changes in monorepo#9801", scope: "lane:ssql-v2" }],
    },
    rows: SHARED_ROWS,
  },
  {
    id: "tasks",
    kind: "tasks",
    description: "Task progress view with shared time axis, role swimlanes, dollars, produced records, and 390px list collapse.",
    doc: {
      title: "SandSQL v2 Tooling Pass",
      blocks: [{ kind: "tasks", title: "Tasks in progress", scope: "ask:ask-1072" }],
    },
    rows: SHARED_ROWS,
  },
  {
    id: "waits",
    kind: "waits",
    description: "Stepped queue cards waiting on the owner with follow-up composer.",
    doc: {
      title: "Waiting On You",
      blocks: [{ kind: "waits", title: "Needs your call", scope: "lane:ssql-v2" }],
    },
    rows: SHARED_ROWS,
  },
  {
    id: "approve",
    kind: "approve",
    description: "Grouped PR approval list with checkboxes and batch Approve action.",
    doc: {
      title: "Approve Stack",
      blocks: [{ kind: "approve", title: "Ready for approval", scope: "lane:ssql-v2" }],
    },
    rows: SHARED_ROWS,
  },
  {
    id: "cards",
    kind: "cards",
    description: "Gallery of embedded queue cards for a scope or fixed item ids.",
    doc: {
      title: "Scoped Cards",
      blocks: [{ kind: "cards", title: "Open items", scope: "lane:ssql-v2" }],
    },
    rows: SHARED_ROWS,
  },
  {
    id: "live",
    kind: "live",
    description: "Live status rows for scoped subjects.",
    doc: {
      title: "Active Workstream Items",
      blocks: [{ kind: "live", title: "Live work", scope: "lane:ssql-v2" }],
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
          scope: "lane:ssql-v2",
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
    id: "stack",
    kind: "stack",
    description: "Bottom-first PR stack order with status and Review links.",
    doc: {
      title: "WAL PR Stack",
      blocks: [{ kind: "stack", title: "Landing order", scope: "lane:ssql-v2" }],
    },
    rows: SHARED_ROWS,
  },
  {
    id: "staging",
    kind: "staging",
    description: "Staging verification tiles with proof links.",
    doc: {
      title: "Staging Health",
      blocks: [{ kind: "staging", title: "Tested on staging", scope: "lane:ssql-v2" }],
    },
    rows: SHARED_ROWS,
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
          scope: "lane:ssql-v2",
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
    id: "timeline",
    kind: "timeline",
    description: "Live chronological feed of moments in scope.",
    doc: {
      title: "Recent Activity",
      blocks: [{ kind: "timeline", title: "What moved lately", scope: "lane:ssql-v2" }],
    },
    rows: SHARED_ROWS,
  },
  {
    id: "metrics",
    kind: "metrics",
    description: "Live counts strip with 14-day landed sparkline and completion bar.",
    doc: {
      title: "Workstream Metrics",
      blocks: [{ kind: "metrics", title: "At a glance counts", scope: "lane:ssql-v2" }],
    },
    rows: SHARED_ROWS,
  },
  {
    id: "cost",
    kind: "cost",
    description: "Daily spend summary with breakdowns and ceiling meters.",
    doc: {
      title: "Where the Money Goes",
      blocks: [{ kind: "cost", title: "Spend today", scope: "lane:ssql-v2" }],
    },
    rows: SHARED_ROWS,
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
          result: "I wrote the record to `~/.vcache/scratch/ssql-v2/research/RS-tooling-fv.md`.\n\nRecommend **Verus** for the pure I/O-free SandSQL WAL and MVCC core.\n\n- Proved monotonicity and crash-recovery invariants in `4.2s`.\n- Zero runtime overhead in production builds.\n- Keep Kani only for small FFI boundary harnesses.",
          produced: [
            {
              kind: "record",
              title: "RS-tooling-fv.md",
              path: "context/ssql-v2/research/RS-tooling-fv.md",
              url: "https://github.com/Forge-AI/design-docs/pull/522",
              body: "### Recommendation\nAdopt Verus on pure Rust modules under `crates/sandsql/src/core/`.\n\n- Keep async I/O outside verified state transitions.\n- Gate `wal_core` and `mvcc_lock` in CI.",
            },
            {
              kind: "pr",
              title: "monorepo#9801",
              path: "crates/sandsql/src/wal_core.rs",
              url: "https://github.com/Forge-AI/monorepo/pull/9801",
            },
          ],
          has_steps: true,
          step_count: 3,
          dollars: 1.84,
          model: "claude-opus-5-5",
          host: "forge-studio",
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
    title: "SandSQL v2 Tooling Pass",
    summary: "Formal verification rollout across the WAL core, pending verifier choice and two ready PRs.",
    glance: {
      tone: "warn",
      status: "2 of 5 tasks done · 1 waiting on you",
      changed: "Verus proved all 14 WAL invariants in 4.2s on staging-1.",
      next: "Pick Verus and approve the WAL split PR",
      why: "because two builders wait on it before wiring CI.",
    },
    blocks: [
      { kind: "waits", title: "Needs your call", scope: "lane:ssql-v2" },
      { kind: "tasks", title: "Task progress", scope: "ask:ask-1072" },
      {
        kind: "story",
        title: "The story",
        beats: [
          { label: "Why", text: "Async I/O blocked formal verification of WAL append invariants." },
          { label: "Where it stands", text: "`wal_core.rs` isolates pure state transitions and verifies in `4.2s`." },
          { label: "Next", text: "Approve `monorepo#9801` and `monorepo#9804` so CI proofs turn on." },
        ],
      },
      { kind: "approve", title: "Ready to approve together", scope: "lane:ssql-v2", group: "Changes" },
      { kind: "stack", title: "Stack order", scope: "lane:ssql-v2", group: "Changes" },
      { kind: "staging", title: "Staging tests", scope: "lane:ssql-v2", group: "Changes" },
      { kind: "diff", title: "Diff preview", scope: "lane:ssql-v2", group: "Changes" },
      {
        kind: "diagram",
        title: "WAL verification boundary",
        arch: {
          arch: 1,
          name: "sandsql-wal",
          title: "SandSQL WAL",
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
        scope: "lane:ssql-v2",
        fold: true,
      },
    ],
  },
  rows: SHARED_ROWS,
};
