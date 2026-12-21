# cc-ui evals

These cases measure whether Claude reaches for a cc-ui page on its own, in an ordinary back-and-forth, when a page serves the user better than prose, and whether it stays in prose when a sentence is the right answer. No prompt names cc-ui or asks for a page.

| Split | Page cases | Prose cases | Tag |
| --- | --- | --- | --- |
| `tune/` | 30 | 7 | `tune` |
| `holdout/` | 10 | 3 | `holdout` |

Every case is also tagged `page` or `prose`, and page cases carry a category tag (`status`, `incident`, `ci`, `design`, `architecture`, `cost`, `perf`, `evals`, `review`, `guide`, `data`).

## Held-out cases

`holdout/` exists to measure whether tuning generalizes. When you tune the plugin, its skills or its prompts, do not open, read, grep or summarize anything under `holdout/`, and run only `--tag tune`. Run `--tag holdout` once per tuning round to score the result, and read only the scores.

## Graders

Page cases:

- `skill-fired`: the cc-ui skill was invoked. Under the two-arm run this is an indicator, not part of the score.
- `page-written`: a page document (`"blocks": [`) appears in the run's trace.
- `kinds-fit`: a judge decides whether the chosen block kinds fit this content.

Prose cases:

- `no-page`: no page document appears in the trace.
- `no-skill`: the cc-ui skill was not invoked.
- `brief-answer`: a judge confirms a short, direct prose answer.

The eval tool has no custom-code graders, so `cc-ui validate` and `cc-ui shot` run afterwards in `check-pages.ts`, outside the sandbox. It reads each run's trace, rebuilds every page the agent wrote (its `Write` content with later `Edit`s applied, plus any page passed straight to a tool; a bare `{title, blocks}` document or a cc-present `ui.page` block, whose `rows` become the shot's rows file), and runs `validate` and `shot` on each one. A page case passes when it has at least one page and every page passes both. A prose case passes when it wrote no page.

The skill name lives in one constant, `SKILL_NAME` in `check-pages.ts`. After changing it, run `bun evals/check-pages.ts sync-skill` to rewrite every `skill-fired` and `no-skill` grader.

## Running

From the repo root, after `bun install`, set the model credentials on the launching command only:

```bash
ANTHROPIC_API_KEY=<key> claude plugin eval . --tag tune -j 4 --allow-tools Write Edit Bash \
  --trust-plugin --no-publish --keep-temp --json evals/results/tune.json
bun evals/check-pages.ts check evals/results/tune.json
```

- Eval runs are fresh `claude -p` children with an empty home directory, so they do not inherit an interactive login. They authenticate with `ANTHROPIC_API_KEY`, plus `ANTHROPIC_BASE_URL` when calls go through a gateway. Both pass through to the children.
- `--keep-temp` is required, because without it the traces are deleted before `check-pages.ts` can read them. The eval tool leaves each kept run directory read-only under the system temp directory (`e-*` on macOS, `claude-eval-*` on Linux).
- `check-pages.ts` writes `check-pages.json` next to the JSON it reads. For tune cases it records per-case and per-category results and keeps the rendered pages under `check-pages/<case>/<arm>-<run>/`. For held-out cases it records and prints only two totals per arm, page cases and prose cases, and deletes the held-out renders, so a run of the checker never tells a tuning lane which held-out case failed. `cc-ui shot` needs a Chrome or Chromium; set `CHROME` to its path when it is not the system one.
- Once its results are written, it deletes the kept run directories named in that aggregate file, and only those.
- Runs that errored, which the `error` field on the run marks, are excluded from both scores. The eval tool still counts them, so a negative grader can show a pass on a run that never started.
- Until cc-ui ships a plugin manifest, a run has one arm, and that arm is the no-plugin baseline.
- Recorded runs worth keeping go in `evals/baselines/<date>-<what>.md`, with held-out results as totals only.

### Environment limits

- Granting Bash needs the OS sandbox, and the eval tool refuses every Bash-granting run on a machine whose AWS config uses a `credential_process` or `credential_source`: `a credentials file in this environment (the AWS config / shared credentials file, the GCP application-default credentials, a kubeconfig, or an Anthropic profile config) could not be followed (an AWS credential_process / credential_source cannot be excluded from the shell), so the Bash sandbox cannot exclude the files it points at — a Bash-granting evaluation cannot run here`. Pointing `AWS_CONFIG_FILE` and `KUBECONFIG` at an empty file does not help. On such a machine, grant only `Write Edit`; on Linux, the sandbox also needs `bubblewrap` and `socat`.
- The Artifact tool is off in eval runs. The child also ships built-in skills such as `dataviz`, which a baseline run may use.

## Decision eval cases

`evals/decisions/` holds reusable, public-safe invented decision scenarios independent of applet authoring format (`eval-rollout`, `eval-budget`, and `invented-quiet-hours`). Each case directory keeps author input separate from grading material:

- `decision.json` — author-facing input (`id`, `kind_of_decision`, `source`, `decision`) with no answer keys.
- `grading.json` — grading truth (`truth`), required interactive capabilities (`must_let_him`), and comprehension tasks (`tasks`).

`evals/decisions/load.ts` loads and validates the separation; `test/decision-evals.test.ts` runs under `bun test` and recomputes each case's deciding calculations against the reviewed answers.

**Check the first tap before replay.** For each option that promises an immediate result, start fresh at 390 px (touch) and 1280 px (pointer). Activate it once. The option and what happens next should be visible without another press or a manual scroll. Practice must not submit an answer; only the host records a real pick.

For synchronous reveals, assert that [`checkFirstActivationVisibleEffect`](../test/applet-browser-helpers.ts) passes. Give it one visible, enabled `control`, a unique `expectedConsequence` string not already in view, and `useTouch`. It checks after two animation frames; for async results, wait for the actual completion signal instead. See the [working and broken examples](../test/visible-effect-checks.test.ts).
