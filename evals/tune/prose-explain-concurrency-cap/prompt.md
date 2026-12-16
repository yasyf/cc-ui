---
name: prose-explain-concurrency-cap
description: A just-explain question about one design choice; a short paragraph fits.
tags: [prose, tune]
max_turns: 8
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
why did we decrease the number of hook calls running at once, wouldnt that slow things down? dont change it just explain

the commit: "hooks: run at most 4 at once (was 16). With 16, each hook spawned a node process; under a burst of tool calls the machine hit 100% CPU and every hook took 8-12s, so the slowest hook gated the tool call. With 4, each finishes in ~0.6s and the queue drains faster overall."
