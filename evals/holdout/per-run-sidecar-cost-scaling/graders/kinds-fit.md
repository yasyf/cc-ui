---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: cost against runs per day for both designs as a chart or a table across today and forecast (per-run grows linearly to about $220 a day at 200k runs, per-pod stays far lower), the crossover or ratio made plain, and what the sidecar buys that the shared agent does not. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
