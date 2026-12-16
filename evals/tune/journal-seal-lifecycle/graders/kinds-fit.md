---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: a diagram (or path) of the lifecycle from live append through seal and upload to manifest and bucket reads, showing the two read paths (finished vs running job) and where the up-to-30s loss window sits, with a short explanation of why seal exists. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
