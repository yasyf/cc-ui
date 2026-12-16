---
name: desktop-process-tree
description: The user describes a process tree mental model and asks how orphans are prevented.
tags: [page, holdout, architecture]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
the process tree in the desktop app is supposed to be set up so there can't be any database-related orphans. my mental model is: App.app -> electron main -> db-server -> db-follower (one per open project). is that right post-plan, and what kills what when?

from the plan you wrote:
- electron main spawns db-server with a pipe on fd 3; db-server exits when the pipe closes
- db-server spawns one follower per open project, also on a pipe
- followers exit when their pipe to db-server closes
- the renderer never spawns processes; it asks main over IPC
- on macOS, if App.app is force-quit, main dies, the pipe closes, the chain unwinds
- the old pre-plan path where the renderer spawned followers directly is deleted
