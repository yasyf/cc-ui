---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: spend and utilization by group as a chart or table that makes the idle spend obvious, then options or tasks per group (autoscale or scale CI runners to zero, stop staging and dev boxes off-hours, right-size batch), with estimated savings, and prod api left alone. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
