---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: saturation over time as a chart or a timeline lined up with the three deploys, the api 10:05 deploy singled out, and the two candidate mechanisms (the slow new batch endpoint holding connections, ORM 4.2 holding transactions through serialization) compared, with the next check or fix for each. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
