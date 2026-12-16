---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: a step-by-step guide (path, tasks or numbered steps) from getting the permission to staging URL to search, open a chat, flag it and check the friction tab; the demo video embedded or linked prominently; and optionally a small map of what each PR added. A page that only links the video with no steps fails. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
