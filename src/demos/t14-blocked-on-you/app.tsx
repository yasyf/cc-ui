import * as React from "react";
import { Badge } from "../../pieces/agent-shared/index.tsx";
import {
  BlockedOnYou,
  formatWaitClock,
  formatWaitDuration,
  type BlockedOnYouResolvedStretch,
  type BlockedOnYouStretch,
} from "../../pieces/blocked-on-you/index.tsx";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_BLOCKED_CARD_TITLE,
  T14_BLOCKED_DESCRIPTION,
  T14_BLOCKED_TITLE,
  T14_INITIAL_SNAPSHOT_AT_SEC,
  T14_INITIAL_STRETCHES,
  T14_TIME_STEPS,
  T14_WINDOW_START_SEC,
} from "./data.ts";

export interface T14BlockedOnYouAppProps {
  initialSnapshotAtSec?: number;
}

export function T14BlockedOnYouApp({
  initialSnapshotAtSec = T14_INITIAL_SNAPSHOT_AT_SEC,
}: T14BlockedOnYouAppProps) {
  const [snapshotAtSec, setSnapshotAtSec] =
    React.useState<number>(initialSnapshotAtSec);
  const [stretches, setStretches] = React.useState<
    readonly BlockedOnYouStretch[]
  >(() => T14_INITIAL_STRETCHES.map((item) => ({ ...item })));
  const [resetCount, setResetCount] = React.useState(0);
  const [demoNotice, setDemoNotice] = React.useState("");

  const advancedSec = snapshotAtSec - initialSnapshotAtSec;

  const handleAdvance = React.useCallback((deltaSec: number, label: string) => {
    setSnapshotAtSec((prev) => {
      const next = prev + deltaSec;
      setDemoNotice(
        `Advanced supplied snapshot by ${label} to ${formatWaitClock(next)}.`,
      );
      return next;
    });
  }, []);

  const handleAnswer = React.useCallback(
    (stretch: BlockedOnYouResolvedStretch, choice: string) => {
      setStretches((prev) =>
        prev.map((item) =>
          item.id === stretch.id
            ? {
                ...item,
                answeredAtSec: snapshotAtSec,
                resumedAtSec: snapshotAtSec,
                answerSummary: choice,
              }
            : item,
        ),
      );
      setDemoNotice(
        `Answered ${stretch.title} locally at ${formatWaitClock(snapshotAtSec)}: ${choice}.`,
      );
    },
    [snapshotAtSec],
  );

  const handleReset = React.useCallback(() => {
    setSnapshotAtSec(initialSnapshotAtSec);
    setStretches(T14_INITIAL_STRETCHES.map((item) => ({ ...item })));
    setResetCount((count) => count + 1);
    setDemoNotice(
      `Reset practice snapshot to ${formatWaitClock(initialSnapshotAtSec)}.`,
    );
  }, [initialSnapshotAtSec]);

  const handleKeyDownRepeatGuard = React.useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>) => {
      if (event.repeat && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
      }
    },
    [],
  );

  return (
    <div
      data-t14-blocked-on-you-app=""
      data-snapshot-sec={String(snapshotAtSec)}
      data-reset-count={String(resetCount)}
      className="flex min-w-0 flex-col gap-4 text-foreground"
    >
      <header
        data-slot="practice-header"
        className="flex min-w-0 flex-col gap-2.5 rounded-xl border bg-card px-4 py-3 shadow-xs"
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

        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
          <h1 className="m-0 min-w-0 [overflow-wrap:anywhere] text-base font-semibold leading-snug text-foreground">
            {T14_BLOCKED_TITLE}
          </h1>
          <Button
            type="button"
            variant="outline"
            data-demo-reset=""
            onKeyDown={handleKeyDownRepeatGuard}
            onClick={handleReset}
            className="h-auto! min-h-11 min-w-11 max-w-full shrink! scroll-my-3 cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]"
          >
            Reset practice
          </Button>
        </div>

        <p
          data-slot="practice-snapshot"
          className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs tabular-nums text-muted-foreground"
        >
          {`Supplied snapshot: ${formatWaitClock(snapshotAtSec)}`}
          {advancedSec > 0
            ? ` (+${formatWaitDuration(advancedSec)} advanced)`
            : " (initial 8:00 AM Orchard snapshot)"}
          {" · local practice only, no live clock or storage."}
        </p>

        <div
          role="group"
          aria-label="Advance supplied snapshot time"
          data-slot="time-advance-controls"
          className="flex min-w-0 flex-wrap items-center gap-2 pt-1"
        >
          <span className="text-xs font-medium text-muted-foreground">
            Advance time:
          </span>
          {T14_TIME_STEPS.map((step) => (
            <Button
              key={step.id}
              type="button"
              variant="outline"
              data-time-step={step.id}
              data-advance-sec={String(step.deltaSec)}
              onKeyDown={handleKeyDownRepeatGuard}
              onClick={() => handleAdvance(step.deltaSec, step.label)}
              className="h-auto! min-h-11 min-w-11 max-w-full shrink! scroll-my-3 cursor-pointer px-3! py-2! whitespace-normal! [overflow-wrap:anywhere]"
            >
              {step.label}
            </Button>
          ))}
        </div>
      </header>

      <BlockedOnYou
        key={resetCount}
        title={T14_BLOCKED_CARD_TITLE}
        description={T14_BLOCKED_DESCRIPTION}
        ariaLabel={`${T14_BLOCKED_TITLE} · ${formatWaitClock(snapshotAtSec)}`}
        windowStartSec={T14_WINDOW_START_SEC}
        snapshotAtSec={snapshotAtSec}
        stretches={stretches}
        onAnswer={handleAnswer}
      />

      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        data-slot="practice-live-status"
        className="sr-only"
      >
        {demoNotice}
      </div>
    </div>
  );
}
