---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: the step timings as a before/after or bar chart (or before_after block) that makes the two big jumps obvious (restore cache +3.3, build +3.4), each tied to its change, and options to win the time back. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
