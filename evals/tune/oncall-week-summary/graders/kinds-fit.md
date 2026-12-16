---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: the week as a timeline (or table) of pages, the repeat offender grouped (four deploy-warmup 5xx spikes, mostly at night, needing a real fix), and open follow-ups for the next person (PR #1210, cert auto-renewal, the warmup spikes). FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
