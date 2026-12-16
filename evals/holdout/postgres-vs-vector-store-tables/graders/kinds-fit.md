---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: a per-table comparison (table or compare blocks) of keeping each in Postgres versus moving it, judged on the access pattern each table has (similarity search, joins to sources, transactional queue, aggregation), with a per-table verdict (likely move `memories`, keep the queue and the joined links in Postgres). FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
