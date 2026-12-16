---
name: metadata-table-schema-options
description: The user asks for a few schema options for a metadata table.
tags: [page, tune, design]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
give me a few schema options for the run metadata table. we need to store arbitrary key/value tags per run (string keys, string|number|bool values), filter runs by tag (e.g. env=prod and attempt>2), and list all tags for a run. ~50M runs, ~8 tags each, postgres 16.
