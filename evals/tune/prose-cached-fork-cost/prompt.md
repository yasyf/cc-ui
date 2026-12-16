---
name: prose-cached-fork-cost
description: A quick cost sanity check on prompt caching; a short paragraph fits.
tags: [prose, tune]
max_turns: 8
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
> A tap costs about $0.17 (about 50k input tokens, uncached)

this is fine if its cached bc its a fork right? the fork starts from the same conversation prefix
