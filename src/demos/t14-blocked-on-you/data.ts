import type { BlockedOnYouStretch } from "../../pieces/blocked-on-you/index.tsx";

function secAt(hours: number, minutes: number, seconds = 0): number {
  return hours * 3600 + minutes * 60 + seconds;
}

export interface T14TimeStep {
  id: string;
  label: string;
  deltaSec: number;
}

export const PRACTICE_BANNER_TEXT = "Practice · invented data · nothing is sent";
export const T14_BLOCKED_TITLE = "Orchard blocked-on-you waits";
export const T14_BLOCKED_CARD_TITLE = "Waiting stretches";
export const T14_BLOCKED_DESCRIPTION =
  "Advance the supplied snapshot clock to watch unanswered waits grow while answered waits stay fixed, or answer a waiting item locally to fix its wait and mark when work resumed.";
export const T14_WINDOW_START_SEC = secAt(6, 0);
export const T14_INITIAL_SNAPSHOT_AT_SEC = secAt(8, 0);

export const T14_TIME_STEPS: readonly T14TimeStep[] = [
  { id: "plus-10m", label: "+10 min", deltaSec: 600 },
  { id: "plus-30m", label: "+30 min", deltaSec: 1800 },
  { id: "plus-1h", label: "+1 h", deltaSec: 3600 },
];

export const T14_INITIAL_STRETCHES: readonly BlockedOnYouStretch[] = [
  {
    id: "t14-v1-wrap",
    title: "Pick 390 px map label fallback",
    prompt:
      "Should Bay B labels wrap beneath the pin or abbreviate to two-letter bay codes at 390 px?",
    askedAtSec: secAt(7, 15),
    answeredAtSec: null,
    resumedAtSec: null,
    scope: "T-14 · V1",
    actor: "Reviewer",
    answerOptions: ["Wrap label under pin", "Use 2-letter bay codes"],
  },
  {
    id: "t15-s6-export",
    title: "Confirm Bay C retry budget",
    prompt:
      "Bay C chart export exited 1 twice. Retry once more with a 90 s timeout or skip Bay C from the morning bundle?",
    askedAtSec: secAt(7, 42),
    answeredAtSec: null,
    resumedAtSec: null,
    scope: "T-15 · S6",
    actor: "Bay C export",
    answerOptions: ["Retry with 90 s timeout", "Skip Bay C for now"],
  },
  {
    id: "t14-b1-palette",
    title: "Approve high-contrast shade legend",
    prompt:
      "Keep the muted sage palette or switch shade bands to high-contrast slate?",
    askedAtSec: secAt(6, 12),
    answeredAtSec: secAt(6, 27),
    resumedAtSec: secAt(6, 28),
    answerSummary: "Use high-contrast slate for shade bands.",
    scope: "T-14 · B1",
    actor: "Builder",
  },
  {
    id: "t15-s2-axis",
    title: "Confirm daylight axis unit",
    prompt:
      "Plot shade hours as whole hours or decimal hours on the phone chart?",
    askedAtSec: secAt(6, 45),
    answeredAtSec: secAt(6, 52),
    resumedAtSec: secAt(6, 52),
    answerSummary: "Use whole hours on the phone y-axis.",
    scope: "T-15 · S2",
    actor: "Shade chart",
  },
];
