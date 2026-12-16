---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: an ordered expand-and-contract plan as a path, tasks or timeline (add column, dual-write, backfill in batches, switch readers per service, analytics team change, stop writing old, drop later), with the risky steps marked (risk block or tones) and who owns each. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
