import * as React from "react";
import { Badge } from "../../pieces/agent-shared/index.tsx";
import { DecisionCard } from "../../pieces/decision-card/index.tsx";
import { Button } from "../../shadcn/ui/button.tsx";
import { Input } from "../../shadcn/ui/input.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_DECISION_BLOCKING_LABEL,
  T14_DECISION_CODE,
  T14_DECISION_CONSTRAINT,
  T14_DECISION_CONTEXT,
  T14_DECISION_DEMO_SUBTITLE,
  T14_DECISION_DEMO_TITLE,
  T14_DECISION_OPTIONS,
  T14_DECISION_QUESTION,
  T14_DECISION_SAVED_NOTE,
} from "./data.ts";

export interface T14DecisionCardAppProps {
  initialSelectedId?: string | null;
}

export function T14DecisionCardApp({
  initialSelectedId = null,
}: T14DecisionCardAppProps): React.ReactElement {
  const [resetCount, setResetCount] = React.useState(0);
  const [practiceNote, setPracticeNote] = React.useState("");
  const noteInputId = React.useId();

  const handleReset = React.useCallback(() => {
    setResetCount((count) => count + 1);
    setPracticeNote("");
  }, []);

  return (
    <div
      data-t14-decision-card-app=""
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
          <div className="min-w-[min(100%,12rem)] max-w-full flex-1">
            <h1 className="m-0 min-w-0 [overflow-wrap:anywhere] text-base font-semibold leading-snug text-foreground">
              {T14_DECISION_DEMO_TITLE}
            </h1>
            <p className="m-0 mt-0.5 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground">
              {T14_DECISION_DEMO_SUBTITLE}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            data-demo-reset=""
            onClick={handleReset}
            className="h-auto min-h-11 min-w-11 shrink-0 cursor-pointer whitespace-normal px-3.5 py-2"
          >
            Reset practice
          </Button>
        </div>
      </header>

      <DecisionCard
        key={resetCount}
        code={T14_DECISION_CODE}
        blockingLabel={T14_DECISION_BLOCKING_LABEL}
        question={T14_DECISION_QUESTION}
        context={T14_DECISION_CONTEXT}
        constraint={T14_DECISION_CONSTRAINT}
        options={T14_DECISION_OPTIONS}
        defaultSelectedId={initialSelectedId}
        savedNote={T14_DECISION_SAVED_NOTE}
      />

      <section
        data-slot="practice-scratchpad"
        aria-label="Local practice scratchpad"
        className="flex min-w-0 flex-col gap-1.5 rounded-xl border bg-card px-4 py-3 shadow-xs"
      >
        <label
          htmlFor={noteInputId}
          className="min-w-0 [overflow-wrap:anywhere] text-xs font-medium text-foreground"
        >
          Optional local note (not sent — typing 1–3 here stays in this field)
        </label>
        <Input
          id={noteInputId}
          type="text"
          data-demo-note-input=""
          value={practiceNote}
          onChange={(event) => setPracticeNote(event.target.value)}
          placeholder="Try typing 1, 2, or 3 here..."
          className="h-auto min-h-11 py-2"
        />
      </section>
    </div>
  );
}
