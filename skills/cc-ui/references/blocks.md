# Block kinds and fields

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

A page is `{ "title", "summary"?, "glance"?, "blocks": [...] }`. Every block takes `kind`, plus optional `id`, `title`, `text`, `fold` (collapsed), `group` (blocks sharing a group become tabs) and `tab` (short tab label inside a group); for `ccu` dashboard authoring, omit `fold`, `group`, and intro `text` on `custom` blocks (standalone `<cc-page>` and other block kinds still support them). Only the fields below are allowed; an extra field or an unlisted enum value fails validation.

| Kind | Fields (`?` optional) |
| --- | --- |
| page `glance` | `tone`: plain, info, good, warn or bad; `status`; `next`; `changed?`; `why?` (standalone `<cc-page>` only; omit `glance.why` when authoring for the `ccu` dashboard) |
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
