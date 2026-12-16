---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: before and after per benchmark as a before_after block, chart or table with the deltas (parse and round-trip up to about 40 percent faster, serialize flat), and the RSS increase called out as the tradeoff. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
