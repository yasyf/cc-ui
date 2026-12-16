---
name: prose-raft-library-just-answer
description: A did-we-consider question with a 'just answer' instruction.
tags: [prose, tune]
max_turns: 8
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
did we consider the other raft library vs the one we picked? just answer

from the design doc we wrote last week: "Consensus: we picked raft-lib-a over raft-lib-b because raft-lib-b's storage trait forces sync writes and its last release was 14 months ago."
