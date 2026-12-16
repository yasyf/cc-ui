---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: a side-by-side of old and new (compare, before_after or two diagrams), with the new handover as an ordered sequence (path, diagram or timeline) showing who holds writes at each step, and the downtime difference (~40s vs ~1-2s) shown. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
