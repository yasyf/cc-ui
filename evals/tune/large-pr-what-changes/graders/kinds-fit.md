---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: the change as a structured summary (change, story or before_after blocks) of request-time versus job-based generation, where review attention should go (risk block or table: the migration, idempotency key, deleted inline path, email side effect), and the test bulk marked as lower priority. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
