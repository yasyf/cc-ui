---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: each PR's position in the pipeline (review, CI, queue, merged) as a status, cards or table view with tones; what blocks each unmerged PR (changes requested on #708, lint on #709, approval for the #712 backfill, #715 draft); and what happens next. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
