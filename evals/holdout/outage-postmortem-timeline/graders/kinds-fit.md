---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: a timeline block (or story) of the events with phases visible (detect, misdiagnosis, cause found, failed rollback, hotfix, recovery, follow-up), key durations (time to cause, time to recover), and the turning points (wrong lead on the provider, irreversible migration) called out. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
