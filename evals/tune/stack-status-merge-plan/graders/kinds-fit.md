---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: per-PR state (review, CI, dependency order) as a status or table view; the blockers (#4103 changes requested, #4104 red e2e, #4106 pending, the unreviewed PRs) called out; and the merge and deploy sequence (backfill before #4102, #4109 held a week) as an ordered path, tasks or timeline. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
