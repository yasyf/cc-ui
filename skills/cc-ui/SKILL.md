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

For worked page-or-prose calls on borderline questions, read `references/examples.md`.

## Writing the page

Before writing a page, read `references/blocks.md`: which kinds fit which content, and the exact fields each kind allows. Validation rejects any field or enum value not listed there.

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
