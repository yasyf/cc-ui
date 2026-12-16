---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: a diagram of the process tree (App, main, db-server, followers, renderer off to the side) with the parent-death mechanism on each edge, confirming or correcting the user's mental model for the post-plan world, and the force-quit unwind sequence. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
