---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: a comparison of local and cloud (compare or two diagrams) showing writers and where the race happens, and the turn_open/turn_close sequence as a diagram or path showing how it settles two workers racing. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
