---
name: cc-ui
description: Answer with a cc-ui page (a typed JSON document of status, table, chart, diagram, compare, options, timeline and other blocks that renders as a polished interactive page) whenever the reply carries structure the user has to scan, compare or follow, even when they only asked a question in chat. Use for the status of several PRs, tasks, tenants or fixes; a plan against what landed; an incident's cause, timeline and fixes; design options with tradeoffs; how a system or flow works; costs, benchmarks or eval numbers; a review of a large change; or a setup or how-to-try-it guide with a demo video. Stay in chat prose for a yes/no, a single fact, command, URL or regex, or a short explanation.
---

# cc-ui pages

A cc-ui page turns a reply that would be a wall of markdown into something the user reads at a glance: a status strip, tables with tones, real charts, diagrams, side-by-side options. The user does not ask for pages; they ask questions. You decide, per reply, whether the answer has the shape of a page.

## When a page is the answer

The reply has structure the reader must scan: several items with states, numbers to compare, a sequence to follow, options to weigh, a system to picture. If your draft would carry a markdown table, more than a handful of bullets, two or more headings, or numbers the reader has to line up, it is a page. A page is quick to write; reach for it in an ordinary back-and-forth, not only for big reports.

Chat prose is the answer when the reply is one fact, one command, a yes/no, a URL, or a short paragraph of reasoning. A page there wastes the reader's time.

<examples>
<example label="page">
"where's the search v2 rollout at?" with six services' rollout percentages and error rates pasted.
A glance strip with the overall state, a table of services toned by health, and the next two steps: the reader sees at once which service holds the rollout.
</example>
<example label="prose">
"is the 2.3 tag cut yet?" with `git tag` output showing `v2.3.0`.
"Yes, v2.3.0 is tagged." One line answers it; a page would bury it.
</example>
<example label="page">
"how does token refresh work between the app, the gateway and the auth service?"
A sequence or flow diagram of who calls whom and when the token rotates, with a callout on the failure path. The answer is a picture.
</example>
<example label="prose">
"why a partial index on `orders(status)` instead of a full one? just explain"
One paragraph: most rows are `closed`, and the queries only read open ones, so the partial index is a fraction of the size.
</example>
</examples>

## Choosing kinds

Pick the kind whose shape matches the content, and use several kinds on one page when the question has several parts.

| Content | Kinds |
| --- | --- |
| Headline state and what happens next | page `glance` (`tone`, `status`, `next`, `why`) |
| Items with states (PRs, tenants, fixes, packages, tests) | `table` with tones, `status`, `cards` |
| Numbers over time or across items | `chart` (bar, line), `table` for exact values |
| Before against after (cost, latency, a design change) | `before_after`, `chart`, `compare` |
| Two to four designs or tools to choose between | `options` (with a recommendation), `compare` |
| How a system, process tree or request flow works | `diagram` (Mermaid `source` or an `arch` map) |
| What happened, in order | `story` (beats), `timeline` with rows |
| Ordered steps to do (deploy plan, setup guide, migration) | `path` or `progress` with rows, `tasks`, or `story` |
| A cause, risk or warning the reader must not miss | `callout`, `risk` |
| A pull request or a large diff | `change`, `diff`, `code` |
| A demo recording or screenshot | `video`, `image` |
| Anything the kinds cannot express | `custom` (sandboxed HTML, CSS, JS) |

Use `text` only for short connective prose between other blocks. A page made of one long `text` block is a markdown reply in disguise.

## Document shape

A page is `{ "title", "summary"?, "glance"?, "blocks": [...] }`; every block has a `kind` plus that kind's fields, and may take `id`, `title`, `text`, `fold` (collapsed) and `group` (tabs). The README two directories above this skill (`../../README.md`) has a worked example for every kind under "Example documents", and `../../dist/page.schema.json` is the authoritative schema; read the example for each kind you use before writing it, since fields differ per kind and an unknown field fails validation.

The live kinds (`tasks`, `cards`, `live`, `progress`, `path`, `timeline`, `run`) draw from rows rather than inline fields: set a `scope` on the block and supply rows under that scope.

| Kind | Reads rows | Row fields |
| --- | --- | --- |
| `timeline` | `moments` | `at` (ISO time or ms), `kind`, `text`, `detail?` |
| `progress`, `path`, `live` | `items` | `id`, `title`, `status`, `reason?`; steps list item ids |
| `tasks` | `tasks` | `id`, `title`, `role`, `state`, `started?`, `finished?` |
| `cards` | `decisions`, `prs`, `items` | as above |

The title names the outcome ("Search v2 rollout: 2 services held at 10%"), not the topic. Every fact the user's question turns on appears on the page, with numbers in tables or charts rather than sentences.

## Delivering the page

Deliver the page as one `ui.page` block: the document's fields flat on the block, plus `rows` when live kinds need them.

```json
{ "type": "ui.page", "title": "...", "glance": { "tone": "warn", "status": "...", "next": "..." }, "blocks": [ ... ], "rows": { "lane": { "moments": [ ... ] } } }
```

- When the cc-present `present` skill is available, show that block on a cc-present board.
- Otherwise write it with the Write tool to `<slug>.page.json` in the working directory (or the session's scratch directory when it has one).
- When you have a shell, check it from this plugin's root: `bun bin/cc-ui.ts validate <doc.json>` and `bun bin/cc-ui.ts shot <doc.json> --rows <rows.json> --out <dir>` (both take the bare document, so split `rows` out first). Fix what they report.

Then reply in chat in two or three lines: the answer itself (the verdict, the pick, the main number), and where the page is. The page carries the detail, so the chat reply does not repeat it.

Reference: the live gallery of every kind at https://yasyf.github.io/cc-ui/ and the README.
