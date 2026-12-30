import * as React from "react";
import { Badge } from "../../pieces/agent-shared/index.tsx";
import { InlineDiff } from "../../pieces/inline-diff/index.tsx";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_INLINE_DIFF_AUTHOR_LABEL,
  T14_INLINE_DIFF_CARD_TITLE,
  T14_INLINE_DIFF_DESCRIPTION,
  T14_INLINE_DIFF_DOCUMENT_LABEL,
  T14_INLINE_DIFF_SEGMENTS,
  T14_INLINE_DIFF_SNAPSHOT_AT,
  T14_INLINE_DIFF_TITLE,
} from "./data.ts";

export function T14InlineDiffApp() {
  const [resetCount, setResetCount] = React.useState(0);
  const [resetNote, setResetNote] = React.useState("");
  const resetButtonRef = React.useRef<HTMLButtonElement | null>(null);

  const handleReset = () => {
    setResetCount((count) => count + 1);
    setResetNote("Practice reset: all proposed edits are pending again.");
    resetButtonRef.current?.focus();
  };

  return (
    <div
      data-t14-inline-diff-app=""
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
            {T14_INLINE_DIFF_TITLE}
          </h1>
          <Button
            ref={resetButtonRef}
            type="button"
            variant="outline"
            data-demo-reset=""
            onClick={handleReset}
            className="h-auto! min-h-11 min-w-11 max-w-full shrink! scroll-my-3 cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere] touch-manipulation"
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

      <InlineDiff
        key={resetCount}
        title={T14_INLINE_DIFF_CARD_TITLE}
        description={T14_INLINE_DIFF_DESCRIPTION}
        ariaLabel={`${T14_INLINE_DIFF_TITLE} · ${T14_INLINE_DIFF_DOCUMENT_LABEL}`}
        documentLabel={T14_INLINE_DIFF_DOCUMENT_LABEL}
        authorLabel={T14_INLINE_DIFF_AUTHOR_LABEL}
        snapshotAt={T14_INLINE_DIFF_SNAPSHOT_AT}
        segments={T14_INLINE_DIFF_SEGMENTS}
      />
    </div>
  );
}
