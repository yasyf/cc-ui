import {
  buildRunningNowModel,
  type RunningNowModel,
  type RunningNowTask,
} from "../../pieces/running-now/index.tsx";

function secAt(hours: number, minutes: number, seconds = 0): number {
  return hours * 3600 + minutes * 60 + seconds;
}

export const PRACTICE_BANNER_TEXT = "Practice · invented data · nothing is sent";
export const T14_RUNNING_NOW_TITLE = "Orchard T-14 running now";
export const T14_RUNNING_NOW_SUBTITLE =
  "Open the header pill to inspect active tasks and steps, or choose Open on a waiting item to jump straight to it.";

export type T14RunningNowSnapshotId =
  | "snapshot-645"
  | "snapshot-649"
  | "snapshot-655";

export const DEFAULT_T14_RUNNING_NOW_SNAPSHOT_ID: T14RunningNowSnapshotId =
  "snapshot-645";

export interface T14OrchardItem {
  id: string;
  taskId: string;
  title: string;
  lane: string;
  summary: string;
  question?: string;
  choices?: readonly string[];
}

export interface T14RunningNowSnapshot {
  id: T14RunningNowSnapshotId;
  buttonLabel: string;
  snapshotAtSec: number;
  snapshotLabel: string;
  tasks: readonly RunningNowTask[];
}

export const T14_ORCHARD_ITEMS: readonly T14OrchardItem[] = [
  {
    id: "item-t14-labels",
    taskId: "T-14",
    title: "Map label placement cutover",
    lane: "Orchard map",
    summary:
      "Builder B1 finished the mobile spacing check and paused before switching the label layout on 390 px screens.",
    question:
      "Keep route labels pinned above paths or fold long labels into the side drawer?",
    choices: [
      "Pin labels above paths (fewer taps)",
      "Fold long labels into side drawer (more map room)",
    ],
  },
  {
    id: "item-t17-dock-slot",
    taskId: "T-17",
    title: "West dock morning van slot",
    lane: "Dispatch schedule",
    summary:
      "Planner P1 verified both loading bay windows and is waiting for a bay assignment before locking the 7:15 AM manifest.",
    question:
      "Hold Bay 2 for the 7:15 AM Honeycrisp crate van or release Bay 2 to Bay 4?",
    choices: [
      "Hold Bay 2 for Honeycrisp van",
      "Shift Honeycrisp van to Bay 4",
    ],
  },
  {
    id: "item-t15-sensors",
    taskId: "T-15",
    title: "Cold room B sensor calibration",
    lane: "Cold storage",
    summary:
      "Builder B2 is running the drift verification suite against the overnight cold-room sensor readings.",
  },
  {
    id: "item-t16-crates",
    taskId: "T-16",
    title: "Crate label print check",
    lane: "Packing shed",
    summary:
      "Reviewer V1 is verifying barcode margin bounds across the narrow crate sticker sheet.",
  },
];

export const T14_RUNNING_NOW_SNAPSHOTS: Readonly<
  Record<T14RunningNowSnapshotId, T14RunningNowSnapshot>
> = {
  "snapshot-645": {
    id: "snapshot-645",
    buttonLabel: "6:45 AM · 2 running, 1 waiting",
    snapshotAtSec: secAt(6, 45),
    snapshotLabel: "Fixed snapshot · 6:45 AM",
    tasks: [
      {
        id: "task-t14-labels",
        taskId: "T-14",
        title: "Map label placement cutover",
        agent: "Builder",
        runId: "B1",
        status: "waiting",
        startedAtSec: secAt(6, 36),
        currentStep: "await_layout_choice",
        waitingQuestion:
          "Keep route labels pinned above paths or fold long labels into the side drawer?",
        waitingTargetId: "item-t14-labels",
        waitingTargetLabel: "T-14 Map label placement cutover",
        steps: [
          {
            id: "t14-s1",
            label: "measure_390_labels",
            status: "done",
            startedAtSec: secAt(6, 36),
            durationSec: 18,
          },
          {
            id: "t14-s2",
            label: "await_layout_choice",
            status: "waiting",
            detail: "Needs manager pick",
            startedAtSec: secAt(6, 41),
          },
        ],
      },
      {
        id: "task-t15-sensors",
        taskId: "T-15",
        title: "Cold room B sensor calibration",
        agent: "Builder",
        runId: "B2",
        status: "running",
        startedAtSec: secAt(6, 41),
        currentStep: "run_drift_tests",
        steps: [
          {
            id: "t15-s1",
            label: "read_sensor_log",
            status: "done",
            startedAtSec: secAt(6, 41),
            durationSec: 1.2,
          },
          {
            id: "t15-s2",
            label: "run_drift_tests",
            status: "running",
            startedAtSec: secAt(6, 43),
          },
        ],
      },
      {
        id: "task-t16-crates",
        taskId: "T-16",
        title: "Crate label print check",
        agent: "Reviewer",
        runId: "V1",
        status: "working",
        startedAtSec: secAt(6, 42),
        currentStep: "check_barcode_margins",
        steps: [
          {
            id: "t16-s1",
            label: "load_label_template",
            status: "done",
            startedAtSec: secAt(6, 42),
            durationSec: 0.4,
          },
          {
            id: "t16-s2",
            label: "check_barcode_margins",
            detail: "Output not recorded yet",
            startedAtSec: secAt(6, 44),
          },
        ],
      },
    ],
  },
  "snapshot-649": {
    id: "snapshot-649",
    buttonLabel: "6:49 AM · 1 running, 2 waiting",
    snapshotAtSec: secAt(6, 49),
    snapshotLabel: "Fixed snapshot · 6:49 AM",
    tasks: [
      {
        id: "task-t14-labels",
        taskId: "T-14",
        title: "Map label placement cutover",
        agent: "Builder",
        runId: "B1",
        status: "waiting",
        startedAtSec: secAt(6, 36),
        currentStep: "await_layout_choice",
        waitingQuestion:
          "Keep route labels pinned above paths or fold long labels into the side drawer?",
        waitingTargetId: "item-t14-labels",
        waitingTargetLabel: "T-14 Map label placement cutover",
        steps: [
          {
            id: "t14-649-s1",
            label: "await_layout_choice",
            status: "waiting",
            detail: "Still waiting on manager pick",
            startedAtSec: secAt(6, 41),
          },
        ],
      },
      {
        id: "task-t17-dock-slot",
        taskId: "T-17",
        title: "West dock morning van slot",
        agent: "Planner",
        runId: "P1",
        status: "waiting",
        startedAtSec: secAt(6, 46),
        currentStep: "await_bay_assignment",
        waitingQuestion:
          "Hold Bay 2 for the 7:15 AM Honeycrisp crate van or release Bay 2 to Bay 4?",
        waitingTargetId: "item-t17-dock-slot",
        waitingTargetLabel: "T-17 West dock morning van slot",
        steps: [
          {
            id: "t17-649-s1",
            label: "check_dock_windows",
            status: "done",
            startedAtSec: secAt(6, 46),
            durationSec: 12,
          },
          {
            id: "t17-649-s2",
            label: "await_bay_assignment",
            status: "waiting",
            detail: "Needs bay choice",
            startedAtSec: secAt(6, 48),
          },
        ],
      },
      {
        id: "task-t15-sensors",
        taskId: "T-15",
        title: "Cold room B sensor calibration",
        agent: "Builder",
        runId: "B2",
        status: "running",
        startedAtSec: secAt(6, 41),
        currentStep: "verify_threshold_alert",
        steps: [
          {
            id: "t15-649-s1",
            label: "run_drift_tests",
            status: "done",
            startedAtSec: secAt(6, 43),
            durationSec: 185,
          },
          {
            id: "t15-649-s2",
            label: "verify_threshold_alert",
            status: "running",
            startedAtSec: secAt(6, 47),
          },
        ],
      },
    ],
  },
  "snapshot-655": {
    id: "snapshot-655",
    buttonLabel: "6:55 AM · Nothing running",
    snapshotAtSec: secAt(6, 55),
    snapshotLabel: "Fixed snapshot · 6:55 AM",
    tasks: [],
  },
};

export const T14_RUNNING_NOW_SNAPSHOT_LIST: readonly T14RunningNowSnapshot[] = [
  T14_RUNNING_NOW_SNAPSHOTS["snapshot-645"],
  T14_RUNNING_NOW_SNAPSHOTS["snapshot-649"],
  T14_RUNNING_NOW_SNAPSHOTS["snapshot-655"],
];

export const T14_RUNNING_NOW_DEFAULT_MODEL: RunningNowModel =
  buildRunningNowModel({
    tasks: T14_RUNNING_NOW_SNAPSHOTS["snapshot-645"].tasks,
    snapshotAtSec: T14_RUNNING_NOW_SNAPSHOTS["snapshot-645"].snapshotAtSec,
    snapshotLabel: T14_RUNNING_NOW_SNAPSHOTS["snapshot-645"].snapshotLabel,
  });
