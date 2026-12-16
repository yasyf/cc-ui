---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: modeled versus measured savings per change as a chart or table with tones, the two misses (docs-only skip saved far less, timing shards cost more) called out, and the totals (modeled 12,800 against measured 10,930 a month). FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
