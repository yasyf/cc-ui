import * as React from "react";
import { AgentIsland } from "../../pieces/agent-island/index.tsx";
import { Badge } from "../../pieces/agent-shared/index.tsx";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  DEFAULT_T14_ISLAND_READING_ID,
  PRACTICE_BANNER_TEXT,
  T14_ISLAND_AGENT,
  T14_ISLAND_READINGS,
  T14_ISLAND_READING_LIST,
  T14_ISLAND_RUN_ID,
  T14_ISLAND_STARTED_AT_SEC,
  T14_ISLAND_TASK_ID,
  T14_ISLAND_TITLE,
  type T14IslandPracticeState,
  type T14IslandReadingId,
} from "./data.ts";

export interface T14AgentIslandAppProps {
  initialReadingId?: T14IslandReadingId;
}

type FeedbackLocation = "reading" | "action" | "reset";

interface PracticeFeedback {
  location: FeedbackLocation;
  text: string;
}

type FocusTarget = "pause-resume" | "stop-undo" | "reset";

interface PendingFocus {
  target: FocusTarget;
  seq: number;
}

type RevealRequest =
  | { kind: "action" }
  | { kind: "reading"; readingId: T14IslandReadingId; withFeedback: boolean };

type PendingReveal = RevealRequest & { seq: number };

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" && typeof window.document !== "undefined"
    ? React.useLayoutEffect
    : React.useEffect;

function getActiveElement(node: Element | null): Element | null {
  if (!node) return null;
  const root = node.getRootNode();
  if ("activeElement" in root) {
    return (root as Document | ShadowRoot).activeElement;
  }
  return typeof document !== "undefined" ? document.activeElement : null;
}

const REVEAL_PADDING_PX = 12;

function revealElementsInView(
  elements: readonly (HTMLElement | null | undefined)[],
): void {
  let win: Window | null = null;
  let vh = 0;
  let top = Number.POSITIVE_INFINITY;
  let bottom = Number.NEGATIVE_INFINITY;

  for (const el of elements) {
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    if (rect.height <= 0) continue;
    if (!win) {
      const doc = el.ownerDocument;
      win = doc.defaultView;
      if (!win || typeof win.scrollTo !== "function") return;
      vh = doc.documentElement?.clientHeight || win.innerHeight;
      if (vh <= 0) return;
    }
    if (rect.top < top) top = rect.top;
    if (rect.bottom > bottom) bottom = rect.bottom;
  }

  if (!win || !Number.isFinite(top) || !Number.isFinite(bottom)) return;
  if (top >= 0 && bottom <= vh) return;

  const span = bottom - top;
  const pad =
    span <= vh
      ? Math.min(REVEAL_PADDING_PX, Math.max(0, Math.floor((vh - span) / 2)))
      : REVEAL_PADDING_PX;

  let delta = 0;
  if (span > vh || top < 0) {
    delta = Math.floor(top - pad);
  } else if (bottom > vh) {
    delta = Math.ceil(bottom + pad - vh);
  }

  const nextTop = Math.max(0, win.scrollY + delta);
  if (Math.abs(nextTop - win.scrollY) < 1) return;
  win.scrollTo({ top: nextTop, left: win.scrollX, behavior: "instant" });
}

function ignoreRepeatedActivation(
  event: React.KeyboardEvent<HTMLButtonElement>,
): void {
  if (
    event.repeat &&
    (event.key === "Enter" || event.key === " " || event.key === "Spacebar")
  ) {
    event.preventDefault();
  }
}

const ACTION_BUTTON_CLASS =
  "h-auto! min-h-11 min-w-11 shrink! scroll-my-3 cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]";

const READING_BUTTON_CLASS = `${ACTION_BUTTON_CLASS} forced-colors:aria-pressed:underline forced-colors:aria-pressed:decoration-2 forced-colors:aria-pressed:underline-offset-4`;

export function T14AgentIslandApp({
  initialReadingId = DEFAULT_T14_ISLAND_READING_ID,
}: T14AgentIslandAppProps) {
  const [readingId, setReadingId] =
    React.useState<T14IslandReadingId>(initialReadingId);
  const [practiceState, setPracticeState] =
    React.useState<T14IslandPracticeState>("running");
  const [islandKey, setIslandKey] = React.useState(0);
  const [feedback, setFeedback] = React.useState<PracticeFeedback | null>(null);
  const [pendingFocus, setPendingFocus] = React.useState<PendingFocus | null>(
    null,
  );
  const [pendingReveal, setPendingReveal] =
    React.useState<PendingReveal | null>(null);

  const readingLineRef = React.useRef<HTMLParagraphElement | null>(null);
  const readingButtonRefs = React.useRef<
    Partial<Record<T14IslandReadingId, HTMLButtonElement | null>>
  >({});
  const readingFeedbackRef = React.useRef<HTMLParagraphElement | null>(null);
  const controlsWrapRef = React.useRef<HTMLDivElement | null>(null);
  const pauseButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const stopButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const resetButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const focusSeqRef = React.useRef(0);
  const revealSeqRef = React.useRef(0);

  const reading = T14_ISLAND_READINGS[readingId];

  const queueFocusRecovery = React.useCallback(
    (target: FocusTarget, buttonEl: HTMLButtonElement | null) => {
      if (!buttonEl || getActiveElement(buttonEl) !== buttonEl) return;
      focusSeqRef.current += 1;
      setPendingFocus({ target, seq: focusSeqRef.current });
    },
    [],
  );

  const queueReveal = React.useCallback((target: RevealRequest) => {
    revealSeqRef.current += 1;
    setPendingReveal({ ...target, seq: revealSeqRef.current });
  }, []);

  useIsomorphicLayoutEffect(() => {
    if (!pendingFocus) return;
    const targetEl =
      pendingFocus.target === "pause-resume"
        ? pauseButtonRef.current
        : pendingFocus.target === "stop-undo"
          ? stopButtonRef.current
          : resetButtonRef.current;
    if (targetEl && getActiveElement(targetEl) !== targetEl) {
      targetEl.focus({ preventScroll: true });
    }
  }, [pendingFocus]);

  useIsomorphicLayoutEffect(() => {
    if (!pendingReveal) return;
    if (pendingReveal.kind === "action") {
      revealElementsInView([controlsWrapRef.current]);
      return;
    }
    revealElementsInView([
      readingLineRef.current,
      readingButtonRefs.current[pendingReveal.readingId],
      pendingReveal.withFeedback ? readingFeedbackRef.current : null,
    ]);
  }, [pendingReveal]);

  const handleSelectReading = React.useCallback(
    (nextId: T14IslandReadingId) => {
      if (nextId === readingId) return;
      const next = T14_ISLAND_READINGS[nextId];
      const hadPracticeState = practiceState !== "running";
      setReadingId(nextId);
      setPracticeState("running");
      setFeedback(
        hadPracticeState
          ? {
              location: "reading",
              text: `Switched to ${next.snapshotAt}; local practice state cleared.`,
            }
          : null,
      );
      queueReveal({
        kind: "reading",
        readingId: nextId,
        withFeedback: hadPracticeState,
      });
    },
    [practiceState, queueReveal, readingId],
  );

  const handlePauseToggle = React.useCallback(() => {
    if (!reading.isRunning || practiceState === "stopped") return;
    queueFocusRecovery("pause-resume", pauseButtonRef.current);
    if (practiceState === "paused") {
      setPracticeState("running");
      setFeedback({
        location: "action",
        text: `Resumed (practice). Returned to recorded ${reading.snapshotAt} running reading; nothing is sent.`,
      });
    } else {
      setPracticeState("paused");
      setFeedback({
        location: "action",
        text: `Recorded ${reading.snapshotAt} reading unchanged; nothing is sent.`,
      });
    }
    queueReveal({ kind: "action" });
  }, [
    practiceState,
    queueFocusRecovery,
    queueReveal,
    reading.isRunning,
    reading.snapshotAt,
  ]);

  const handleStopToggle = React.useCallback(() => {
    if (!reading.isRunning) return;
    queueFocusRecovery("stop-undo", stopButtonRef.current);
    if (practiceState === "stopped") {
      setPracticeState("running");
      setFeedback({
        location: "action",
        text: `Stop undone (practice). Returned to recorded ${reading.snapshotAt} running reading; nothing is sent.`,
      });
    } else {
      setPracticeState("stopped");
      setFeedback({
        location: "action",
        text: `Recorded ${reading.snapshotAt} reading unchanged; nothing is sent.`,
      });
    }
    queueReveal({ kind: "action" });
  }, [
    practiceState,
    queueFocusRecovery,
    queueReveal,
    reading.isRunning,
    reading.snapshotAt,
  ]);

  const handleReset = React.useCallback(() => {
    queueFocusRecovery("reset", resetButtonRef.current);
    setReadingId(DEFAULT_T14_ISLAND_READING_ID);
    setPracticeState("running");
    setIslandKey((current) => current + 1);
    setFeedback({
      location: "reset",
      text: "Practice reset: 6:45 AM reading restored, panel closed, practice state cleared.",
    });
  }, [queueFocusRecovery]);

  const showActionFeedback =
    reading.isRunning &&
    (practiceState !== "running" || feedback?.location === "action");

  const islandActions = reading.isRunning ? (
    <div
      ref={controlsWrapRef}
      data-slot="practice-controls-wrap"
      className="flex w-full min-w-0 flex-col"
    >
      <div
        data-slot="practice-action-buttons"
        className="flex min-w-0 flex-wrap items-center gap-2"
      >
        {practiceState !== "stopped" ? (
          <Button
            key="pause-resume"
            ref={pauseButtonRef}
            type="button"
            variant={practiceState === "paused" ? "default" : "outline"}
            data-practice-control="pause-resume"
            data-practice-action={
              practiceState === "paused" ? "resume" : "pause"
            }
            onClick={handlePauseToggle}
            onKeyDown={ignoreRepeatedActivation}
            className={ACTION_BUTTON_CLASS}
          >
            {practiceState === "paused" ? "Resume" : "Pause"}
          </Button>
        ) : null}
        <Button
          key="stop-undo"
          ref={stopButtonRef}
          type="button"
          variant={practiceState === "stopped" ? "outline" : "destructive"}
          data-practice-control="stop-undo"
          data-practice-action={
            practiceState === "stopped" ? "undo-stop" : "stop"
          }
          onClick={handleStopToggle}
          onKeyDown={ignoreRepeatedActivation}
          className={ACTION_BUTTON_CLASS}
        >
          {practiceState === "stopped" ? "Undo stop" : "Stop"}
        </Button>
      </div>
      <div
        role={showActionFeedback ? "status" : undefined}
        aria-live="polite"
        aria-atomic="true"
        data-slot="practice-action-feedback"
        className={
          showActionFeedback
            ? "mt-2 flex min-w-0 flex-wrap items-center gap-2 rounded-md border border-border bg-muted/40 px-2.5 py-2 text-xs text-foreground"
            : "m-0"
        }
      >
        {practiceState === "paused" ? (
          <Badge
            variant="secondary"
            size="compact"
            data-slot="practice-state-badge"
          >
            Paused (practice)
          </Badge>
        ) : practiceState === "stopped" ? (
          <Badge
            variant="secondary"
            size="compact"
            data-slot="practice-state-badge"
          >
            Stopped (practice)
          </Badge>
        ) : null}
        {feedback?.location === "action" ? (
          <span
            data-slot="practice-feedback-text"
            className="min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
          >
            {feedback.text}
          </span>
        ) : null}
      </div>
    </div>
  ) : undefined;

  return (
    <div
      data-t14-agent-island-app=""
      data-reading-id={reading.id}
      data-practice-state={practiceState}
      className="flex min-w-0 flex-col gap-4 text-foreground"
    >
      <header
        data-slot="practice-header"
        className="flex min-w-0 flex-col gap-2 rounded-xl border bg-card px-4 py-3 shadow-xs"
      >
        <div
          data-slot="practice-banner-row"
          className="flex min-w-0 flex-wrap items-center"
        >
          <Badge
            variant="secondary"
            data-slot="practice-banner"
            className="whitespace-normal text-left"
          >
            {PRACTICE_BANNER_TEXT}
          </Badge>
        </div>
        <h1 className="m-0 min-w-0 [overflow-wrap:anywhere] text-base font-semibold leading-snug text-foreground">
          {T14_ISLAND_TITLE}
        </h1>
        <p
          ref={readingLineRef}
          data-slot="practice-reading"
          className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
        >
          {reading.readingLine}
        </p>
        <div className="flex min-w-0 flex-col pt-0.5">
          <div
            role="group"
            aria-label="Reading time"
            data-slot="practice-reading-controls"
            className="flex min-w-0 flex-wrap items-center gap-2"
          >
            <span className="min-w-0 [overflow-wrap:anywhere] text-xs font-medium text-muted-foreground">
              Reading
            </span>
            {T14_ISLAND_READING_LIST.map((entry) => {
              const active = entry.id === reading.id;
              return (
                <Button
                  key={entry.id}
                  ref={(el) => {
                    readingButtonRefs.current[entry.id] = el;
                  }}
                  type="button"
                  variant={active ? "default" : "outline"}
                  aria-pressed={active}
                  data-reading-button={entry.id}
                  onClick={() => handleSelectReading(entry.id)}
                  onKeyDown={ignoreRepeatedActivation}
                  className={READING_BUTTON_CLASS}
                >
                  {entry.buttonLabel}
                </Button>
              );
            })}
          </div>
          <p
            ref={readingFeedbackRef}
            role={feedback?.location === "reading" ? "status" : undefined}
            aria-live="polite"
            aria-atomic="true"
            data-slot="practice-reading-feedback"
            className={
              feedback?.location === "reading"
                ? "m-0 mt-2 min-w-0 [overflow-wrap:anywhere] rounded-md border border-border bg-muted/40 px-2.5 py-1.5 text-xs text-muted-foreground"
                : "m-0"
            }
          >
            {feedback?.location === "reading" ? feedback.text : ""}
          </p>
        </div>
      </header>

      <AgentIsland
        key={islandKey}
        ariaLabel={`${T14_ISLAND_TITLE} · ${reading.snapshotAt}`}
        agent={T14_ISLAND_AGENT}
        runId={T14_ISLAND_RUN_ID}
        taskId={T14_ISLAND_TASK_ID}
        status={reading.status}
        startedAtSec={T14_ISLAND_STARTED_AT_SEC}
        snapshotAtSec={reading.snapshotAtSec}
        endedAtSec={reading.endedAtSec}
        currentStep={reading.currentStep}
        finishedSteps={reading.finishedSteps}
        actions={islandActions}
        practiceNotice={reading.practiceNotice}
      />

      <footer
        data-slot="practice-footer"
        className="flex min-w-0 flex-col"
      >
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <Button
            ref={resetButtonRef}
            type="button"
            variant="outline"
            data-practice-reset=""
            onClick={handleReset}
            onKeyDown={ignoreRepeatedActivation}
            className={ACTION_BUTTON_CLASS}
          >
            Reset practice
          </Button>
          {practiceState !== "running" ? (
            <span
              data-slot="practice-footer-note"
              className="min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
            >
              {practiceState === "paused"
                ? "Local state: paused (recorded facts unchanged)."
                : "Local state: stopped (recorded facts unchanged)."}
            </span>
          ) : null}
        </div>
        <p
          role={feedback?.location === "reset" ? "status" : undefined}
          aria-live="polite"
          aria-atomic="true"
          data-slot="practice-reset-feedback"
          className={
            feedback?.location === "reset"
              ? "m-0 mt-2 min-w-0 [overflow-wrap:anywhere] rounded-md border border-border bg-muted/40 px-2.5 py-1.5 text-xs text-muted-foreground"
              : "m-0"
          }
        >
          {feedback?.location === "reset" ? feedback.text : ""}
        </p>
      </footer>
    </div>
  );
}
