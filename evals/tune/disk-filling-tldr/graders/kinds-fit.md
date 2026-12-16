---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: the disk curve as a chart with the release and the fix marked (or a timeline beside it), the cause as a short callout or story (archiver auth failure, WAL piling up), current status, and the prevention items as tasks or a list with their state. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
