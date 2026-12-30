import * as React from "react";
import {
  AgentInbox,
  type AgentInboxFilter,
  type AgentInboxItem,
  type AgentInboxResolvedItem,
} from "../../pieces/agent-inbox/index.tsx";
import {
  AgentStatusBadge,
  Badge,
} from "../../pieces/agent-shared/index.tsx";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../shadcn/ui/card.tsx";
import {
  INITIAL_T14_INBOX_ITEMS,
  PRACTICE_BANNER_TEXT,
  T14_INBOX_CARD_TITLE,
  T14_INBOX_DESCRIPTION,
  T14_INBOX_RECORD_DETAILS,
  T14_INBOX_SNAPSHOT_AT_SEC,
  T14_INBOX_SNAPSHOT_LINE,
  T14_INBOX_TITLE,
} from "./data.ts";

export interface T14AgentInboxAppProps {
  initialFilter?: AgentInboxFilter;
  initialExpandedId?: string | null;
}

type PracticeOutcomeKind = "approve" | "reject" | "retry";

interface PracticeActionRecord {
  itemId: string;
  itemTitle: string;
  kind: PracticeOutcomeKind;
  summary: string;
}

function cloneInitialItems(): AgentInboxItem[] {
  return INITIAL_T14_INBOX_ITEMS.map((item) => ({
    ...item,
    facts: item.facts ? item.facts.map((f) => ({ ...f })) : undefined,
    actions: item.actions ? [...item.actions] : undefined,
  }));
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

export function T14AgentInboxApp({
  initialFilter = "all",
  initialExpandedId = null,
}: T14AgentInboxAppProps) {
  const [items, setItems] = React.useState<AgentInboxItem[]>(cloneInitialItems);
  const [filter, setFilter] = React.useState<AgentInboxFilter>(initialFilter);
  const [query, setQuery] = React.useState<string>("");
  const [expandedId, setExpandedId] = React.useState<string | null>(
    initialExpandedId,
  );
  const [openedItemId, setOpenedItemId] = React.useState<string | null>(null);
  const [openSeq, setOpenSeq] = React.useState<number>(0);
  const [actionHistory, setActionHistory] = React.useState<
    PracticeActionRecord[]
  >([]);
  const [resetCount, setResetCount] = React.useState<number>(0);

  const appRef = React.useRef<HTMLDivElement | null>(null);
  const panelRef = React.useRef<HTMLElement | null>(null);
  const closeButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const focusClosePendingRef = React.useRef(false);
  const restoreOpenItemIdRef = React.useRef<string | null>(null);
  const headingId = React.useId();

  const openedItem = openedItemId
    ? (items.find((item) => item.id === openedItemId) ?? null)
    : null;
  const openedRecord = openedItem
    ? T14_INBOX_RECORD_DETAILS[openedItem.id]
    : null;
  const lastAction =
    actionHistory.length > 0 ? actionHistory[actionHistory.length - 1] : null;

  React.useEffect(() => {
    if (focusClosePendingRef.current && openedItem && closeButtonRef.current) {
      focusClosePendingRef.current = false;
      closeButtonRef.current.focus({ preventScroll: true });
      panelRef.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
      ensureControlInView(closeButtonRef.current);
    }
  }, [openedItem, openSeq]);

  React.useEffect(() => {
    const restoreId = restoreOpenItemIdRef.current;
    if (!openedItem && restoreId) {
      restoreOpenItemIdRef.current = null;
      const root = appRef.current;
      if (!root) return;
      const openBtn = Array.from(
        root.querySelectorAll<HTMLButtonElement>(
          'button[data-inbox-action="open"]',
        ),
      ).find((btn) => btn.dataset.inboxActionItem === restoreId);
      if (openBtn) {
        openBtn.focus({ preventScroll: true });
        ensureControlInView(openBtn);
        return;
      }
      const rowTrigger = Array.from(
        root.querySelectorAll<HTMLButtonElement>(
          "button[data-inbox-row-trigger]",
        ),
      ).find((btn) => btn.dataset.inboxRowTrigger === restoreId);
      if (rowTrigger) {
        rowTrigger.focus({ preventScroll: true });
        ensureControlInView(rowTrigger);
      }
    }
  }, [openedItem]);

  const applyPracticeAction = React.useCallback(
    (item: AgentInboxResolvedItem, kind: PracticeOutcomeKind) => {
      setItems((prev) =>
        prev.map((entry) => {
          if (entry.id !== item.id) return entry;
          if (kind === "approve") {
            return {
              ...entry,
              status: "done",
              statusLabel: "Approved (practice)",
              decisionNote:
                "Approved in local practice only — nothing was sent.",
              actions: ["open"],
            };
          }
          if (kind === "reject") {
            return {
              ...entry,
              status: "stopped",
              statusLabel: "Rejected (practice)",
              decisionNote:
                "Rejected in local practice only — nothing was sent.",
              actions: ["open"],
            };
          }
          return {
            ...entry,
            status: "queued",
            statusLabel: "Practice retry only",
            decisionNote:
              "Simulated practice retry only — no live retry was queued or supported.",
            actions: ["open"],
          };
        }),
      );

      const summary =
        kind === "approve"
          ? `Practice approve recorded locally for ${item.title}. Nothing was sent.`
          : kind === "reject"
            ? `Practice reject recorded locally for ${item.title}. Nothing was sent.`
            : `Practice retry noted locally for ${item.title}. No live retry was queued or supported.`;

      setActionHistory((prev) => [
        ...prev,
        { itemId: item.id, itemTitle: item.title, kind, summary },
      ]);
    },
    [],
  );

  const handleApprove = React.useCallback(
    (item: AgentInboxResolvedItem) => applyPracticeAction(item, "approve"),
    [applyPracticeAction],
  );

  const handleReject = React.useCallback(
    (item: AgentInboxResolvedItem) => applyPracticeAction(item, "reject"),
    [applyPracticeAction],
  );

  const handleRetry = React.useCallback(
    (item: AgentInboxResolvedItem) => applyPracticeAction(item, "retry"),
    [applyPracticeAction],
  );

  const handleOpen = React.useCallback((item: AgentInboxResolvedItem) => {
    focusClosePendingRef.current = true;
    setOpenedItemId(item.id);
    setOpenSeq((seq) => seq + 1);
  }, []);

  const handleCloseOpenedItem = React.useCallback(() => {
    restoreOpenItemIdRef.current = openedItemId;
    setOpenedItemId(null);
  }, [openedItemId]);

  const handleReset = React.useCallback(() => {
    focusClosePendingRef.current = false;
    restoreOpenItemIdRef.current = null;
    setItems(cloneInitialItems());
    setFilter(initialFilter);
    setQuery("");
    setExpandedId(initialExpandedId);
    setOpenedItemId(null);
    setActionHistory([]);
    setResetCount((count) => count + 1);
  }, [initialFilter, initialExpandedId]);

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
      data-t14-agent-inbox-app=""
      data-practice-action-count={String(actionHistory.length)}
      data-reset-count={String(resetCount)}
      className="flex min-w-0 flex-col gap-4 text-foreground"
    >
      <header
        data-slot="practice-header"
        className="flex min-w-0 flex-col gap-2.5 rounded-xl border bg-card px-4 py-3 shadow-xs"
      >
        <div
          data-slot="practice-banner-row"
          className="flex min-w-0 flex-wrap items-center justify-between gap-2"
        >
          <Badge
            variant="secondary"
            data-slot="practice-banner"
            className="whitespace-normal text-left"
          >
            {PRACTICE_BANNER_TEXT}
          </Badge>
          <span
            data-slot="practice-state-counter"
            className="text-xs font-medium text-muted-foreground [overflow-wrap:anywhere]"
          >
            {actionHistory.length === 0
              ? "Initial snapshot · 0 local practice actions"
              : `${actionHistory.length} local practice ${actionHistory.length === 1 ? "action" : "actions"}`}
          </span>
        </div>

        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
          <h1 className="m-0 min-w-0 [overflow-wrap:anywhere] text-base font-semibold leading-snug text-foreground">
            {T14_INBOX_TITLE}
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
          {T14_INBOX_SNAPSHOT_LINE}
        </p>

        {lastAction ? (
          <div
            role="status"
            aria-live="polite"
            data-slot="practice-action-notice"
            data-last-action-kind={lastAction.kind}
            className="rounded-md border border-border bg-secondary/40 px-3 py-2 text-xs text-foreground [overflow-wrap:anywhere]"
          >
            {lastAction.summary}
          </div>
        ) : null}
      </header>

      <AgentInbox
        key={resetCount}
        title={T14_INBOX_CARD_TITLE}
        description={T14_INBOX_DESCRIPTION}
        ariaLabel={T14_INBOX_TITLE}
        snapshotAtSec={T14_INBOX_SNAPSHOT_AT_SEC}
        items={items}
        filter={filter}
        onFilterChange={setFilter}
        query={query}
        onQueryChange={setQuery}
        expandedId={expandedId}
        onExpandedChange={setExpandedId}
        onApprove={handleApprove}
        onReject={handleReject}
        onRetry={handleRetry}
        onOpen={handleOpen}
      />

      {openedItem && openedRecord ? (
        <section
          ref={panelRef}
          aria-labelledby={headingId}
          data-slot="opened-task-panel"
          data-opened-task-id={openedItem.id}
          onKeyDown={handlePanelKeyDown}
          className="min-w-0"
        >
          <Card className="min-w-0 gap-0 py-4">
            <CardHeader className="min-w-0 grid-cols-1 gap-2 px-4 pb-3 sm:px-6">
              <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                    <Badge variant="outline" size="compact">
                      {openedRecord.taskId}
                    </Badge>
                    <AgentStatusBadge
                      status={openedItem.status}
                      label={openedItem.statusLabel}
                      slot="opened-task-status"
                    />
                  </div>
                  <CardTitle
                    id={headingId}
                    data-slot="opened-task-title"
                    className="min-w-0 [overflow-wrap:anywhere] text-base leading-snug"
                  >
                    {openedItem.title}
                  </CardTitle>
                </div>
                <Button
                  ref={closeButtonRef}
                  type="button"
                  variant="outline"
                  data-opened-task-close=""
                  onClick={handleCloseOpenedItem}
                  className="h-auto! min-h-11 min-w-11 shrink! scroll-my-3 cursor-pointer px-3.5! py-2! whitespace-normal!"
                >
                  Close
                </Button>
              </div>
              <CardDescription
                data-slot="opened-task-summary"
                className="min-w-0 [overflow-wrap:anywhere]"
              >
                {openedRecord.summary}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex min-w-0 flex-col gap-3 px-4 sm:px-6">
              <dl className="m-0 grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="min-w-0 rounded-md border bg-muted/30 px-3 py-2">
                  <dt className="text-[11px] font-medium text-muted-foreground">
                    Lane & actor
                  </dt>
                  <dd className="m-0 mt-0.5 text-xs font-medium text-foreground [overflow-wrap:anywhere]">
                    {`${openedRecord.lane} · ${openedRecord.actor}`}
                  </dd>
                </div>
                <div className="min-w-0 rounded-md border bg-muted/30 px-3 py-2">
                  <dt className="text-[11px] font-medium text-muted-foreground">
                    Recorded window
                  </dt>
                  <dd className="m-0 mt-0.5 text-xs font-medium text-foreground [overflow-wrap:anywhere]">
                    {openedRecord.windowText}
                  </dd>
                </div>
                <div className="min-w-0 rounded-md border bg-muted/30 px-3 py-2">
                  <dt className="text-[11px] font-medium text-muted-foreground">
                    Recorded cost
                  </dt>
                  <dd className="m-0 mt-0.5 text-xs font-medium text-foreground [overflow-wrap:anywhere]">
                    {openedRecord.recordedCost}
                  </dd>
                </div>
                <div className="min-w-0 rounded-md border bg-muted/30 px-3 py-2">
                  <dt className="text-[11px] font-medium text-muted-foreground">
                    Practice note
                  </dt>
                  <dd
                    data-slot="opened-task-next-step"
                    className="m-0 mt-0.5 text-xs font-medium text-foreground [overflow-wrap:anywhere]"
                  >
                    {openedItem.decisionNote ?? openedRecord.nextStep}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        </section>
      ) : null}
    </div>
  );
}
