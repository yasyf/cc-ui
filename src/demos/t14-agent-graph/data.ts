import {
  buildAgentGraphModel,
  formatGraphSummary,
  type AgentGraphAgent,
  type AgentGraphModel,
  type AgentGraphTool,
  type AgentGraphUse,
} from "../../pieces/agent-graph/index.tsx";

export const PRACTICE_BANNER_TEXT = "Practice · invented data · nothing is sent";
export const T14_GRAPH_TITLE = "Orchard T-14 agent-tool graph";
export const T14_SNAPSHOT_LINE =
  "Read-only Orchard T-14 snapshot after second review · 8:00 AM";
export const T14_BUILDER_WAIT_TEXT = "Waiting on you: dec-B Merge T-14";
export const T14_GRAPH_DESCRIPTION =
  "Select an agent or tool—or Tab and press Enter—to inspect recorded links; press Escape to close and return focus. Links show recorded tool calls only; Builder’s wait is on the task snapshot, not inferred from tool calls.";

export const T14_GRAPH_AGENTS: readonly AgentGraphAgent[] = [
  {
    id: "builder",
    label: "Builder",
    role: "Two runs combined",
    taskWait: T14_BUILDER_WAIT_TEXT,
  },
  {
    id: "reviewer",
    label: "Reviewer",
    role: "First review only",
  },
];

export const T14_GRAPH_TOOLS: readonly AgentGraphTool[] = [
  { id: "read_file", label: "read_file" },
  { id: "edit_file", label: "edit_file" },
  { id: "run_tests", label: "run_tests" },
  { id: "grep", label: "grep" },
];

export const T14_GRAPH_USES: readonly AgentGraphUse[] = [
  { agentId: "builder", toolId: "read_file", count: 2 },
  { agentId: "builder", toolId: "edit_file", count: 2 },
  { agentId: "builder", toolId: "run_tests", count: 3 },
  { agentId: "builder", toolId: "grep", count: 2 },
  { agentId: "reviewer", toolId: "read_file", count: 1 },
  { agentId: "reviewer", toolId: "run_tests", count: 1 },
  { agentId: "reviewer", toolId: "grep", count: 1 },
];

export const T14_GRAPH_MODEL: AgentGraphModel = buildAgentGraphModel({
  agents: T14_GRAPH_AGENTS,
  tools: T14_GRAPH_TOOLS,
  uses: T14_GRAPH_USES,
});

export const T14_GRAPH_SUMMARY_TEXT = formatGraphSummary(T14_GRAPH_MODEL);
