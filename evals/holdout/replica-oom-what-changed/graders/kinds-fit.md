---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: RSS over time as a chart with the deploy, import start, work_mem change and OOMs marked, a timeline of events, and the leading suspects (planner hash-join change, the import, the work_mem increase making it worse) laid out with what would confirm each. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
