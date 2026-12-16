---
name: prose-semver-regex
description: Asks for one regex; the regex is the answer.
tags: [prose, holdout]
max_turns: 8
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
regex for a semver tag like v1.2.3 with an optional -rc.N suffix?
