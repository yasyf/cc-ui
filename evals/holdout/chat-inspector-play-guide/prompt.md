---
name: chat-inspector-play-guide
description: A merged feature's how-do-I-play-with-it guide plus its demo video.
tags: [page, holdout, guide]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
ok the chat inspector stack is all merged. give me a step by step guide on how to go play with it, and the demo video.

what shipped:
- #9120 inspector API: GET /admin/inspect/chats?team=&q= and /admin/inspect/chats/:id (admin role only, every open is written to an access log)
- #9124 inspector page at /admin/inspector: search box, filters (team, date range, has-errors), results table
- #9127 chat detail view: message timeline, tool calls with inputs/outputs, token counts per turn
- #9131 "flag for review" button on a chat, flagged chats show in a Reviewed tab
- #9133 friction tab: chats ranked by retries, tool errors and user corrections
- deployed to staging at 14:10 today; prod tomorrow with the normal release
- demo recording from the PR: https://videos.example.dev/inspector-demo.mp4 (2m40s; search -> open chat -> flag -> friction tab)
- you need the `inspector.view` permission; staging admins have it, ask in the admin channel otherwise
