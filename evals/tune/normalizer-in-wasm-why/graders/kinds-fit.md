---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: an architecture diagram showing the three consumers (go server, browser, desktop offline) sharing one wasm normalizer, versus the old drifted go plus typescript pair (before_after or compare), with the offline-desktop reason and the drift bugs made explicit. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
