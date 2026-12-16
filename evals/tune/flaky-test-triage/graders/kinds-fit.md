---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: the tests in a table or chart with failure rates, classified into broken (consistent, e.g. invoice rounding), regression from a change (conflict merge after #771), flaky (intermittent, passes on retry), and noise (one failure), with a quarantine recommendation for the flaky ones only. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
