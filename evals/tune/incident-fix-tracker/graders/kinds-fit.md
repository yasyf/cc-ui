---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: all twelve items grouped or tagged by state (fixed and live, fixed but not live, in review, hand-fixed without code, not started, unknown cause) as a table, tasks or kanban-like cards with tones, with the riskiest open ones (unreplayed webhooks, IaC drift on the connection limit, unknown log drop) called out. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
