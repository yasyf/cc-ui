---
name: prose-admin-merge-checks
description: A yes/no question about a git CLI flag; one sentence is the right answer.
tags: [prose, tune]
max_turns: 8
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
quick one: does `gh pr merge --squash --admin` skip required status checks on a protected branch? just yes or no
