import * as React from "react";
import { cn } from "cn";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../shadcn/ui/collapsible.tsx";
import {
  AgentChevron,
  AgentPieceCard,
  AgentStatusBadge,
  Badge,
  type AgentStatus,
} from "../agent-shared/index.tsx";

export const UNPAIRED_REPLIES_TEXT = "Replies are not paired with calls.";
export const NO_ARGUMENTS_TEXT = "No cleaned arguments recorded.";

export type AgentSequenceOutcome =
  | "succeeded"
  | "failed"
  | "running"
  | "blocked"
  | "stopped";

export interface AgentSequenceArgument {
  name: string;
  value: string;
}

export interface AgentSequenceCall {
  id: string;
  actor?: string;
  tool: string;
  at: string;
  outcome: AgentSequenceOutcome;
  outcomeLabel?: string;
  duration?: string;
  cleanedArguments?: readonly AgentSequenceArgument[];
}

export interface AgentSequenceSummary {
  total: number;
  succeeded: number;
  failed: number;
  running: number;
  blocked: number;
  stopped: number;
}

export interface AgentSequenceProps {
  title?: string;
  description?: string;
  ariaLabel?: string;
  actor?: string;
  calls: readonly AgentSequenceCall[];
  selectedId?: string | null;
  defaultSelectedId?: string | null;
  onSelect?: (call: AgentSequenceCall | null) => void;
  className?: string;
}

const OUTCOME_META: Record<
  AgentSequenceOutcome,
  { label: string; status: AgentStatus }
> = {
  succeeded: { label: "Succeeded", status: "done" },
  failed: { label: "Failed", status: "failed" },
  running: { label: "Running", status: "running" },
  blocked: { label: "Blocked", status: "blocked" },
  stopped: { label: "Stopped", status: "stopped" },
};

const VALID_OUTCOMES = new Set<string>(Object.keys(OUTCOME_META));

const ALLOWED_PROP_KEYS = new Set<string>([
  "title",
  "description",
  "ariaLabel",
  "actor",
  "calls",
  "selectedId",
  "defaultSelectedId",
  "onSelect",
  "className",
]);

const ALLOWED_CALL_KEYS = new Set<string>([
  "id",
  "actor",
  "tool",
  "at",
  "outcome",
  "outcomeLabel",
  "duration",
  "cleanedArguments",
]);

const ALLOWED_ARG_KEYS = new Set<string>(["name", "value"]);

const UNSAFE_CONTROL_RE =
  /[\u0000-\u001F\u007F-\u009F\u061C\u200E\u200F\u2028-\u202E\u2066-\u2069]/;

const FORCED_COLORS_FOCUS_CLASS =
  "forced-colors:focus-visible:[outline:2px_solid_Highlight] forced-colors:focus-visible:outline-offset-2 forced-colors:focus-visible:transition-none";

function normalizeOptionalText(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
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

export function getSequenceOutcomeLabel(outcome: AgentSequenceOutcome): string {
  return OUTCOME_META[outcome].label;
}

export function formatSequenceOutcomeLine(
  call: Pick<AgentSequenceCall, "outcome" | "outcomeLabel" | "duration">,
): string {
  const label =
    normalizeOptionalText(call.outcomeLabel) ?? OUTCOME_META[call.outcome].label;
  const duration = normalizeOptionalText(call.duration);
  return duration ? `${label} · ${duration}` : label;
}

export function summarizeSequenceCalls(
  calls: readonly Pick<AgentSequenceCall, "outcome">[],
): AgentSequenceSummary {
  const counts: AgentSequenceSummary = {
    total: calls.length,
    succeeded: 0,
    failed: 0,
    running: 0,
    blocked: 0,
    stopped: 0,
  };
  for (const call of calls) {
    counts[call.outcome] += 1;
  }
  return counts;
}

export function formatSequenceSummary(
  calls: readonly Pick<AgentSequenceCall, "outcome">[],
): string {
  const summary = summarizeSequenceCalls(calls);
  const parts = [
    `${summary.total} ${summary.total === 1 ? "call" : "calls"}`,
  ];
  if (summary.succeeded > 0) parts.push(`${summary.succeeded} succeeded`);
  if (summary.running > 0) parts.push(`${summary.running} running`);
  if (summary.failed > 0) parts.push(`${summary.failed} failed`);
  if (summary.blocked > 0) parts.push(`${summary.blocked} blocked`);
  if (summary.stopped > 0) parts.push(`${summary.stopped} stopped`);
  return parts.join(" · ");
}

export function validateAgentSequenceProps(props: AgentSequenceProps): void {
  if (!props || typeof props !== "object" || Array.isArray(props)) {
    throw new TypeError("AgentSequence requires a props object");
  }
  for (const key of Object.keys(props)) {
    if (!ALLOWED_PROP_KEYS.has(key)) {
      throw new TypeError(
        `AgentSequence does not accept unsupported field "${key}"`,
      );
    }
  }
  if (props.title !== undefined) {
    assertDisplaySafeText(props.title, "AgentSequence title", false);
  }
  if (props.description !== undefined) {
    assertDisplaySafeText(
      props.description,
      "AgentSequence description",
      false,
    );
  }
  if (props.ariaLabel !== undefined) {
    assertDisplaySafeText(props.ariaLabel, "AgentSequence ariaLabel", false);
  }
  if (props.actor !== undefined) {
    assertDisplaySafeText(props.actor, "AgentSequence actor", false);
  }
  if (!Array.isArray(props.calls) || props.calls.length === 0) {
    throw new TypeError("AgentSequence requires a non-empty calls array");
  }

  const defaultActor = normalizeOptionalText(props.actor);
  const seenIds = new Set<string>();
  for (const call of props.calls) {
    if (!call || typeof call !== "object" || Array.isArray(call)) {
      throw new TypeError("Each AgentSequence call must be an object");
    }
    for (const key of Object.keys(call)) {
      if (!ALLOWED_CALL_KEYS.has(key)) {
        throw new TypeError(
          `AgentSequence call does not accept unsupported field "${key}"`,
        );
      }
    }
    assertDisplaySafeText(call.id, "AgentSequence call.id", true);
    const trimmedId = call.id.trim();
    if (seenIds.has(trimmedId)) {
      throw new TypeError(`Duplicate AgentSequence call id "${trimmedId}"`);
    }
    seenIds.add(trimmedId);

    if (call.actor !== undefined) {
      assertDisplaySafeText(
        call.actor,
        `AgentSequence call "${trimmedId}" actor`,
        false,
      );
    }
    const resolvedActor = normalizeOptionalText(call.actor) ?? defaultActor;
    if (!resolvedActor) {
      throw new TypeError(
        `AgentSequence call "${trimmedId}" requires an actor label`,
      );
    }

    assertDisplaySafeText(
      call.tool,
      `AgentSequence call "${trimmedId}" tool`,
      true,
    );
    assertDisplaySafeText(
      call.at,
      `AgentSequence call "${trimmedId}" at`,
      true,
    );

    if (typeof call.outcome !== "string" || !VALID_OUTCOMES.has(call.outcome)) {
      throw new TypeError(
        `AgentSequence call "${trimmedId}" has invalid outcome "${String(call.outcome)}"`,
      );
    }
    if (call.outcomeLabel !== undefined) {
      assertDisplaySafeText(
        call.outcomeLabel,
        `AgentSequence call "${trimmedId}" outcomeLabel`,
        false,
      );
    }
    if (call.duration !== undefined) {
      assertDisplaySafeText(
        call.duration,
        `AgentSequence call "${trimmedId}" duration`,
        false,
      );
    }
    if (call.cleanedArguments !== undefined) {
      if (!Array.isArray(call.cleanedArguments)) {
        throw new TypeError(
          `AgentSequence call "${trimmedId}" cleanedArguments must be an array`,
        );
      }
      for (const arg of call.cleanedArguments) {
        if (!arg || typeof arg !== "object" || Array.isArray(arg)) {
          throw new TypeError(
            `Each cleaned argument in call "${trimmedId}" must be an object`,
          );
        }
        for (const key of Object.keys(arg)) {
          if (!ALLOWED_ARG_KEYS.has(key)) {
            throw new TypeError(
              `Cleaned argument in call "${trimmedId}" does not accept field "${key}"`,
            );
          }
        }
        assertDisplaySafeText(
          arg.name,
          `AgentSequence call "${trimmedId}" argument name`,
          true,
        );
        assertDisplaySafeText(
          arg.value,
          `AgentSequence call "${trimmedId}" argument "${arg.name.trim()}" value`,
          false,
        );
      }
    }
  }
}

export function AgentSequence(props: AgentSequenceProps) {
  const {
    title = "Agent sequence",
    description,
    ariaLabel,
    actor,
    calls,
    selectedId,
    defaultSelectedId = null,
    onSelect,
    className,
  } = props;

  const isControlled = selectedId !== undefined;
  const [uncontrolledId, setUncontrolledId] = React.useState<string | null>(
    defaultSelectedId,
  );
  const activeSelectedId = isControlled ? selectedId : uncontrolledId;

  const initialFocusIndex = Math.max(
    0,
    Array.isArray(calls)
      ? calls.findIndex((entry) => entry?.id === activeSelectedId)
      : 0,
  );
  const [focusedIndex, setFocusedIndex] =
    React.useState<number>(initialFocusIndex);
  const stepRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const instanceId = React.useId();

  validateAgentSequenceProps(props);

  stepRefs.current.length = calls.length;
  const clampedFocusIndex =
    calls.length > 0 ? Math.min(focusedIndex, calls.length - 1) : 0;

  const defaultActor = normalizeOptionalText(actor);
  const normalizedTitle = normalizeOptionalText(title);
  const normalizedDescription = normalizeOptionalText(description);
  const cardAriaLabel =
    normalizeOptionalText(ariaLabel) ?? normalizedTitle ?? "Agent sequence";
  const summaryText = formatSequenceSummary(calls);

  const commitOpenChange = (call: AgentSequenceCall, nextOpen: boolean) => {
    const nextId = nextOpen
      ? call.id
      : activeSelectedId === call.id
        ? null
        : activeSelectedId;
    if (!isControlled) {
      setUncontrolledId(nextId);
    }
    if (nextId !== activeSelectedId) {
      const nextCall = nextId
        ? calls.find((entry) => entry.id === nextId) ?? null
        : null;
      onSelect?.(nextCall);
    }
  };

  const closeAndFocusTrigger = (call: AgentSequenceCall, index: number) => {
    setFocusedIndex(index);
    stepRefs.current[index]?.focus();
    commitOpenChange(call, false);
  };

  const handleTriggerKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowDown") {
      nextIndex = Math.min(index + 1, calls.length - 1);
    } else if (event.key === "ArrowUp") {
      nextIndex = Math.max(index - 1, 0);
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = calls.length - 1;
    }
    if (nextIndex === null) return;
    event.preventDefault();
    setFocusedIndex(nextIndex);
    stepRefs.current[nextIndex]?.focus();
  };

  const handleStepKeyDown = (
    event: React.KeyboardEvent<HTMLElement>,
    call: AgentSequenceCall,
    index: number,
    isOpen: boolean,
  ) => {
    if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      event.stopPropagation();
      closeAndFocusTrigger(call, index);
    }
  };

  return (
    <AgentPieceCard
      piece="agent-sequence"
      title={normalizedTitle}
      description={normalizedDescription}
      ariaLabel={cardAriaLabel}
      className={className}
      contentClassName="flex min-w-0 flex-col gap-3 px-4 sm:px-6"
    >
      <div
        data-slot="agent-sequence"
        className="flex min-w-0 flex-col gap-3"
      >
        <div
          data-slot="sequence-toolbar"
          className="flex min-w-0 flex-wrap items-center justify-between gap-2"
        >
          <Badge variant="secondary" data-slot="sequence-summary">
            {summaryText}
          </Badge>
          <span
            data-slot="sequence-reply-note"
            className="min-w-0 max-w-full [overflow-wrap:anywhere] text-xs text-muted-foreground"
          >
            {UNPAIRED_REPLIES_TEXT}
          </span>
        </div>

        <ol
          aria-label="Ordered tool calls"
          data-slot="sequence-steps"
          className="m-0 flex min-w-0 list-none flex-col p-0"
        >
          {calls.map((call, index) => {
            const stepNumber = index + 1;
            const isLast = index === calls.length - 1;
            const isOpen = activeSelectedId === call.id;
            const isFocused = index === clampedFocusIndex;
            const isFailed = call.outcome === "failed";
            const actorLabel =
              normalizeOptionalText(call.actor) ?? defaultActor ?? "";
            const outcomeMeta = OUTCOME_META[call.outcome];
            const outcomeText =
              normalizeOptionalText(call.outcomeLabel) ?? outcomeMeta.label;
            const outcomeLine = formatSequenceOutcomeLine(call);
            const triggerId = `${instanceId}-sequence-step-${index}`;
            const cleanedArgs = call.cleanedArguments ?? [];

            return (
              <li
                key={call.id}
                data-slot="sequence-step"
                data-step-index={stepNumber}
                data-call-id={call.id}
                data-outcome={call.outcome}
                className="flex min-w-0 items-stretch gap-2.5"
              >
                <div
                  aria-hidden="true"
                  data-slot="sequence-rail"
                  className="flex w-6 shrink-0 flex-col items-center pt-2.5"
                >
                  <span
                    data-slot="sequence-node"
                    className={cn(
                      "flex size-6 shrink-0 items-center justify-center rounded-full border font-mono text-xs font-semibold tabular-nums",
                      isFailed
                        ? "border-destructive bg-destructive text-white"
                        : isOpen
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-secondary text-secondary-foreground",
                    )}
                  >
                    {stepNumber}
                  </span>
                  {!isLast ? (
                    <span
                      data-slot="sequence-connector"
                      className={cn(
                        "my-1 min-h-3 w-0.5 flex-1",
                        isFailed ? "bg-destructive/50" : "bg-border",
                      )}
                    />
                  ) : null}
                </div>

                <div className={cn("min-w-0 flex-1", !isLast && "pb-2.5")}>
                  <Collapsible
                    open={isOpen}
                    onOpenChange={(nextOpen) => {
                      setFocusedIndex(index);
                      commitOpenChange(call, nextOpen);
                    }}
                  >
                    <div
                      data-slot="sequence-call"
                      data-call-id={call.id}
                      data-outcome={call.outcome}
                      onKeyDown={(event) =>
                        handleStepKeyDown(event, call, index, isOpen)
                      }
                      className={cn(
                        "min-w-0 rounded-lg border bg-card",
                        isFailed
                          ? "border-destructive/40 border-l-[3px] border-l-destructive bg-destructive/5"
                          : "border-border border-l-[3px] border-l-secondary-foreground/40",
                      )}
                    >
                      <CollapsibleTrigger asChild>
                        <Button
                          ref={(el) => {
                            stepRefs.current[index] = el;
                          }}
                          id={triggerId}
                          type="button"
                          variant="ghost"
                          tabIndex={isFocused ? 0 : -1}
                          data-sequence-step={String(stepNumber)}
                          data-call-id={call.id}
                          data-outcome={call.outcome}
                          data-selected={isOpen ? "true" : "false"}
                          onFocus={() => setFocusedIndex(index)}
                          onKeyDown={(event) =>
                            handleTriggerKeyDown(event, index)
                          }
                          className={cn(
                            "h-auto! min-h-11 w-full min-w-0 max-w-full shrink scroll-my-3 cursor-pointer flex-wrap items-center justify-between! gap-x-3 gap-y-1.5 px-3! py-2.5! text-left whitespace-normal! [overflow-wrap:anywhere]",
                            FORCED_COLORS_FOCUS_CLASS,
                            isOpen
                              ? "rounded-t-lg rounded-b-none"
                              : "rounded-lg",
                            isOpen &&
                              (isFailed ? "bg-accent/50" : "bg-secondary/40"),
                          )}
                        >
                          <span className="flex min-w-0 max-w-full flex-wrap items-center gap-x-1.5 gap-y-1">
                            <Badge
                              variant="outline"
                              size="compact"
                              data-slot="sequence-actor"
                            >
                              {actorLabel}
                            </Badge>
                            <span
                              aria-hidden="true"
                              className="text-xs font-medium text-muted-foreground"
                            >
                              →
                            </span>
                            <span
                              data-slot="sequence-tool"
                              className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-sm font-semibold text-foreground"
                            >
                              {call.tool.trim()}
                            </span>
                          </span>

                          <span className="flex min-w-0 max-w-full flex-wrap items-center gap-x-2 gap-y-1">
                            <span
                              data-slot="sequence-time"
                              className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-xs tabular-nums text-muted-foreground"
                            >
                              {call.at.trim()}
                            </span>
                            <AgentStatusBadge
                              status={outcomeMeta.status}
                              label={outcomeText}
                              slot="sequence-outcome"
                              size="compact"
                            />
                            <AgentChevron open={isOpen} />
                          </span>
                        </Button>
                      </CollapsibleTrigger>

                      <CollapsibleContent>
                        <div
                          role="region"
                          aria-labelledby={triggerId}
                          data-slot="sequence-detail"
                          data-call-id={call.id}
                          className="min-w-0 scroll-my-3 space-y-2.5 rounded-b-lg border-t border-border/80 bg-card px-3 py-3 text-sm sm:px-3.5"
                        >
                          <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                            <p
                              data-slot="sequence-detail-outcome"
                              className={cn(
                                "m-0 min-w-0 [overflow-wrap:anywhere] text-sm font-semibold tabular-nums",
                                isFailed
                                  ? "text-destructive"
                                  : "text-foreground",
                              )}
                            >
                              {outcomeLine}
                            </p>
                            <Button
                              type="button"
                              variant="outline"
                              data-sequence-detail-close=""
                              onClick={() => closeAndFocusTrigger(call, index)}
                              className={cn(
                                "h-auto! min-h-11 min-w-11 shrink cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]",
                                FORCED_COLORS_FOCUS_CLASS,
                              )}
                            >
                              Close
                            </Button>
                          </div>

                          {cleanedArgs.length > 0 ? (
                            <div className="min-w-0 space-y-1.5">
                              <p
                                data-slot="sequence-detail-args-heading"
                                className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs font-medium text-muted-foreground"
                              >
                                Cleaned arguments
                              </p>
                              <dl
                                data-slot="sequence-detail-args"
                                className="m-0 grid min-w-0 grid-cols-1 gap-x-4 gap-y-1.5 rounded-md border bg-muted/30 px-3 py-2 sm:grid-cols-[minmax(6rem,auto)_1fr]"
                              >
                                {cleanedArgs.map((arg, argIdx) => (
                                  <React.Fragment key={`${arg.name}-${argIdx}`}>
                                    <dt
                                      data-slot="sequence-arg-name"
                                      className="min-w-0 [overflow-wrap:anywhere] font-mono text-xs font-medium text-muted-foreground"
                                    >
                                      {arg.name.trim()}
                                    </dt>
                                    <dd
                                      data-slot="sequence-arg-value"
                                      className="m-0 min-w-0 [overflow-wrap:anywhere] font-mono text-xs text-foreground"
                                    >
                                      {arg.value}
                                    </dd>
                                  </React.Fragment>
                                ))}
                              </dl>
                            </div>
                          ) : (
                            <p
                              data-slot="sequence-detail-args-empty"
                              className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
                            >
                              {NO_ARGUMENTS_TEXT}
                            </p>
                          )}

                          <p
                            data-slot="sequence-detail-reply-note"
                            className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
                          >
                            {UNPAIRED_REPLIES_TEXT}
                          </p>
                        </div>
                      </CollapsibleContent>
                    </div>
                  </Collapsible>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </AgentPieceCard>
  );
}
