---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: two to four schema options as options or compare blocks, each with its DDL in a code block, and how each handles typed values, filtering (indexes), listing and scale, with a recommendation. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
