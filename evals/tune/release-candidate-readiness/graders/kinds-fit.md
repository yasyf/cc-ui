---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: a readiness checklist (tasks, status or progress) with each rc.3 failure and its current state (fixed and verified, fixed but unproven, open), the remaining items (signed build, #2231, release notes, on-call sign-off), and a clear go/no-go glance. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
