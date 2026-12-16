---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: per-case v7 versus v8 as a chart or table with the deltas toned, the gains (multi-issue split, needs-repro, severity-p2) and the regressions (routing-billing, pii-redaction) separated, and a verdict that weighs the pii regression rather than the overall number alone. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
