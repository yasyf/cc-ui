---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: the before, now and target figures as a chart (grouped bars or similar) or a table with tones, headline totals (98.99 to 68.50 an hour, target 59.50), which roles beat or missed target, and the database reserved-instance purchase called out as the biggest remaining lever. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
