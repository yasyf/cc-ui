import type { AgentTreeNode } from "./index.tsx";

export const DRIVE_FLEET_FIXTURE: AgentTreeNode[] = [
  {
    id: "faster-map",
    label: "Faster map",
    role: "Request",
    status: "running",
    runCount: 7,
    costLabel: "$4.90",
    summary: "3 tasks · T-11, T-12, T-14",
    children: [
      { id: "t-11", label: "T-11", role: "Tile cache", status: "done", runCount: 2, costLabel: "$1.20" },
      { id: "t-12", label: "T-12", role: "Route index", status: "running", runCount: 2, costLabel: "$1.30" },
      {
        id: "t-14",
        label: "T-14",
        role: "Label layout",
        status: "done",
        runCount: 3,
        costLabel: "$2.40",
        children: [
          { id: "t-14-r1", label: "T-14 run 1", status: "done", costLabel: "$1.10" },
          { id: "t-14-r2", label: "T-14 run 2", status: "done", costLabel: "$1.30" },
        ],
      },
    ],
  },
  {
    id: "dark-mode",
    label: "Dark mode",
    role: "Request",
    status: "waiting",
    runCount: 2,
    costLabel: "$1.40",
    summary: "1 task · T-13",
    children: [
      { id: "t-13", label: "T-13", role: "Theme tokens", status: "waiting", runCount: 2, costLabel: "$1.40" },
    ],
  },
];
