---
name: local-vs-cloud-turn-open
description: The user asks why cloud chats need a turn-open step that local chats do not.
tags: [page, tune, architecture]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
explain why we need turn_open for cloud chats rather than just doing what we do for local chats?

local chats: the desktop app owns the process; when the user sends a message, the app appends it to the local journal and starts the model call in the same process. one writer, no race.

cloud chats: a message can arrive from the web app, the desktop app, or a bot, possibly at the same time; the model runs in a worker pod that may restart; two workers could both pick up the same chat after a restart.

turn_open: before starting a model call, the worker does a conditional write "turn N open by worker W" on the chat row; if it fails, someone else owns the turn. turn_close releases it.
