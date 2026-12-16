---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: each endpoint against its target as status or metric tiles or a table with pass/fail tones (search fails p95, upload fails the error budget, posts within margin), plus a chart of p95 against target if useful, and an overall verdict. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
