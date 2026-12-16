---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: an ordered setup path (path or tasks) for this person's two services, a small diagram of how web, api, notifications, redis and postgres connect, and the REDIS_STREAM trap called out. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
