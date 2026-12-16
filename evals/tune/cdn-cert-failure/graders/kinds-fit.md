---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: a flow diagram from CNAME through claim, challenge fetch and origin answer to issued cert, with the failure point marked (force-HTTPS redirect on the challenge path), plus a callout with the fix (exempt the challenge path). FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
