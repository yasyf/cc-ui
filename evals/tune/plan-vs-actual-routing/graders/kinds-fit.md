---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: plan items grouped by phase with their real state (done, in flight, not started, blocked), a sense of overall progress (progress or tasks blocks, or a status table with tones), the 212/340 compat number shown as progress, and the blockers (write routing review wait, pgbouncer blocked on it, missing alerts) called out with what unblocks each. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
