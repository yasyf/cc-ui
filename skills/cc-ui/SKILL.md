---
name: cc-ui
description: Answer with a cc-ui page, a typed JSON document of tables, charts, diagrams, options, comparisons and status blocks that renders as a polished interactive page, whenever your draft reply would carry a markdown table, several headed or bolded sections, more than five bullets, or numbers to line up, even in an ordinary back-and-forth where nobody asked for a page. That covers the status of several PRs, tasks, tests or fixes; a plan against what landed; an incident's cause, what changed and its fixes; design options with tradeoffs; why a system is built the way it is and how its parts fit; costs, benchmarks, CI timings or eval results; a review of a large change; an on-call or week summary; and a setup guide with its demo video. Stay in chat when the whole reply fits in a line or one short paragraph: a yes/no, one fact, command, URL or regex, or one cause and its effect.
---

# cc-ui pages

A cc-ui page turns a reply that would be a wall of markdown into something the user reads at a glance: a status strip, tables, real charts, diagrams, side-by-side options. The user does not ask for pages; they ask questions. You decide, per reply, whether the answer has the shape of a page.

## When a page is the answer

The reply has structure the reader must scan: several items with states, numbers to compare, a sequence to follow, options to weigh, a system to picture. If your draft would carry a markdown table, more than five bullets, two or more headings or bolded section labels, or numbers the reader has to line up, it is a page. A page is quick to write; reach for it in an ordinary back-and-forth, not only for big reports.

Questions that sound conversational often have page-shaped answers. "Why is it built this way?", "what changed?", "how does X work?" and "is this better?" are pages when the answer involves several components, events or numbers: draw the system, line up the events against the metric, chart the comparison.

Chat is the answer when the whole reply fits in a line or one short paragraph: one fact, one command, a yes/no, a URL, or one cause and its effect. A page there wastes the reader's time. An explanation that needs sections ("what it's for", "why it failed", "what to do") is a page, however conversational the question.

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

Pick the kind whose shape matches the content, and combine several kinds on one page when the question has several parts (state, cause, plan).

| Content | Kinds |
| --- | --- |
| Headline state and what happens next | page `glance` |
| Items with states (PRs, tenants, fixes, packages, tests) | `table` (with toned cells or rows), `status` with `items` (one card), or `tasks` checklist |
| Numbers across items or over time | `chart`, plus a `table` for exact values |
| Before against after (cost, latency, a design change) | `before_after`, `chart`, `compare` |
| Two to four designs or tools to choose between | `options` with `recommended`, `compare` |
| How a system, process tree or request flow works | `diagram` |
| Ordered steps, a how-to, or a try-it guide | `path` with inline `steps` (numbered, optional `image` per step), `progress` for stage completion |
| Dated events, incident log, or rollout history | `timeline` with inline `events`, or `story` with `beats` for narrative arcs |
| A cause, risk or warning the reader must not miss | `callout`, `risk` |
| A schema, command or snippet | `code` |
| A pull request | `change` |
| A demo recording or screenshot | `video`, `image` |

Use `text` only for short connective prose between other blocks. A page made of one long `text` block is a markdown reply in disguise.

## Fields

A page is `{ "title", "summary"?, "glance"?, "blocks": [...] }`. Every block takes `kind`, plus optional `id`, `title`, `text`, `fold` (collapsed), `group` (blocks sharing a group become tabs) and `tab` (short tab label inside a group). Only the fields below are allowed; an extra field or an unlisted enum value fails validation.

| Kind | Fields (`?` optional) |
| --- | --- |
| page `glance` | `tone`: plain, info, good, warn or bad; `status`; `next`; `changed?`; `why?` |
| `text` | `text` (markdown) |
| `callout` | `text`; `tone?`: plain, info, good, warn or bad |
| `risk` | `text`; `tone?`: warn or bad |
| `status` | `state`: todo, pending, working, waiting, blocked, failed, done, skipped or stopped; `text` — or `items`: [{ `label?`, `state`: todo, pending, working, waiting, blocked, failed, done, skipped or stopped, `text` }] for a multi-item status card |
| `table` | `columns`: [string]; `rows`: each row is `[cell]` or `{ cells: [cell], tone? }`, each cell a string or `{ text, tone? }`, with `tone`: plain, info, good, warn or bad |
| `chart` | `chartType?`: bar, line or area; `data`: [{ `x`: string or number, `y`: number, `series?` }]; `xLabel?`; `yLabel?`; `caption?` |
| `before_after` | `before`; `after` (strings or `{ src, alt, caption?, label? }`); `caption?` |
| `compare` | `options`: [{ `title`, `points?`: [string], `consequence?`, `code?`, `language?`, `recommended?`: boolean }] |
| `options` | `options`: [{ `label` (at most 30 characters), `detail?`, `cost?` }]; `recommended?` (a label). Choices to pick between; ordered steps go in `path`, checklist items in `tasks` |
| `path` | `steps`: [{ `label`, `text?`, `state?`: todo, pending, working, waiting, blocked, failed, done, skipped or stopped, `image?`: { `src`, `alt`, `caption?` } }] for numbered steps/how-to (or `items`/`orders` with a host `scope`) |
| `tasks` | `tasks`: [{ `title`, `state`: todo, pending, working, waiting, blocked, failed, done, skipped or stopped, `role?`, `detail?`, `href?` }] for an inline checklist (or `scope`/`items` for a host-fed timeline) |
| `progress` | `steps`: [{ `label`, `state?`: todo, pending, working, waiting, blocked, failed, done, skipped or stopped, `done?`, `total?`, `text?` }] for inline stage bars (or `scope`/`items` for host-fed progress) |
| `timeline` | `events`: [{ `at` (date, timestamp, or label), `text`, `kind?`, `detail?`, `tone?`: plain, info, good, warn or bad, `url?` }]; `limit?` (or `scope`/`items` for host-fed moments) |
| `story` | `beats`: [{ `label`, `text` }], or `happened` and `matters` |
| `diagram` | `source` (`format?`: mermaid or dot), or `arch` (`arch: 1` system map); `caption?` |
| `code` | `source`; `language?`; `caption?` |
| `video` | `src`; `poster?`; `caption?`; `chapters?`: [{ `at` seconds, `label` }] |
| `image` | `src`; `alt`; `caption?` |

`change` (a full PR card), `diagram` with an `arch` map, `diff`, `run`, `custom` (sandboxed HTML, CSS and JS) and the host-fed kinds `cards` and `live` (plus host-bound `tasks`, `progress`, `path`, `timeline`) have richer shapes: read their examples and the host row shapes in this plugin's `README.md` (two directories above this skill) before using one.

The title names the outcome ("Search v2 rollout: 2 services held at 10%"), not the topic. Every fact the user's question turns on appears on the page, with numbers in tables or charts rather than sentences.

## Delivering the page

Write the bare document (`title`, `glance`, `blocks`) with the Write tool to `<slug>.page.json`, in the session's scratch directory when it has one and the working directory otherwise.

```json
{ "title": "...", "glance": { "tone": "warn", "status": "...", "next": "..." }, "blocks": [ ... ] }
```

A page the reader has to open from a file path has not been delivered. Put it on their screen:

- When you have a shell, check the file first from this plugin's root: `bun bin/cc-ui.ts validate <file>` and `bun bin/cc-ui.ts shot <file> --out <dir>`. Fix what they report.
- When `cc-present` is on the PATH, run `cc-present show <file>`. That one command is the whole delivery: it opens the page, or adds it to a board this session already has open, and prints a `url:` line to give the reader, with a `tailnet:` line for a reader on another device. Running it again on the same file updates the page in place.
- A host with its own page surface takes the same document. As a `ui.page` block, the document's fields sit flat on the block beside `"type": "ui.page"`.
- With no way to open it, the file is the delivery.

Then reply in chat in two or three lines: the answer itself (the verdict, the pick, the main number), and the link `show` printed, or the file's path when nothing could open it. The page carries the detail, so the chat reply does not repeat it.

Reference: the live gallery of every kind at https://yasyf.github.io/cc-ui/ and the README.
