---
name: normalizer-in-wasm-why
description: The user asks why a normalizer runs in wasm instead of the backend language.
tags: [page, tune, architecture]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
why do we need the normalizer in wasm? why isnt it just in go?

what's where today:
- the go api server ingests events and stores them
- the browser viewer and the desktop app both render the same events and need them normalized (merge partial frames, redact secrets, collapse retries) identically to what the server stored
- the desktop app works offline and reads local journals that never reach the server
- the normalizer is written in rust, compiled to wasm, and loaded by the go server (via a wasm runtime), the browser, and the desktop app
- before this, there was a go normalizer and a separate typescript one, and they drifted (3 bugs last quarter from mismatched redaction)
