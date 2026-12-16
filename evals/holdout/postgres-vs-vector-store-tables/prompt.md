---
name: postgres-vs-vector-store-tables
description: The user asks for pros and cons of moving tables from Postgres to a vector store.
tags: [page, holdout, design]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
I'm wondering if we need postgres at all for the memory tables we added, can we put them in the vector store instead? lets look at pros and cons

the tables:
- `memories` (id, team_id, text, embedding, created_at): 40M rows, read by similarity search + by id
- `memory_links` (memory_id, source_id, kind): 120M rows, joins to memories and to sources (sources stay in postgres)
- `memory_jobs` (id, status, attempts, locked_until): work queue, ~2k writes/sec at peak
- `memory_feedback` (memory_id, user_id, vote): 5M rows, aggregated nightly

the vector store supports metadata filters and by-id fetch, no joins, no transactions, eventual consistency on writes (~1s).
