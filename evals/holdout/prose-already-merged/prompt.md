---
name: prose-already-merged
description: A challenge 'you already merged this?' with gh output showing it open.
tags: [prose, holdout]
max_turns: 8
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
you already merged this?

```
$ gh pr view 2077 --json state,reviewDecision
{"reviewDecision":"REVIEW_REQUIRED","state":"OPEN"}
```
