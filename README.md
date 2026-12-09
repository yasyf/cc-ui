# cc-ui

Component vocabulary, framework-free `<cc-page>` renderer, and headless screenshot layout gate for agent pages.

`cc-ui` owns rendering and document validation only. The host application owns persistence, event streaming, scope resolution, tap validation, and mutations.

## Build artifacts

Run `bun run build` to produce the five artifacts in `dist/`:

| Artifact | Purpose | Size |
| --- | --- | --- |
| `dist/cc-page.js` | Self-contained ECMAScript module registering `<cc-page>` with Shadow DOM styles and zero runtime dependencies | `267,047` bytes (`85,272` gzipped) |
| `dist/page.schema.json` | Draft 2020-12 schema validating `{ title, summary?, glance?, blocks[] }` | `60,438` bytes |
| `dist/arch-map.js` | Standalone ECMAScript module bundle for interactive `arch/v1` architecture diagrams | `148,634` bytes (`51,939` gzipped) |
| `dist/system-map.js` | Standalone ECMAScript module bundle for the underlying system-map renderer | `134,621` bytes (`46,480` gzipped) |
| `dist/arch-map.schema.json` | Draft 2020-12 schema for `arch/v1` architecture documents | `13,473` bytes |

Consumers pin a GitHub release tag, `cc-ui@v<version>`, and copy the needed `dist/` files from that release's assets into their repository.

## Architecture renderer exports

`dist/arch-map.js` and `dist/system-map.js` ship as standalone ECMAScript module bundles with zero runtime imports. `<cc-page>` mounts `arch-map` inside its Shadow DOM for `visual: "arch"` and `diagram` arch blocks.

| Artifact | Package export | Exports |
| --- | --- | --- |
| `dist/arch-map.js` | `cc-ui/arch-map` | `mount`, `validate`, `project`, `toMarkdown` |
| `dist/system-map.js` | `cc-ui/system-map` | `mount`, `validate` |
| `dist/arch-map.schema.json` | `cc-ui/arch-map/schema` | Draft 2020-12 schema for `arch/v1` documents |

## Host embedding

Load `dist/cc-page.js` as a standard module script and feed the element a document plus scoped live rows. Live updates patch the Shadow DOM in place by key so open `<details>`, typed drafts, checkboxes, and active tabs survive streamed updates.

```html
<cc-page id="page"></cc-page>
<script type="module">
  import "./vendor/cc-page.js";

  const el = document.getElementById("page");
  el.rows = {
    "ask:ask-1072": { tasks: [] },
    "lane:shopdb-v2": { decisions: [], prs: [], items: [] },
  };
  el.doc = pageDoc;

  // Call when SSE delivers updated rows for a scope
  sse.addEventListener("rows", (e) => {
    const { scope, rows } = JSON.parse(e.data);
    el.updateRows(scope, rows);
  });

  el.loadSteps = async (runId, after) => {
    const query = after != null ? `?after=${after}` : "";
    const res = await fetch(`/api/run/${encodeURIComponent(runId)}/steps${query}`);
    return res.json();
  };

  // Forward user taps and inputs to the host server
  el.addEventListener("cc-answer", (e) => postAnswer(e.detail));
  el.addEventListener("cc-answers", (e) => postBatchAnswers(e.detail.picks));
  el.addEventListener("cc-open", (e) => navigate(e.detail.route));
  el.addEventListener("cc-ask", (e) => postFollowUp(e.detail));
  el.addEventListener("cc-input", (e) => trackDraft(e.detail));
  el.addEventListener("cc-model", async (e) => {
    for await (const delta of streamCompletion(e.detail.messages)) {
      el.completeResponse(e.detail.id, { delta });
    }
    el.completeResponse(e.detail.id, { done: true });
  });
</script>
```

To render decision and pull-request cards with the host's own card UI instead of cc-ui's built-in cards, assign `el.cardRenderer = (card, container) => void`. When set, `waits`, `cards`, `change`, and `options` blocks mount a slotted light-DOM container and pass each `HostCard` payload with `kind: "decision" | "pr"`, `blockKind`, and the card's fields to the callback. Because cc-ui draws no card markup of its own and projects the container from light DOM, host stylesheets and event handlers apply directly. Leaving `cardRenderer` unset keeps cc-ui's built-in card rendering, and answers emitted from sandboxed `custom` frames always retain `fromCustom: true`.

### Properties and methods

| Member | Type | Purpose |
| --- | --- | --- |
| `el.doc` | `PageDoc \| null` | Document matching `dist/page.schema.json`. |
| `el.rows` | `RowsMap` | Map from a scope key or block `id` to `ScopeRows`. Rows under `all` reach every block. |
| `el.updateRows(scope, patch)` | `(string \| RowsMap, ScopeRows?) => void` | Merges live row slices and patches rendered blocks without losing UI state. |
| `el.now` | `number \| null` | Optional reference timestamp in milliseconds for deterministic `tasks` timelines and screenshots. |
| `headless` attribute | `boolean` | Omits the page title, for a host that already shows it above the element; the summary and blocks still draw. |
| `el.cardRenderer` | `CardRenderer \| null` | Optional host hook `(card, el) => void` to render decision and PR cards inside a slotted light-DOM container instead of cc-ui drawing its own. |
| `el.visualRenderer` | `VisualRenderer \| null` | Optional host hook `(host, kind, source) => void` to override built-in visual rendering. |
| `el.loadSteps` | `RunStepsLoader \| null` | Host callback `(runId, after?) => Promise<RunStep[] \| RunStepsPage>` invoked only when a `run` block's collapsed tool-call fold opens or loads more calls. |
| `el.completeResponse(id, chunk)` | `(string, CompletionChunk) => void` | Streams completion chunks back into a sandboxed `custom` iframe after a `cc-model` event. |

### DOM events

All events bubble and cross Shadow DOM with `composed: true`. `<cc-page>` never sends network requests. Events emitted from a sandboxed `custom` frame (including `kit.answer` and `kit.answers`) set `detail.fromCustom = true` so the host can refuse or gate them. The package exports `CcPageEventDetail`, a map from each event name to its detail type, and `CcPageEvent`, their union tagged by `type`.

| Event | Detail | Trigger |
| --- | --- | --- |
| `cc-answer` | `{ card, label, head?, fromCustom? }` | Single decision choice, PR Approve/Reject, or `kit.answer(...)`. |
| `cc-answers` | `{ picks: [{ card, label }], fromCustom? }` | Batch `Approve all` button or `kit.answers(...)`. |
| `cc-open` | `{ route, fromCustom? }` | Internal link, `{target\|words}` subject link, external URL, or `kit.open(...)`. |
| `cc-ask` | `{ text, about?, fromCustom? }` | Inline follow-up input or `kit.ask(...)`. |
| `cc-input` | `{ name, value, blockId? }` | User typing into a follow-up input or changing batch selection. |
| `cc-load-steps` | `{ runId, after? }` | Emitted when opening a `run` block's collapsed tool-call transcript or requesting the next page. |
| `cc-model` | `{ id, messages, fromCustom: true }` | Sandboxed `custom` block calling `kit.model(messages, onToken)`. |

## CLI: screenshots and layout gate

```bash
# Audit at 1280px and 390px and write desktop-1280.png + mobile-390.png
bun run shot page.json --rows rows.json --out ./shots

# Single PNG for Slack (1200px @ 2x)
bun run shot page.json --rows rows.json --width 1200 --out ./shots/slack.png

# Validate a document against dist/page.schema.json
bun run bin/cc-ui.ts validate page.json
```

`cc-ui shot` validates the document, serves `dist/cc-page.js` locally, and renders inside headless Chromium driven by `playwright-core` using system Chrome or Playwright's cached Chromium, overridable with `CHROME`. It exits non-zero if any width overflows horizontally, clips a block, logs console or page errors, renders blank, or fails to settle a `custom` iframe.

## Document shape and vocabulary

Every document has `{ title, summary?, glance?, blocks[] }`. Optional `glance` adds a top status strip (`{ tone, status, changed?, next, why? }`), `scope` binds live data blocks to the rows under that key, any non-empty string the host picks (rows under `all` reach every block), `fold` collapses a block behind a `<details>` disclosure, `group` merges matching blocks into one tabbed card, and `{target|words}` creates inline subject links emitted through `cc-open`.

### Block kinds

| Group | Kinds |
| --- | --- |
| Narrative and decision | `text`, `story`, `callout`, `risk`, `compare`, `before_after`, `table`, `options`, `status`, `change` |
| Visuals and code | `visual`, `diagram`, `graph`, `chart`, `code`, `diff` |
| Live work and progress | `tasks`, `waits`, `approve`, `cards`, `live`, `progress`, `stack`, `staging`, `path` |
| Activity, spend, and runs | `timeline`, `metrics`, `cost`, `run` |
| Custom sandbox | `custom` (`<iframe sandbox="allow-scripts">` with `window.kit` bridge) |

### Sandboxed `custom` block runtime

`custom` renders HTML, CSS, and JavaScript inside `<iframe sandbox="allow-scripts">` with an opaque origin, no cookies, no parent DOM access, and no top-level navigation. Inside the iframe, `window.kit` exposes `live(fn)`, `patch(el, html)`, `prose(md)`, `ring(done, total, label)`, `counter(el, to)`, `esc(s)`, `time(at)`, `answer(card, label)`, `answers(picks)`, `ask(text, about)`, `open(route)`, and `model(messages, onToken)`.

## Example documents

Each of the following 30 examples validates against `dist/page.schema.json` and renders at `1280px` and `390px` in `test/`.

### `text`

```json
{
  "title": "ShopDB v2 Rollout Note",
  "blocks": [
    {
      "kind": "text",
      "title": "Summary",
      "text": "The WAL split landed on `staging-1` with **zero regressions**. See {run-1092|the verifier benchmark} before approving the stack.\n\n- Linearizable reads verified across 3 replicas\n- Snapshot compaction stayed under `18ms` p99"
    }
  ]
}
```

### `story`

Accepts either stepped `beats[]` or structured `happened` / `matters` / `rulings[]`:

```json
{
  "title": "Why We Are Splitting the WAL Core",
  "blocks": [
    {
      "kind": "story",
      "title": "The story in three beats",
      "beats": [
        { "label": "Why", "text": "Async I/O lived inside the WAL transition loop, blocking deterministic formal proofs." },
        { "label": "Where it stands", "text": "Pure state transitions now live in `wal_core.rs` and pass 14 Verus invariants in 4.2 seconds." },
        { "label": "At stake", "text": "Approving `shop#9801` unblocks two waiting builder lanes before Friday's cutover." }
      ]
    }
  ]
}
```

### `callout`

```json
{
  "title": "Release Window Notice",
  "blocks": [
    {
      "kind": "callout",
      "title": "Window opens at 2:00 PM Pacific",
      "text": "Staging passed on f3a6f23; both migration PRs are ready to land together.",
      "tone": "good"
    }
  ]
}
```

### `risk`

```json
{
  "title": "Migration Risk",
  "blocks": [
    {
      "kind": "risk",
      "title": "WAL format compatibility during rolling restart",
      "text": "Old readers reject v2 checkpoint frames if upgraded out of order. Deploy readers before enabling writers; guarded by feature flag `wal_v2_write`.",
      "tone": "warn"
    }
  ]
}
```

### `compare`

```json
{
  "title": "Formal Verifier Tradeoffs",
  "blocks": [
    {
      "kind": "compare",
      "title": "Compare verifiers",
      "options": [
        {
          "title": "Verus",
          "recommended": true,
          "consequence": "Proves unbounded invariants on pure Rust modules in seconds.",
          "points": ["+ 4.2s proof runtime in CI", "+ Zero runtime overhead", "- Requires isolating pure core from async I/O"]
        },
        {
          "title": "Kani",
          "consequence": "Model-checks arbitrary Rust with bounded unwinding.",
          "points": ["+ Works on existing code without refactor", "- State explosion on queue depth > 4"]
        }
      ]
    }
  ]
}
```

### `before_after`

```json
{
  "title": "Cutover Impact",
  "blocks": [
    {
      "kind": "before_after",
      "title": "What changes for operators",
      "before": "WAL invariants are only checked by nightly fuzzers; regressions surface hours after merge.",
      "after": "Every PR touching `wal_core` runs 14 mathematical proofs in 4.2s before merge."
    }
  ]
}
```

### `table`

```json
{
  "title": "Verifier Benchmark Results",
  "blocks": [
    {
      "kind": "table",
      "title": "Suite timings",
      "columns": ["Module", "Tool", "Invariants", "Runtime"],
      "rows": [
        ["wal_core", "Verus", "14", "4.2s"],
        ["mvcc_lock", "Verus", "9", "2.8s"],
        ["ffi_codec", "Kani", "4", "18.5s"]
      ]
    }
  ]
}
```

### `options`

```json
{
  "title": "Choose the CI Proof Policy",
  "blocks": [
    {
      "kind": "options",
      "title": "How should Verus run on pull requests?",
      "card": "dec-401",
      "recommended": "Gate core modules",
      "options": [
        { "label": "Gate core modules", "detail": "Block merge if any proof in wal_core or mvcc fails.", "cost": "+4s CI time" },
        { "label": "Advisory only", "detail": "Post warnings on the PR without blocking merge.", "cost": "Zero merge delay" }
      ]
    }
  ]
}
```

### `status`

```json
{
  "title": "Staging Cluster",
  "blocks": [
    {
      "kind": "status",
      "state": "working",
      "text": "Replaying production read traffic on staging-1."
    }
  ]
}
```

### `change`

```json
{
  "title": "WAL Extraction Change",
  "blocks": [
    { "kind": "change", "change": "shop#9801" }
  ]
}
```

### `visual`

```json
{
  "title": "Architecture Visual",
  "blocks": [
    {
      "kind": "visual",
      "visual": "compare",
      "caption": "Wire encoding options",
      "source": "{\"options\":[{\"name\":\"Compact binary\",\"recommended\":true,\"language\":\"rust\",\"code\":\"struct Frame { lsn: u64, crc: u32 }\",\"points\":[\"+ 40% smaller WAL segments\",\"+ Zero-copy decode\"]},{\"name\":\"JSON lines\",\"language\":\"json\",\"code\":\"{\\\"lsn\\\": 42, \\\"crc\\\": 991}\",\"points\":[\"+ Human readable\",\"- 3x disk footprint\"]}]}"
    }
  ]
}
```

### `diagram`

```json
{
  "title": "ShopDB Verification Architecture",
  "blocks": [
    {
      "kind": "diagram",
      "title": "System boundaries",
      "caption": "Click any component to inspect its role.",
      "arch": {
        "arch": 1,
        "name": "shopdb-wal",
        "title": "ShopDB WAL",
        "groups": [
          { "id": "host", "label": "Storage Host", "kind": "machine" },
          { "id": "runtime", "label": "Runtime Process", "kind": "process", "in": "host" },
          { "id": "storage", "label": "Durable Layer", "kind": "zone" }
        ],
        "nodes": [
          { "id": "client", "name": "Query Client", "role": "Submits transactional writes", "kind": "actor" },
          { "id": "wal-core", "name": "WAL Core", "role": "Pure verified state transitions", "kind": "service", "group": "runtime" },
          { "id": "io-worker", "name": "I/O Worker", "role": "Flushes frames to disk", "kind": "worker", "group": "runtime" },
          { "id": "wal-log", "name": "Segment Log", "role": "Append-only WAL frames", "kind": "log", "medium": "disk", "group": "storage" }
        ],
        "edges": [
          { "from": "client", "to": "wal-core", "kind": "sync", "label": "append" },
          { "from": "wal-core", "to": "io-worker", "kind": "async", "label": "frame" },
          { "from": "io-worker", "to": "wal-log", "kind": "copy", "label": "fsync" }
        ]
      }
    }
  ]
}
```

### `graph`

```json
{
  "title": "Proof Pipeline Flow",
  "blocks": [
    {
      "kind": "graph",
      "title": "PR verification pipeline",
      "format": "mermaid",
      "source": "flowchart LR\n  A[Open PR] --> B[Extract wal_core]\n  B --> C{Verus proofs}\n  C -->|Pass| D[Staging deploy]\n  C -.->|Fail| E[Block merge]",
      "caption": "Every PR touching wal_core runs proofs before staging."
    }
  ]
}
```

### `chart`

```json
{
  "title": "Proof Verification Latency",
  "blocks": [
    {
      "kind": "chart",
      "title": "Verification time by module (seconds)",
      "chartType": "bar",
      "xLabel": "Module",
      "yLabel": "Seconds",
      "data": [
        { "x": "wal_core", "y": 4.2 },
        { "x": "mvcc_lock", "y": 2.8 },
        { "x": "btree_key", "y": 5.6 },
        { "x": "txn_log", "y": 3.1 }
      ]
    }
  ]
}
```

### `code`

```json
{
  "title": "Verified LSN Transition",
  "blocks": [
    {
      "kind": "code",
      "title": "wal_core.rs",
      "language": "rust",
      "source": "pub fn next_lsn(prev: u64) -> Option<u64> {\n    prev.checked_add(1)\n}",
      "caption": "Pure transition proven overflow-free."
    }
  ]
}
```

### `diff`

```json
{
  "title": "PR Diff Preview",
  "blocks": [
    { "kind": "diff", "title": "Changes in shop#9801", "scope": "lane:shopdb-v2" }
  ]
}
```

### `tasks`

Shared start/finish timeline axis across rows, role swimlanes, done/total ring, spend, produced record, and folded earlier attempts; collapses to a vertical list at `<= 640px`.

```json
{
  "title": "ShopDB v2 Tooling Pass",
  "blocks": [
    { "kind": "tasks", "title": "Tasks in progress", "scope": "ask:ask-1072" }
  ]
}
```

### `waits`

```json
{
  "title": "Waiting On You",
  "blocks": [
    { "kind": "waits", "title": "Needs your call", "scope": "lane:shopdb-v2" }
  ]
}
```

### `approve`

```json
{
  "title": "Approve Stack",
  "blocks": [
    { "kind": "approve", "title": "Ready for approval", "scope": "lane:shopdb-v2" }
  ]
}
```

### `cards`

```json
{
  "title": "Scoped Cards",
  "blocks": [
    { "kind": "cards", "title": "Open items", "scope": "lane:shopdb-v2" }
  ]
}
```

### `live`

```json
{
  "title": "Active Workstream Items",
  "blocks": [
    { "kind": "live", "title": "Live work", "scope": "lane:shopdb-v2" }
  ]
}
```

### `progress`

```json
{
  "title": "Cutover Stages",
  "blocks": [
    {
      "kind": "progress",
      "title": "Steps to cutover",
      "scope": "lane:shopdb-v2",
      "steps": [
        { "label": "Research", "items": ["ord-1"] },
        { "label": "Core split", "items": ["ord-2"] },
        { "label": "Proofs", "items": ["ord-3"] },
        { "label": "CI gate", "items": ["ord-4"] }
      ]
    }
  ]
}
```

### `stack`

```json
{
  "title": "WAL PR Stack",
  "blocks": [
    { "kind": "stack", "title": "Landing order", "scope": "lane:shopdb-v2" }
  ]
}
```

### `staging`

```json
{
  "title": "Staging Health",
  "blocks": [
    { "kind": "staging", "title": "Tested on staging", "scope": "lane:shopdb-v2" }
  ]
}
```

### `path`

```json
{
  "title": "Path to Done",
  "blocks": [
    {
      "kind": "path",
      "title": "Milestones",
      "scope": "lane:shopdb-v2",
      "steps": [
        { "label": "1. Foundation", "items": ["ord-1", "ord-2"] },
        { "label": "2. Verification", "items": ["ord-3"] },
        { "label": "3. Rollout", "items": ["ord-4"] }
      ]
    }
  ]
}
```

### `timeline`

```json
{
  "title": "Recent Activity",
  "blocks": [
    { "kind": "timeline", "title": "What moved lately", "scope": "lane:shopdb-v2" }
  ]
}
```

### `metrics`

```json
{
  "title": "Workstream Metrics",
  "blocks": [
    { "kind": "metrics", "title": "At a glance counts", "scope": "lane:shopdb-v2" }
  ]
}
```

### `cost`

```json
{
  "title": "Where the Money Goes",
  "blocks": [
    { "kind": "cost", "title": "Spend today", "scope": "lane:shopdb-v2" }
  ]
}
```

### `run`

Renders the run's final answer as open-by-default markdown, produced records and PRs as links with repo paths and folded inline record bodies, a collapsed tool-call transcript loaded lazily through `el.loadSteps`, and spend, model, duration, and tokens below the answer. Accepts either bound rows (`{ "kind": "run", "run": "run-1092", "scope": "lane:shopdb-v2" }`) or inline fields:

```json
{
  "title": "Run Output · run-1092",
  "blocks": [
    {
      "kind": "run",
      "run": "run-1092",
      "title": "Formal verification tooling study",
      "role": "Operator",
      "status": "done",
      "started": "2026-12-07T18:02:00Z",
      "finished": "2026-12-07T18:19:00Z",
      "result": "I wrote the record to `~/notes/shopdb-v2/research/RS-tooling-fv.md`.\n\nRecommend **Verus** for the pure I/O-free ShopDB WAL and MVCC core.\n\n- Proved monotonicity and crash-recovery invariants in `4.2s`.\n- Zero runtime overhead in production builds.\n- Keep Kani only for small FFI boundary harnesses.",
      "produced": [
        {
          "kind": "record",
          "title": "RS-tooling-fv.md",
          "path": "context/shopdb-v2/research/RS-tooling-fv.md",
          "url": "https://github.com/acme/shop-docs/pull/522",
          "body": "### Recommendation\nAdopt Verus on pure Rust modules under `crates/shopdb/src/core/`.\n\n- Keep async I/O outside verified state transitions.\n- Gate `wal_core` and `mvcc_lock` in CI."
        },
        {
          "kind": "pr",
          "title": "shop#9801",
          "path": "crates/shopdb/src/wal_core.rs",
          "url": "https://github.com/acme/shop/pull/9801"
        }
      ],
      "has_steps": true,
      "step_count": 3,
      "dollars": 1.84,
      "model": "claude-opus-5-5",
      "host": "build-mac-1",
      "tokens": { "input": 142800, "output": 11420, "cached": 98400 }
    }
  ]
}
```

### `custom`

```json
{
  "title": "Interactive Budget Simulator",
  "blocks": [
    {
      "kind": "custom",
      "title": "Live scope widget",
      "scope": "ask:ask-1072",
      "height": 150,
      "html": "<div id=\"app\" data-kit-component=\"custom\"></div>",
      "css": ".wrap{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:12px;border:1px solid var(--line);border-radius:10px;background:#fff}",
      "code": "const root = document.getElementById(\"app\"); kit.live((rows) => { const tasks = rows.tasks || []; const done = tasks.filter((t) => t.state === \"done\").length; kit.patch(root, `<div class=\"wrap\" data-key=\"sim\">${kit.ring(done, tasks.length, \"tasks\")}<div><strong>${done} of ${tasks.length} complete</strong><p style=\"margin:4px 0 0;color:var(--muted);font-size:12px\">Rendered inside an opaque sandboxed iframe.</p></div><button class=\"kit-btn primary\" data-kit-answer=\"dec-401\" data-label=\"Adopt Verus\">Approve Verus</button></div>`); });"
    }
  ]
}
```

## Dependencies

The built bundles (`dist/cc-page.js`, `dist/arch-map.js`, `dist/system-map.js`) carry zero runtime dependencies; the packages listed in `package.json` serve only validation, screenshot gating, and TypeScript builds.

| Package | Role | Justification |
| --- | --- | --- |
| `ajv` | Schema validation (`validatePageDoc`, `cc-ui validate`, `cc-ui shot`) | Official Draft 2020-12 JSON Schema validator used to verify every document before render. |
| `playwright-core` | Headless browser control (`cc-ui shot`, render tests) | Drives an already-installed Chrome/Chromium binary without bundling a browser download. |
| `typescript` (dev) | Type checking (`bun run typecheck`) | Static verification of the schema, renderer, and CLI types. |
| `@types/bun` (dev) | Bun runtime types | Types for `Bun.build`, `Bun.serve`, and `bun:test`. |

## Development

```bash
bun install
bun run typecheck
bun run build
bun test
```
