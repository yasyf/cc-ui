---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: recall against cost as a chart (scatter or bars) or a sortable table, with the budget and latency limits applied (big-model-all over budget and over the p90 limit), and a recommendation (big-model-risky as the best recall within limits) with its reason. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
