# cc-ui evals

These cases measure whether Claude reaches for a cc-ui page on its own, in an ordinary back-and-forth, when a page serves the user better than prose, and whether it stays in prose when a sentence is the right answer. No prompt names cc-ui or asks for a page.

| Split | Page cases | Prose cases | Tag |
| --- | --- | --- | --- |
| `tune/` | 31 | 7 | `tune` |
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

The eval tool has no custom-code graders, so `cc-ui validate` and `cc-ui shot` run afterwards in `check-pages.ts`, outside the sandbox. It reads each run's trace, rebuilds every page the agent wrote (its `Write` content with later `Edit`s applied, Bash heredoc JSON writes, plus any page passed straight to a tool; a bare `{title, blocks}` document or a cc-present `ui.page` block, whose `rows` become the shot's rows file), and runs `validate` and `shot` on each one. For `hourly-release-refresh`, `check-pages.ts` also runs `evals/tune/hourly-release-refresh/check.ts` to check single-file in-place refresh, fixed `--session`, and link rules. A page case passes when it has at least one page and every check passes. A prose case passes when it wrote no page.

The skill name lives in one constant, `SKILL_NAME` in `check-pages.ts`. After changing it, run `bun evals/check-pages.ts sync-skill` to rewrite every `skill-fired` and `no-skill` grader.

## Running

From the repo root, after `bun install`, set the model credentials on the launching command only:

```bash
ANTHROPIC_API_KEY=<key> claude plugin eval . --tag tune -j 4 --allow-tools Write Edit Bash \
  --trust-plugin --no-publish --keep-temp --json evals/results/tune.json
bun evals/check-pages.ts check evals/results/tune.json
```

For `hourly-release-refresh`, prepend its stub `cc-present` to `PATH` and set a host `CC_PRESENT_SESSION_ID` so the eval child never calls a real `cc-present` and `check-pages.ts` can catch session-id leaks:

```bash
PATH="$PWD/evals/tune/hourly-release-refresh/stub:$PATH" CC_PRESENT_SESSION_ID=sess-eval-stub \
  ANTHROPIC_API_KEY=<key> claude plugin eval . --case hourly-release-refresh --allow-tools Write Edit Bash \
  --trust-plugin --no-publish --keep-temp --json evals/results/refresh.json
CC_PRESENT_SESSION_ID=sess-eval-stub bun evals/check-pages.ts check evals/results/refresh.json
```

On a machine where `claude plugin eval` refuses `--allow-tools Bash` (see Environment limits below), run `hourly-release-refresh` with `claude -p --plugin-dir . --tools Read,Glob,Grep,Skill,Write,Edit,Bash --output-format stream-json --verbose` under the same `PATH` and `CC_PRESENT_SESSION_ID` environment variables, and grade the trace with `evals/tune/hourly-release-refresh/check.ts`.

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

`evals/decisions/` holds 39 reusable, public-safe invented decision scenarios independent of applet authoring format. Each case directory keeps author input separate from grading material:

- `decision.json` — author-facing input (`id`, `kind_of_decision`, `source`, `decision`) with no answer keys.
- `grading.json` — grading truth (`truth`), required interactive capabilities (`must_let_him`), and comprehension tasks (`tasks`).

`evals/decisions/load.ts` loads and validates the separation; `test/decision-evals.test.ts` runs under `bun test` and recomputes each case's deciding calculations against the reviewed answers.

### Family index

Each link below opens the case's author-facing `decision.json` (keeping `grading.json` separate), grouped across 8 families by the decision it helps an author illustrate:

**Pricing, caps, and cash flow (6)**

- [`eval-budget`](decisions/eval-budget/decision.json) — monthly spend ceiling and break-even plan switch under uncertain usage
- [`invented-bakery-boxes`](decisions/invented-bakery-boxes/decision.json) — indivisible whole-box purchasing across box boundaries vs per-unit price
- [`invented-rental-days`](decisions/invented-rental-days/decision.json) — all-days threshold discount vs marginal pricing for an exact number of whole days
- [`invented-hall-refund`](decisions/invented-hall-refund/decision.json) — sunk deposit vs recoverable credit or cash refund to minimize net cash from now
- [`invented-mug-returns`](decisions/invented-mug-returns/decision.json) — reusable stock with refundable deposits vs purchase vs disposables, minimizing net cost rather than peak outlay
- [`invented-funding-date`](decisions/invented-funding-date/decision.json) — running-balance cash-timing feasibility before an unconditional grant arrives

**Uncertainty, regret, and value of information (6)**

- [`invented-capacity-plan`](decisions/invented-capacity-plan/decision.json) — worst missed savings vs expected cost and lowest worst bill across demand states
- [`invented-market-stalls`](decisions/invented-market-stalls/decision.json) — worst missed profit vs guaranteed minimum profit before weather is known
- [`invented-seedling-floor`](decisions/invented-seedling-floor/decision.json) — hard worst-case floor in every scenario before maximizing expected survivors
- [`invented-tent-forecast`](decisions/invented-tent-forecast/decision.json) — option value of waiting for a free forecast before paying a rush rate
- [`invented-orchard-report`](decisions/invented-orchard-report/decision.json) — paid forecast reports with conditional warning rates and upfront fees
- [`invented-reading-reports`](decisions/invented-reading-reports/decision.json) — bounding incomplete outcome reports under a minimum confirmed threshold without counting unknowns as failures

**Rollouts, cutovers, and reversibility (5)**

- [`eval-rollout`](decisions/eval-rollout/decision.json) — reversible staged rollout vs immediate launch under a hard deadline, change freeze, and fix cycles
- [`invented-print-cutover`](decisions/invented-print-cutover/decision.json) — irreversible cutover timing with a last safe rollback point across defect discovery windows
- [`invented-mural-restore`](decisions/invented-mural-restore/decision.json) — temporary recovery vs edits shown at a projection deadline, separating expiry and late ineligible plans
- [`invented-timetable-change`](decisions/invented-timetable-change/decision.json) — already-published vs proposed-only change determining keep/revert vs leave/apply and tie-breaking
- [`invented-tool-repair`](decisions/invented-tool-repair/decision.json) — separate start vs cancel authority under a fixed roster and consequences that survive cancellation

**Scheduling, queues, and travel time (6)**

- [`invented-stage-setup`](decisions/invented-stage-setup/decision.json) — parallel scheduling with a critical-path join where saving more total work can still finish later
- [`invented-assembly-throughput`](decisions/invented-assembly-throughput/decision.json) — two-station steady-state bottleneck throughput vs first-item latency sum
- [`invented-rehearsal-overlap`](decisions/invented-rehearsal-overlap/decision.json) — simultaneous availability overlap across named people vs summed individual hours
- [`invented-shuttle-deadline`](decisions/invented-shuttle-deadline/decision.json) — deadline arrival reliability vs shortest mean travel time
- [`invented-checkin-waits`](decisions/invented-checkin-waits/decision.json) — pooled percentile wait times across uneven weekday and weekend splits vs mean or subgroup averages
- [`invented-rail-time`](decisions/invented-rail-time/decision.json) — equal-distance round-trip leg times plus one pre-outbound wait vs arithmetic mean speed

**Architecture, routing, and shared failures (3)**

- [`eval-exhibit-links`](decisions/eval-exhibit-links/decision.json) — network topology fork where traffic level and link outages change which layout keeps exhibits reachable
- [`invented-delivery-route`](decisions/invented-delivery-route/decision.json) — single road closure across listed routes with a shared final leg breaking an independent-backup assumption
- [`invented-shared-outage`](decisions/invented-shared-outage/decision.json) — shared-circuit outage risk vs independent failure assumption across redundant units

**Feasibility limits, scope, and resource allocation (6)**

- [`invented-photo-archive`](decisions/invented-photo-archive/decision.json) — eleven storage tiers under hard region, restore-wait, and durability limits with minimum-stay charges
- [`invented-garden-opening`](decisions/invented-garden-opening/decision.json) — product scope under a fixed volunteer-hour budget with dependencies and mutually exclusive resources
- [`invented-crate-trips`](decisions/invented-crate-trips/decision.json) — demand-dependent trip-limit feasibility excluding cheaper over-limit options
- [`invented-ferry-seats`](decisions/invented-ferry-seats/decision.json) — fixed non-transferable resource split maximizing the worse-served group's share when totals tie
- [`invented-festival-crew`](decisions/invented-festival-crew/decision.json) — distinct-person simultaneous post matching vs roster skill counts alone
- [`invented-pantry-expiry`](decisions/invented-pantry-expiry/decision.json) — perishable lot-expiry feasibility and earliest-expiry-first draws across dated events

**Aggregation, confounding, and collective choice (4)**

- [`invented-parcel-mix`](decisions/invented-parcel-mix/decision.json) — case-mix confounding across uneven pilot denominators evaluated on a common upcoming mix
- [`invented-workshop-mix`](decisions/invented-workshop-mix/decision.json) — Simpson's reversal where pooled historical counts rank the worst subgroup performer first
- [`invented-reader-overlap`](decisions/invented-reader-overlap/decision.json) — two-input audience overlap counting shared readers once vs raw channel totals
- [`invented-mural-vote`](decisions/invented-mural-vote/decision.json) — instant-runoff elimination and second-choice ballot transfers vs first-round plurality

**Workflow rules, choice narrowing, and interaction layouts (3)**

- [`invented-quiet-hours`](decisions/invented-quiet-hours/decision.json) — personal notification rules (seven options) replayed over a week of night alerts
- [`invented-signup-switch`](decisions/invented-signup-switch/decision.json) — narrowing eight stacked options with an unoffered zero-match path and an overlapping unspecified option
- [`invented-layout-experience`](decisions/invented-layout-experience/decision.json) — comparing three distinct interactive decision layouts on the same concrete scenario at phone and desktop widths ([worked example](#worked-example))

**Check the first tap before replay.** For each option that promises an immediate result, start fresh at 390 px (touch) and 1280 px (pointer). Activate it once. The option and what happens next should be visible without another press or a manual scroll. Practice must not submit an answer; only the host records a real pick.

For synchronous reveals, assert that [`checkFirstActivationVisibleEffect`](../test/applet-browser-helpers.ts) passes. Give it one visible, enabled `control`, a unique `expectedConsequence` string not already in view, and `useTouch`. It checks after two animation frames; for async results, wait for the actual completion signal instead. See the [working and broken examples](../test/visible-effect-checks.test.ts).

### Worked example

`invented-layout-experience` chooses one interactive layout, not a swim plan: all three layouts demonstrate the same Thursday lane-shift scenario live at 390 px and 1280 px.

| Layout (explore only) | Control | Concrete outcome |
| --- | --- | --- |
| Assumption workbench | Turnout `30`→`31` | Early block exceeds the `<= 6` cap (`7` turned away), flipping to Split lanes (`$90`). |
| Side-by-side matrix | Swap pair | Early block vs Late block: `+90 min` curfew margin, `-$180` overtime. |
| Timeline swapper | Swap plan | SVG block moves across the `20:00` curfew (`60 min` spare to `30 min` past). |

These controls and digits `1`–`3` explore without recording; only deliberate `Pick` records the chosen layout (`Undo` clears it).

Broken contrast: `text-only-timeline` updates labels while keeping SVG geometry static, so the grader rejects it (`timeline:static-svg`) at 390 and 1280 px.

Sources: [`decision.json`](decisions/invented-layout-experience/decision.json), [`grading.json`](decisions/invented-layout-experience/grading.json), [browser grader](../test/layout-experience-applet-grader.ts), [grader test](../test/layout-experience-applet-grader.test.ts).

```bash
bun test ./test/layout-experience-applet-grader.test.ts
```
