import * as React from "react";
import { Badge } from "../../pieces/agent-shared/index.tsx";
import {
  PermissionRequest,
  type PermissionGrantDuration,
} from "../../pieces/permission-request/index.tsx";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_PERMISSION_AGENT_LABEL,
  T14_PERMISSION_CARD_TITLE,
  T14_PERMISSION_DESCRIPTION,
  T14_PERMISSION_DETAILS,
  T14_PERMISSION_IMPACT_LABEL,
  T14_PERMISSION_REASON,
  T14_PERMISSION_REQUESTED_AT,
  T14_PERMISSION_RIGHT_CODE,
  T14_PERMISSION_RIGHT_LABEL,
  T14_PERMISSION_SCOPE,
  T14_PERMISSION_TASK_LABEL,
  T14_PERMISSION_TITLE,
} from "./data.ts";

export interface T14PermissionRequestAppProps {
  initialGrantDuration?: PermissionGrantDuration | null;
}

export function T14PermissionRequestApp({
  initialGrantDuration = null,
}: T14PermissionRequestAppProps) {
  const [resetCount, setResetCount] = React.useState(0);
  const [resetNote, setResetNote] = React.useState("");
  const resetButtonRef = React.useRef<HTMLButtonElement | null>(null);

  const handleReset = () => {
    setResetCount((count) => count + 1);
    setResetNote(
      "Practice reset: permission request is pending again with no grant active.",
    );
    resetButtonRef.current?.focus();
  };

  const handleResetKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
  ) => {
    if (
      event.repeat &&
      (event.key === "Enter" || event.key === " " || event.key === "Spacebar")
    ) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  return (
    <div
      data-t14-permission-request-app=""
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
            {T14_PERMISSION_TITLE}
          </h1>
          <Button
            ref={resetButtonRef}
            type="button"
            variant="outline"
            data-demo-reset=""
            onClick={handleReset}
            onKeyDown={handleResetKeyDown}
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

      <PermissionRequest
        key={resetCount}
        title={T14_PERMISSION_CARD_TITLE}
        description={T14_PERMISSION_DESCRIPTION}
        ariaLabel={`${T14_PERMISSION_TITLE} · ${T14_PERMISSION_RIGHT_LABEL}`}
        agentLabel={T14_PERMISSION_AGENT_LABEL}
        rightLabel={T14_PERMISSION_RIGHT_LABEL}
        rightCode={T14_PERMISSION_RIGHT_CODE}
        scope={T14_PERMISSION_SCOPE}
        taskLabel={T14_PERMISSION_TASK_LABEL}
        impactLabel={T14_PERMISSION_IMPACT_LABEL}
        requestedAt={T14_PERMISSION_REQUESTED_AT}
        reason={T14_PERMISSION_REASON}
        details={T14_PERMISSION_DETAILS}
        defaultGrantDuration={initialGrantDuration}
      />
    </div>
  );
}
