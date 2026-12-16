---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: the options as an options or compare block with plain descriptive titles, each with how it works, pros, cons, cost or effort, and how it meets the constraints (concurrency, auth isolation, latency, api server load), plus a recommendation with its reason. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
