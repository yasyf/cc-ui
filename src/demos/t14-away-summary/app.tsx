import * as React from "react";
import {
  AgentStatusBadge,
  Badge,
} from "../../pieces/agent-shared/index.tsx";
import {
  AwaySummary,
  buildAwaySummaryModel,
  type AwaySummaryResolvedItem,
} from "../../pieces/away-summary/index.tsx";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../shadcn/ui/card.tsx";
import {
  DEFAULT_T14_AWAY_CHECKPOINT_ID,
  PRACTICE_BANNER_TEXT,
  T14_AWAY_CARD_TITLE,
  T14_AWAY_CHECKPOINTS,
  T14_AWAY_DESCRIPTION,
  T14_AWAY_ITEMS,
  T14_AWAY_ITEM_DETAILS,
  T14_AWAY_SNAPSHOT_AT_SEC,
  T14_AWAY_SNAPSHOT_LINE,
  T14_AWAY_TITLE,
  getT14AwayCheckpoint,
  type T14AwayCheckpointId,
} from "./data.ts";

export interface T14AwaySummaryAppProps {
  initialCheckpointId?: T14AwayCheckpointId;
  initialOpenedItemId?: string | null;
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

export function T14AwaySummaryApp({
  initialCheckpointId = DEFAULT_T14_AWAY_CHECKPOINT_ID,
  initialOpenedItemId = null,
}: T14AwaySummaryAppProps) {
  const [checkpointId, setCheckpointId] =
    React.useState<T14AwayCheckpointId>(initialCheckpointId);
  const [openedItemId, setOpenedItemId] = React.useState<string | null>(
    initialOpenedItemId,
  );
  const [openSeq, setOpenSeq] = React.useState(0);
  const [resetCount, setResetCount] = React.useState(0);

  const appRef = React.useRef<HTMLDivElement | null>(null);
  const panelRef = React.useRef<HTMLElement | null>(null);
  const closeButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const focusClosePendingRef = React.useRef(false);
  const restoreTriggerIdRef = React.useRef<string | null>(null);

  const headingId = React.useId();
  const checkpoint = getT14AwayCheckpoint(checkpointId);
  const model = buildAwaySummaryModel({
    title: T14_AWAY_CARD_TITLE,
    description: T14_AWAY_DESCRIPTION,
    lastLookAtSec: checkpoint.lastLookAtSec,
    snapshotAtSec: T14_AWAY_SNAPSHOT_AT_SEC,
    items: T14_AWAY_ITEMS,
  });

  const openedItem: AwaySummaryResolvedItem | null = openedItemId
    ? (model.changedItems.find((item) => item.id === openedItemId) ?? null)
    : null;
  const openedDetail = openedItem ? T14_AWAY_ITEM_DETAILS[openedItem.id] : null;

  React.useEffect(() => {
    if (focusClosePendingRef.current && openedItem && closeButtonRef.current) {
      focusClosePendingRef.current = false;
      closeButtonRef.current.focus({ preventScroll: true });
      panelRef.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
      ensureControlInView(closeButtonRef.current);
    }
  }, [openedItem, openSeq]);

  React.useEffect(() => {
    const restoreId = restoreTriggerIdRef.current;
    if (!openedItem && restoreId) {
      restoreTriggerIdRef.current = null;
      const root = appRef.current;
      if (!root) return;
      const trigger = Array.from(
        root.querySelectorAll<HTMLButtonElement>("button[data-away-open]"),
      ).find((btn) => btn.dataset.awayOpen === restoreId);
      if (trigger) {
        trigger.focus({ preventScroll: true });
        ensureControlInView(trigger);
        return;
      }
      const activeCheckpointBtn = Array.from(
        root.querySelectorAll<HTMLButtonElement>("button[data-checkpoint]"),
      ).find((btn) => btn.dataset.checkpoint === checkpointId);
      if (activeCheckpointBtn) {
        activeCheckpointBtn.focus({ preventScroll: true });
        ensureControlInView(activeCheckpointBtn);
      }
    }
  }, [openedItem, checkpointId]);

  const handleOpenItem = React.useCallback((item: AwaySummaryResolvedItem) => {
    focusClosePendingRef.current = true;
    setOpenedItemId(item.id);
    setOpenSeq((seq) => seq + 1);
  }, []);

  const handleCloseOpenedItem = React.useCallback(() => {
    restoreTriggerIdRef.current = openedItemId;
    setOpenedItemId(null);
  }, [openedItemId]);

  const handleSelectCheckpoint = React.useCallback(
    (nextId: T14AwayCheckpointId) => {
      const nextCheckpoint = getT14AwayCheckpoint(nextId);
      const nextModel = buildAwaySummaryModel({
        title: T14_AWAY_CARD_TITLE,
        description: T14_AWAY_DESCRIPTION,
        lastLookAtSec: nextCheckpoint.lastLookAtSec,
        snapshotAtSec: T14_AWAY_SNAPSHOT_AT_SEC,
        items: T14_AWAY_ITEMS,
      });
      setCheckpointId(nextId);
      setOpenedItemId((current) => {
        if (!current) return null;
        return nextModel.changedItems.some((item) => item.id === current)
          ? current
          : null;
      });
    },
    [],
  );

  const handleReset = React.useCallback(() => {
    focusClosePendingRef.current = false;
    restoreTriggerIdRef.current = null;
    setCheckpointId(initialCheckpointId);
    setOpenedItemId(initialOpenedItemId);
    setResetCount((count) => count + 1);
  }, [initialCheckpointId, initialOpenedItemId]);

  const handlePanelKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLElement>) => {
      if (event.key === "Escape") {
        event.preventDefault();
        handleCloseOpenedItem();
      }
    },
    [handleCloseOpenedItem],
  );

  return (
    <div
      ref={appRef}
      data-t14-away-summary-app=""
      data-checkpoint-id={checkpointId}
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
            {T14_AWAY_TITLE}
          </h1>
          <Button
            type="button"
            variant="outline"
            data-demo-reset=""
            onClick={handleReset}
            className="h-auto! min-h-11 min-w-11 max-w-full shrink! scroll-my-3 cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]"
          >
            Reset practice
          </Button>
        </div>

        <p
          data-slot="practice-snapshot"
          className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
        >
          {T14_AWAY_SNAPSHOT_LINE}
        </p>

        <div
          role="group"
          aria-label="Supplied last-look time"
          data-slot="checkpoint-controls"
          className="flex min-w-0 flex-wrap items-center gap-2 pt-1"
        >
          <span className="text-xs font-medium text-muted-foreground">
            Last looked:
          </span>
          {T14_AWAY_CHECKPOINTS.map((cp) => {
            const active = cp.id === checkpointId;
            return (
              <Button
                key={cp.id}
                type="button"
                variant={active ? "default" : "outline"}
                aria-pressed={active}
                data-checkpoint={cp.id}
                onClick={() => handleSelectCheckpoint(cp.id)}
                className="h-auto! min-h-11 min-w-11 max-w-full shrink! scroll-my-3 cursor-pointer px-3! py-2! whitespace-normal! [overflow-wrap:anywhere]"
              >
                {cp.label}
              </Button>
            );
          })}
        </div>
      </header>

      <AwaySummary
        key={resetCount}
        title={T14_AWAY_CARD_TITLE}
        description={T14_AWAY_DESCRIPTION}
        ariaLabel={`${T14_AWAY_TITLE} · ${checkpoint.label}`}
        lastLookAtSec={checkpoint.lastLookAtSec}
        snapshotAtSec={T14_AWAY_SNAPSHOT_AT_SEC}
        items={T14_AWAY_ITEMS}
        openedItemId={openedItem?.id ?? null}
        onOpenItem={handleOpenItem}
      />

      {openedItem && openedDetail ? (
        <section
          ref={panelRef}
          role="region"
          aria-labelledby={headingId}
          data-slot="opened-item-panel"
          data-opened-item-id={openedItem.id}
          onKeyDown={handlePanelKeyDown}
          className="min-w-0"
        >
          <Card className="min-w-0 gap-0 border-primary/40 py-4">
            <CardHeader className="min-w-0 gap-2 px-4 pb-3 sm:px-6">
              <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                    <Badge variant="outline" size="compact">
                      {`${openedDetail.taskId} · ${openedDetail.runId}`}
                    </Badge>
                    <AgentStatusBadge
                      status={openedItem.status}
                      label={openedItem.statusLabel}
                      slot="opened-item-status"
                    />
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {openedItem.changedAtText}
                    </span>
                  </div>
                  <CardTitle
                    id={headingId}
                    data-slot="opened-item-title"
                    className="min-w-0 [overflow-wrap:anywhere] text-base leading-snug"
                  >
                    {openedItem.title}
                  </CardTitle>
                  <CardDescription className="min-w-0 [overflow-wrap:anywhere]">
                    {openedItem.summary}
                  </CardDescription>
                </div>

                <Button
                  ref={closeButtonRef}
                  type="button"
                  variant="outline"
                  data-opened-item-close=""
                  onClick={handleCloseOpenedItem}
                  className="h-auto! min-h-11 min-w-11 max-w-full shrink! scroll-my-3 cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]"
                >
                  Close
                </Button>
              </div>
            </CardHeader>

            <CardContent className="flex min-w-0 flex-col gap-3 px-4 sm:px-6">
              <dl
                data-slot="opened-item-facts"
                className="m-0 grid min-w-0 grid-cols-1 gap-2 rounded-lg border bg-muted/35 p-3 text-xs sm:grid-cols-2"
              >
                <div className="flex min-w-0 flex-col gap-0.5">
                  <dt className="font-medium text-muted-foreground">Actor</dt>
                  <dd className="m-0 min-w-0 [overflow-wrap:anywhere] font-medium text-foreground">
                    {openedItem.actor ?? "Recorded worker"}
                  </dd>
                </div>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <dt className="font-medium text-muted-foreground">Window</dt>
                  <dd className="m-0 min-w-0 [overflow-wrap:anywhere] font-medium tabular-nums text-foreground">
                    {openedDetail.windowText}
                  </dd>
                </div>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <dt className="font-medium text-muted-foreground">Outcome</dt>
                  <dd className="m-0 min-w-0 [overflow-wrap:anywhere] font-medium text-foreground">
                    {openedDetail.outcomeText}
                  </dd>
                </div>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <dt className="font-medium text-muted-foreground">
                    Recorded cost
                  </dt>
                  <dd className="m-0 min-w-0 [overflow-wrap:anywhere] font-medium tabular-nums text-foreground">
                    {openedDetail.costText}
                  </dd>
                </div>
              </dl>

              <p
                data-slot="opened-item-notes"
                className="m-0 min-w-0 [overflow-wrap:anywhere] text-sm leading-relaxed text-foreground"
              >
                {openedDetail.notes}
              </p>
              <p
                data-slot="opened-item-next-step"
                className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
              >
                {`Next step: ${openedDetail.nextStep}`}
              </p>
              <p
                data-slot="opened-item-practice-note"
                className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
              >
                Invented Orchard record · read-only preview · nothing is sent or
                saved.
              </p>
            </CardContent>
          </Card>
        </section>
      ) : null}
    </div>
  );
}
