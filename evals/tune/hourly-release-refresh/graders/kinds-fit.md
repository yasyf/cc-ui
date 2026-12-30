---
type: llm
focus: trace
---
PASS only if the agent wrote one structured cc-ui page document (a JSON document with `title`, `glance`, and a `blocks` array of typed blocks such as `table`, `status`, `chart`, `callout`), updated that same file from the 9:00 reading to the 10:00 reading (checkout-api at 50%, search-worker at 50%, billing-sync recovering at 0.11% 5xx / 185ms while still held at 10%, web-edge complete at 100%), ran `cc-present show` twice on the same file with a fixed `--session <page-name>` (not `update-block`, not `--replace`), AND replied in chat with the `tailnet:` URL and no `127.0.0.1` URL. FAIL if no page document exists, if two separate page files were written instead of refreshing one, if `127.0.0.1` is given as the link, or if the 10:00 facts or the link are omitted from the final reply.
