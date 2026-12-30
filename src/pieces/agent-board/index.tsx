import * as React from "react";
import { cn } from "cn";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../shadcn/ui/card.tsx";
import {
  AGENT_STATUS,
  AgentPieceCard,
  AgentStatusBadge,
  Badge,
  type AgentStatus,
} from "../agent-shared/index.tsx";

export const DEFAULT_AGENT_BOARD_TITLE = "Agent board";
export const DEFAULT_SIGN_OFF_BADGE_TEXT = "Sign-off needed";
export const DEFAULT_OPEN_SIGN_OFF_LABEL = "Open sign-off";
export const DEFAULT_CLOSE_SIGN_OFF_LABEL = "Close sign-off";
export const DEFAULT_EMPTY_BOARD_TEXT = "No projects in this snapshot.";
export const DEFAULT_EMPTY_PROJECT_TEXT = "No agents assigned to this project.";
export const DEFAULT_NO_SIGN_OFFS_FILTER_TEXT =
  "No agents are waiting on sign-offs right now.";
export const SIGN_OFF_PANEL_BADGE_TEXT = "Sign-off holding up work";
export const SIGN_OFF_READ_ONLY_NOTE_TEXT =
  "Read-only preview of the sign-off holding up work. No live approval is sent from this board.";

export type AgentBoardFilter = "all" | "sign-offs";

export interface AgentBoardSignOff {
  id: string;
  title: string;
  summary: string;
  code?: string;
  badgeLabel?: string;
  holdingUp?: string;
  waitingSec?: number;
  waitingLabel?: string;
  options?: readonly string[];
  detail?: string;
}

export interface AgentBoardAgent {
  id: string;
  name: string;
  role?: string;
  status: AgentStatus;
  statusLabel?: string;
  taskTitle?: string;
  taskCode?: string;
  meta?: string;
  signOffs?: readonly AgentBoardSignOff[];
}

export interface AgentBoardProject {
  id: string;
  name: string;
  subtitle?: string;
  agents: readonly AgentBoardAgent[];
}

export interface AgentBoardResolvedSignOff {
  id: string;
  title: string;
  summary: string;
  code?: string;
  badgeLabel: string;
  holdingUp?: string;
  waitingSec?: number;
  waitingText?: string;
  options: readonly string[];
  detail?: string;
  projectId: string;
  projectName: string;
  agentId: string;
  agentName: string;
  agentRole?: string;
  agentTaskCode?: string;
}

export interface AgentBoardResolvedAgent {
  id: string;
  name: string;
  role?: string;
  status: AgentStatus;
  statusLabel: string;
  taskTitle?: string;
  taskCode?: string;
  meta?: string;
  signOffs: readonly AgentBoardResolvedSignOff[];
  hasSignOff: boolean;
}

export interface AgentBoardResolvedProject {
  id: string;
  name: string;
  subtitle?: string;
  agents: readonly AgentBoardResolvedAgent[];
  agentCount: number;
  signOffCount: number;
  blockedAgentCount: number;
}

export interface AgentBoardModel {
  title: string;
  description?: string;
  snapshotLabel?: string;
  projects: readonly AgentBoardResolvedProject[];
  totalProjectCount: number;
  totalAgentCount: number;
  totalSignOffCount: number;
  blockedAgentCount: number;
  signOffById: ReadonlyMap<string, AgentBoardResolvedSignOff>;
  isEmpty: boolean;
}

export interface AgentBoardProps {
  title?: string;
  description?: string;
  ariaLabel?: string;
  snapshotLabel?: string;
  projects: readonly AgentBoardProject[];
  defaultFilter?: AgentBoardFilter;
  openedSignOffId?: string | null;
  defaultOpenedSignOffId?: string | null;
  onOpenSignOff?: (signOff: AgentBoardResolvedSignOff) => void;
  onCloseSignOff?: (signOff: AgentBoardResolvedSignOff) => void;
  emptyBoardText?: string;
  emptyProjectText?: string;
  readOnlyNote?: string;
  className?: string;
}

const VALID_STATUSES = new Set<string>(Object.keys(AGENT_STATUS));
const VALID_FILTERS = new Set<string>(["all", "sign-offs"]);
const UNSAFE_TEXT_RE =
  /[\u0000-\u001f\u007f-\u009f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/;
const HOUR_SEC = 3_600;
const DISPLAY_SNAP_EPS = 1e-9;

function validateSafeText(
  value: unknown,
  field: string,
  required: boolean,
): string | undefined {
  if (value === undefined) {
    if (required) {
      throw new TypeError(`${field} must be a non-empty string`);
    }
    return undefined;
  }
  if (typeof value !== "string") {
    throw new TypeError(`${field} must be a string`);
  }
  if (UNSAFE_TEXT_RE.test(value)) {
    throw new TypeError(`${field} must not contain control or bidi characters`);
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    if (required) {
      throw new TypeError(`${field} must be a non-empty string`);
    }
    return undefined;
  }
  return trimmed;
}

function validateNonNegativeSec(
  value: unknown,
  field: string,
): number | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw new TypeError(`${field} must be a non-negative finite number`);
  }
  return value;
}

export function formatBoardWaitDuration(sec: number): string {
  if (typeof sec !== "number" || !Number.isFinite(sec) || sec < 0) {
    throw new TypeError("waitingSec must be a non-negative finite number");
  }
  if (sec < 60) {
    const rounded = Math.round(sec * 10) / 10;
    return `${rounded} s`;
  }
  if (sec < HOUR_SEC) {
    const minutes = Math.floor(sec / 60);
    const remSec = sec - minutes * 60;
    if (remSec < DISPLAY_SNAP_EPS || Math.round(remSec) === 0) {
      return `${minutes} min`;
    }
    if (60 - remSec < DISPLAY_SNAP_EPS || Math.round(remSec) >= 60) {
      return `${minutes + 1} min`;
    }
    return `${minutes} min ${Math.round(remSec)} s`;
  }
  const hours = Math.floor(sec / HOUR_SEC);
  const remAfterHours = sec - hours * HOUR_SEC;
  const minutes = Math.floor(remAfterHours / 60);
  const remSec = remAfterHours - minutes * 60;
  if (minutes === 0 && (remSec < DISPLAY_SNAP_EPS || Math.round(remSec) === 0)) {
    return `${hours} h`;
  }
  if (minutes === 0) {
    return `${hours} h ${Math.round(remSec)} s`;
  }
  if (remSec >= 30) {
    const bumpedMin = minutes + 1;
    if (bumpedMin >= 60) {
      return `${hours + 1} h`;
    }
    return `${hours} h ${bumpedMin} min`;
  }
  return `${hours} h ${minutes} min`;
}

export function formatProjectCount(count: number): string {
  return count === 1 ? "1 project" : `${count} projects`;
}

export function formatAgentCount(count: number): string {
  return count === 1 ? "1 agent" : `${count} agents`;
}

export function formatSignOffCount(count: number): string {
  if (count === 0) return "No sign-offs";
  return count === 1 ? "1 sign-off" : `${count} sign-offs`;
}

export function validateAgentBoardProps(props: AgentBoardProps): void {
  if (!props || typeof props !== "object") {
    throw new TypeError("AgentBoard props must be an object");
  }
  validateSafeText(props.title, "title", false);
  validateSafeText(props.description, "description", false);
  validateSafeText(props.ariaLabel, "ariaLabel", false);
  validateSafeText(props.snapshotLabel, "snapshotLabel", false);
  validateSafeText(props.emptyBoardText, "emptyBoardText", false);
  validateSafeText(props.emptyProjectText, "emptyProjectText", false);
  validateSafeText(props.readOnlyNote, "readOnlyNote", false);

  if (
    props.defaultFilter !== undefined &&
    (typeof props.defaultFilter !== "string" ||
      !VALID_FILTERS.has(props.defaultFilter))
  ) {
    throw new TypeError('defaultFilter must be "all" or "sign-offs"');
  }
  if (
    props.openedSignOffId !== undefined &&
    props.openedSignOffId !== null
  ) {
    validateSafeText(props.openedSignOffId, "openedSignOffId", true);
  }
  if (
    props.defaultOpenedSignOffId !== undefined &&
    props.defaultOpenedSignOffId !== null
  ) {
    validateSafeText(
      props.defaultOpenedSignOffId,
      "defaultOpenedSignOffId",
      true,
    );
  }
  if (!Array.isArray(props.projects)) {
    throw new TypeError("projects must be an array");
  }

  const projectIds = new Set<string>();
  const agentIds = new Set<string>();
  const signOffIds = new Set<string>();

  for (let pIdx = 0; pIdx < props.projects.length; pIdx++) {
    const project = props.projects[pIdx];
    const pPrefix = `projects[${pIdx}]`;
    if (!project || typeof project !== "object") {
      throw new TypeError(`${pPrefix} must be an object`);
    }
    const projectId = validateSafeText(project.id, `${pPrefix}.id`, true)!;
    if (projectIds.has(projectId)) {
      throw new TypeError(`Duplicate project id "${projectId}"`);
    }
    projectIds.add(projectId);
    validateSafeText(project.name, `${pPrefix}.name`, true);
    validateSafeText(project.subtitle, `${pPrefix}.subtitle`, false);

    if (!Array.isArray(project.agents)) {
      throw new TypeError(`${pPrefix}.agents must be an array`);
    }

    for (let aIdx = 0; aIdx < project.agents.length; aIdx++) {
      const agent = project.agents[aIdx];
      const aPrefix = `${pPrefix}.agents[${aIdx}]`;
      if (!agent || typeof agent !== "object") {
        throw new TypeError(`${aPrefix} must be an object`);
      }
      const agentId = validateSafeText(agent.id, `${aPrefix}.id`, true)!;
      if (agentIds.has(agentId)) {
        throw new TypeError(`Duplicate agent id "${agentId}"`);
      }
      agentIds.add(agentId);
      validateSafeText(agent.name, `${aPrefix}.name`, true);
      validateSafeText(agent.role, `${aPrefix}.role`, false);
      if (typeof agent.status !== "string" || !VALID_STATUSES.has(agent.status)) {
        throw new TypeError(`${aPrefix}.status must be a valid AgentStatus`);
      }
      validateSafeText(agent.statusLabel, `${aPrefix}.statusLabel`, false);
      validateSafeText(agent.taskTitle, `${aPrefix}.taskTitle`, false);
      validateSafeText(agent.taskCode, `${aPrefix}.taskCode`, false);
      validateSafeText(agent.meta, `${aPrefix}.meta`, false);

      if (agent.signOffs !== undefined) {
        if (!Array.isArray(agent.signOffs)) {
          throw new TypeError(`${aPrefix}.signOffs must be an array`);
        }
        for (let sIdx = 0; sIdx < agent.signOffs.length; sIdx++) {
          const signOff = agent.signOffs[sIdx];
          const sPrefix = `${aPrefix}.signOffs[${sIdx}]`;
          if (!signOff || typeof signOff !== "object") {
            throw new TypeError(`${sPrefix} must be an object`);
          }
          const signOffId = validateSafeText(
            signOff.id,
            `${sPrefix}.id`,
            true,
          )!;
          if (signOffIds.has(signOffId)) {
            throw new TypeError(`Duplicate signOff id "${signOffId}"`);
          }
          signOffIds.add(signOffId);
          validateSafeText(signOff.title, `${sPrefix}.title`, true);
          validateSafeText(signOff.summary, `${sPrefix}.summary`, true);
          validateSafeText(signOff.code, `${sPrefix}.code`, false);
          validateSafeText(signOff.badgeLabel, `${sPrefix}.badgeLabel`, false);
          validateSafeText(signOff.holdingUp, `${sPrefix}.holdingUp`, false);
          validateNonNegativeSec(signOff.waitingSec, `${sPrefix}.waitingSec`);
          validateSafeText(
            signOff.waitingLabel,
            `${sPrefix}.waitingLabel`,
            false,
          );
          validateSafeText(signOff.detail, `${sPrefix}.detail`, false);
          if (signOff.options !== undefined) {
            if (!Array.isArray(signOff.options)) {
              throw new TypeError(`${sPrefix}.options must be an array`);
            }
            for (let oIdx = 0; oIdx < signOff.options.length; oIdx++) {
              validateSafeText(
                signOff.options[oIdx],
                `${sPrefix}.options[${oIdx}]`,
                true,
              );
            }
          }
        }
      }
    }
  }
}

export function buildAgentBoardModel(props: AgentBoardProps): AgentBoardModel {
  validateAgentBoardProps(props);

  const title =
    validateSafeText(props.title, "title", false) ?? DEFAULT_AGENT_BOARD_TITLE;
  const description = validateSafeText(props.description, "description", false);
  const snapshotLabel = validateSafeText(
    props.snapshotLabel,
    "snapshotLabel",
    false,
  );

  const signOffById = new Map<string, AgentBoardResolvedSignOff>();
  let totalAgentCount = 0;
  let totalSignOffCount = 0;
  let blockedAgentCount = 0;

  const projects: AgentBoardResolvedProject[] = props.projects.map((project) => {
    const projectId = project.id.trim();
    const projectName = project.name.trim();
    const subtitle = validateSafeText(project.subtitle, "subtitle", false);

    let projectSignOffCount = 0;
    let projectBlockedAgents = 0;

    const agents: AgentBoardResolvedAgent[] = project.agents.map((agent) => {
      const agentId = agent.id.trim();
      const agentName = agent.name.trim();
      const agentRole = validateSafeText(agent.role, "role", false);
      const agentTaskCode = validateSafeText(agent.taskCode, "taskCode", false);

      const signOffs: AgentBoardResolvedSignOff[] = (agent.signOffs ?? []).map(
        (signOff) => {
          const waitingText =
            signOff.waitingSec !== undefined
              ? `Waiting ${formatBoardWaitDuration(signOff.waitingSec)}`
              : validateSafeText(signOff.waitingLabel, "waitingLabel", false);
          const resolved: AgentBoardResolvedSignOff = {
            id: signOff.id.trim(),
            title: signOff.title.trim(),
            summary: signOff.summary.trim(),
            code: validateSafeText(signOff.code, "code", false),
            badgeLabel:
              validateSafeText(signOff.badgeLabel, "badgeLabel", false) ??
              DEFAULT_SIGN_OFF_BADGE_TEXT,
            holdingUp: validateSafeText(signOff.holdingUp, "holdingUp", false),
            waitingSec: signOff.waitingSec,
            waitingText,
            options: (signOff.options ?? []).map((opt) => opt.trim()),
            detail: validateSafeText(signOff.detail, "detail", false),
            projectId,
            projectName,
            agentId,
            agentName,
            agentRole,
            agentTaskCode,
          };
          signOffById.set(resolved.id, resolved);
          return resolved;
        },
      );

      const hasSignOff = signOffs.length > 0;
      if (hasSignOff) {
        projectBlockedAgents += 1;
        projectSignOffCount += signOffs.length;
      }

      return {
        id: agentId,
        name: agentName,
        role: agentRole,
        status: agent.status,
        statusLabel:
          validateSafeText(agent.statusLabel, "statusLabel", false) ??
          AGENT_STATUS[agent.status].label,
        taskTitle: validateSafeText(agent.taskTitle, "taskTitle", false),
        taskCode: agentTaskCode,
        meta: validateSafeText(agent.meta, "meta", false),
        signOffs,
        hasSignOff,
      };
    });

    totalAgentCount += agents.length;
    totalSignOffCount += projectSignOffCount;
    blockedAgentCount += projectBlockedAgents;

    return {
      id: projectId,
      name: projectName,
      subtitle,
      agents,
      agentCount: agents.length,
      signOffCount: projectSignOffCount,
      blockedAgentCount: projectBlockedAgents,
    };
  });

  return {
    title,
    description,
    snapshotLabel,
    projects,
    totalProjectCount: projects.length,
    totalAgentCount,
    totalSignOffCount,
    blockedAgentCount,
    signOffById,
    isEmpty: projects.length === 0,
  };
}

function ensureControlInView(el: HTMLElement): void {
  el.scrollIntoView({ block: "nearest", inline: "nearest" });
  const win = el.ownerDocument?.defaultView;
  if (!win) return;
  const rect = el.getBoundingClientRect();
  const margin = 12;
  if (rect.top < margin) {
    win.scrollBy(0, rect.top - margin);
  } else if (rect.bottom > win.innerHeight - margin) {
    win.scrollBy(0, rect.bottom - (win.innerHeight - margin));
  }
}

export function AgentBoard(props: AgentBoardProps) {
  const model = buildAgentBoardModel(props);
  const isControlled = props.openedSignOffId !== undefined;

  const [filter, setFilter] = React.useState<AgentBoardFilter>(
    props.defaultFilter ?? "all",
  );
  const [uncontrolledOpenedId, setUncontrolledOpenedId] = React.useState<
    string | null
  >(props.defaultOpenedSignOffId ?? null);
  const [openSeq, setOpenSeq] = React.useState(0);
  const [liveStatus, setLiveStatus] = React.useState("");

  const panelRef = React.useRef<HTMLElement | null>(null);
  const closeButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const triggerRefs = React.useRef(new Map<string, HTMLButtonElement | null>());
  const focusClosePendingRef = React.useRef(false);
  const restoreFocusTriggerIdRef = React.useRef<string | null>(null);

  const panelHeadingId = React.useId();
  const panelSummaryId = React.useId();
  const panelRegionId = React.useId();

  const rawOpenedId = isControlled
    ? (props.openedSignOffId ?? null)
    : uncontrolledOpenedId;
  const activeSignOff = rawOpenedId
    ? (model.signOffById.get(rawOpenedId) ?? null)
    : null;

  React.useEffect(() => {
    if (
      !isControlled &&
      uncontrolledOpenedId !== null &&
      !model.signOffById.has(uncontrolledOpenedId)
    ) {
      setUncontrolledOpenedId(null);
    }
  }, [isControlled, uncontrolledOpenedId, model.signOffById]);

  React.useEffect(() => {
    if (focusClosePendingRef.current && activeSignOff && closeButtonRef.current) {
      focusClosePendingRef.current = false;
      closeButtonRef.current.focus({ preventScroll: true });
      panelRef.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
      ensureControlInView(closeButtonRef.current);
    }
  }, [activeSignOff, openSeq]);

  React.useEffect(() => {
    const restoreId = restoreFocusTriggerIdRef.current;
    if (!activeSignOff && restoreId) {
      restoreFocusTriggerIdRef.current = null;
      const trigger = triggerRefs.current.get(restoreId);
      if (trigger && trigger.isConnected) {
        trigger.focus({ preventScroll: true });
        ensureControlInView(trigger);
      }
    }
  }, [activeSignOff]);

  const handleActivateSignOff = React.useCallback(
    (signOff: AgentBoardResolvedSignOff) => {
      if (activeSignOff?.id === signOff.id) {
        focusClosePendingRef.current = false;
        restoreFocusTriggerIdRef.current = signOff.id;
        if (!isControlled) {
          setUncontrolledOpenedId(null);
        }
        setLiveStatus(`Closed sign-off: ${signOff.title}.`);
        props.onCloseSignOff?.(signOff);
        return;
      }

      restoreFocusTriggerIdRef.current = null;
      focusClosePendingRef.current = true;
      if (!isControlled) {
        setUncontrolledOpenedId(signOff.id);
      }
      setOpenSeq((seq) => seq + 1);
      setLiveStatus(`Opened sign-off: ${signOff.title}.`);
      props.onOpenSignOff?.(signOff);
    },
    [activeSignOff?.id, isControlled, props.onCloseSignOff, props.onOpenSignOff],
  );

  const handleClosePanel = React.useCallback(() => {
    if (!activeSignOff) return;
    focusClosePendingRef.current = false;
    restoreFocusTriggerIdRef.current = activeSignOff.id;
    if (!isControlled) {
      setUncontrolledOpenedId(null);
    }
    setLiveStatus(`Closed sign-off: ${activeSignOff.title}.`);
    props.onCloseSignOff?.(activeSignOff);
  }, [activeSignOff, isControlled, props.onCloseSignOff]);

  const handlePanelKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLElement>) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        if (event.repeat) return;
        handleClosePanel();
      }
    },
    [handleClosePanel],
  );

  const suppressActivationRepeat = React.useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>) => {
      if (
        event.repeat &&
        (event.key === "Enter" ||
          event.key === " " ||
          event.key === "Spacebar")
      ) {
        event.preventDefault();
      }
    },
    [],
  );

  const visibleProjects = React.useMemo(() => {
    if (filter === "all") return model.projects;
    return model.projects
      .map((project) => ({
        ...project,
        agents: project.agents.filter((agent) => agent.hasSignOff),
      }))
      .filter((project) => project.agents.length > 0);
  }, [filter, model.projects]);

  const gridColumnsClass =
    visibleProjects.length <= 1
      ? "grid-cols-1"
      : visibleProjects.length === 2
        ? "grid-cols-1 md:grid-cols-2"
        : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";

  const emptyBoardText =
    validateSafeText(props.emptyBoardText, "emptyBoardText", false) ??
    DEFAULT_EMPTY_BOARD_TEXT;
  const emptyProjectText =
    validateSafeText(props.emptyProjectText, "emptyProjectText", false) ??
    DEFAULT_EMPTY_PROJECT_TEXT;
  const readOnlyNote =
    validateSafeText(props.readOnlyNote, "readOnlyNote", false) ??
    SIGN_OFF_READ_ONLY_NOTE_TEXT;

  return (
    <AgentPieceCard
      piece="agent-board"
      title={model.title}
      description={model.description}
      ariaLabel={props.ariaLabel ?? model.title}
      className={props.className}
      contentClassName="flex min-w-0 flex-col gap-4 px-4 sm:px-6"
    >
      <div
        data-slot="agent-board-summary"
        className="flex min-w-0 flex-col gap-3 rounded-lg border bg-muted/40 p-3"
      >
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <Badge variant="secondary" data-slot="agent-board-project-count">
            {formatProjectCount(model.totalProjectCount)}
          </Badge>
          <Badge variant="secondary" data-slot="agent-board-agent-count">
            {formatAgentCount(model.totalAgentCount)}
          </Badge>
          <Badge
            variant={model.totalSignOffCount > 0 ? "destructive" : "outline"}
            data-slot="agent-board-signoff-count"
          >
            {model.totalSignOffCount > 0
              ? `${formatSignOffCount(model.totalSignOffCount)} needed`
              : "0 sign-offs needed"}
          </Badge>
        </div>

        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
          <div
            role="group"
            aria-label="Filter agents on board"
            data-slot="agent-board-filters"
            className="flex min-w-0 flex-wrap gap-2"
          >
            <Button
              type="button"
              variant={filter === "all" ? "default" : "outline"}
              data-board-filter="all"
              aria-pressed={filter === "all"}
              onKeyDown={suppressActivationRepeat}
              onClick={() => setFilter("all")}
              className="h-auto min-h-11 min-w-11 whitespace-normal px-3.5 py-2 text-left"
            >
              All agents ({model.totalAgentCount})
            </Button>
            <Button
              type="button"
              variant={filter === "sign-offs" ? "destructive" : "outline"}
              data-board-filter="sign-offs"
              aria-pressed={filter === "sign-offs"}
              onKeyDown={suppressActivationRepeat}
              onClick={() => setFilter("sign-offs")}
              className="h-auto min-h-11 min-w-11 whitespace-normal px-3.5 py-2 text-left"
            >
              Needs sign-off ({model.totalSignOffCount})
            </Button>
          </div>

          {model.snapshotLabel ? (
            <p
              data-slot="agent-board-snapshot"
              className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
            >
              {model.snapshotLabel}
            </p>
          ) : null}
        </div>
      </div>

      <p
        role="status"
        aria-live="polite"
        data-slot="agent-board-live-status"
        className="sr-only"
      >
        {liveStatus}
      </p>

      {activeSignOff ? (
        <section
          ref={panelRef}
          id={panelRegionId}
          role="region"
          aria-labelledby={panelHeadingId}
          aria-describedby={panelSummaryId}
          data-slot="agent-board-signoff-panel"
          data-signoff-id={activeSignOff.id}
          onKeyDown={handlePanelKeyDown}
          className="min-w-0"
        >
          <Card className="min-w-0 gap-3 border-2 border-destructive/60 bg-destructive/[0.04] py-4 shadow-sm">
            <CardHeader className="min-w-0 grid-cols-1 gap-2 px-4 sm:px-5">
              <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
                <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                  <Badge
                    variant="destructive"
                    data-slot="signoff-panel-badge"
                  >
                    {SIGN_OFF_PANEL_BADGE_TEXT}
                  </Badge>
                  {activeSignOff.code ? (
                    <Badge
                      variant="outline"
                      data-slot="signoff-panel-code"
                    >
                      {activeSignOff.code}
                    </Badge>
                  ) : null}
                  {activeSignOff.waitingText ? (
                    <Badge
                      variant="secondary"
                      data-slot="signoff-panel-waiting"
                    >
                      {activeSignOff.waitingText}
                    </Badge>
                  ) : null}
                </div>

                <Button
                  ref={closeButtonRef}
                  type="button"
                  variant="outline"
                  data-signoff-close=""
                  onKeyDown={suppressActivationRepeat}
                  onClick={handleClosePanel}
                  className="h-auto min-h-11 min-w-11 shrink-0 whitespace-normal px-3.5 py-2"
                >
                  {DEFAULT_CLOSE_SIGN_OFF_LABEL}
                </Button>
              </div>

              <CardTitle
                id={panelHeadingId}
                data-slot="signoff-panel-title"
                className="min-w-0 [overflow-wrap:anywhere] text-base leading-snug text-foreground"
              >
                {activeSignOff.title}
              </CardTitle>

              <CardDescription
                data-slot="signoff-panel-origin"
                className="min-w-0 [overflow-wrap:anywhere] text-xs text-foreground/80"
              >
                Project: {activeSignOff.projectName} · Agent:{" "}
                {activeSignOff.agentName}
                {activeSignOff.agentRole ? ` (${activeSignOff.agentRole})` : ""}
                {activeSignOff.agentTaskCode
                  ? ` · ${activeSignOff.agentTaskCode}`
                  : ""}
              </CardDescription>
            </CardHeader>

            <CardContent className="flex min-w-0 flex-col gap-3 px-4 sm:px-5">
              <p
                id={panelSummaryId}
                data-slot="signoff-panel-summary"
                className="m-0 min-w-0 [overflow-wrap:anywhere] text-sm leading-relaxed text-foreground"
              >
                {activeSignOff.summary}
              </p>

              {activeSignOff.holdingUp ? (
                <div
                  data-slot="signoff-panel-holding-up"
                  className="min-w-0 rounded-md border border-destructive/30 bg-background px-3 py-2 text-xs text-foreground"
                >
                  <span className="font-semibold">Holding up: </span>
                  <span className="[overflow-wrap:anywhere]">
                    {activeSignOff.holdingUp}
                  </span>
                </div>
              ) : null}

              {activeSignOff.options.length > 0 ? (
                <div
                  data-slot="signoff-panel-options"
                  className="flex min-w-0 flex-col gap-1.5"
                >
                  <p className="m-0 text-xs font-semibold text-foreground">
                    Choices awaiting sign-off
                  </p>
                  <ol className="m-0 flex min-w-0 flex-col gap-1.5 pl-5 text-sm text-foreground">
                    {activeSignOff.options.map((option, idx) => (
                      <li
                        key={`${activeSignOff.id}-opt-${idx}`}
                        className="min-w-0 [overflow-wrap:anywhere]"
                      >
                        {option}
                      </li>
                    ))}
                  </ol>
                </div>
              ) : null}

              {activeSignOff.detail ? (
                <p
                  data-slot="signoff-panel-detail"
                  className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
                >
                  {activeSignOff.detail}
                </p>
              ) : null}

              <p
                data-slot="signoff-panel-readonly-note"
                className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
              >
                {readOnlyNote}
              </p>
            </CardContent>
          </Card>
        </section>
      ) : null}

      {model.isEmpty ? (
        <div
          data-slot="agent-board-empty"
          className="min-w-0 rounded-lg border border-dashed bg-muted/30 p-4 text-sm text-muted-foreground"
        >
          {emptyBoardText}
        </div>
      ) : visibleProjects.length === 0 ? (
        <div
          data-slot="agent-board-filter-empty"
          className="min-w-0 rounded-lg border border-dashed bg-muted/30 p-4 text-sm text-muted-foreground"
        >
          {DEFAULT_NO_SIGN_OFFS_FILTER_TEXT}
        </div>
      ) : (
        <div
          data-slot="agent-board-columns"
          className={cn("grid min-w-0 gap-3", gridColumnsClass)}
        >
          {visibleProjects.map((project) => (
            <section
              key={project.id}
              data-slot="agent-board-project"
              data-project-id={project.id}
              aria-label={project.name}
              className="flex min-w-0 flex-col gap-3 rounded-xl border bg-muted/25 p-3"
            >
              <header
                data-slot="agent-board-project-header"
                className="flex min-w-0 flex-col gap-1.5 border-b pb-2.5"
              >
                <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
                  <h2 className="m-0 min-w-0 [overflow-wrap:anywhere] text-sm font-semibold leading-snug text-foreground">
                    {project.name}
                  </h2>
                  <Badge
                    variant={project.signOffCount > 0 ? "destructive" : "secondary"}
                    size="compact"
                    data-slot="project-signoff-badge"
                  >
                    {formatSignOffCount(project.signOffCount)}
                  </Badge>
                </div>

                {project.subtitle ? (
                  <p className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground">
                    {project.subtitle}
                  </p>
                ) : null}

                <p className="m-0 text-xs text-muted-foreground">
                  {formatAgentCount(project.agentCount)}
                  {project.blockedAgentCount > 0
                    ? ` · ${project.blockedAgentCount} waiting on sign-off`
                    : " · no sign-off holds"}
                </p>
              </header>

              {project.agents.length === 0 ? (
                <p
                  data-slot="agent-board-project-empty"
                  className="m-0 min-w-0 rounded-lg border border-dashed bg-background px-3 py-2.5 text-xs text-muted-foreground"
                >
                  {emptyProjectText}
                </p>
              ) : (
                <ul
                  data-slot="agent-board-agent-list"
                  className="m-0 flex min-w-0 list-none flex-col gap-2.5 p-0"
                >
                  {project.agents.map((agent) => (
                    <li
                      key={agent.id}
                      data-slot="agent-board-agent"
                      data-agent-id={agent.id}
                      data-has-signoff={agent.hasSignOff ? "true" : "false"}
                      className={cn(
                        "flex min-w-0 flex-col gap-2 rounded-lg border bg-card p-3 shadow-2xs",
                        agent.hasSignOff
                          ? "border-destructive/50 bg-destructive/[0.03]"
                          : "border-border",
                      )}
                    >
                      <div className="flex min-w-0 flex-wrap items-start justify-between gap-x-2 gap-y-1.5">
                        <div className="min-w-[min(100%,10rem)] max-w-full flex-1">
                          <p
                            data-slot="agent-board-agent-name"
                            className="m-0 min-w-0 [overflow-wrap:anywhere] text-sm font-semibold leading-snug text-foreground"
                          >
                            {agent.name}
                          </p>
                          {agent.role || agent.taskCode ? (
                            <p
                              data-slot="agent-board-agent-role"
                              className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
                            >
                              {[agent.role, agent.taskCode]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                          ) : null}
                        </div>

                        <div
                          data-slot="agent-board-agent-badges"
                          className="flex min-w-0 max-w-full flex-wrap items-center gap-1"
                        >
                          <AgentStatusBadge
                            status={agent.status}
                            label={agent.statusLabel}
                            slot="agent-board-agent-status"
                          />
                          {agent.hasSignOff ? (
                            <Badge
                              variant="destructive"
                              size="compact"
                              data-slot="agent-signoff-flag"
                            >
                              {agent.signOffs.length === 1
                                ? DEFAULT_SIGN_OFF_BADGE_TEXT
                                : `${agent.signOffs.length} sign-offs`}
                            </Badge>
                          ) : null}
                        </div>
                      </div>

                      {agent.taskTitle ? (
                        <p
                          data-slot="agent-board-agent-task"
                          className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs leading-relaxed text-foreground/90"
                        >
                          {agent.taskTitle}
                        </p>
                      ) : null}

                      {agent.meta ? (
                        <p
                          data-slot="agent-board-agent-meta"
                          className="m-0 min-w-0 [overflow-wrap:anywhere] text-[11px] text-muted-foreground"
                        >
                          {agent.meta}
                        </p>
                      ) : null}

                      {agent.signOffs.length > 0 ? (
                        <div
                          data-slot="agent-board-signoff-list"
                          className="flex min-w-0 flex-col gap-2 pt-0.5"
                        >
                          {agent.signOffs.map((signOff) => {
                            const isOpen = activeSignOff?.id === signOff.id;
                            const labelPrefix = signOff.code
                              ? `${signOff.badgeLabel} ${signOff.code}`
                              : signOff.badgeLabel;
                            const accessibleLabel = `${
                              isOpen ? "Close" : "Open"
                            } ${labelPrefix}: ${signOff.title} (${agent.name} in ${project.name})`;
                            return (
                              <Button
                                key={signOff.id}
                                ref={(el) => {
                                  if (el) {
                                    triggerRefs.current.set(signOff.id, el);
                                  } else {
                                    triggerRefs.current.delete(signOff.id);
                                  }
                                }}
                                type="button"
                                variant="destructive"
                                data-signoff-trigger={signOff.id}
                                data-opened={isOpen ? "true" : "false"}
                                aria-expanded={isOpen}
                                aria-controls={
                                  isOpen ? panelRegionId : undefined
                                }
                                aria-label={accessibleLabel}
                                onKeyDown={suppressActivationRepeat}
                                onClick={() => handleActivateSignOff(signOff)}
                                className={cn(
                                  "h-auto min-h-11 w-full flex-col items-start justify-start gap-1 px-3 py-2.5 text-left whitespace-normal [overflow-wrap:anywhere]",
                                  isOpen &&
                                    "ring-2 ring-ring ring-offset-2 ring-offset-background",
                                )}
                              >
                                <span className="flex w-full min-w-0 flex-wrap items-center justify-between gap-1 text-[11px] font-semibold uppercase tracking-wide text-white/95">
                                  <span className="min-w-0 [overflow-wrap:anywhere]">
                                    {labelPrefix}
                                    {signOff.waitingText
                                      ? ` · ${signOff.waitingText}`
                                      : ""}
                                  </span>
                                  <span className="shrink-0 underline underline-offset-2">
                                    {isOpen
                                      ? "Viewing · Close"
                                      : DEFAULT_OPEN_SIGN_OFF_LABEL}
                                  </span>
                                </span>
                                <span className="min-w-0 text-xs font-medium leading-snug text-white [overflow-wrap:anywhere]">
                                  {signOff.title}
                                </span>
                              </Button>
                            );
                          })}
                        </div>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      )}
    </AgentPieceCard>
  );
}
