import * as React from "react";
import { cn } from "cn";
import {
  AgentStatusBadge,
  Badge,
} from "../../pieces/agent-shared/index.tsx";
import {
  RunningNow,
  type RunningNowResolvedTask,
} from "../../pieces/running-now/index.tsx";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../shadcn/ui/card.tsx";
import {
  DEFAULT_T14_RUNNING_NOW_SNAPSHOT_ID,
  PRACTICE_BANNER_TEXT,
  T14_ORCHARD_ITEMS,
  T14_RUNNING_NOW_SNAPSHOTS,
  T14_RUNNING_NOW_SNAPSHOT_LIST,
  T14_RUNNING_NOW_SUBTITLE,
  T14_RUNNING_NOW_TITLE,
  type T14RunningNowSnapshotId,
} from "./data.ts";

export interface T14RunningNowAppProps {
  initialSnapshotId?: T14RunningNowSnapshotId;
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" && typeof window.document !== "undefined"
    ? React.useLayoutEffect
    : React.useEffect;

const SNAPSHOT_BUTTON_CLASS =
  "h-auto! min-h-11 min-w-11 shrink! scroll-my-3 cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere] forced-colors:aria-pressed:underline forced-colors:aria-pressed:decoration-2 forced-colors:aria-pressed:underline-offset-4";

const RESET_BUTTON_CLASS =
  "h-auto! min-h-11 min-w-11 shrink! scroll-my-3 cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]";

const WAITING_BADGE_CLASS =
  "border-amber-600/50 bg-amber-100 text-amber-950 dark:border-amber-400/50 dark:bg-amber-950/60 dark:text-amber-100";

function scrollElementIntoView(el: HTMLElement | null): void {
  if (!el) return;
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  if (!win || typeof win.scrollTo !== "function") return;
  const rect = el.getBoundingClientRect();
  const vh = doc.documentElement?.clientHeight || win.innerHeight;
  if (vh <= 0) return;
  if (rect.top >= 12 && rect.bottom <= vh - 12) return;
  const nextTop = Math.max(0, Math.floor(win.scrollY + rect.top - 16));
  win.scrollTo({ top: nextTop, left: win.scrollX, behavior: "instant" });
}

export function T14RunningNowApp({
  initialSnapshotId = DEFAULT_T14_RUNNING_NOW_SNAPSHOT_ID,
}: T14RunningNowAppProps) {
  const [snapshotId, setSnapshotId] =
    React.useState<T14RunningNowSnapshotId>(initialSnapshotId);
  const [pillOpen, setPillOpen] = React.useState(false);
  const [openedItemId, setOpenedItemId] = React.useState<string | null>(null);
  const [statusMessage, setStatusMessage] = React.useState<string>("");
  const [focusRequest, setFocusRequest] = React.useState<{
    itemId: string;
    seq: number;
  } | null>(null);

  const itemRefs = React.useRef<Record<string, HTMLElement | null>>({});
  const focusSeqRef = React.useRef(0);

  const snapshot = T14_RUNNING_NOW_SNAPSHOTS[snapshotId];

  const activeStatusByItemId = React.useMemo(() => {
    const map = new Map<string, "running" | "working" | "waiting">();
    for (const task of snapshot.tasks) {
      const targetKey =
        task.waitingTargetId ??
        T14_ORCHARD_ITEMS.find((item) => item.taskId === task.taskId)?.id;
      if (targetKey) {
        map.set(targetKey, task.status);
      }
    }
    return map;
  }, [snapshot]);

  useIsomorphicLayoutEffect(() => {
    if (!focusRequest) return;
    const target = itemRefs.current[focusRequest.itemId] ?? null;
    if (!target) return;
    scrollElementIntoView(target);
    target.focus({ preventScroll: true });
  }, [focusRequest]);

  const handleOpenWaiting = React.useCallback(
    (task: RunningNowResolvedTask) => {
      const targetId = task.waitingTargetId ?? task.id;
      setOpenedItemId(targetId);
      const matched = T14_ORCHARD_ITEMS.find((item) => item.id === targetId);
      setStatusMessage(
        matched
          ? `Opened ${matched.taskId} · ${matched.title}.`
          : `Opened ${task.title}.`,
      );
      focusSeqRef.current += 1;
      setFocusRequest({ itemId: targetId, seq: focusSeqRef.current });
    },
    [],
  );

  const handleSelectSnapshot = React.useCallback(
    (nextId: T14RunningNowSnapshotId) => {
      if (nextId === snapshotId) return;
      setSnapshotId(nextId);
      setOpenedItemId(null);
      setStatusMessage(
        `Switched to ${T14_RUNNING_NOW_SNAPSHOTS[nextId].snapshotLabel}.`,
      );
    },
    [snapshotId],
  );

  const handleReset = React.useCallback(() => {
    setSnapshotId(initialSnapshotId);
    setPillOpen(false);
    setOpenedItemId(null);
    setFocusRequest(null);
    setStatusMessage("Practice reset to initial 6:45 AM snapshot.");
  }, [initialSnapshotId]);

  return (
    <div
      data-slot="t14-running-now-app"
      className="flex min-w-0 flex-col gap-5 text-foreground"
    >
      <header
        data-slot="demo-header"
        className="flex min-w-0 flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-xs sm:p-5"
      >
        <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <Badge
              variant="secondary"
              size="compact"
              data-slot="practice-banner"
              className="w-fit"
            >
              {PRACTICE_BANNER_TEXT}
            </Badge>
            <h1 className="m-0 min-w-0 [overflow-wrap:anywhere] text-lg font-semibold tracking-tight text-foreground sm:text-xl">
              {T14_RUNNING_NOW_TITLE}
            </h1>
            <p className="m-0 min-w-0 [overflow-wrap:anywhere] text-sm text-muted-foreground">
              {T14_RUNNING_NOW_SUBTITLE}
            </p>
          </div>
        </div>

        <div
          data-slot="header-pill-row"
          className="flex min-w-0 flex-col gap-2 border-t border-border/80 pt-3"
        >
          <RunningNow
            tasks={snapshot.tasks}
            snapshotAtSec={snapshot.snapshotAtSec}
            snapshotLabel={snapshot.snapshotLabel}
            open={pillOpen}
            onOpenChange={setPillOpen}
            onOpenWaiting={handleOpenWaiting}
            ariaLabel="Orchard T-14 running now"
          />
        </div>

        <div
          data-slot="snapshot-controls"
          className="flex min-w-0 flex-wrap items-center gap-2 border-t border-border/80 pt-3"
        >
          {T14_RUNNING_NOW_SNAPSHOT_LIST.map((item) => (
            <Button
              key={item.id}
              type="button"
              variant={item.id === snapshotId ? "default" : "outline"}
              size="sm"
              aria-pressed={item.id === snapshotId}
              data-snapshot-button={item.id}
              onClick={() => handleSelectSnapshot(item.id)}
              className={SNAPSHOT_BUTTON_CLASS}
            >
              {item.buttonLabel}
            </Button>
          ))}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            data-demo-reset=""
            onClick={handleReset}
            className={RESET_BUTTON_CLASS}
          >
            Reset practice
          </Button>
        </div>

        <p
          role="status"
          aria-live="polite"
          data-slot="demo-status"
          className={cn(
            "m-0 min-w-0 [overflow-wrap:anywhere] text-xs font-medium text-muted-foreground",
            !statusMessage && "sr-only",
          )}
        >
          {statusMessage}
        </p>
      </header>

      <section
        aria-label="Invented Orchard items"
        data-slot="orchard-items-section"
        className="flex min-w-0 flex-col gap-3"
      >
        <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-2">
          <h2 className="m-0 min-w-0 [overflow-wrap:anywhere] text-base font-semibold text-foreground">
            Orchard items
          </h2>
          <span className="min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground">
            Selecting Open on a waiting item jumps directly to its card below.
          </span>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2">
          {T14_ORCHARD_ITEMS.map((item) => {
            const liveStatus = activeStatusByItemId.get(item.id);
            const isOpened = openedItemId === item.id;
            const isWaiting = liveStatus === "waiting";

            return (
              <article
                key={item.id}
                id={item.id}
                ref={(el) => {
                  itemRefs.current[item.id] = el;
                }}
                tabIndex={-1}
                data-slot="orchard-item"
                data-item-id={item.id}
                data-opened-item={isOpened ? "true" : "false"}
                aria-label={`${item.taskId} ${item.title}`}
                className="min-w-0 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background forced-colors:focus:[outline:2px_solid_Highlight] forced-colors:focus:outline-offset-2"
              >
                <Card
                  className={cn(
                    "h-full min-w-0 gap-3 py-4 transition-colors",
                    isOpened
                      ? "border-primary ring-2 ring-primary/30"
                      : isWaiting
                        ? "border-amber-500/50 bg-amber-50/40 dark:border-amber-400/40 dark:bg-amber-950/15"
                        : undefined,
                  )}
                >
                  <CardHeader className="min-w-0 gap-1.5 px-4 pb-0 sm:px-5">
                    <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                      <Badge
                        variant="outline"
                        size="compact"
                        className="font-mono"
                      >
                        {item.taskId}
                      </Badge>
                      <Badge variant="secondary" size="compact">
                        {item.lane}
                      </Badge>
                      {liveStatus ? (
                        <AgentStatusBadge
                          status={liveStatus}
                          slot="orchard-item-status"
                          size="compact"
                          className={
                            isWaiting ? WAITING_BADGE_CLASS : undefined
                          }
                        />
                      ) : (
                        <Badge variant="muted" size="compact">
                          Not active in snapshot
                        </Badge>
                      )}
                      {isOpened ? (
                        <Badge
                          variant="default"
                          size="compact"
                          data-slot="orchard-item-opened-badge"
                        >
                          Opened from Running now
                        </Badge>
                      ) : null}
                    </div>
                    <CardTitle className="min-w-0 [overflow-wrap:anywhere] text-base leading-snug">
                      {item.title}
                    </CardTitle>
                    <CardDescription className="min-w-0 [overflow-wrap:anywhere]">
                      {item.summary}
                    </CardDescription>
                  </CardHeader>

                  {item.question ? (
                    <CardContent className="min-w-0 px-4 pt-0 sm:px-5">
                      <div className="flex min-w-0 flex-col gap-1.5 rounded-lg border border-border/80 bg-muted/30 p-3">
                        <p className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs font-semibold text-foreground">
                          {item.question}
                        </p>
                        {item.choices && item.choices.length > 0 ? (
                          <ul className="m-0 flex min-w-0 list-disc flex-col gap-1 pl-4 text-xs text-muted-foreground">
                            {item.choices.map((choice) => (
                              <li
                                key={choice}
                                className="min-w-0 [overflow-wrap:anywhere]"
                              >
                                {choice}
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </div>
                    </CardContent>
                  ) : null}
                </Card>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
