---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: a timeline of the twelve hours that makes the slow stretches visible (infra review wait, the staging failure, the review waits), a remaining-work list (tasks or path) for smoke, prod deploy, backfill and old-worker deletion, and a short callout on why it isn't done. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
