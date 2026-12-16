---
name: blob-store-pr-pipeline
description: The user asks for the status of a set of storage PRs moving through queue, CI and review.
tags: [page, tune, status]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
status of everything? esp the blob store stuff

```
PR    title                                   review           CI       merge queue
#702  blobs: content-addressed writer          approved         green    merged
#705  blobs: GC marks unreferenced chunks       approved         green    in queue (position 3)
#708  blobs: read path uses chunk cache         changes req.     green    -
#709  blobs: metrics for chunk hit ratio        approved         red (lint)  -
#712  blobs: migrate old attachments            no review        green    -   (backfill, needs approval)
#715  blobs: delete legacy attachment table     draft            -        -
```

the cache PR comments are about eviction under memory pressure. 712 can't merge without an explicit approve since it backfills user data.
