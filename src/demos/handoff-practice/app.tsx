import * as React from "react";
import { AgentFleet } from "../../pieces/agent-fleet/index.tsx";
import { AgentMetroMap } from "../../pieces/agent-metro-map/index.tsx";
import { AgentStatusBadge, Badge } from "../../pieces/agent-shared/index.tsx";
import { HandoffRelay } from "../../pieces/handoff-relay/index.tsx";
import { HandoffSwimlanes } from "../../pieces/handoff-swimlanes/index.tsx";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../shadcn/ui/card.tsx";
import {
  T14_REPLAY_AS_OF,
  T14_RUN_ROWS,
  formatDollars,
} from "../orchard-practice/data.ts";
import {
  FLEET_PRACTICE_REQUESTS,
  PRACTICE_BANNER_TEXT,
  T14_DECISION,
  T14_DECISION_LABEL,
  T14_HANDOFFS,
  T14_LANES,
  T14_STEPS,
  T14_SUMMARY_TEXT,
  UNDO_WINDOW_SECONDS,
} from "./data.ts";

export interface HandoffPracticeState {
  decisionOpen: boolean;
  approved: boolean;
  approvalCount: number;
  undoRemainingSec: number;
  announcement: string;
}

export interface HandoffPracticeAppProps {
  resetSignal?: number;
  onStateChange?: (state: HandoffPracticeState) => void;
}

const DEFAULT_ANNOUNCEMENT =
  `Pending approval: ${T14_DECISION_LABEL} is ready at ${T14_DECISION.at} after V2 passed (V1 sent back: label still overlaps at 390 px).`;

const RELAY_DESCRIPTION =
  "Opens at the V1 → B2 send-back (stage 4 of 6), or with all 6 stages under reduced motion. Reset returns to stage 1 (R1), Show all reveals all 6 stages under reduced motion, and Step or Play advances through B2 → V2 to the synchronized Merge T-14 · map.js decision.";

const METRO_MAP_DESCRIPTION =
  "Inspect handoffs across R1 → B1 → V1 → B2 → V2, including interchange 3 (V1 → B2) where Reviewer sent work back with its timestamp and run cost.";

const T14_COST_BY_STEP_ID: Readonly<Record<string, string>> = Object.fromEntries(
  T14_RUN_ROWS.map((row) => [row.id, formatDollars(row.costCents)]),
);

const T14_TIME_PERIOD = T14_REPLAY_AS_OF.split(/\s+/).at(-1);

type HandoffTraceView = "relay" | "map";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

type FocusTarget = "decision-trigger" | "approve" | "undo" | "reset";

function undoButtonHasFocus(root: HTMLElement | null): boolean {
  if (!root) return false;
  const undoBtn = root.querySelector<HTMLButtonElement>("button[data-demo-undo]");
  if (!undoBtn) return false;
  const rootNode = root.getRootNode();
  const activeEl =
    "activeElement" in rootNode
      ? (rootNode as Document | ShadowRoot).activeElement
      : null;
  return activeEl === undoBtn || (activeEl !== null && undoBtn.contains(activeEl));
}

interface PendingFocus {
  target: FocusTarget;
  scrollReceipt: boolean;
  preventScroll: boolean;
  seq: number;
}

export function HandoffPracticeApp({
  resetSignal = 0,
  onStateChange,
}: HandoffPracticeAppProps) {
  const [decisionOpen, setDecisionOpen] = React.useState<boolean>(false);
  const [approved, setApproved] = React.useState<boolean>(false);
  const [approvalCount, setApprovalCount] = React.useState<number>(0);
  const [undoDeadlineMs, setUndoDeadlineMs] = React.useState<number | null>(
    null,
  );
  const [undoRemainingSec, setUndoRemainingSec] = React.useState<number>(0);
  const [announcement, setAnnouncement] =
    React.useState<string>(DEFAULT_ANNOUNCEMENT);
  const [pendingFocus, setPendingFocus] = React.useState<PendingFocus | null>(
    null,
  );
  const [handoffView, setHandoffView] =
    React.useState<HandoffTraceView>("relay");
  const [relayResetKey, setRelayResetKey] = React.useState<number>(0);

  const appRef = React.useRef<HTMLDivElement | null>(null);
  const approvedRef = React.useRef<boolean>(false);
  const undoDeadlineRef = React.useRef<number | null>(null);
  const focusSeqRef = React.useRef<number>(0);
  const lastExternalResetRef = React.useRef<number>(resetSignal);

  const requestFocus = React.useCallback(
    (
      target: FocusTarget,
      options?: { scrollReceipt?: boolean; preventScroll?: boolean },
    ) => {
      focusSeqRef.current += 1;
      setPendingFocus({
        target,
        scrollReceipt: options?.scrollReceipt ?? false,
        preventScroll: options?.preventScroll ?? false,
        seq: focusSeqRef.current,
      });
    },
    [],
  );

  const expireUndoWindow = React.useCallback(() => {
    if (!approvedRef.current || undoDeadlineRef.current === null) return;
    const restoreFocus = undoButtonHasFocus(appRef.current);
    undoDeadlineRef.current = null;
    setUndoDeadlineMs(null);
    setUndoRemainingSec(0);
    setAnnouncement(
      `Undo window (${UNDO_WINDOW_SECONDS} s) ended for ${T14_DECISION_LABEL}. Use Reset practice to start over.`,
    );
    if (restoreFocus) {
      requestFocus("reset");
    }
  }, [requestFocus]);

  const resetAll = React.useCallback(
    (message = `Practice reset: ${T14_DECISION_LABEL} is pending approval.`) => {
      approvedRef.current = false;
      undoDeadlineRef.current = null;
      setDecisionOpen(false);
      setApproved(false);
      setApprovalCount(0);
      setUndoDeadlineMs(null);
      setUndoRemainingSec(0);
      setHandoffView("relay");
      setRelayResetKey((key) => key + 1);
      setAnnouncement(message);
      requestFocus("reset");
    },
    [requestFocus],
  );

  React.useEffect(() => {
    if (resetSignal !== lastExternalResetRef.current) {
      lastExternalResetRef.current = resetSignal;
      resetAll();
    }
  }, [resetSignal, resetAll]);

  React.useEffect(() => {
    if (!approved || undoDeadlineMs === null) return;
    const tick = () => {
      if (!approvedRef.current || undoDeadlineRef.current !== undoDeadlineMs) return;
      const remaining = Math.max(
        0,
        Math.ceil((undoDeadlineMs - Date.now()) / 1000),
      );
      if (remaining <= 0) {
        expireUndoWindow();
        return;
      }
      setUndoRemainingSec(remaining);
    };
    const intervalId = window.setInterval(tick, 1000);
    return () => window.clearInterval(intervalId);
  }, [approved, expireUndoWindow, undoDeadlineMs]);

  React.useEffect(() => {
    onStateChange?.({
      decisionOpen,
      approved,
      approvalCount,
      undoRemainingSec,
      announcement,
    });
  }, [
    announcement,
    approvalCount,
    approved,
    decisionOpen,
    onStateChange,
    undoRemainingSec,
  ]);

  useIsomorphicLayoutEffect(() => {
    if (!pendingFocus) return;
    const root = appRef.current;
    if (!root) return;

    if (pendingFocus.scrollReceipt) {
      const receipt = root.querySelector<HTMLElement>(
        '[data-slot="approval-receipt"]',
      );
      receipt?.scrollIntoView({ block: "nearest", inline: "nearest" });
    }

    const selector =
      pendingFocus.target === "undo"
        ? "button[data-demo-undo]"
        : pendingFocus.target === "approve"
          ? "button[data-handoff-approve]"
          : pendingFocus.target === "reset"
            ? "button[data-demo-reset]"
            : "button[data-handoff-decision]";
    const targetEl = root.querySelector<HTMLButtonElement>(selector);
    if (!targetEl) return;

    if (!pendingFocus.preventScroll && typeof targetEl.scrollIntoView === "function") {
      targetEl.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
    targetEl.focus({ preventScroll: pendingFocus.preventScroll });
  }, [pendingFocus]);

  const handleDecisionOpenChange = React.useCallback((nextOpen: boolean) => {
    setDecisionOpen(nextOpen);
    setAnnouncement(
      nextOpen
        ? `Opened ${T14_DECISION_LABEL} approval detail. Review action and file before Approve.`
        : `Closed ${T14_DECISION_LABEL} approval detail.`,
    );
  }, []);

  const handleToggleApprovalFromLead = React.useCallback(() => {
    if (decisionOpen) {
      setDecisionOpen(false);
      setAnnouncement(`Closed ${T14_DECISION_LABEL} approval detail.`);
      return;
    }
    setDecisionOpen(true);
    setAnnouncement(
      `Opened ${T14_DECISION_LABEL} approval detail. Review action and file before Approve.`,
    );
    requestFocus("decision-trigger", { preventScroll: true });
  }, [decisionOpen, requestFocus]);

  const handleApprove = React.useCallback(() => {
    if (approvedRef.current) return;
    approvedRef.current = true;
    const deadline = Date.now() + UNDO_WINDOW_SECONDS * 1000;
    undoDeadlineRef.current = deadline;
    setApproved(true);
    setApprovalCount((count) => count + 1);
    setUndoDeadlineMs(deadline);
    setUndoRemainingSec(UNDO_WINDOW_SECONDS);
    setAnnouncement(
      `Saved (practice): ${T14_DECISION_LABEL} approved locally. Nothing is sent. Undo available for ${UNDO_WINDOW_SECONDS} s.`,
    );
    requestFocus("undo", { scrollReceipt: true });
  }, [requestFocus]);

  const handleUndo = React.useCallback(() => {
    if (!approvedRef.current) return;
    const deadline = undoDeadlineRef.current;
    if (deadline === null || Date.now() >= deadline) {
      expireUndoWindow();
      return;
    }
    approvedRef.current = false;
    undoDeadlineRef.current = null;
    setApproved(false);
    setUndoDeadlineMs(null);
    setUndoRemainingSec(0);
    setAnnouncement(
      `Undid practice approval for ${T14_DECISION_LABEL}. Pending approval restored.`,
    );
    requestFocus(decisionOpen ? "approve" : "decision-trigger");
  }, [decisionOpen, expireUndoWindow, requestFocus]);

  const handleApprovalKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "Escape" && decisionOpen) {
        event.preventDefault();
        setDecisionOpen(false);
        setAnnouncement(
          `Closed ${T14_DECISION_LABEL} approval detail; focus returned to approval trigger.`,
        );
        requestFocus("decision-trigger");
      }
    },
    [decisionOpen, requestFocus],
  );

  const currentDecision = React.useMemo(
    () => ({
      ...T14_DECISION,
      approved,
      summary: approved
        ? undoRemainingSec > 0
          ? `${T14_DECISION_LABEL} — Saved (practice). Nothing is sent; Undo stays available for ${undoRemainingSec} s.`
          : `${T14_DECISION_LABEL} — Saved (practice). Nothing is sent; use Reset practice to start over.`
        : T14_DECISION.summary,
    }),
    [approved, undoRemainingSec],
  );

  return (
    <div
      ref={appRef}
      data-handoff-practice-app=""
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
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
          <h1 className="m-0 min-w-0 [overflow-wrap:anywhere] text-base font-semibold leading-snug text-foreground">
            T-14 handoff practice
          </h1>
          <Button
            type="button"
            variant="outline"
            data-demo-reset=""
            onClick={() => resetAll()}
            className="h-auto! min-h-11 min-w-11 shrink-0 cursor-pointer px-3.5! py-2!"
          >
            Reset practice
          </Button>
        </div>
      </header>

      <div
        data-slot="approval-practice-area"
        onKeyDown={handleApprovalKeyDown}
        className="flex min-w-0 flex-col gap-4"
      >
        <Card
          data-slot="demo-lead-summary"
          className="min-w-0 gap-0! overflow-hidden py-4!"
        >
          <CardHeader className="min-w-0 grid-cols-1 gap-1.5 px-4! pb-3 sm:px-6!">
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <AgentStatusBadge
                  status={approved ? "done" : "waiting"}
                  label={approved ? "Saved (practice)" : "Pending approval"}
                  slot="lead-approval-badge"
                  size="default"
                />
                {T14_DECISION.at ? (
                  <span
                    data-slot="lead-approval-time"
                    className="font-mono text-xs tabular-nums text-muted-foreground"
                  >
                    {T14_DECISION.at}
                  </span>
                ) : null}
              </div>
              <Badge variant="outline" data-slot="lead-handoff-summary">
                {T14_SUMMARY_TEXT}
              </Badge>
            </div>
            <CardTitle
              data-slot="lead-approval-title"
              className="min-w-0 [overflow-wrap:anywhere] text-base leading-snug"
            >
              {T14_DECISION_LABEL}
            </CardTitle>
            <CardDescription
              data-slot="lead-approval-description"
              className="min-w-0 [overflow-wrap:anywhere]"
            >
              {approved
                ? undoRemainingSec > 0
                  ? `Saved (practice) locally — nothing is sent. Undo stays available for ${undoRemainingSec} s below.`
                  : "Saved (practice) locally — nothing is sent. Undo window ended; use Reset practice to start over."
                : "Waiting on approval after V2 passed at 6:58. Earlier V1 sent back B1 (“label still overlaps at 390 px”), and B2 fixed it."}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex min-w-0 flex-col gap-2.5 px-4! sm:px-6!">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <Button
                type="button"
                variant={approved || decisionOpen ? "outline" : "default"}
                data-demo-open-approval=""
                aria-expanded={decisionOpen}
                onClick={handleToggleApprovalFromLead}
                className="h-auto! min-h-11 min-w-11 w-full cursor-pointer whitespace-normal! px-4! py-2.5! [overflow-wrap:anywhere] sm:w-auto"
              >
                {decisionOpen
                  ? "Hide approval detail"
                  : approved
                    ? "Show approval detail"
                    : "Review approval"}
              </Button>
            </div>
            <p
              role="status"
              aria-live="polite"
              data-slot="demo-announcement"
              className="m-0 min-h-[2.75rem] min-w-0 [overflow-wrap:anywhere] rounded-md bg-muted/50 px-3 py-2 text-xs text-muted-foreground"
            >
              {announcement}
            </p>
          </CardContent>
        </Card>

        <HandoffSwimlanes
          title="T-14 handoff swimlanes"
          description="Follow R1 → B1 → V1 (sent back) → B2 → V2, then open the decision diamond to inspect and approve Merge T-14 · map.js."
          lanes={T14_LANES}
          steps={T14_STEPS}
          handoffs={T14_HANDOFFS}
          decision={currentDecision}
          decisionOpen={decisionOpen}
          onDecisionOpenChange={handleDecisionOpenChange}
          onApprove={handleApprove}
        />

        {approved ? (
          <section
            aria-label="Practice approval receipt"
            data-slot="approval-receipt"
            className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-primary/40 bg-card px-4 py-3.5 shadow-xs sm:px-6"
          >
            <div className="flex min-w-0 flex-col gap-1">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <Badge variant="secondary" data-slot="approval-saved-badge">
                  Saved (practice)
                </Badge>
                <span
                  data-slot="approval-undo-window"
                  className="min-w-0 [overflow-wrap:anywhere] font-mono text-xs tabular-nums text-muted-foreground"
                >
                  {undoRemainingSec > 0
                    ? `Undo available for ${undoRemainingSec} s`
                    : `Undo window ended (${UNDO_WINDOW_SECONDS} s)`}
                </span>
              </div>
              <p
                data-slot="approval-receipt-detail"
                className="m-0 min-w-0 [overflow-wrap:anywhere] text-sm text-foreground"
              >
                {`${T14_DECISION_LABEL} approved locally. Nothing is sent.`}
              </p>
            </div>
            {undoRemainingSec > 0 ? (
              <Button
                type="button"
                variant="outline"
                data-demo-undo=""
                onClick={handleUndo}
                className="h-auto! min-h-11 min-w-11 w-full shrink-0 cursor-pointer whitespace-normal! px-4! py-2.5! [overflow-wrap:anywhere] sm:w-auto"
              >
                Undo
              </Button>
            ) : null}
          </section>
        ) : null}
      </div>

      <section
        aria-label={
          handoffView === "map" ? "T-14 agent metro map" : "T-14 handoff relay"
        }
        data-slot="handoff-relay-section"
        data-handoff-view={handoffView}
        className="flex min-w-0 flex-col gap-2"
      >
        <div
          role="group"
          aria-label="T-14 handoff view"
          data-slot="handoff-view-switcher"
          className="flex min-w-0 flex-wrap items-center justify-between gap-2"
        >
          <span className="text-xs font-medium text-muted-foreground">
            Handoff view
          </span>
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <Button
              type="button"
              variant={handoffView === "relay" ? "default" : "outline"}
              data-handoff-view-button="relay"
              aria-pressed={handoffView === "relay"}
              onClick={() => setHandoffView("relay")}
              className="h-auto! min-h-11 min-w-11 shrink cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere] forced-colors:aria-pressed:underline forced-colors:aria-pressed:decoration-2 forced-colors:aria-pressed:underline-offset-4"
            >
              Relay
            </Button>
            <Button
              type="button"
              variant={handoffView === "map" ? "default" : "outline"}
              data-handoff-view-button="map"
              aria-pressed={handoffView === "map"}
              onClick={() => setHandoffView("map")}
              className="h-auto! min-h-11 min-w-11 shrink cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere] forced-colors:aria-pressed:underline forced-colors:aria-pressed:decoration-2 forced-colors:aria-pressed:underline-offset-4"
            >
              Metro map
            </Button>
          </div>
        </div>
        {handoffView === "map" ? (
          <AgentMetroMap
            title="T-14 agent metro map"
            description={METRO_MAP_DESCRIPTION}
            ariaLabel="T-14 agent metro map"
            lanes={T14_LANES}
            steps={T14_STEPS}
            handoffs={T14_HANDOFFS}
            costByStepId={T14_COST_BY_STEP_ID}
            timePeriod={T14_TIME_PERIOD}
          />
        ) : null}
        <div hidden={handoffView === "map"} className="min-w-0">
          <HandoffRelay
            key={relayResetKey}
            title="T-14 handoff relay"
            description={RELAY_DESCRIPTION}
            ariaLabel="T-14 handoff relay"
            lanes={T14_LANES}
            steps={T14_STEPS}
            handoffs={T14_HANDOFFS}
            decision={currentDecision}
            defaultRevealedCount={4}
          />
        </div>
      </section>

      <section
        aria-label="Request switching practice"
        data-slot="fleet-practice-section"
        className="min-w-0"
      >
        <AgentFleet
          title="Request switching practice"
          description="Separate example, not linked to the approval above. Open Faster map or Dark mode to switch requests; opening one folds the other."
          ariaLabel="Request switching practice"
          requests={FLEET_PRACTICE_REQUESTS}
          defaultOpenRequestId="faster-map"
        />
      </section>
    </div>
  );
}
