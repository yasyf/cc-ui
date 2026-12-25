import { mountAnswerPick } from "./index.js";

const DECISIONS = {
  cutover: {
    id: "cutover",
    tabTitle: "Warehouse cutover",
    kindLabel: "Operational strategy · 11 choices",
    question: "How should we move an active customer catalog to a new regional storage zone?",
    lead: "Toggle the three operational constraints below to mark tradeoffs across all 11 strategies. Every option stays pickable; bare digits (like typing 10 or 11) never commit or jump to option 1.",
    constraints: [
      { id: "noFreeze", label: "Zero write freeze", strikes: ["freeze-snapshot", "maintenance-window"] },
      { id: "moveDormant", label: "Move dormant catalogs too", strikes: ["lazy-first-open", "defer-renewal"] },
      { id: "noColdSpike", label: "No cold-open latency spike", strikes: ["proxy-cache", "dual-ledger", "lazy-first-open"] },
    ],
    options: [
      {
        id: "dual-backfill",
        label: "Dual-write with backfill",
        group: "Live dual-copy",
        summary: "Mirror live writes to the new zone while a worker backfills older records.",
        detail: "Primary zone remains authoritative until backfill reaches parity; cutover flips the zone pointer atomically without pausing writes.",
        cost: "+18% upload bandwidth during backfill",
        metrics: { pause: "0 ms", load: "+18% writes", window: "6-10 hours", coldOpen: "Unchanged" },
        phases: [
          { step: "Mirror", text: "Async copy on write", tone: "good" },
          { step: "Backfill", text: "Background worker", tone: "good" },
          { step: "Flip", text: "Atomic pointer swap", tone: "good" },
          { step: "Cleanup", text: "Retire old after 24h", tone: "good" },
        ],
      },
      {
        id: "shadow-cutover",
        label: "Shadow-read then cut over",
        group: "Live dual-copy",
        summary: "Replicate continuously and verify checksums on shadow reads before switching.",
        detail: "Adds read verification before flipping traffic so silent drift surfaces early, at the cost of extra read traffic against the new zone.",
        cost: "+25% read IOPS during verification",
        metrics: { pause: "0 ms", load: "+25% reads", window: "8-14 hours", coldOpen: "Unchanged" },
        phases: [
          { step: "Mirror", text: "Continuous stream", tone: "good" },
          { step: "Verify", text: "Shadow checksums", tone: "warn" },
          { step: "Flip", text: "Verified switch", tone: "good" },
          { step: "Cleanup", text: "Retire old after 48h", tone: "good" },
        ],
      },
      {
        id: "incremental-sync",
        label: "Per-collection delta sync",
        group: "Live dual-copy",
        summary: "Move one collection at a time with short per-collection checkpoints.",
        detail: "Limits blast radius to a single collection during each handoff, though cross-collection listings span both zones briefly.",
        cost: "Extra manifest coordination",
        metrics: { pause: "<50 ms/coll", load: "+10% writes", window: "12-18 hours", coldOpen: "+4 ms manifest" },
        phases: [
          { step: "Split", text: "Queue by collection", tone: "good" },
          { step: "Delta", text: "Incremental sync", tone: "good" },
          { step: "Flip", text: "Per-collection swap", tone: "warn" },
          { step: "Cleanup", text: "Drop emptied shards", tone: "good" },
        ],
      },
      {
        id: "dual-ledger",
        label: "Split-horizon dual index",
        group: "Dual lookup",
        summary: "Write new records straight to the new zone and consult both zones on read.",
        detail: "Avoids duplicating incoming writes, but cold opens and range queries check both zone manifests until the background copy drains.",
        cost: "2x metadata lookups until drain finishes",
        metrics: { pause: "0 ms", load: "No mirror writes", window: "10-16 hours", coldOpen: "+35 ms dual check" },
        phases: [
          { step: "Write", text: "New zone only", tone: "good" },
          { step: "Read", text: "Check both zones", tone: "warn" },
          { step: "Drain", text: "Copy older records", tone: "warn" },
          { step: "Cleanup", text: "Single index mode", tone: "good" },
        ],
      },
      {
        id: "proxy-cache",
        label: "Read-through edge proxy",
        group: "Dual lookup",
        summary: "Point traffic at the new zone immediately and pull missing items on cache miss.",
        detail: "Starts serving from the new zone right away, but the first request for any uncopied item incurs a cross-region fetch penalty.",
        cost: "First-miss tail latency up to 180 ms",
        metrics: { pause: "0 ms", load: "Miss-driven copy", window: "Days to converge", coldOpen: "+180 ms on miss" },
        phases: [
          { step: "Route", text: "Flip to edge proxy", tone: "warn" },
          { step: "Miss", text: "Fetch old on demand", tone: "bad" },
          { step: "Fill", text: "Background sweep", tone: "warn" },
          { step: "Cleanup", text: "Remove proxy hop", tone: "good" },
        ],
      },
      {
        id: "clone-switch",
        label: "Clone catalog, flip DNS",
        group: "Batch transfer",
        summary: "Provision a parallel catalog clone, replay recent change logs, then swap routing.",
        detail: "Keeps the old deployment completely untouched until replay catches up, doubling storage spend for the migration window.",
        cost: "2x storage cost during clone window",
        metrics: { pause: "<2 s DNS drain", load: "2x storage", window: "5-8 hours", coldOpen: "Unchanged" },
        phases: [
          { step: "Clone", text: "Full zone clone", tone: "warn" },
          { step: "Replay", text: "Tail change log", tone: "good" },
          { step: "Flip", text: "Swap DNS target", tone: "warn" },
          { step: "Cleanup", text: "Delete old clone", tone: "good" },
        ],
      },
      {
        id: "nightly-drain",
        label: "Nightly idle batch drain",
        group: "Batch transfer",
        summary: "Transfer catalogs in low-traffic overnight windows over five nights.",
        detail: "Minimizes daytime network contention, extending the dual-zone operational period across nearly a full week.",
        cost: "5 days managing two active zones",
        metrics: { pause: "0 ms daytime", load: "Off-peak only", window: "5 nights", coldOpen: "Unchanged" },
        phases: [
          { step: "Schedule", text: "Queue quiet hours", tone: "good" },
          { step: "Batch", text: "Copy 20%/night", tone: "warn" },
          { step: "Flip", text: "Per-batch cutover", tone: "good" },
          { step: "Cleanup", text: "Close old zone Fri", tone: "warn" },
        ],
      },
      {
        id: "lazy-first-open",
        label: "Migrate on first customer open",
        group: "Deferred transfer",
        summary: "Move each catalog only when a customer next opens it.",
        detail: "Zero work spent on inactive accounts, but dormant catalogs remain stranded in the old zone and active ones stall on first open.",
        cost: "Old zone stays billed indefinitely",
        metrics: { pause: "On first open", load: "Minimal upfront", window: "Open-ended", coldOpen: "+420 ms wake copy" },
        phases: [
          { step: "Mark", text: "Tag pending moves", tone: "good" },
          { step: "Wait", text: "Idle stays in old", tone: "bad" },
          { step: "Wake", text: "Copy on open", tone: "bad" },
          { step: "Cleanup", text: "No end date", tone: "bad" },
        ],
      },
      {
        id: "freeze-snapshot",
        label: "Freeze writes, snapshot copy",
        group: "Maintenance window",
        summary: "Switch catalog read-only, take a consistent snapshot, copy, and reopen writes.",
        detail: "Simplest verification and zero dual-write code, at the cost of rejecting catalog edits for the full snapshot transfer.",
        cost: "15-30 min write outage per large catalog",
        metrics: { pause: "15-30 min freeze", load: "Single bulk copy", window: "2-3 hours", coldOpen: "Unchanged" },
        phases: [
          { step: "Freeze", text: "Read-only mode", tone: "bad" },
          { step: "Snapshot", text: "Bulk transfer", tone: "warn" },
          { step: "Flip", text: "Re-enable writes", tone: "good" },
          { step: "Cleanup", text: "Immediate drop", tone: "good" },
        ],
      },
      {
        id: "maintenance-window",
        label: "Scheduled maintenance window",
        group: "Maintenance window",
        summary: "Announce a Sunday 02:00 UTC maintenance block and move all catalogs offline.",
        detail: "Eliminates live race conditions entirely and finishes in one pass, but requires customer notice and pauses all regional writes.",
        cost: "45 min scheduled regional downtime",
        metrics: { pause: "45 min offline", load: "Peak bulk copy", window: "1 Sunday block", coldOpen: "Unchanged" },
        phases: [
          { step: "Notice", text: "7-day notice", tone: "warn" },
          { step: "Pause", text: "Stop all writes", tone: "bad" },
          { step: "Copy", text: "Single pass move", tone: "good" },
          { step: "Resume", text: "Open new zone", tone: "good" },
        ],
      },
      {
        id: "defer-renewal",
        label: "Defer until contract renewal",
        group: "Deferred transfer",
        summary: "Keep existing catalogs in the legacy zone and migrate only at annual renewal.",
        detail: "Avoids any near-term engineering lift, while keeping legacy regional storage active and billed for up to twelve more months.",
        cost: "12 months duplicate regional baseline cost",
        metrics: { pause: "None now", load: "None now", window: "Up to 12 months", coldOpen: "Unchanged" },
        phases: [
          { step: "Hold", text: "Leave legacy up", tone: "warn" },
          { step: "Renew", text: "Migrate per term", tone: "warn" },
          { step: "Switch", text: "Re-provision new", tone: "good" },
          { step: "Cleanup", text: "Next year", tone: "bad" },
        ],
      },
    ],
  },

  alerting: {
    id: "alerting",
    tabTitle: "Alert escalation",
    kindLabel: "Policy + threshold · 10 choices · Pre-recorded",
    question: "Which paging escalation rule should run when checkout latency crosses the threshold?",
    lead: "Starts with an already-recorded caller policy. Adjust the measured latency threshold to compare projected weekly pages against missed incidents across all 10 unnumbered policies.",
    thresholds: [250, 500, 1000, 2000],
    initialRecordedId: "probe-two",
    initialRecordedDetail: "Recorded earlier at 09:15 UTC by caller state",
    options: [
      { id: "instant-page", label: "Page on first breach", group: "Immediate", summary: "Wake primary responder on the very first latency sample over limit.", detail: "Fastest possible reaction time, with the highest false-page rate during brief traffic bursts.", basePages: [42, 24, 11, 4], baseMissed: [0, 0, 1, 3] },
      { id: "probe-two", label: "Page after two failed probes", group: "Immediate", summary: "Require two consecutive 30 s breaches before paging primary.", detail: "Filters single-probe blips while still waking on-call inside one minute of a real slowdown.", basePages: [19, 9, 4, 2], baseMissed: [0, 0, 1, 4] },
      { id: "rolling-p95", label: "Rolling 5-minute p95 breach", group: "Windowed", summary: "Page only when the 5-minute p95 stays above the threshold.", detail: "Smooths transient spikes cleanly; delays first page by up to five minutes on sudden regressions.", basePages: [11, 5, 2, 1], baseMissed: [0, 1, 2, 5] },
      { id: "two-region-quorum", label: "Two-region quorum page", group: "Correlated", summary: "Page primary when at least two edge regions breach together.", detail: "Avoids paging on single-ISP routing blips while catching regional or backend slowdowns.", basePages: [8, 4, 2, 1], baseMissed: [1, 1, 3, 6] },
      { id: "error-budget-burn", label: "Fast error-budget burn rate", group: "Windowed", summary: "Trigger page when latency consumes >5% of monthly SLO budget per hour.", detail: "Ties pager noise directly to customer SLO impact rather than raw sample spikes.", basePages: [9, 4, 2, 1], baseMissed: [0, 1, 2, 4] },
      { id: "canary-only-alert", label: "Canary deploy gate only", group: "Correlated", summary: "Page immediately during active rollouts; log outside deploy windows.", detail: "Catches bad releases fast, but relies on passive monitoring for non-deploy infrastructure drift.", basePages: [6, 3, 1, 1], baseMissed: [2, 3, 5, 8] },
      { id: "digest-slack-first", label: "Team channel first, page at 10m", group: "Staged", summary: "Post to the team channel at breach, escalate to pager if unresolved at 10 min.", detail: "Protects sleep during self-healing hiccups while guaranteeing escalation on persistent incidents.", basePages: [7, 3, 1, 0], baseMissed: [1, 1, 3, 5] },
      { id: "auto-rollback-page", label: "Auto-rollback then notify", group: "Staged", summary: "Revert the latest traffic shift automatically and send a low-urgency notice.", detail: "Recovers deploy regressions without human latency, but cannot remediate upstream dependency slowdowns.", basePages: [5, 2, 1, 0], baseMissed: [1, 2, 4, 7] },
      { id: "business-hours-only", label: "Business hours paging only", group: "Low noise", summary: "Page immediately 08:00-20:00 local; batch overnight alerts for morning review.", detail: "Eliminates overnight wakeups at the expense of leaving night checkout regressions unaddressed until morning.", basePages: [6, 3, 1, 0], baseMissed: [3, 4, 6, 9] },
      { id: "log-only-audit", label: "Log-only daily audit", group: "Low noise", summary: "Record breaches in the daily latency digest without paging anyone.", detail: "Zero pager fatigue; every slowdown waits for the next business-day dashboard check.", basePages: [0, 0, 0, 0], baseMissed: [5, 6, 8, 11] },
    ],
  },

  rollout: {
    id: "rollout",
    tabTitle: "Cart cache rollout",
    kindLabel: "Compact release · 4 choices · <=9 focus-only digits",
    question: "How should the mobile app roll out the offline cart cache?",
    lead: "With four choices (<= 9), bare digits 1-4 focus an option for inspection only and never commit. Deliberate activation of the labeled Pick button confirms the chosen rollout schedule.",
    postures: [
      { id: "conservative", label: "Conservative", favored: "canary-5" },
      { id: "fast", label: "Fast ship", favored: "ship-next-train" },
    ],
    options: [
      {
        id: "canary-5",
        label: "Canary 5% for 48 hours",
        summary: "Enable offline cart cache for 5% of sessions, verify crash rate, then expand.",
        detail: "Caps customer blast radius during the first two days while collecting real-device storage metrics.",
        cost: "+2 days before full customer benefit",
        milestones: [
          { day: "Day 1", pct: 5 },
          { day: "Day 3", pct: 35 },
          { day: "Day 5", pct: 75 },
          { day: "Day 7", pct: 100 },
        ],
      },
      {
        id: "opt-in-beta",
        label: "Opt-in beta setting",
        summary: "Ship disabled by default behind an in-app labs toggle for volunteer testers.",
        detail: "Safest default experience, though early feedback skews toward power users rather than older devices.",
        cost: "Low adoption (<3% week 1)",
        milestones: [
          { day: "Day 1", pct: 1 },
          { day: "Day 3", pct: 2 },
          { day: "Day 5", pct: 3 },
          { day: "Day 7", pct: 5 },
        ],
      },
      {
        id: "ship-next-train",
        label: "Ship to all on next train",
        summary: "Turn on for 100% of users with Tuesday's scheduled app release and keep kill-switch.",
        detail: "Delivers offline carts immediately to everyone; relies on the remote kill-switch if sync errors spike.",
        cost: "Higher blast radius before kill-switch",
        milestones: [
          { day: "Day 1", pct: 40 },
          { day: "Day 3", pct: 85 },
          { day: "Day 5", pct: 98 },
          { day: "Day 7", pct: 100 },
        ],
      },
      {
        id: "hold-telemetry",
        label: "Hold for crash telemetry",
        summary: "Keep cache code dormant until new storage-quota telemetry lands next sprint.",
        detail: "Zero user risk today, delaying offline cart support by two full weeks.",
        cost: "2-week schedule delay",
        milestones: [
          { day: "Day 1", pct: 0 },
          { day: "Day 3", pct: 0 },
          { day: "Day 5", pct: 0 },
          { day: "Day 7", pct: 0 },
        ],
      },
    ],
  },
};

const DECISION_ORDER = ["cutover", "alerting", "rollout"];

const appState = {
  activeTab: "cutover",
  cutover: {
    constraints: { noFreeze: true, moveDormant: true, noColdSpike: true },
    saveMode: "instant", // instant | slow | refuse
    recordState: { status: "idle" },
    focusedId: "dual-backfill",
    emits: [],
  },
  alerting: {
    thresholdIdx: 1, // 500 ms
    recordState: {
      status: "recorded",
      id: DECISIONS.alerting.initialRecordedId,
      label: DECISIONS.alerting.options.find((o) => o.id === DECISIONS.alerting.initialRecordedId).label,
      detail: DECISIONS.alerting.initialRecordedDetail,
      canUndo: true,
      canChange: true,
    },
    focusedId: DECISIONS.alerting.initialRecordedId,
    emits: [],
  },
  rollout: {
    posture: "conservative",
    saveMode: "instant", // instant | refuse
    recordState: { status: "idle" },
    focusedId: "canary-5",
    emits: [],
  },
};

let activeHandle = null;
let pendingTimer = null;

const tabsEl = document.getElementById("decision-tabs");
const stageEl = document.getElementById("stage");
const telemetryEl = document.getElementById("telemetry");

function buildCutoverChoices() {
  const def = DECISIONS.cutover;
  const st = appState.cutover;
  const activeRules = def.constraints.filter((c) => st.constraints[c.id]);

  const raw = def.options.map((opt) => {
    const hits = activeRules.filter((r) => r.strikes.includes(opt.id));
    return { opt, hits };
  });
  const firstSurvivor = raw.find((r) => r.hits.length === 0)?.opt.id || null;

  return raw.map(({ opt, hits }) => ({
    id: opt.id,
    label: opt.label,
    group: opt.group,
    summary: opt.summary,
    detail: opt.detail,
    cost: opt.cost,
    badge: opt.id === firstSurvivor ? "Favored" : undefined,
    badgeTone: opt.id === firstSurvivor ? "good" : undefined,
    struck: hits.length > 0,
    struckReason: hits.length > 0 ? `Conflicts with ${hits.map((h) => h.label).join(" + ")}` : undefined,
  }));
}

function buildAlertingChoices() {
  const def = DECISIONS.alerting;
  const idx = appState.alerting.thresholdIdx;
  const ms = def.thresholds[idx];

  return def.options.map((opt) => {
    const pages = opt.basePages[idx];
    const missed = opt.baseMissed[idx];
    const noisy = pages >= 15;
    const blind = missed >= 4;
    const struck = noisy || blind;
    const reasons = [];
    if (noisy) reasons.push(`${pages} pages/wk at ${ms} ms`);
    if (blind) reasons.push(`${missed} missed incidents/qtr`);
    return {
      id: opt.id,
      label: opt.label,
      group: opt.group,
      summary: `${pages} pages/wk · ${missed} missed/qtr at ${ms} ms`,
      detail: `${opt.detail} At ${ms} ms, projects ${pages} pages/week and ${missed} missed incidents/quarter.`,
      cost: opt.summary,
      badge: opt.id === "probe-two" && ms <= 500 ? "Balanced" : opt.id === "error-budget-burn" && ms >= 1000 ? "Balanced" : undefined,
      badgeTone: "accent",
      struck,
      struckReason: reasons.join(" · ") || undefined,
    };
  });
}

function buildRolloutChoices() {
  const def = DECISIONS.rollout;
  const posture = def.postures.find((p) => p.id === appState.rollout.posture) || def.postures[0];

  return def.options.map((opt) => ({
    id: opt.id,
    label: opt.label,
    summary: opt.summary,
    detail: opt.detail,
    cost: opt.cost,
    badge: opt.id === posture.favored ? `${posture.label} fit` : undefined,
    badgeTone: opt.id === posture.favored ? "good" : undefined,
  }));
}

function renderTabs() {
  tabsEl.replaceChildren();
  for (const id of DECISION_ORDER) {
    const def = DECISIONS[id];
    const st = appState[id];
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tab-btn";
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", String(appState.activeTab === id));
    btn.dataset.decisionTab = id;

    const titleSpan = document.createElement("span");
    titleSpan.textContent = def.tabTitle;

    const pill = document.createElement("span");
    pill.className = "tab-pill";
    pill.textContent =
      st.recordState.status === "recorded"
        ? `${def.options.length} · recorded`
        : `${def.options.length} choices`;

    btn.append(titleSpan, pill);
    btn.addEventListener("click", () => {
      if (appState.activeTab === id) return;
      if (pendingTimer) {
        clearTimeout(pendingTimer);
        pendingTimer = null;
      }
      appState.activeTab = id;
      renderAll();
    });
    tabsEl.append(btn);
  }
}

function renderTelemetry() {
  const id = appState.activeTab;
  const st = appState[id];
  const last = st.emits[st.emits.length - 1];
  const ignoredCount = activeHandle ? activeHandle.getState().ignoredDigits.length : 0;

  telemetryEl.replaceChildren();
  const left = document.createElement("span");
  const countVal = document.createElement("strong");
  countVal.dataset.telemetryCount = "1";
  countVal.textContent = String(st.emits.length);
  const lastVal = document.createElement("strong");
  lastVal.dataset.telemetryLast = "1";
  lastVal.textContent = last ? `${last.id} ("${last.label}")` : "none yet";
  left.append("Emitted picks: ", countVal, " · Last emitted: ", lastVal);

  const right = document.createElement("span");
  const statusVal = document.createElement("strong");
  statusVal.dataset.telemetryStatus = "1";
  statusVal.textContent = st.recordState.status;
  const digitsVal = document.createElement("strong");
  digitsVal.dataset.telemetryDigits = "1";
  digitsVal.textContent = String(ignoredCount);
  right.append("Caller state: ", statusVal, " · Ignored digits: ", digitsVal);

  telemetryEl.append(left, right);
}

function renderResultPanel(container) {
  const id = appState.activeTab;
  container.replaceChildren();

  if (id === "cutover") {
    const st = appState.cutover;
    const activeId = st.recordState.status === "recorded" ? st.recordState.id : st.focusedId;
    const opt = DECISIONS.cutover.options.find((o) => o.id === activeId) || DECISIONS.cutover.options[0];
    const isRecorded = st.recordState.status === "recorded";

    const head = document.createElement("div");
    head.className = "result-head";
    const h3 = document.createElement("h3");
    h3.textContent = `${isRecorded ? "Recorded cutover plan" : "Previewing cutover plan"}: ${opt.label}`;
    const badge = document.createElement("span");
    badge.className = `result-badge${isRecorded ? " is-recorded" : ""}`;
    badge.textContent = isRecorded ? `Confirmed · id: ${opt.id}` : `Exploring · id: ${opt.id}`;
    head.append(h3, badge);

    const metrics = document.createElement("div");
    metrics.className = "metrics-grid";
    const entries = [
      ["Write pause", opt.metrics.pause],
      ["Extra load", opt.metrics.load],
      ["Completion window", opt.metrics.window],
      ["Cold-open impact", opt.metrics.coldOpen],
    ];
    for (const [k, v] of entries) {
      const tile = document.createElement("div");
      tile.className = "metric-tile";
      const lbl = document.createElement("span");
      lbl.className = "metric-label";
      lbl.textContent = k;
      const val = document.createElement("span");
      val.className = "metric-val";
      val.textContent = v;
      tile.append(lbl, val);
      metrics.append(tile);
    }

    const phases = document.createElement("div");
    phases.className = "phase-strip";
    for (const p of opt.phases) {
      const cell = document.createElement("div");
      cell.className = `phase-cell tone-${p.tone}`;
      const strong = document.createElement("strong");
      strong.textContent = p.step;
      const txt = document.createTextNode(p.text);
      cell.append(strong, txt);
      phases.append(cell);
    }

    container.append(head, metrics, phases);
    return;
  }

  if (id === "alerting") {
    const st = appState.alerting;
    const idx = st.thresholdIdx;
    const ms = DECISIONS.alerting.thresholds[idx];
    const activeId = st.focusedId || (st.recordState.status === "recorded" ? st.recordState.id : DECISIONS.alerting.options[0].id);
    const opt = DECISIONS.alerting.options.find((o) => o.id === activeId) || DECISIONS.alerting.options[0];
    const isRecorded = st.recordState.status === "recorded" && st.recordState.id === opt.id;
    const pages = opt.basePages[idx];
    const missed = opt.baseMissed[idx];

    const head = document.createElement("div");
    head.className = "result-head";
    const h3 = document.createElement("h3");
    h3.textContent = `Alert budget at ${ms} ms · ${opt.label}`;
    const badge = document.createElement("span");
    badge.className = `result-badge${isRecorded ? " is-recorded" : ""}`;
    badge.textContent = isRecorded ? `Active recorded policy · id: ${opt.id}` : `Comparing candidate · id: ${opt.id}`;
    head.append(h3, badge);

    const meters = document.createElement("div");
    meters.className = "meter-list";

    const addMeter = (label, valueText, pct, tone) => {
      const row = document.createElement("div");
      row.className = "meter-row";
      const top = document.createElement("div");
      top.className = "meter-top";
      const l = document.createElement("span");
      l.textContent = label;
      const v = document.createElement("strong");
      v.textContent = valueText;
      top.append(l, v);
      const track = document.createElement("div");
      track.className = "meter-track";
      const fill = document.createElement("div");
      fill.className = `meter-fill tone-${tone}`;
      fill.style.width = `${Math.max(4, Math.min(100, pct))}%`;
      track.append(fill);
      row.append(top, track);
      meters.append(row);
    };

    addMeter(
      "Projected on-call pages per week",
      `${pages} / week`,
      (pages / 42) * 100,
      pages >= 15 ? "bad" : pages >= 8 ? "warn" : "good",
    );
    addMeter(
      "Projected missed incidents per quarter",
      `${missed} / quarter`,
      (missed / 11) * 100,
      missed >= 4 ? "bad" : missed >= 2 ? "warn" : "good",
    );

    container.append(head, meters);
    return;
  }

  // rollout
  const st = appState.rollout;
  const activeId = st.recordState.status === "recorded" ? st.recordState.id : st.focusedId;
  const opt = DECISIONS.rollout.options.find((o) => o.id === activeId) || DECISIONS.rollout.options[0];
  const isRecorded = st.recordState.status === "recorded";

  const head = document.createElement("div");
  head.className = "result-head";
  const h3 = document.createElement("h3");
  h3.textContent = `${isRecorded ? "Confirmed rollout schedule" : "Previewing rollout schedule"}: ${opt.label}`;
  const badge = document.createElement("span");
  badge.className = `result-badge${isRecorded ? " is-recorded" : ""}`;
  badge.textContent = isRecorded ? `Confirmed · id: ${opt.id}` : `Exploring · id: ${opt.id}`;
  head.append(h3, badge);

  const meters = document.createElement("div");
  meters.className = "meter-list";
  for (const m of opt.milestones) {
    const row = document.createElement("div");
    row.className = "meter-row";
    const top = document.createElement("div");
    top.className = "meter-top";
    const l = document.createElement("span");
    l.textContent = `${m.day} mobile audience enabled`;
    const v = document.createElement("strong");
    v.textContent = `${m.pct}%`;
    top.append(l, v);
    const track = document.createElement("div");
    track.className = "meter-track";
    const fill = document.createElement("div");
    fill.className = `meter-fill ${m.pct === 100 ? "tone-good" : m.pct === 0 ? "tone-warn" : ""}`;
    fill.style.width = `${m.pct}%`;
    track.append(fill);
    row.append(top, track);
    meters.append(row);
  }
  container.append(head, meters);
}

function renderStage() {
  if (activeHandle) {
    activeHandle.destroy();
    activeHandle = null;
  }

  const id = appState.activeTab;
  const def = DECISIONS[id];
  const st = appState[id];

  stageEl.replaceChildren();
  stageEl.dataset.activeDecision = id;

  const head = document.createElement("div");
  head.className = "case-head";
  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = def.kindLabel;
  const title = document.createElement("h2");
  title.className = "case-title";
  if (id === "rollout") title.tabIndex = 0;
  title.textContent = def.question;
  const lead = document.createElement("p");
  lead.className = "case-lead";
  lead.textContent = def.lead;
  head.append(eyebrow, title, lead);

  const controls = document.createElement("div");
  controls.className = "controls-strip";

  const resultCard = document.createElement("div");
  resultCard.className = "result-card";
  resultCard.dataset.resultPanel = id;

  const pickHost = document.createElement("div");
  pickHost.dataset.pickHost = id;

  if (id === "cutover") {
    const leftGroup = document.createElement("div");
    leftGroup.className = "control-group";
    const lbl = document.createElement("span");
    lbl.className = "control-label";
    lbl.textContent = "Constraints";
    leftGroup.append(lbl);
    for (const rule of def.constraints) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip-btn";
      btn.setAttribute("aria-pressed", String(st.constraints[rule.id]));
      btn.dataset.constraint = rule.id;
      btn.textContent = rule.label;
      btn.addEventListener("click", () => {
        st.constraints[rule.id] = !st.constraints[rule.id];
        btn.setAttribute("aria-pressed", String(st.constraints[rule.id]));
        if (activeHandle) activeHandle.setChoices(buildCutoverChoices());
        renderResultPanel(resultCard);
      });
      leftGroup.append(btn);
    }

    const rightGroup = document.createElement("div");
    rightGroup.className = "control-group";
    const modeLbl = document.createElement("span");
    modeLbl.className = "control-label";
    modeLbl.textContent = "Caller confirm";
    rightGroup.append(modeLbl);
    for (const [modeId, modeText] of [
      ["instant", "Instant"],
      ["slow", "Slow (600ms)"],
      ["refuse", "Refuse"],
    ]) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip-btn";
      btn.setAttribute("aria-pressed", String(st.saveMode === modeId));
      btn.dataset.saveMode = modeId;
      btn.textContent = modeText;
      btn.addEventListener("click", () => {
        st.saveMode = modeId;
        for (const sibling of rightGroup.querySelectorAll("[data-save-mode]")) {
          sibling.setAttribute("aria-pressed", String(sibling.dataset.saveMode === modeId));
        }
      });
      rightGroup.append(btn);
    }
    controls.append(leftGroup, rightGroup);
  } else if (id === "alerting") {
    const leftGroup = document.createElement("div");
    leftGroup.className = "control-group";
    const lbl = document.createElement("span");
    lbl.className = "control-label";
    lbl.textContent = "Latency threshold";
    leftGroup.append(lbl);
    def.thresholds.forEach((ms, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip-btn";
      btn.setAttribute("aria-pressed", String(st.thresholdIdx === idx));
      btn.dataset.thresholdIdx = String(idx);
      btn.textContent = `${ms} ms`;
      btn.addEventListener("click", () => {
        st.thresholdIdx = idx;
        for (const sibling of leftGroup.querySelectorAll("[data-threshold-idx]")) {
          sibling.setAttribute("aria-pressed", String(sibling.dataset.thresholdIdx === String(idx)));
        }
        if (activeHandle) activeHandle.setChoices(buildAlertingChoices());
        renderResultPanel(resultCard);
      });
      leftGroup.append(btn);
    });
    controls.append(leftGroup);
  } else {
    const leftGroup = document.createElement("div");
    leftGroup.className = "control-group";
    const lbl = document.createElement("span");
    lbl.className = "control-label";
    lbl.textContent = "Risk posture";
    leftGroup.append(lbl);
    for (const p of def.postures) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip-btn";
      btn.setAttribute("aria-pressed", String(st.posture === p.id));
      btn.dataset.posture = p.id;
      btn.textContent = p.label;
      btn.addEventListener("click", () => {
        st.posture = p.id;
        for (const sibling of leftGroup.querySelectorAll("[data-posture]")) {
          sibling.setAttribute("aria-pressed", String(sibling.dataset.posture === p.id));
        }
        if (activeHandle) activeHandle.setChoices(buildRolloutChoices());
        renderResultPanel(resultCard);
      });
      leftGroup.append(btn);
    }

    const rightGroup = document.createElement("div");
    rightGroup.className = "control-group";
    const modeLbl = document.createElement("span");
    modeLbl.className = "control-label";
    modeLbl.textContent = "Caller confirm";
    rightGroup.append(modeLbl);
    for (const [modeId, modeText] of [
      ["instant", "Instant"],
      ["refuse", "Refuse"],
    ]) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip-btn";
      btn.setAttribute("aria-pressed", String(st.saveMode === modeId));
      btn.dataset.saveMode = modeId;
      btn.textContent = modeText;
      btn.addEventListener("click", () => {
        st.saveMode = modeId;
        for (const sibling of rightGroup.querySelectorAll("[data-save-mode]")) {
          sibling.setAttribute("aria-pressed", String(sibling.dataset.saveMode === modeId));
        }
      });
      rightGroup.append(btn);
    }
    controls.append(leftGroup, rightGroup);
  }

  stageEl.append(head, controls, resultCard, pickHost);

  const choices =
    id === "cutover"
      ? buildCutoverChoices()
      : id === "alerting"
        ? buildAlertingChoices()
        : buildRolloutChoices();

  activeHandle = mountAnswerPick(pickHost, {
    choices,
    focusedId: st.focusedId,
    recordState: st.recordState,
    openChooserWhenRecorded: id === "alerting",
    showOptionPick: id === "rollout",
    titleElement: id === "rollout" ? title : null,
    shortcutTarget: document,
    copy: {
      listLabel: `${def.tabTitle} options`,
      filterPlaceholder:
        id === "cutover"
          ? "Filter 11 strategies by label..."
          : id === "alerting"
            ? "Filter 10 policies by label..."
            : "Filter options...",
      previewHeading:
        id === "cutover"
          ? "Focused strategy"
          : id === "alerting"
            ? "Focused policy"
            : "Focused rollout",
    },
    onFocus(choice) {
      st.focusedId = choice.id;
      renderResultPanel(resultCard);
      renderTelemetry();
    },
    onPick(choice) {
      st.emits.push(choice);
      const saveMode = st.saveMode || "instant";
      if (saveMode === "refuse") {
        st.recordState = {
          status: "error",
          id: choice.id,
          label: choice.label,
          message: `Caller refused "${choice.label}" (simulated conflict). Nothing was recorded.`,
          detail: "Retry or focus another choice.",
        };
        activeHandle.setRecordState(st.recordState);
        renderTabs();
        renderResultPanel(resultCard);
        renderTelemetry();
        return;
      }

      if (saveMode === "slow") {
        st.recordState = {
          status: "pending",
          id: choice.id,
          label: choice.label,
          detail: "Caller confirming selection; duplicate activations stay blocked.",
        };
        activeHandle.setRecordState(st.recordState);
        renderTabs();
        renderTelemetry();
        pendingTimer = setTimeout(() => {
          pendingTimer = null;
          st.recordState = {
            status: "recorded",
            id: choice.id,
            label: choice.label,
            detail: `Confirmed by caller with stable id "${choice.id}".`,
            canUndo: true,
            canChange: true,
          };
          if (activeHandle && appState.activeTab === id) {
            activeHandle.setRecordState(st.recordState);
            renderTabs();
            renderResultPanel(resultCard);
            renderTelemetry();
          }
        }, 600);
        return;
      }

      st.recordState = {
        status: "recorded",
        id: choice.id,
        label: choice.label,
        detail: `Confirmed by caller with stable id "${choice.id}".`,
        canUndo: true,
        canChange: true,
      };
      activeHandle.setRecordState(st.recordState);
      renderTabs();
      renderResultPanel(resultCard);
      renderTelemetry();
    },
    onUndo() {
      st.recordState = { status: "idle" };
      activeHandle.setRecordState(st.recordState);
      renderTabs();
      renderResultPanel(resultCard);
      renderTelemetry();
    },
    onChange() {
      renderResultPanel(resultCard);
      renderTelemetry();
    },
  });

  // Update telemetry when ignored digits change via keydown or notice dismissal
  const syncTelemetry = () => renderTelemetry();
  document.addEventListener("keyup", syncTelemetry, { passive: true });
  pickHost.addEventListener("click", syncTelemetry, { passive: true });
  const origDestroy = activeHandle.destroy;
  activeHandle.destroy = () => {
    document.removeEventListener("keyup", syncTelemetry);
    pickHost.removeEventListener("click", syncTelemetry);
    origDestroy();
  };

  renderResultPanel(resultCard);
  renderTelemetry();
}

function renderAll() {
  renderTabs();
  renderStage();
  document.documentElement.dataset.galleryState = "ready";
}

renderAll();
