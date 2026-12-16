---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: themes as cards or a table with ticket counts (exports, SSO, billing, mobile, navigation or how-to, seats), ideally a small chart of counts, the urgent ones flagged (SSO loops, duplicate charges, the Android crash), and ticket numbers per theme. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
