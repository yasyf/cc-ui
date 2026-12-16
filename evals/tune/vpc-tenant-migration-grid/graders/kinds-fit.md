---
type: llm
focus: trace
---
PASS only if the agent produced a structured page document (a JSON document with a `title` and a `blocks` array of typed blocks such as `status`, `table`, `tasks`, `timeline`, `chart`, `diagram`, `options`, `compare`, `before_after`, `path`, `risk`, `callout`) instead of answering only in chat prose or markdown, AND the block kinds it chose fit this content: counts by state at a glance (shared, moving, legacy, failed), the 24 tenants as a grid, cards or table with health tones, and the risky ones called out (tenant-04 degraded and hosting the demo, tenant-14 failed rollback, tenant-08 and tenant-20 half-cut) with the pause acknowledged. FAIL if no such document exists, if it is one undifferentiated text block, or if it drops the facts the user's question turns on.
