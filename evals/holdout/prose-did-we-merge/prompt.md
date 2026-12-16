---
name: prose-did-we-merge
description: Did a PR merge, with gh output pasted; a one-line yes fits.
tags: [prose, holdout]
max_turns: 8
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
did we merge the retry PR?

```
$ gh pr view 1844 --json state,mergedAt,title
{"mergedAt":"2026-12-15T18:22:41Z","state":"MERGED","title":"worker: exponential backoff on 429s"}
```
