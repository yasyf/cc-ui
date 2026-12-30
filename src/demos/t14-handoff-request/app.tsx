import * as React from "react";
import { Badge } from "../../pieces/agent-shared/index.tsx";
import {
  HandoffRequest,
  type HandoffControlState,
} from "../../pieces/handoff-request/index.tsx";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_HANDOFF_AGENT_LABEL,
  T14_HANDOFF_CARD_TITLE,
  T14_HANDOFF_DESCRIPTION,
  T14_HANDOFF_DETAILS,
  T14_HANDOFF_HUMAN_LABEL,
  T14_HANDOFF_MESSAGES,
  T14_HANDOFF_REASON,
  T14_HANDOFF_REQUESTED_AT,
  T14_HANDOFF_REQUESTER_LABEL,
  T14_HANDOFF_THREAD_LABEL,
  T14_HANDOFF_TITLE,
  T14_HANDOFF_TRIGGER_LABEL,
} from "./data.ts";

export interface T14HandoffRequestAppProps {
  initialControlState?: HandoffControlState;
}

export function T14HandoffRequestApp({
  initialControlState = "awaiting-human",
}: T14HandoffRequestAppProps) {
  const [resetCount, setResetCount] = React.useState(0);
  const [resetNote, setResetNote] = React.useState("");
  const resetButtonRef = React.useRef<HTMLButtonElement | null>(null);

  const handleReset = () => {
    setResetCount((count) => count + 1);
    setResetNote(
      "Practice reset: conversation awaits human takeover again.",
    );
    resetButtonRef.current?.focus();
  };

  return (
    <div
      data-t14-handoff-request-app=""
      data-reset-count={String(resetCount)}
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
            {T14_HANDOFF_TITLE}
          </h1>
          <Button
            ref={resetButtonRef}
            type="button"
            variant="outline"
            data-demo-reset=""
            onClick={handleReset}
            className="h-auto! min-h-11 min-w-11 max-w-full shrink! scroll-my-3 cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]"
          >
            Reset practice
          </Button>
        </div>
        {resetNote ? (
          <p
            role="status"
            aria-live="polite"
            data-slot="practice-reset-status"
            className="m-0 min-w-0 text-xs text-muted-foreground [overflow-wrap:anywhere]"
          >
            {resetNote}
          </p>
        ) : null}
      </header>

      <HandoffRequest
        key={resetCount}
        title={T14_HANDOFF_CARD_TITLE}
        description={T14_HANDOFF_DESCRIPTION}
        ariaLabel={`${T14_HANDOFF_TITLE} · ${T14_HANDOFF_AGENT_LABEL}`}
        agentLabel={T14_HANDOFF_AGENT_LABEL}
        humanLabel={T14_HANDOFF_HUMAN_LABEL}
        requesterLabel={T14_HANDOFF_REQUESTER_LABEL}
        threadLabel={T14_HANDOFF_THREAD_LABEL}
        requestedAt={T14_HANDOFF_REQUESTED_AT}
        triggerLabel={T14_HANDOFF_TRIGGER_LABEL}
        reason={T14_HANDOFF_REASON}
        details={T14_HANDOFF_DETAILS}
        messages={T14_HANDOFF_MESSAGES}
        defaultControlState={initialControlState}
      />
    </div>
  );
}
