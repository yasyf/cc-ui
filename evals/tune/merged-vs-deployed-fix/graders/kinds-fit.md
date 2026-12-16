---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: a merged-versus-deployed matrix (table or status) for the PRs, the profile breakdown (chart or table) mapped onto which PRs address which share, and a clear verdict that a deploy of merged work covers the CSV and body-size share but not bcrypt (#5020 unmerged), with the #5019 migration flagged. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
