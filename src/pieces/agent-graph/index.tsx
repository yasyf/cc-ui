import * as React from "react";
import { cn } from "cn";
import { Button } from "../../shadcn/ui/button.tsx";
import { AgentPieceCard, Badge } from "../agent-shared/index.tsx";

export const EMPTY_GRAPH_TEXT = "No recorded agents or tools.";
export const NO_RECORDED_TOOLS_TEXT = "No recorded tools used.";
export const NO_RECORDED_AGENTS_TEXT = "No recorded agents used this tool.";

export type AgentGraphLinePattern = "solid" | "dashed" | "dotted" | "dash-dot";

export interface AgentGraphAgent {
  id: string;
  label: string;
  role?: string;
  taskWait?: string;
}

export interface AgentGraphTool {
  id: string;
  label: string;
  note?: string;
}

export interface AgentGraphUse {
  agentId: string;
  toolId: string;
  count?: number;
  label?: string;
}

export interface AgentGraphRelatedEntry {
  nodeId: string;
  rawId: string;
  kind: "agent" | "tool";
  label: string;
  count?: number;
  edgeLabel?: string;
}

export interface AgentGraphAgentNode {
  kind: "agent";
  id: string;
  rawId: string;
  label: string;
  role?: string;
  taskWait?: string;
  linePattern: AgentGraphLinePattern;
  related: readonly AgentGraphRelatedEntry[];
}

export interface AgentGraphToolNode {
  kind: "tool";
  id: string;
  rawId: string;
  label: string;
  note?: string;
  related: readonly AgentGraphRelatedEntry[];
}

export type AgentGraphNode = AgentGraphAgentNode | AgentGraphToolNode;

export interface AgentGraphResolvedUse {
  id: string;
  agentId: string;
  toolId: string;
  agentNodeId: string;
  toolNodeId: string;
  agentIndex: number;
  toolIndex: number;
  count?: number;
  label?: string;
}

export interface AgentGraphModel {
  agents: readonly AgentGraphAgentNode[];
  tools: readonly AgentGraphToolNode[];
  uses: readonly AgentGraphResolvedUse[];
  nodeById: ReadonlyMap<string, AgentGraphNode>;
}

export interface AgentGraphProps {
  title?: string;
  description?: string;
  ariaLabel?: string;
  /**
   * Designed and verified for modest graphs up to 6 agents, 8 tools, and 16 connections
   * (no silent truncation for larger inputs; desktop line patterns repeat cyclically beyond 4 agents).
   */
  agents: readonly AgentGraphAgent[];
  tools: readonly AgentGraphTool[];
  uses: readonly AgentGraphUse[];
  selectedId?: string | null;
  defaultSelectedId?: string | null;
  onSelect?: (node: AgentGraphNode | null) => void;
  className?: string;
}

const UNSAFE_CONTROL_RE =
  /[\u0000-\u001F\u007F-\u009F\u061C\u200E\u200F\u2028-\u202E\u2066-\u2069]/;

const DASHED_DASH_PX = 6;
const DASHED_GAP_PX = 4;
const DASHED_PERIOD_PX = DASHED_DASH_PX + DASHED_GAP_PX;

const LINE_PATTERNS: readonly { name: AgentGraphLinePattern; dashArray?: string }[] = [
  { name: "solid", dashArray: undefined },
  { name: "dashed", dashArray: `${DASHED_DASH_PX} ${DASHED_GAP_PX}` },
  { name: "dotted", dashArray: "2 4" },
  { name: "dash-dot", dashArray: "8 3 2 3" },
];

const AMBER_BADGE_CLASS =
  "border-amber-600/60! bg-amber-50! text-amber-950! dark:border-amber-500/60! dark:bg-amber-950/60! dark:text-amber-200!";

const NODE_BUTTON_BASE_CLASS =
  "flex! h-auto! min-h-11 w-full min-w-0 max-w-full shrink! scroll-my-3 cursor-pointer flex-col items-start! justify-center gap-1.5! px-3! py-2.5! text-left whitespace-normal! [overflow-wrap:anywhere]";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" && typeof window.document !== "undefined"
    ? React.useLayoutEffect
    : React.useEffect;

function normalizeOptionalText(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function normalizeSelectionId(value: string | null | undefined): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function assertDisplaySafeText(
  value: unknown,
  field: string,
  required: boolean,
): asserts value is string {
  if (typeof value !== "string") {
    throw new TypeError(`${field} must be a display-safe string`);
  }
  if (UNSAFE_CONTROL_RE.test(value)) {
    throw new TypeError(
      `${field} must be display-safe single-line text without control characters`,
    );
  }
  if (required && value.trim().length === 0) {
    throw new TypeError(`${field} must be a non-empty string`);
  }
}

function getActiveElement(node: Element | null): Element | null {
  if (!node) return null;
  const root = node.getRootNode();
  if ("activeElement" in root) {
    return (root as Document | ShadowRoot).activeElement;
  }
  return typeof document !== "undefined" ? document.activeElement : null;
}

function isNoFocusedControl(active: Element | null): boolean {
  if (!active) return true;
  const doc = active.ownerDocument;
  return active === doc?.body || active === doc?.documentElement;
}

function shouldRestoreFocusOnClose(rootEl: HTMLElement | null): boolean {
  if (!rootEl || !rootEl.isConnected) return false;
  let root: Node = rootEl.getRootNode();
  let active = getActiveElement(rootEl);
  let heldOutside = !isNoFocusedControl(active) && !rootEl.contains(active);

  while (true) {
    const isShadow = "host" in root;
    const container: Element | null = isShadow
      ? (root as ShadowRoot).host
      : "defaultView" in root
        ? ((root as Document).defaultView?.frameElement ?? null)
        : null;
    if (!container) return !heldOutside;

    const nextRoot = container.getRootNode();
    if (nextRoot === root) return !heldOutside;

    const parentActive = getActiveElement(container);
    if (parentActive === container) {
      if (isShadow && !active) heldOutside = true;
    } else {
      heldOutside = !isNoFocusedControl(parentActive);
    }
    root = nextRoot;
    active = parentActive;
  }
}

const FOCUS_INDICATOR_MARGIN_PX = 6;

function isVisibleFocusTarget(el: HTMLElement | null): el is HTMLElement {
  if (!el || !el.isConnected) return false;
  if ("disabled" in el && (el as HTMLButtonElement).disabled) return false;
  if (el.hidden || el.closest("[hidden]")) return false;
  if (typeof window !== "undefined") {
    const style = window.getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden") return false;
  }
  return el.getClientRects().length > 0;
}

function isDetailAndFocusInView(
  panel: HTMLElement,
  focusTarget: HTMLElement | null,
): boolean {
  const viewportHeight = document.documentElement.clientHeight || window.innerHeight;
  const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
  if (viewportHeight <= 0 || viewportWidth <= 0) return true;

  const panelRect = panel.getBoundingClientRect();
  const heading = panel.querySelector<HTMLElement>('[data-slot="graph-detail-heading"]');
  const headingRect = heading?.getBoundingClientRect() ?? null;

  const startVisible =
    panelRect.top >= 0 &&
    panelRect.top <= viewportHeight - 44 &&
    (headingRect === null || (headingRect.top >= 0 && headingRect.bottom <= viewportHeight));

  if (!startVisible) return false;
  if (!focusTarget) return true;

  const targetRect = focusTarget.getBoundingClientRect();
  return (
    targetRect.top >= FOCUS_INDICATOR_MARGIN_PX &&
    targetRect.bottom <= viewportHeight - FOCUS_INDICATOR_MARGIN_PX &&
    targetRect.left >= FOCUS_INDICATOR_MARGIN_PX &&
    targetRect.right <= viewportWidth - FOCUS_INDICATOR_MARGIN_PX
  );
}

function scrollDetailIntoView(
  panel: HTMLElement | null,
  focusTarget: HTMLElement | null,
): void {
  if (!panel || typeof panel.scrollIntoView !== "function") return;
  if (isDetailAndFocusInView(panel, focusTarget)) return;

  const viewportHeight = document.documentElement.clientHeight || window.innerHeight;
  const panelHeight = panel.getBoundingClientRect().height;
  panel.scrollIntoView({
    block: panelHeight > viewportHeight - 24 ? "start" : "nearest",
    inline: "nearest",
  });

  if (isDetailAndFocusInView(panel, focusTarget)) return;

  panel.scrollIntoView({ block: "start", inline: "nearest" });

  if (
    focusTarget &&
    typeof focusTarget.scrollIntoView === "function" &&
    !isDetailAndFocusInView(panel, focusTarget)
  ) {
    focusTarget.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
}

export function formatAgentNodeId(agentId: string): string {
  assertDisplaySafeText(agentId, "AgentGraph agent.id", true);
  return `agent:${agentId.trim()}`;
}

export function formatToolNodeId(toolId: string): string {
  assertDisplaySafeText(toolId, "AgentGraph tool.id", true);
  return `tool:${toolId.trim()}`;
}

export function buildAgentGraphModel(
  input: Pick<AgentGraphProps, "agents" | "tools" | "uses">,
): AgentGraphModel {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new TypeError("AgentGraph requires an input object");
  }
  if (!Array.isArray(input.agents)) {
    throw new TypeError("AgentGraph agents must be an array");
  }
  if (!Array.isArray(input.tools)) {
    throw new TypeError("AgentGraph tools must be an array");
  }
  if (!Array.isArray(input.uses)) {
    throw new TypeError("AgentGraph uses must be an array");
  }

  const agentIndexById = new Map<string, number>();
  const agentRelated: AgentGraphRelatedEntry[][] = [];
  const agents: AgentGraphAgentNode[] = [];

  for (let i = 0; i < input.agents.length; i += 1) {
    const agent = input.agents[i];
    if (!agent || typeof agent !== "object" || Array.isArray(agent)) {
      throw new TypeError("Each AgentGraph agent must be an object");
    }
    assertDisplaySafeText(agent.id, "AgentGraph agent.id", true);
    const rawId = agent.id.trim();
    if (agentIndexById.has(rawId)) {
      throw new TypeError(`Duplicate AgentGraph agent id "${rawId}"`);
    }
    assertDisplaySafeText(agent.label, `AgentGraph agent "${rawId}" label`, true);
    if (agent.role !== undefined) {
      assertDisplaySafeText(agent.role, `AgentGraph agent "${rawId}" role`, false);
    }
    if (agent.taskWait !== undefined) {
      assertDisplaySafeText(agent.taskWait, `AgentGraph agent "${rawId}" taskWait`, false);
    }
    const related: AgentGraphRelatedEntry[] = [];
    agentIndexById.set(rawId, i);
    agentRelated.push(related);
    agents.push({
      kind: "agent",
      id: `agent:${rawId}`,
      rawId,
      label: agent.label.trim(),
      role: normalizeOptionalText(agent.role),
      taskWait: normalizeOptionalText(agent.taskWait),
      linePattern: LINE_PATTERNS[i % LINE_PATTERNS.length]!.name,
      related,
    });
  }

  const toolIndexById = new Map<string, number>();
  const toolRelated: AgentGraphRelatedEntry[][] = [];
  const tools: AgentGraphToolNode[] = [];

  for (let i = 0; i < input.tools.length; i += 1) {
    const tool = input.tools[i];
    if (!tool || typeof tool !== "object" || Array.isArray(tool)) {
      throw new TypeError("Each AgentGraph tool must be an object");
    }
    assertDisplaySafeText(tool.id, "AgentGraph tool.id", true);
    const rawId = tool.id.trim();
    if (toolIndexById.has(rawId)) {
      throw new TypeError(`Duplicate AgentGraph tool id "${rawId}"`);
    }
    assertDisplaySafeText(tool.label, `AgentGraph tool "${rawId}" label`, true);
    if (tool.note !== undefined) {
      assertDisplaySafeText(tool.note, `AgentGraph tool "${rawId}" note`, false);
    }
    const related: AgentGraphRelatedEntry[] = [];
    toolIndexById.set(rawId, i);
    toolRelated.push(related);
    tools.push({
      kind: "tool",
      id: `tool:${rawId}`,
      rawId,
      label: tool.label.trim(),
      note: normalizeOptionalText(tool.note),
      related,
    });
  }

  const seenEdges = new Set<string>();
  const uses: AgentGraphResolvedUse[] = [];

  for (const use of input.uses) {
    if (!use || typeof use !== "object" || Array.isArray(use)) {
      throw new TypeError("Each AgentGraph use must be an object");
    }
    assertDisplaySafeText(use.agentId, "AgentGraph use.agentId", true);
    assertDisplaySafeText(use.toolId, "AgentGraph use.toolId", true);
    const agentId = use.agentId.trim();
    const toolId = use.toolId.trim();
    const agentIndex = agentIndexById.get(agentId);
    if (agentIndex === undefined) {
      throw new TypeError(`AgentGraph use references unknown agentId "${agentId}"`);
    }
    const toolIndex = toolIndexById.get(toolId);
    if (toolIndex === undefined) {
      throw new TypeError(`AgentGraph use references unknown toolId "${toolId}"`);
    }
    const agentNode = agents[agentIndex]!;
    const toolNode = tools[toolIndex]!;
    const edgeKey = JSON.stringify([agentNode.id, toolNode.id]);
    if (seenEdges.has(edgeKey)) {
      throw new TypeError(`Duplicate AgentGraph use between "${agentId}" and "${toolId}"`);
    }
    seenEdges.add(edgeKey);
    if (
      use.count !== undefined &&
      (typeof use.count !== "number" || !Number.isInteger(use.count) || use.count <= 0)
    ) {
      throw new TypeError(
        `AgentGraph use "${agentId}" -> "${toolId}" count must be a positive integer`,
      );
    }
    if (use.label !== undefined) {
      assertDisplaySafeText(use.label, `AgentGraph use "${agentId}" -> "${toolId}" label`, false);
    }

    const edgeLabel = normalizeOptionalText(use.label);

    agentRelated[agentIndex]!.push({
      nodeId: toolNode.id,
      rawId: toolNode.rawId,
      kind: "tool",
      label: toolNode.label,
      count: use.count,
      edgeLabel,
    });
    toolRelated[toolIndex]!.push({
      nodeId: agentNode.id,
      rawId: agentNode.rawId,
      kind: "agent",
      label: agentNode.label,
      count: use.count,
      edgeLabel,
    });
    uses.push({
      id: edgeKey,
      agentId,
      toolId,
      agentNodeId: agentNode.id,
      toolNodeId: toolNode.id,
      agentIndex,
      toolIndex,
      count: use.count,
      label: edgeLabel,
    });
  }

  const nodeById = new Map<string, AgentGraphNode>();
  for (const agent of agents) nodeById.set(agent.id, agent);
  for (const tool of tools) nodeById.set(tool.id, tool);

  return { agents, tools, uses, nodeById };
}

function validateGraphTextProps(props: AgentGraphProps): void {
  if (!props || typeof props !== "object" || Array.isArray(props)) {
    throw new TypeError("AgentGraph requires a props object");
  }
  if (props.title !== undefined) assertDisplaySafeText(props.title, "AgentGraph title", false);
  if (props.description !== undefined) {
    assertDisplaySafeText(props.description, "AgentGraph description", false);
  }
  if (props.ariaLabel !== undefined) {
    assertDisplaySafeText(props.ariaLabel, "AgentGraph ariaLabel", false);
  }
  if (props.selectedId !== undefined && props.selectedId !== null) {
    assertDisplaySafeText(props.selectedId, "AgentGraph selectedId", false);
  }
  if (props.defaultSelectedId !== undefined && props.defaultSelectedId !== null) {
    assertDisplaySafeText(props.defaultSelectedId, "AgentGraph defaultSelectedId", false);
  }
}

export function validateAgentGraphProps(props: AgentGraphProps): void {
  validateGraphTextProps(props);
  buildAgentGraphModel(props);
}

export function formatGraphSummary(
  model: Pick<AgentGraphModel, "agents" | "tools" | "uses">,
): string {
  const a = model.agents.length;
  const t = model.tools.length;
  const c = model.uses.length;
  return `${a} ${a === 1 ? "agent" : "agents"} · ${t} ${t === 1 ? "tool" : "tools"} · ${c} ${c === 1 ? "connection" : "connections"}`;
}

export function formatGraphAnnouncement(
  node: AgentGraphNode | null,
  closedLabel?: string | null,
): string {
  if (!node) {
    return closedLabel
      ? `Closed details for ${closedLabel}.`
      : "Select an agent or tool to inspect recorded tool uses.";
  }
  const names = node.related.map((entry) => entry.label).join(", ");
  const count = node.related.length;
  if (node.kind === "agent") {
    const relText =
      count === 0
        ? "no recorded tools"
        : `${count} recorded ${count === 1 ? "tool" : "tools"} (${names})`;
    const waitSuffix = node.taskWait ? ` Task waiting: ${node.taskWait}` : "";
    return `Selected agent ${node.label}: ${relText}.${waitSuffix}`;
  }
  const relText =
    count === 0
      ? "no recorded agents"
      : `used by ${count} ${count === 1 ? "agent" : "agents"} (${names})`;
  return `Selected tool ${node.label}: ${relText}.`;
}

function AgentLineSwatch({ index }: { index: number }) {
  const dashArray = LINE_PATTERNS[index % LINE_PATTERNS.length]!.dashArray;
  return (
    <svg
      aria-hidden="true"
      data-slot="graph-line-swatch"
      viewBox="0 0 16 16"
      fill="none"
      className="size-4 shrink-0 text-muted-foreground"
    >
      <line
        x1="1"
        y1="8"
        x2="13"
        y2="8"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeDasharray={dashArray}
        strokeLinecap="round"
      />
      <path
        d="M 10.5 5 L 14.5 8 L 10.5 11"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function estimateEdgeArcLengthPx(width: number, dy: number): number {
  const steps = 32;
  let sum = 0;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const u = t * (1 - t);
    const speed = Math.hypot(width * (1.35 - 2.1 * u), 6 * u * dy);
    const weight = i === 0 || i === steps ? 1 : i % 2 === 1 ? 4 : 2;
    sum += weight * speed;
  }
  return sum / (3 * steps);
}

function computeDashedOffsetPx(lengthPx: number): number {
  if (!Number.isFinite(lengthPx) || lengthPx <= 0) return 0;
  const remainder = lengthPx % DASHED_PERIOD_PX;
  const offset =
    remainder <= DASHED_DASH_PX
      ? (DASHED_DASH_PX - remainder) / 2
      : (DASHED_PERIOD_PX + DASHED_DASH_PX - remainder) / 2;
  return Number(offset.toFixed(2));
}

function GraphEdgesSvg({
  agentCount,
  toolCount,
  uses,
  selectedNodeId,
}: {
  agentCount: number;
  toolCount: number;
  uses: readonly AgentGraphResolvedUse[];
  selectedNodeId: string | null;
}) {
  const svgRef = React.useRef<SVGSVGElement | null>(null);
  const [svgSize, setSvgSize] = React.useState<{ width: number; height: number } | null>(null);
  const hasEdges = agentCount > 0 && toolCount > 0;

  useIsomorphicLayoutEffect(() => {
    if (!hasEdges) return;
    const svg = svgRef.current;
    if (!svg) return;

    const syncSize = () => {
      const rect = svg.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      setSvgSize((prev) =>
        prev &&
        Math.abs(prev.width - rect.width) < 0.05 &&
        Math.abs(prev.height - rect.height) < 0.05
          ? prev
          : { width: rect.width, height: rect.height },
      );
    };

    syncSize();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(syncSize);
    observer.observe(svg);
    return () => observer.disconnect();
  }, [hasEdges]);

  if (!hasEdges) return null;

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      data-slot="graph-edges-svg"
      viewBox="0 0 120 1000"
      preserveAspectRatio="none"
      fill="none"
      className="pointer-events-none mx-[7px] hidden h-full w-[calc(100%_-_14px)] self-stretch overflow-visible md:col-start-2 md:row-start-1 md:block"
    >
      {uses.map((edge) => {
        const y1 = Number((((edge.agentIndex + 0.5) / agentCount) * 1000).toFixed(1));
        const y2 = Number((((edge.toolIndex + 0.5) / toolCount) * 1000).toFixed(1));
        const pattern = LINE_PATTERNS[edge.agentIndex % LINE_PATTERNS.length]!;
        const isIncident =
          selectedNodeId !== null &&
          (selectedNodeId === edge.agentNodeId || selectedNodeId === edge.toolNodeId);
        const isDimmed = selectedNodeId !== null && !isIncident;
        const dashOffset =
          pattern.name === "dashed" && svgSize
            ? computeDashedOffsetPx(
                estimateEdgeArcLengthPx(svgSize.width, ((y2 - y1) / 1000) * svgSize.height),
              )
            : undefined;

        return (
          <path
            key={edge.id}
            data-slot="graph-edge"
            data-agent-id={edge.agentId}
            data-tool-id={edge.toolId}
            data-line-pattern={pattern.name}
            data-highlighted={isIncident ? "true" : "false"}
            d={`M 0 ${y1} C 54 ${y1}, 66 ${y2}, 120 ${y2}`}
            stroke={isIncident ? "var(--foreground)" : "var(--muted-foreground)"}
            strokeWidth={isIncident ? "3" : isDimmed ? "1.25" : "1.75"}
            strokeDasharray={pattern.dashArray}
            strokeDashoffset={dashOffset}
            strokeOpacity={isDimmed ? 0.3 : 0.9}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        );
      })}
    </svg>
  );
}

function GraphNodeButton({
  node,
  agentIndex,
  isSelected,
  isRelated,
  detailPanelId,
  onRef,
  onToggle,
}: {
  node: AgentGraphNode;
  agentIndex?: number;
  isSelected: boolean;
  isRelated: boolean;
  detailPanelId: string;
  onRef: (nodeId: string, el: HTMLButtonElement | null) => void;
  onToggle: (node: AgentGraphNode) => void;
}) {
  const isAgent = node.kind === "agent";
  const hasWait = isAgent && node.taskWait !== undefined;
  const relatedNames = node.related.map((entry) => entry.label).join(", ");
  const handleRef = React.useCallback(
    (el: HTMLButtonElement | null) => {
      onRef(node.id, el);
    },
    [onRef, node.id],
  );

  return (
    <li
      data-slot={isAgent ? "graph-agent-item" : "graph-tool-item"}
      data-node-id={node.id}
      className="min-w-0 md:flex md:items-center md:py-1.5"
    >
      <Button
        ref={handleRef}
        type="button"
        variant="outline"
        data-graph-node={node.id}
        data-node-kind={node.kind}
        data-raw-id={node.rawId}
        data-line-pattern={isAgent ? node.linePattern : undefined}
        data-selected={isSelected ? "true" : "false"}
        data-related={isRelated ? "true" : "false"}
        data-has-wait={isAgent ? (hasWait ? "true" : "false") : undefined}
        aria-expanded={isSelected}
        aria-controls={isSelected ? detailPanelId : undefined}
        onClick={() => onToggle(node)}
        className={cn(
          NODE_BUTTON_BASE_CLASS,
          isSelected
            ? "border-2! border-foreground bg-secondary/70! dark:border-foreground!"
            : isRelated
              ? "border-2! border-foreground/70 bg-muted/50! dark:border-foreground/70!"
              : hasWait
                ? "border-amber-600/70 bg-amber-50/70! hover:bg-amber-100/70! dark:border-amber-500/70! dark:bg-amber-950/40! dark:hover:bg-amber-950/60!"
                : undefined,
        )}
      >
        <span className="flex w-full min-w-0 flex-wrap items-center justify-between gap-1.5">
          <span className="flex min-w-0 max-w-full flex-wrap items-center gap-1.5">
            <span
              data-slot="graph-node-label"
              className={cn(
                "min-w-0 max-w-full [overflow-wrap:anywhere] text-sm font-semibold text-foreground",
                !isAgent && "font-mono",
              )}
            >
              {node.label}
            </span>
            <Badge
              variant={isAgent ? "outline" : "secondary"}
              size="compact"
              data-slot="graph-node-kind"
            >
              {isAgent ? "Agent" : "Tool"}
            </Badge>
          </span>
          <span className="flex min-w-0 max-w-full flex-wrap items-center gap-1">
            {hasWait ? (
              <Badge
                variant="outline"
                size="compact"
                data-slot="graph-node-wait-badge"
                className={AMBER_BADGE_CLASS}
              >
                Task waiting
              </Badge>
            ) : null}
            {isSelected ? (
              <Badge variant="default" size="compact" data-slot="graph-node-selected">
                Selected
              </Badge>
            ) : isRelated ? (
              <Badge variant="secondary" size="compact" data-slot="graph-node-related">
                Connected
              </Badge>
            ) : null}
          </span>
        </span>

        <span
          data-slot="graph-node-phone-uses"
          className="min-w-0 max-w-full text-xs font-normal text-muted-foreground [overflow-wrap:anywhere] md:hidden"
        >
          {node.related.length > 0
            ? `${isAgent ? "Uses" : "Used by"}: ${relatedNames}`
            : isAgent
              ? NO_RECORDED_TOOLS_TEXT
              : NO_RECORDED_AGENTS_TEXT}
        </span>

        <span
          data-slot="graph-node-desktop-meta"
          className="hidden min-w-0 max-w-full flex-wrap items-center gap-1.5 text-xs font-normal text-muted-foreground md:flex"
        >
          {isAgent && agentIndex !== undefined ? <AgentLineSwatch index={agentIndex} /> : null}
          <span className="min-w-0 [overflow-wrap:anywhere]">
            {isAgent
              ? `${node.related.length} ${node.related.length === 1 ? "tool" : "tools"}`
              : `${node.related.length} ${node.related.length === 1 ? "agent" : "agents"}`}
          </span>
        </span>
      </Button>
    </li>
  );
}

export function AgentGraph(props: AgentGraphProps) {
  const {
    title = "Agent tool graph",
    description,
    ariaLabel,
    selectedId,
    defaultSelectedId = null,
    onSelect,
    className,
  } = props;

  validateGraphTextProps(props);
  const model = buildAgentGraphModel(props);

  const isControlled = selectedId !== undefined;
  const [uncontrolledId, setUncontrolledId] = React.useState<string | null>(() =>
    normalizeSelectionId(defaultSelectedId),
  );

  const activeSelectedId = isControlled ? normalizeSelectionId(selectedId) : uncontrolledId;
  const selectedNode =
    activeSelectedId !== null ? (model.nodeById.get(activeSelectedId) ?? null) : null;

  const [announcementTrack, setAnnouncementTrack] = React.useState<{
    prevId: string | null;
    prevLabel: string | null;
    closedLabel: string | null;
  }>(() => ({
    prevId: selectedNode?.id ?? null,
    prevLabel: selectedNode?.label ?? null,
    closedLabel: null,
  }));

  const currentSelectedId = selectedNode?.id ?? null;
  const currentSelectedLabel = selectedNode?.label ?? null;
  let closedLabelForRender = announcementTrack.closedLabel;
  if (
    currentSelectedId !== announcementTrack.prevId ||
    currentSelectedLabel !== announcementTrack.prevLabel
  ) {
    const nextClosedLabel =
      currentSelectedId === null
        ? announcementTrack.prevId !== null
          ? announcementTrack.prevLabel
          : announcementTrack.closedLabel
        : null;
    closedLabelForRender = nextClosedLabel;
    setAnnouncementTrack({
      prevId: currentSelectedId,
      prevLabel: currentSelectedLabel,
      closedLabel: nextClosedLabel,
    });
  }

  const relatedIds = React.useMemo(() => {
    const ids = new Set<string>();
    if (selectedNode) {
      for (const rel of selectedNode.related) ids.add(rel.nodeId);
    }
    return ids;
  }, [selectedNode]);

  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const triggerRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map());
  const emptyStateRef = React.useRef<HTMLParagraphElement | null>(null);
  const detailPanelRef = React.useRef<HTMLDivElement | null>(null);
  const closeButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const lastSelectedIdRef = React.useRef<string | null>(selectedNode?.id ?? null);
  const prevSelectedIdRef = React.useRef<string | null>(selectedNode?.id ?? null);
  const prevNodeIdsRef = React.useRef<readonly string[]>([]);
  const pendingOpenFocusIdRef = React.useRef<string | null>(null);
  const restoreFocusOnCloseRef = React.useRef<boolean>(false);
  const detailInViewRef = React.useRef<boolean>(false);
  const lastViewportRef = React.useRef<{ width: number; height: number } | null>(null);
  const lastInViewScrollRef = React.useRef<{ x: number; y: number } | null>(null);

  const instanceId = React.useId();
  const detailPanelId = `${instanceId}-graph-detail`;
  const detailHeadingId = `${instanceId}-graph-detail-heading`;
  const detailLabelId = `${instanceId}-graph-detail-label`;

  const setTriggerRef = React.useCallback((nodeId: string, el: HTMLButtonElement | null) => {
    if (el) {
      triggerRefs.current.set(nodeId, el);
    } else {
      triggerRefs.current.delete(nodeId);
    }
  }, []);

  const syncDetailVisibility = () => {
    const panel = detailPanelRef.current;
    if (!panel || typeof window === "undefined") {
      detailInViewRef.current = false;
      lastInViewScrollRef.current = null;
      return;
    }
    const active = getActiveElement(panel);
    const inView =
      active instanceof HTMLElement &&
      panel.contains(active) &&
      isDetailAndFocusInView(panel, active);
    detailInViewRef.current = inView;
    lastInViewScrollRef.current = inView ? { x: window.scrollX, y: window.scrollY } : null;
  };

  const currentNodeIds = [
    ...model.agents.map((agent) => agent.id),
    ...model.tools.map((tool) => tool.id),
  ];

  const focusBeforeCommit = (() => {
    const rootEl = rootRef.current;
    if (!rootEl) return { kind: "none" as const, nodeId: null as string | null };
    const active = getActiveElement(rootEl);
    if (!(active instanceof HTMLElement) || !rootEl.contains(active)) {
      return { kind: "none" as const, nodeId: null as string | null };
    }
    if (detailPanelRef.current?.contains(active)) {
      return {
        kind: "detail" as const,
        nodeId: prevSelectedIdRef.current ?? lastSelectedIdRef.current,
      };
    }
    const triggerBtn = active.closest<HTMLButtonElement>("button[data-graph-node]");
    if (triggerBtn && rootEl.contains(triggerBtn) && triggerBtn.dataset.graphNode) {
      return { kind: "trigger" as const, nodeId: triggerBtn.dataset.graphNode };
    }
    return { kind: "other" as const, nodeId: null as string | null };
  })();

  const findRecoveryTarget = (preferredId: string | null): HTMLElement | null => {
    if (preferredId) {
      const exact = triggerRefs.current.get(preferredId) ?? null;
      if (isVisibleFocusTarget(exact)) return exact;
    }

    const prevIds = prevNodeIdsRef.current;
    const preferredIdx = preferredId ? prevIds.indexOf(preferredId) : -1;
    if (preferredIdx >= 0 && currentNodeIds.length > 0) {
      for (let offset = 1; offset < prevIds.length; offset += 1) {
        const forwardId = prevIds[preferredIdx + offset];
        if (forwardId) {
          const candidate = triggerRefs.current.get(forwardId) ?? null;
          if (isVisibleFocusTarget(candidate)) return candidate;
        }
        const backwardId = prevIds[preferredIdx - offset];
        if (backwardId) {
          const candidate = triggerRefs.current.get(backwardId) ?? null;
          if (isVisibleFocusTarget(candidate)) return candidate;
        }
      }
    }

    for (const id of currentNodeIds) {
      const candidate = triggerRefs.current.get(id) ?? null;
      if (isVisibleFocusTarget(candidate)) return candidate;
    }

    return isVisibleFocusTarget(emptyStateRef.current) ? emptyStateRef.current : null;
  };

  useIsomorphicLayoutEffect(() => {
    for (const [id, el] of triggerRefs.current) {
      if (!el.isConnected || !model.nodeById.has(id)) {
        triggerRefs.current.delete(id);
      }
    }

    const rootEl = rootRef.current;
    const nextSelectedId = selectedNode?.id ?? null;

    if (nextSelectedId !== null) {
      lastSelectedIdRef.current = nextSelectedId;
    }

    const focusRecoveredTarget = (preferredId: string | null) => {
      const target = findRecoveryTarget(preferredId);
      if (!target) return;
      if (getActiveElement(target) !== target) {
        target.focus({ preventScroll: true });
      }
      if (typeof target.scrollIntoView === "function") {
        target.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    };

    if (
      nextSelectedId !== null &&
      pendingOpenFocusIdRef.current !== null &&
      pendingOpenFocusIdRef.current === nextSelectedId
    ) {
      pendingOpenFocusIdRef.current = null;
      restoreFocusOnCloseRef.current = false;
      const closeBtn = closeButtonRef.current;
      if (closeBtn) {
        if (getActiveElement(closeBtn) !== closeBtn) {
          closeBtn.focus({ preventScroll: true });
        }
        scrollDetailIntoView(detailPanelRef.current, closeBtn);
      } else {
        scrollDetailIntoView(detailPanelRef.current, null);
      }
      syncDetailVisibility();
    } else if (nextSelectedId === null && restoreFocusOnCloseRef.current) {
      restoreFocusOnCloseRef.current = false;
      pendingOpenFocusIdRef.current = null;
      focusRecoveredTarget(lastSelectedIdRef.current);
    } else if (focusBeforeCommit.kind !== "none" && rootEl) {
      const currentActive = getActiveElement(rootEl);
      const focusStillInside =
        currentActive instanceof HTMLElement && rootEl.contains(currentActive);
      if (!focusStillInside) {
        focusRecoveredTarget(focusBeforeCommit.nodeId ?? lastSelectedIdRef.current);
      }
    }

    prevSelectedIdRef.current = nextSelectedId;
    prevNodeIdsRef.current = currentNodeIds;
  });

  useIsomorphicLayoutEffect(() => {
    if (selectedNode === null || typeof window === "undefined") {
      detailInViewRef.current = false;
      lastViewportRef.current = null;
      lastInViewScrollRef.current = null;
      return;
    }

    lastViewportRef.current = { width: window.innerWidth, height: window.innerHeight };
    syncDetailVisibility();

    const handleScroll = () => {
      const lastVp = lastViewportRef.current;
      if (lastVp && (window.innerWidth !== lastVp.width || window.innerHeight !== lastVp.height)) {
        return;
      }
      syncDetailVisibility();
    };

    const handleResize = () => {
      const panel = detailPanelRef.current;
      lastViewportRef.current = { width: window.innerWidth, height: window.innerHeight };
      if (!panel || !detailInViewRef.current) return;

      const active = getActiveElement(panel);
      if (!(active instanceof HTMLElement) || !panel.contains(active)) {
        detailInViewRef.current = false;
        lastInViewScrollRef.current = null;
        return;
      }

      const lastScroll = lastInViewScrollRef.current;
      if (lastScroll && !isDetailAndFocusInView(panel, active)) {
        const viewportHeight = document.documentElement.clientHeight || window.innerHeight;
        const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
        const maxScrollY = Math.max(0, document.documentElement.scrollHeight - viewportHeight);
        const maxScrollX = Math.max(0, document.documentElement.scrollWidth - viewportWidth);
        const expectedY = Math.min(lastScroll.y, maxScrollY);
        const expectedX = Math.min(lastScroll.x, maxScrollX);
        if (
          Math.abs(window.scrollY - expectedY) > 2 ||
          Math.abs(window.scrollX - expectedX) > 2
        ) {
          detailInViewRef.current = false;
          lastInViewScrollRef.current = null;
          return;
        }
      }

      scrollDetailIntoView(panel, active);
      syncDetailVisibility();
    };

    window.addEventListener("scroll", handleScroll, { passive: true, capture: true });
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("scroll", handleScroll, { capture: true });
      window.removeEventListener("resize", handleResize);
    };
  }, [selectedNode !== null]);

  const commitSelectedId = (nextId: string | null) => {
    if (!isControlled) setUncontrolledId(nextId);
    if (nextId !== activeSelectedId) {
      onSelect?.(nextId ? (model.nodeById.get(nextId) ?? null) : null);
    }
  };

  const closeDetail = () => {
    if (!selectedNode) return;
    pendingOpenFocusIdRef.current = null;
    restoreFocusOnCloseRef.current = shouldRestoreFocusOnClose(rootRef.current);
    commitSelectedId(null);
  };

  const handleToggleNode = (node: AgentGraphNode) => {
    if (selectedNode?.id === node.id) {
      closeDetail();
      return;
    }
    restoreFocusOnCloseRef.current = false;
    pendingOpenFocusIdRef.current = node.id;
    commitSelectedId(node.id);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (
      event.repeat &&
      (event.key === "Enter" ||
        event.key === " " ||
        event.key === "Spacebar" ||
        event.key === "Escape")
    ) {
      event.preventDefault();
      return;
    }
    if (event.key === "Escape" && selectedNode !== null) {
      event.preventDefault();
      event.stopPropagation();
      closeDetail();
    }
  };

  const handleBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    const rootEl = rootRef.current;
    const next = event.relatedTarget;
    if (rootEl && next instanceof Node && rootEl.contains(next)) return;
    pendingOpenFocusIdRef.current = null;
    restoreFocusOnCloseRef.current = false;
  };

  const normalizedTitle = normalizeOptionalText(title);
  const normalizedDescription = normalizeOptionalText(description);
  const cardAriaLabel = normalizeOptionalText(ariaLabel) ?? normalizedTitle ?? "Agent tool graph";
  const waitingAgentCount = model.agents.filter((a) => a.taskWait !== undefined).length;
  const isEmpty = model.agents.length === 0 && model.tools.length === 0;
  const hasBothColumns = model.agents.length > 0 && model.tools.length > 0;

  return (
    <AgentPieceCard
      piece="agent-graph"
      title={normalizedTitle}
      description={normalizedDescription}
      ariaLabel={cardAriaLabel}
      className={className}
      contentClassName="flex min-w-0 flex-col gap-3 px-4 sm:px-6"
    >
      <div
        ref={rootRef}
        data-slot="agent-graph"
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        className="flex min-w-0 flex-col gap-3"
      >
        <div
          data-slot="graph-toolbar"
          className="flex min-w-0 flex-wrap items-center justify-between gap-2"
        >
          <div className="flex min-w-0 max-w-full flex-wrap items-center gap-1.5">
            <Badge variant="secondary" data-slot="graph-summary">
              {formatGraphSummary(model)}
            </Badge>
            {waitingAgentCount > 0 ? (
              <Badge
                variant="outline"
                size="compact"
                data-slot="graph-waiting-summary"
                className={AMBER_BADGE_CLASS}
              >
                {`${waitingAgentCount} ${waitingAgentCount === 1 ? "task waiting" : "tasks waiting"}`}
              </Badge>
            ) : null}
          </div>
        </div>

        <p
          role="status"
          aria-live="polite"
          aria-atomic="true"
          data-slot="graph-announcement"
          className="m-0 min-w-0 rounded-md bg-muted/50 px-3 py-2 text-xs text-muted-foreground [overflow-wrap:anywhere]"
        >
          {formatGraphAnnouncement(
            selectedNode,
            selectedNode === null ? closedLabelForRender : null,
          )}
        </p>

        {isEmpty ? (
          <p
            ref={emptyStateRef}
            tabIndex={-1}
            data-slot="graph-empty"
            className="m-0 min-w-0 scroll-my-3 rounded-lg border border-dashed border-border bg-muted/30 px-3 py-3 text-sm text-muted-foreground [overflow-wrap:anywhere] focus:[outline:2px_solid_var(--foreground)] focus:outline-offset-2 forced-colors:focus:[outline:2px_solid_Highlight] forced-colors:focus:outline-offset-2"
          >
            {EMPTY_GRAPH_TEXT}
          </p>
        ) : (
          <div className="flex min-w-0 flex-col gap-2 md:rounded-lg md:border md:bg-muted/20 md:p-3">
            {hasBothColumns ? (
              <div
                data-slot="graph-desktop-headers"
                className="hidden md:grid md:grid-cols-[minmax(0,1fr)_6rem_minmax(0,1fr)] md:items-center md:pb-1"
              >
                <span className="min-w-0 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {`Agents (${model.agents.length})`}
                </span>
                <span className="min-w-0 text-center text-xs font-medium text-muted-foreground">
                  Uses →
                </span>
                <span className="min-w-0 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {`Tools (${model.tools.length})`}
                </span>
              </div>
            ) : null}

            <div
              data-slot="graph-canvas"
              className={cn(
                "flex min-w-0 flex-col gap-2",
                hasBothColumns &&
                  "md:grid md:grid-cols-[minmax(0,1fr)_6rem_minmax(0,1fr)] md:items-stretch md:gap-0",
              )}
            >
              {model.agents.length > 0 ? (
                <>
                  <p
                    data-slot="graph-phone-agents-heading"
                    className={cn(
                      "m-0 text-xs font-semibold uppercase tracking-wide text-muted-foreground",
                      hasBothColumns && "md:hidden",
                    )}
                  >
                    {`Agents (${model.agents.length})`}
                  </p>
                  <ul
                    aria-label="Agents"
                    data-slot="graph-agents"
                    style={
                      hasBothColumns
                        ? { gridTemplateRows: `repeat(${model.agents.length}, 1fr)` }
                        : undefined
                    }
                    className={cn(
                      "m-0 flex min-w-0 list-none flex-col gap-2 p-0",
                      hasBothColumns && "md:col-start-1 md:row-start-1 md:grid md:gap-0",
                    )}
                  >
                    {model.agents.map((agent, agentIdx) => (
                      <GraphNodeButton
                        key={agent.id}
                        node={agent}
                        agentIndex={agentIdx}
                        isSelected={selectedNode?.id === agent.id}
                        isRelated={relatedIds.has(agent.id)}
                        detailPanelId={detailPanelId}
                        onRef={setTriggerRef}
                        onToggle={handleToggleNode}
                      />
                    ))}
                  </ul>
                </>
              ) : null}

              <GraphEdgesSvg
                agentCount={model.agents.length}
                toolCount={model.tools.length}
                uses={model.uses}
                selectedNodeId={selectedNode?.id ?? null}
              />

              {model.tools.length > 0 ? (
                <>
                  <p
                    data-slot="graph-phone-tools-heading"
                    className={cn(
                      "m-0 pt-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground",
                      hasBothColumns && "md:hidden",
                    )}
                  >
                    {`Tools (${model.tools.length})`}
                  </p>
                  <ul
                    aria-label="Tools"
                    data-slot="graph-tools"
                    style={
                      hasBothColumns
                        ? { gridTemplateRows: `repeat(${model.tools.length}, 1fr)` }
                        : undefined
                    }
                    className={cn(
                      "m-0 flex min-w-0 list-none flex-col gap-2 p-0",
                      hasBothColumns && "md:col-start-3 md:row-start-1 md:grid md:gap-0",
                    )}
                  >
                    {model.tools.map((tool) => (
                      <GraphNodeButton
                        key={tool.id}
                        node={tool}
                        isSelected={selectedNode?.id === tool.id}
                        isRelated={relatedIds.has(tool.id)}
                        detailPanelId={detailPanelId}
                        onRef={setTriggerRef}
                        onToggle={handleToggleNode}
                      />
                    ))}
                  </ul>
                </>
              ) : null}
            </div>
          </div>
        )}

        {selectedNode ? (
          <div
            ref={detailPanelRef}
            id={detailPanelId}
            role="region"
            aria-labelledby={`${detailHeadingId} ${detailLabelId}`}
            data-slot="graph-detail"
            data-node-kind={selectedNode.kind}
            data-node-id={selectedNode.id}
            onFocus={syncDetailVisibility}
            className="min-w-0 scroll-my-3 space-y-2.5 rounded-lg border border-border bg-muted/30 p-3.5 text-sm sm:p-4"
          >
            <div
              data-slot="graph-detail-header"
              className="flex min-w-0 flex-wrap items-center justify-between gap-2"
            >
              <span
                id={detailHeadingId}
                data-slot="graph-detail-heading"
                className="flex min-w-0 max-w-full flex-wrap items-center gap-1.5 text-xs font-semibold text-muted-foreground"
              >
                <Badge
                  variant={selectedNode.kind === "agent" ? "outline" : "secondary"}
                  size="compact"
                  data-slot="graph-detail-kind"
                >
                  {selectedNode.kind === "agent" ? "Agent" : "Tool"}
                </Badge>
                {" "}
                <span>details</span>
              </span>

              <Button
                ref={closeButtonRef}
                type="button"
                variant="outline"
                data-graph-detail-close=""
                onClick={closeDetail}
                className="h-auto! min-h-11 min-w-11 shrink scroll-my-3 cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]"
              >
                Close
              </Button>
            </div>

            <div className="min-w-0 space-y-1">
              <p
                id={detailLabelId}
                data-slot="graph-detail-label"
                className={cn(
                  "m-0 min-w-0 max-w-full [overflow-wrap:anywhere] text-sm font-semibold text-foreground",
                  selectedNode.kind === "tool" && "font-mono",
                )}
              >
                {selectedNode.label}
              </p>
              {selectedNode.kind === "agent" && selectedNode.role ? (
                <p
                  data-slot="graph-detail-role"
                  className="m-0 min-w-0 text-xs text-muted-foreground [overflow-wrap:anywhere]"
                >
                  {selectedNode.role}
                </p>
              ) : null}
            </div>

            {selectedNode.kind === "agent" && selectedNode.taskWait ? (
              <div
                data-slot="graph-detail-wait"
                className="min-w-0 rounded-md border border-amber-600/60 border-l-[3px] border-l-amber-600 bg-amber-50 px-3 py-2 text-amber-950 dark:border-amber-500/60 dark:border-l-amber-400 dark:bg-amber-950/60 dark:text-amber-200"
              >
                <p
                  data-slot="graph-detail-wait-label"
                  className="m-0 min-w-0 text-xs font-semibold [overflow-wrap:anywhere]"
                >
                  Task waiting
                </p>
                <p
                  data-slot="graph-detail-wait-text"
                  className="m-0 mt-0.5 min-w-0 text-sm [overflow-wrap:anywhere]"
                >
                  {selectedNode.taskWait}
                </p>
              </div>
            ) : null}

            {selectedNode.kind === "tool" && selectedNode.note ? (
              <p
                data-slot="graph-detail-note"
                className="m-0 min-w-0 text-xs text-muted-foreground [overflow-wrap:anywhere]"
              >
                {selectedNode.note}
              </p>
            ) : null}

            <div className="min-w-0 space-y-1.5 border-t border-border/80 pt-2.5">
              <p
                data-slot="graph-detail-related-heading"
                className="m-0 min-w-0 text-xs font-medium text-muted-foreground [overflow-wrap:anywhere]"
              >
                {selectedNode.kind === "agent"
                  ? `Recorded tools used (${selectedNode.related.length})`
                  : `Used by agents (${selectedNode.related.length})`}
              </p>

              {selectedNode.related.length === 0 ? (
                <p
                  data-slot="graph-detail-related-empty"
                  className="m-0 min-w-0 text-xs text-muted-foreground [overflow-wrap:anywhere]"
                >
                  {selectedNode.kind === "agent"
                    ? NO_RECORDED_TOOLS_TEXT
                    : NO_RECORDED_AGENTS_TEXT}
                </p>
              ) : (
                <ul
                  data-slot="graph-detail-related"
                  className="m-0 flex min-w-0 list-none flex-wrap gap-1.5 p-0"
                >
                  {selectedNode.related.map((entry) => {
                    const meta: string[] = [];
                    if (entry.count !== undefined) {
                      meta.push(entry.count === 1 ? "1 use" : `${entry.count} uses`);
                    }
                    if (entry.edgeLabel) meta.push(entry.edgeLabel);
                    return (
                      <li
                        key={entry.nodeId}
                        data-slot="graph-detail-related-item"
                        data-related-node-id={entry.nodeId}
                        className="min-w-0 max-w-full"
                      >
                        <Badge
                          variant={entry.kind === "tool" ? "secondary" : "outline"}
                          size="default"
                          className={cn(entry.kind === "tool" && "font-mono")}
                        >
                          {meta.length > 0 ? `${entry.label} · ${meta.join(" · ")}` : entry.label}
                        </Badge>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <p
              data-slot="graph-detail-hint"
              className="m-0 min-w-0 text-xs text-muted-foreground [overflow-wrap:anywhere]"
            >
              Press Escape to close
            </p>
          </div>
        ) : null}
      </div>
    </AgentPieceCard>
  );
}
