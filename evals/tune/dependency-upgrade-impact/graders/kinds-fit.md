---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: the eight packages in a table or status view with tones by readiness (ready, needs fixes, failing, blocked), the blockers (storybook addon, email server renderer, design-system snapshots) called out, and an upgrade order as tasks or path. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
