---
name: browser-log-streaming-options
description: The user asks for proper options for streaming logs into the browser.
tags: [page, tune, design]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
give me proper options for how we should do live log streaming in the browser. e.g. options are proxy it through the api server, have the browser read straight from the bucket with presigned URLs, or build a small read-only streaming service. and the titles need to actually say what each one is.

constraints:
- logs are appended to object storage in 1MB chunks every few seconds
- up to ~2,000 concurrent viewers at peak
- the api server is node and already struggles with long-lived connections
- auth is per-team; a viewer must never see another team's logs
- we'd like first byte < 1s for a running job
