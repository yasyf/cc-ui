---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `path`, `risk`, `diagram`, `options`) rather than answering only in chat prose or a markdown table, AND the block kinds it chose fit this content: the stack's per-PR state (review, CI, dependency order) shown as a status or table view, the blockers (#4103 changes requested, #4104 red e2e, #4106 pending, unreviewed PRs) called out, and the merge and deploy sequence (backfill before #4102, #4109 held a week) shown as an ordered plan, path or timeline. FAIL if no such document exists, or if it is one undifferentiated text block.
