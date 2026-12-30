import * as React from "react";
import { Badge } from "../../pieces/agent-shared/index.tsx";
import {
  ApprovalCard,
  type ApprovalDecisionEvent,
  type ApprovalDecisionStatus,
  type ApprovalResetEvent,
} from "../../pieces/approval-card/index.tsx";
import {
  ChoiceGroup,
  type ChoiceGroupOption,
} from "../../pieces/choice-group/index.tsx";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  DEFAULT_T14_SCENARIO_ID,
  PRACTICE_BANNER_TEXT,
  T14_APPROVAL_CARD_DESCRIPTION,
  T14_APPROVAL_CARD_TITLE,
  T14_APPROVAL_DEMO_TITLE,
  T14_APPROVAL_SCENARIOS,
} from "./data.ts";

interface LocalDecisionRecord {
  status: ApprovalDecisionStatus;
  note: string;
}

const SCENARIO_OPTIONS: readonly ChoiceGroupOption[] =
  T14_APPROVAL_SCENARIOS.map((scenario) => ({
    value: scenario.id,
    label: scenario.pickerLabel,
  }));

export interface T14ApprovalCardAppProps {
  initialScenarioId?: string;
}

export function T14ApprovalCardApp({
  initialScenarioId = DEFAULT_T14_SCENARIO_ID,
}: T14ApprovalCardAppProps) {
  const [resetCount, setResetCount] = React.useState(0);
  const [scenarioId, setScenarioId] = React.useState<string>(initialScenarioId);
  const [records, setRecords] = React.useState<
    Record<string, LocalDecisionRecord>
  >({});

  const activeScenario =
    T14_APPROVAL_SCENARIOS.find((item) => item.id === scenarioId) ??
    T14_APPROVAL_SCENARIOS[0]!;

  const activeRecord = records[activeScenario.id];
  const activeDecision: ApprovalDecisionStatus =
    activeRecord?.status ?? "pending";
  const activeNote = activeRecord?.note ?? "";

  const handleDecisionChange = React.useCallback(
    (event: ApprovalDecisionEvent) => {
      setRecords((prev) => ({
        ...prev,
        [event.proposalId]: {
          status: event.decision,
          note: event.note,
        },
      }));
    },
    [],
  );

  const handleCardReset = React.useCallback((event: ApprovalResetEvent) => {
    setRecords((prev) => ({
      ...prev,
      [event.proposalId]: {
        status: "pending",
        note: prev[event.proposalId]?.note ?? "",
      },
    }));
  }, []);

  const handleDemoReset = React.useCallback(() => {
    setRecords({});
    setScenarioId(DEFAULT_T14_SCENARIO_ID);
    setResetCount((count) => count + 1);
  }, []);

  return (
    <div
      data-t14-approval-card-app=""
      data-reset-count={String(resetCount)}
      data-scenario-id={activeScenario.id}
      data-decision={activeDecision}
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
            {T14_APPROVAL_DEMO_TITLE}
          </h1>
          <Button
            type="button"
            variant="outline"
            data-demo-reset=""
            onClick={handleDemoReset}
            className="h-auto! min-h-11 min-w-11 max-w-full shrink! scroll-my-3 cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]"
          >
            Reset practice
          </Button>
        </div>

        <div className="flex min-w-0 flex-col gap-1.5 border-t pt-2.5">
          <span
            id="t14-scenario-picker-label"
            className="text-xs font-medium text-muted-foreground"
          >
            Practice proposal
          </span>
          <ChoiceGroup
            condition="t14-approval-scenario"
            labelledBy="t14-scenario-picker-label"
            options={SCENARIO_OPTIONS}
            value={activeScenario.id}
            onValueChange={setScenarioId}
          />
        </div>
      </header>

      <ApprovalCard
        key={`${resetCount}:${activeScenario.id}`}
        title={T14_APPROVAL_CARD_TITLE}
        description={T14_APPROVAL_CARD_DESCRIPTION}
        ariaLabel={`${T14_APPROVAL_DEMO_TITLE} · ${activeScenario.proposal.actionTitle}`}
        proposal={activeScenario.proposal}
        decision={activeDecision}
        defaultNote={activeNote}
        resolvedNote={activeDecision !== "pending" ? activeNote : undefined}
        allowNote
        allowUndo
        shortcutsEnabled
        onDecisionChange={handleDecisionChange}
        onReset={handleCardReset}
      />
    </div>
  );
}
