---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: a diagram or before_after showing the two read paths and where they meet, the migration progress (1.2M of 4.8M) as progress or a stat, and what remains to retire v1. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
