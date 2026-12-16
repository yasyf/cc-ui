---
name: prose-tail-logs-command
description: Asks for one command; the command is the answer.
tags: [prose, tune]
max_turns: 8
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
whats the command to tail the api logs in staging? pods are in namespace `api`, label `app=api`, context `staging`
