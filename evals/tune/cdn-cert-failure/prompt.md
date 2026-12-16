---
name: cdn-cert-failure
description: The user asks what a CDN hostname certificate step is for and why it failed.
tags: [page, tune, architecture]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
explain the CDN thing, whats it for and why did it fail

what we have:
- custom domains: a customer points docs.theirco.com via CNAME to our edge
- our provisioner calls the CDN API to "claim" the hostname, then the CDN issues a TLS cert via HTTP validation
- the CDN fetches http://docs.theirco.com/.well-known/acme-challenge/<token> through its own edge
- our origin answers that path from a challenge table
- the failure log:
```
claim ok
cert pending
validation GET /.well-known/acme-challenge/x9f2... -> 301 https://docs.theirco.com/...
validation failed: redirect not allowed
```
- last week we turned on "force HTTPS" at the origin for all paths
