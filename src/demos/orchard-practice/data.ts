import type { AgentBranchLane } from "../../pieces/agent-branches/index.tsx";
import type {
  AgentCrewLead,
  AgentCrewMember,
} from "../../pieces/agent-crew/index.tsx";
import type { AgentGroupWorker } from "../../pieces/agent-group/index.tsx";
import type {
  AgentLane,
  AgentQueuedTask,
} from "../../pieces/agent-lanes/index.tsx";
import type { AgentSequenceCall } from "../../pieces/agent-sequence/index.tsx";
import type {
  AgentRunOutcome,
  AgentTask,
  AgentTaskRun,
} from "../../pieces/agent-task-card/index.tsx";
import type { AgentTreeNode } from "../../pieces/agent-tree/index.tsx";
import type { FanOutItem } from "../../pieces/fan-out-grid/index.tsx";
import type {
  MultiAgentRunEvent,
  MultiAgentRunLead,
} from "../../pieces/multi-agent-run/index.tsx";

export const PRACTICE_BANNER_TEXT = "Practice · invented data · nothing is sent";
export const SNAPSHOT_TIME = "8 AM";
export const T15_SPLIT_AT = "3 AM";
export const T14_REPLAY_AS_OF = "6:45 AM";

export interface T15WorkerRow {
  id: string;
  key: string;
  label: string;
  role: string;
  status: "done" | "running" | "failed";
  attempt: number;
  initialCostCents: number;
  retryCostKnown: boolean;
  currentStep?: string;
  at?: string;
  startedAt?: string;
  headline: string;
  detail: string;
  output?: string;
  outputNote?: string;
  blocksJoin?: boolean;
}

export interface T14RunRow {
  id: string;
  leadId: "researcher" | "builder" | "reviewer";
  leadLabel: string;
  kind: "research" | "build" | "review";
  start: string;
  end: string;
  costCents: number;
  outcome: AgentRunOutcome;
  eventTitle: string;
  eventSummary: string;
  note?: string;
}

export function formatDollars(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export function parseClockMinutes(clock: string): number {
  const match = clock.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) {
    throw new RangeError(`Invalid clock string "${clock}"`);
  }
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours * 60 + minutes;
}

export const T15_WORKER_ROWS: readonly T15WorkerRow[] = [
  {
    id: "S1",
    key: "s1",
    label: "Bay A temperature chart",
    role: "Bay A chart",
    status: "done",
    attempt: 1,
    initialCostCents: 60,
    retryCostKnown: true,
    at: "3:11 AM",
    headline: "Bay A temperature chart passed",
    detail: "Completed initial attempt for Bay A temperature series.",
    output: "Bay A temperature chart comparison passed.",
  },
  {
    id: "S2",
    key: "s2",
    label: "Bay B humidity chart",
    role: "Bay B chart",
    status: "done",
    attempt: 1,
    initialCostCents: 60,
    retryCostKnown: true,
    at: "3:14 AM",
    headline: "Bay B humidity chart passed",
    detail: "Completed initial attempt for Bay B humidity series.",
    output: "Bay B humidity chart comparison passed.",
  },
  {
    id: "S3",
    key: "s3",
    label: "Vent airflow chart",
    role: "Vent chart",
    status: "done",
    attempt: 1,
    initialCostCents: 60,
    retryCostKnown: true,
    at: "3:19 AM",
    headline: "Vent airflow chart passed",
    detail: "Completed initial attempt for vent airflow series.",
    output: "Vent airflow chart comparison passed.",
  },
  {
    id: "S4",
    key: "s4",
    label: "Shade daylight chart",
    role: "Shade chart",
    status: "done",
    attempt: 1,
    initialCostCents: 60,
    retryCostKnown: true,
    at: "3:22 AM",
    headline: "Shade daylight chart passed",
    detail: "Completed initial attempt for shade-cloth daylight series.",
    output: "Shade daylight chart comparison passed.",
  },
  {
    id: "S5",
    key: "s5",
    label: "Phone chart layout",
    role: "Test runner",
    status: "running",
    attempt: 2,
    initialCostCents: 60,
    retryCostKnown: false,
    currentStep: "run_tests",
    at: "since 6:30 AM",
    startedAt: "6:30 AM",
    headline: "Attempt 2 · run_tests",
    detail:
      "Attempt 2 has been running run_tests since 6:30 AM. Join waits on S5; output is not kept and retry cost is unknown.",
    outputNote: "Output not kept",
    blocksJoin: true,
  },
  {
    id: "S6",
    key: "s6",
    label: "Bay C export",
    role: "Bay C export",
    status: "failed",
    attempt: 1,
    initialCostCents: 60,
    retryCostKnown: true,
    at: "3:40 AM",
    headline: "Bay C export failed",
    detail:
      "Bay C export failed at 3:40 AM during T-15 chart comparison. Separate from T-14 map labels.",
    output: "Bay C export exited 1 at 3:40 AM.",
  },
];

export const T14_RUN_ROWS: readonly T14RunRow[] = [
  {
    id: "R1",
    leadId: "researcher",
    leadLabel: "Researcher",
    kind: "research",
    start: "6:02",
    end: "6:11",
    costCents: 84,
    outcome: "completed",
    eventTitle: "R1 research · map label audit",
    eventSummary: "6:02–6:11 · $0.84 · Audited Orchard map label spacing at 390 px and 1280 px.",
  },
  {
    id: "B1",
    leadId: "builder",
    leadLabel: "Builder",
    kind: "build",
    start: "6:12",
    end: "6:31",
    costCents: 210,
    outcome: "completed",
    eventTitle: "B1 build · initial label pass",
    eventSummary: "6:12–6:31 · $2.10 · Updated Orchard map label wrapping and offsets.",
  },
  {
    id: "V1",
    leadId: "reviewer",
    leadLabel: "Reviewer",
    kind: "review",
    start: "6:32",
    end: "6:40",
    costCents: 66,
    outcome: "sent-back",
    eventTitle: "V1 review · sent back",
    eventSummary: "6:32–6:40 · $0.66 · Sent back: label still overlaps at 390 px.",
    note: "label still overlaps at 390 px",
  },
  {
    id: "B2",
    leadId: "builder",
    leadLabel: "Builder",
    kind: "build",
    start: "6:41",
    end: "6:52",
    costCents: 120,
    outcome: "completed",
    eventTitle: "B2 build · 390 px label rework",
    eventSummary: "6:41–6:52 · $1.20 · Adjusted narrow-screen label clearance after V1 send-back.",
  },
  {
    id: "V2",
    leadId: "reviewer",
    leadLabel: "Reviewer",
    kind: "review",
    start: "6:53",
    end: "6:58",
    costCents: 48,
    outcome: "passed",
    eventTitle: "V2 review · passed",
    eventSummary: "6:53–6:58 · $0.48 · Passed map label checks at 390 px and 1280 px.",
  },
];

export interface DerivedT15Summary {
  workerCount: number;
  recordedRunCount: number;
  initialAttemptCostCents: number;
  initialAttemptCost: string;
  totalCostCents: number;
  totalCost: string;
  doneCount: number;
  runningIds: string[];
  failedIds: string[];
  hasUnknownRetryCost: boolean;
}

export interface DerivedT14Summary {
  runCount: number;
  totalDurationMinutes: number;
  totalDuration: string;
  totalCostCents: number;
  totalCost: string;
  reworkCount: number;
}

export interface DerivedCoordinatorSummary {
  runCount: number;
  totalCostCents: number;
  totalCost: string;
}

export function deriveT15Summary(
  workers: readonly T15WorkerRow[],
): DerivedT15Summary {
  const totalCostCents = workers.reduce((sum, w) => sum + w.initialCostCents, 0);
  const initialAttemptCostCents = workers[0]?.initialCostCents ?? 0;
  return {
    workerCount: workers.length,
    recordedRunCount: workers.length,
    initialAttemptCostCents,
    initialAttemptCost: formatDollars(initialAttemptCostCents),
    totalCostCents,
    totalCost: formatDollars(totalCostCents),
    doneCount: workers.filter((w) => w.status === "done").length,
    runningIds: workers.filter((w) => w.status === "running").map((w) => w.id),
    failedIds: workers.filter((w) => w.status === "failed").map((w) => w.id),
    hasUnknownRetryCost: workers.some((w) => !w.retryCostKnown),
  };
}

export function deriveT14Summary(
  rows: readonly T14RunRow[],
): DerivedT14Summary {
  const totalCostCents = rows.reduce((sum, r) => sum + r.costCents, 0);
  const starts = rows.map((r) => parseClockMinutes(r.start));
  const ends = rows.map((r) => parseClockMinutes(r.end));
  const totalDurationMinutes =
    rows.length > 0 ? Math.max(...ends) - Math.min(...starts) : 0;
  const reworkCount = rows.filter((r) => r.outcome === "sent-back").length;
  return {
    runCount: rows.length,
    totalDurationMinutes,
    totalDuration: `${totalDurationMinutes} min`,
    totalCostCents,
    totalCost: formatDollars(totalCostCents),
    reworkCount,
  };
}

export function deriveCoordinatorSummary(
  t14: DerivedT14Summary,
  t15: DerivedT15Summary,
): DerivedCoordinatorSummary {
  const totalCostCents = t14.totalCostCents + t15.totalCostCents;
  return {
    runCount: t14.runCount + t15.recordedRunCount,
    totalCostCents,
    totalCost: formatDollars(totalCostCents),
  };
}

export const T15_SUMMARY = deriveT15Summary(T15_WORKER_ROWS);
export const T14_SUMMARY = deriveT14Summary(T14_RUN_ROWS);
export const COORDINATOR_SUMMARY = deriveCoordinatorSummary(T14_SUMMARY, T15_SUMMARY);

export const COORDINATOR_TREE_NODES: readonly AgentTreeNode[] = [
  {
    id: "coordinator",
    label: "Coordinator",
    role: "Orchard schedule",
    status: "running",
    runCount: COORDINATOR_SUMMARY.runCount,
    costLabel: COORDINATOR_SUMMARY.totalCost,
    summary: `As of ${SNAPSHOT_TIME}: T-15 has 1 failed check (S6) and 1 running retry (S5). T-14 is a separate completed task.`,
    children: [
      {
        id: "t-15",
        label: "T-15",
        role: "Compare chart libraries",
        status: "running",
        runCount: T15_SUMMARY.recordedRunCount,
        costLabel: T15_SUMMARY.totalCost,
        summary: `Six initial attempts at ${T15_SUMMARY.initialAttemptCost}; S5 retry cost unknown.`,
        children: [
          {
            id: "t-15-s6",
            label: "T-15 S6",
            role: "Bay C export",
            status: "failed",
            costLabel: formatDollars(T15_WORKER_ROWS[5]!.initialCostCents),
            meta: T15_WORKER_ROWS[5]!.at,
            summary: "Bay C export failed at 3:40 AM.",
          },
          {
            id: "t-15-s5",
            label: "T-15 S5",
            role: "Phone chart layout",
            status: "running",
            meta: "Attempt 2 · since 6:30 AM",
            summary: "Running run_tests since 6:30 AM; output not kept; retry cost unknown.",
          },
        ],
      },
      {
        id: "t-14",
        label: "T-14",
        role: "map labels (separate task)",
        status: "done",
        runCount: T14_SUMMARY.runCount,
        costLabel: T14_SUMMARY.totalCost,
        meta: `${T14_SUMMARY.totalDuration} · ${T14_SUMMARY.reworkCount} rework`,
        summary: "Completed before 8 AM after V1 390 px label overlap send-back; unrelated to T-15 S6.",
      },
    ],
  },
];

export const T15_GROUP_WORKERS: readonly AgentGroupWorker[] = T15_WORKER_ROWS.map(
  (worker) => ({
    id: worker.key,
    label: worker.id,
    status: worker.status,
    headline: worker.status === "running" ? undefined : worker.headline,
    attempt: worker.attempt,
    currentStep: worker.currentStep,
    timestamp: worker.at,
  }),
);

export const T15_FAN_OUT_ITEMS: readonly FanOutItem[] = T15_WORKER_ROWS.map(
  (worker) => ({
    id: worker.id,
    label: worker.label,
    status: worker.status,
    attempt: worker.attempt,
    at: worker.at,
    detail: worker.detail,
    details:
      worker.status === "running"
        ? [
            { label: "Current step", value: worker.currentStep ?? "run_tests" },
            { label: "Started", value: worker.startedAt ?? "6:30 AM" },
            { label: "Initial attempt", value: formatDollars(worker.initialCostCents) },
            { label: "Retry cost", value: "Unknown while running" },
          ]
        : [
            { label: "Finished", value: worker.at ?? "" },
            { label: "Initial attempt", value: formatDollars(worker.initialCostCents) },
            { label: "Task", value: "T-15 Compare chart libraries" },
          ],
  }),
);

export const T15_BRANCH_LANES: readonly AgentBranchLane[] = T15_WORKER_ROWS.map(
  (worker) => ({
    id: worker.id,
    label: worker.label,
    status: worker.status,
    attempt: worker.attempt,
    at: worker.at,
    blocksJoin: worker.blocksJoin,
    detail: worker.detail,
    details:
      worker.status === "running"
        ? [
            { label: "Current step", value: worker.currentStep ?? "run_tests" },
            { label: "Join", value: "Join waits on S5" },
            { label: "Output", value: "Output not kept" },
            { label: "Retry cost", value: "Unknown while running" },
          ]
        : [
            { label: "Finished", value: worker.at ?? "" },
            { label: "Initial attempt", value: formatDollars(worker.initialCostCents) },
            {
              label: "Join",
              value:
                worker.status === "failed"
                  ? "Failed separately at 3:40 AM; join waits on S5"
                  : "Ready for join",
            },
          ],
  }),
);

export const T15_CREW_LEAD: AgentCrewLead = {
  id: "t-15-lead",
  label: "T-15 Compare chart libraries",
  role: "Crew lead",
  status: "running",
  runCount: T15_SUMMARY.recordedRunCount,
  costLabel: T15_SUMMARY.totalCost,
  summary: `Six initial attempts at ${T15_SUMMARY.initialAttemptCost}; S5 attempt 2 retry cost unknown.`,
};

export const T15_CREW_MEMBERS: readonly AgentCrewMember[] = T15_WORKER_ROWS.map(
  (worker) => ({
    id: worker.key,
    label: worker.id,
    role: worker.label,
    status: worker.status,
    attempt: worker.attempt,
    currentStep: worker.currentStep,
    summary:
      worker.status === "running"
        ? `Running ${worker.currentStep} since ${worker.startedAt}; retry cost unknown.`
        : worker.detail,
    output: worker.output,
    outputNote: worker.outputNote,
    costLabel:
      worker.status === "running"
        ? undefined
        : formatDollars(worker.initialCostCents),
    details:
      worker.status === "running"
        ? [
            { label: "Started", value: worker.startedAt ?? "6:30 AM" },
            { label: "Initial attempt", value: formatDollars(worker.initialCostCents) },
            { label: "Retry cost", value: "Unknown" },
          ]
        : worker.at
          ? [{ label: "Finished", value: worker.at }]
          : undefined,
  }),
);

export const T14_MULTI_AGENT_LEADS: readonly MultiAgentRunLead[] = [
  {
    id: "researcher",
    label: "Researcher",
    summary: "R1 label audit",
    status: "waiting",
  },
  {
    id: "builder",
    label: "Builder",
    summary: "B1 fix & B2 390 px rework",
    status: "waiting",
  },
  {
    id: "reviewer",
    label: "Reviewer",
    summary: "V1 send-back & V2 pass",
    status: "waiting",
  },
];

export const T14_MULTI_AGENT_EVENTS: readonly MultiAgentRunEvent[] = T14_RUN_ROWS.map(
  (row) => ({
    id: row.id.toLowerCase(),
    leadId: row.leadId,
    leadLabel: row.leadLabel,
    title: row.eventTitle,
    timestamp: `${row.start}–${row.end}`,
    status: row.outcome === "sent-back" ? "failed" : "done",
    leadStatus: row.outcome === "sent-back" ? "failed" : "done",
    summary: row.eventSummary,
  }),
);

export const T14_LANES_SNAPSHOT: readonly AgentLane[] = [
  {
    id: "builder",
    role: "Builder",
    status: "working",
    runId: "B2",
    taskId: "T-14",
    taskTitle: "map labels",
    detail: "Reworking 390 px label overlap after V1 send-back",
    reworkCount: T14_SUMMARY.reworkCount,
  },
  {
    id: "researcher",
    role: "Researcher",
    status: "working",
    runId: "S5",
    taskId: "T-15",
    taskTitle: "Compare chart libraries",
    detail: "Separate task · S5 attempt 2 running run_tests since 6:30 AM",
  },
  {
    id: "reviewer",
    role: "Reviewer",
    status: "idle",
    detail: "Waiting for B2 before starting V2 review",
  },
];

export const ORCHARD_QUEUED_TASKS: readonly AgentQueuedTask[] = [
  {
    id: "T-16",
    title: "Publish Orchard report",
    waitReason: "Waiting on layout sign-off since 2:10 AM",
  },
];

export const T14_TASK_CARD_DATA: AgentTask = {
  id: "T-14",
  title: "map labels",
  status: "Completed",
  historyAsOf: SNAPSHOT_TIME,
  totalDuration: T14_SUMMARY.totalDuration,
  totalCost: T14_SUMMARY.totalCost,
  reworkCount: T14_SUMMARY.reworkCount,
  runs: T14_RUN_ROWS.map(
    (row): AgentTaskRun => ({
      id: row.id,
      kind: row.kind,
      window: `${row.start}–${row.end}`,
      cost: formatDollars(row.costCents),
      outcome: row.outcome,
      note: row.note,
    }),
  ),
};

export const T14_V1_SEQUENCE_ACTOR = "Reviewer V1";

export const T14_V1_SEQUENCE_CALLS: readonly AgentSequenceCall[] = [
  {
    id: "v1-read-file",
    tool: "read_file",
    at: "6:32 AM",
    outcome: "succeeded",
    duration: "40 ms",
    cleanedArguments: [{ name: "path", value: "site/map.js" }],
  },
  {
    id: "v1-run-tests",
    tool: "run_tests",
    at: "6:33 AM",
    outcome: "failed",
    duration: "12.4 s",
    cleanedArguments: [{ name: "filter", value: "map label 390" }],
  },
  {
    id: "v1-grep",
    tool: "grep",
    at: "6:39 AM",
    outcome: "succeeded",
    duration: "0.2 s",
    cleanedArguments: [{ name: "pattern", value: "label-width" }],
  },
];
