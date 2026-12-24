import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { resolve } from "node:path";
import {
  buildPieceFixture,
  PIECE_VIEWPORTS,
  withPiecePage,
  type BuiltPieceFixture,
} from "../../../test/agent-piece-fixture.ts";
import { activateControl } from "../../../test/applet-browser-helpers.ts";
import {
  formatMemberStatusLine,
  type AgentCrewLead,
  type AgentCrewMember,
} from "./index.tsx";

const T15_LEAD_FIXTURE: AgentCrewLead = {
  id: "t-15-lead",
  label: "T-15 crew lead",
  role: "Lead",
  status: "running",
  runCount: 6,
  costLabel: "$3.60",
};

const T15_MEMBERS_FIXTURE: AgentCrewMember[] = [
  { id: "s1", label: "S1", role: "Schema check", status: "done", attempt: 1, output: "Schema matched 14 fields." },
  { id: "s2", label: "S2", role: "Fixture lint", status: "done", attempt: 1, output: "Zero lint issues." },
  { id: "s3", label: "S3", role: "Snapshot diff", status: "done", attempt: 1, output: "2 snapshots updated." },
  { id: "s4", label: "S4", role: "Typecheck", status: "done", attempt: 1, output: "Typecheck clean." },
  {
    id: "s5",
    label: "S5",
    role: "Test runner",
    status: "running",
    attempt: 2,
    currentStep: "run_tests",
    outputNote: "Output not kept",
  },
  { id: "s6", label: "S6", role: "Bundle verify", status: "failed", attempt: 1, output: "Asset check exited 1." },
];

const ALT_CREW_FIXTURE: { lead: AgentCrewLead; members: AgentCrewMember[] } = {
  lead: { id: "w-9-lead", label: "W-9 lead", role: "Lead", status: "done", runCount: 2, costLabel: "$1.10" },
  members: [
    {
      id: "a1",
      label: "A1",
      status: "done",
      attempt: 1,
      elapsed: "42s",
      costLabel: "$0.45",
      output: "All checks passed.",
    },
    { id: "a2", label: "A2", status: "queued" },
  ],
};

describe("agent-crew pure helpers", () => {
  test("formats status line from status, attempt, and current step", () => {
    expect(
      formatMemberStatusLine({ status: "running", attempt: 2, currentStep: "run_tests" }),
    ).toBe("Running · attempt 2 · current step run_tests");
    expect(formatMemberStatusLine({ status: "done" })).toBe("Done");
    expect(formatMemberStatusLine({ status: "failed", attempt: 1 })).toBe("Failed · attempt 1");
  });
});

describe("agent-crew browser interactions", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    fixture = await buildPieceFixture({
      name: "agent-crew",
      title: "AgentCrew interaction fixture",
      pieceDir: import.meta.dir,
      beforeId: "before-crew",
      beforeLabel: "Before crew",
      hostId: "crew-host",
      afterId: "after-crew",
      afterLabel: "After crew",
      harnessCode: `import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  AgentCrew,
  type AgentCrewLead,
  type AgentCrewMember,
} from ${JSON.stringify(resolve(import.meta.dir, "index.tsx"))};

const DEFAULT_LEAD: AgentCrewLead = ${JSON.stringify(T15_LEAD_FIXTURE)};
const DEFAULT_MEMBERS: AgentCrewMember[] = ${JSON.stringify(T15_MEMBERS_FIXTURE)};
const host = document.getElementById("crew-host")!;
const root = createRoot(host);

function renderCrew(
  lead: AgentCrewLead | undefined,
  members: AgentCrewMember[],
  title = "T-15 crew",
) {
  flushSync(() => {
    root.render(<AgentCrew key={title} title={title} lead={lead} members={members} />);
  });
}

renderCrew(DEFAULT_LEAD, DEFAULT_MEMBERS);
(window as unknown as {
  __agentCrewFixture: { renderCrew: typeof renderCrew };
}).__agentCrewFixture = { renderCrew };
document.documentElement.dataset.fixtureReady = "yes";
`,
    });
  }, 45_000);

  afterAll(() => {
    fixture?.cleanup();
  });

  for (const viewport of PIECE_VIEWPORTS) {
    test(
      `inspects S5 via Tab+Enter and tap with attempt 2 status and no elapsed or charge (${viewport.name})`,
      async () => {
        await withPiecePage(fixture, viewport, async (page) => {
          const initial = await page.evaluate(() => {
            const card = document.querySelector<HTMLElement>('[data-slot="card"]')!;
            const cardStyle = getComputedStyle(card);
            const s5Btn = document.querySelector<HTMLButtonElement>('button[data-agent-crew-member="s5"]')!;
            const memberStatuses = Array.from(
              document.querySelectorAll<HTMLElement>('[data-slot="agent-crew-member"]'),
            ).map((li) => ({
              id: li.getAttribute("data-member-id"),
              status: li.querySelector('[data-slot="agent-crew-member-status"]')?.textContent?.trim(),
              expanded: li.querySelector('button[data-slot="collapsible-trigger"]')?.getAttribute("aria-expanded"),
            }));
            return {
              hasCollapsibles: document.querySelectorAll('[data-slot="collapsible"]').length === 6,
              hasTriggers: document.querySelectorAll('button[data-slot="collapsible-trigger"]').length === 6,
              leadLabel: document.querySelector('[data-slot="agent-crew-lead-label"]')?.textContent?.trim(),
              cardBorderWidth: parseFloat(cardStyle.borderTopWidth),
              cardRadius: parseFloat(cardStyle.borderTopLeftRadius),
              cardShadow: cardStyle.boxShadow,
              cardBg: cardStyle.backgroundColor,
              s5UnfocusedShadow: getComputedStyle(s5Btn).boxShadow,
              memberStatuses,
              hasDetailOpen: document.querySelector('[data-slot="agent-crew-detail"]') !== null,
              overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(initial.hasCollapsibles).toBe(true);
          expect(initial.hasTriggers).toBe(true);
          expect(initial.leadLabel).toBe("T-15 crew lead");
          expect(initial.cardBorderWidth).toBeGreaterThanOrEqual(1);
          expect(initial.cardRadius).toBeGreaterThan(0);
          expect(initial.cardShadow).not.toBe("none");
          expect(initial.cardBg).not.toBe("rgba(0, 0, 0, 0)");
          expect(initial.memberStatuses).toEqual([
            { id: "s1", status: "Done", expanded: "false" },
            { id: "s2", status: "Done", expanded: "false" },
            { id: "s3", status: "Done", expanded: "false" },
            { id: "s4", status: "Done", expanded: "false" },
            { id: "s5", status: "Running", expanded: "false" },
            { id: "s6", status: "Failed", expanded: "false" },
          ]);
          expect(initial.hasDetailOpen).toBe(false);
          expect(initial.overflow).toBe(false);

          // Keyboard Tab+Enter to S5
          await page.locator("#before-crew").focus();
          for (let i = 0; i < 5; i += 1) {
            await page.keyboard.press("Tab");
          }
          await page.waitForFunction((unfocusedShadow: string) => {
            const el = document.querySelector<HTMLButtonElement>('button[data-agent-crew-member="s5"]');
            return Boolean(el && document.activeElement === el && getComputedStyle(el).boxShadow !== unfocusedShadow);
          }, initial.s5UnfocusedShadow);

          await page.keyboard.press("Enter");
          await page.waitForFunction(
            () => document.querySelector('button[data-agent-crew-member="s5"]')?.getAttribute("aria-expanded") === "true",
          );

          const s5AfterEnter = await page.evaluate(() => {
            const li = document.querySelector<HTMLElement>('[data-member-id="s5"]')!;
            const trigger = li.querySelector<HTMLButtonElement>('button[data-agent-crew-member="s5"]')!;
            const content = li.querySelector<HTMLElement>('[data-slot="collapsible-content"]')!;
            const detail = li.querySelector<HTMLElement>('[data-slot="agent-crew-detail"]')!;
            return {
              activeMember: document.activeElement?.getAttribute("data-agent-crew-member"),
              expanded: trigger.getAttribute("aria-expanded"),
              controls: trigger.getAttribute("aria-controls"),
              contentId: content.id,
              statusLine: detail.querySelector('[data-slot="agent-crew-status-line"]')?.textContent?.trim(),
              outputText: detail.querySelector('[data-slot="agent-crew-output"]')?.textContent?.trim(),
              detailText: detail.textContent?.trim() ?? "",
              hasDetailsList: detail.querySelector('[data-slot="agent-crew-details"]') !== null,
              overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(s5AfterEnter.activeMember).toBe("s5");
          expect(s5AfterEnter.expanded).toBe("true");
          expect(s5AfterEnter.controls).toBe(s5AfterEnter.contentId);
          expect(s5AfterEnter.statusLine).toBe("Running · attempt 2 · current step run_tests");
          expect(s5AfterEnter.outputText).toBe("Output not kept");
          expect(s5AfterEnter.hasDetailsList).toBe(false);
          expect(s5AfterEnter.detailText).not.toContain("$");
          expect(s5AfterEnter.detailText.toLowerCase()).not.toContain("elapsed");
          expect(s5AfterEnter.detailText.toLowerCase()).not.toContain("estimate");
          expect(s5AfterEnter.detailText.toLowerCase()).not.toContain("cost");
          expect(s5AfterEnter.detailText).not.toMatch(/\b\d+\s*(ms|s|sec|min|m|h)\b/i);
          expect(s5AfterEnter.overflow).toBe(false);

          // Enter again closes S5 while keeping focus on S5
          await page.keyboard.press("Enter");
          await page.waitForFunction(
            () => document.querySelector('button[data-agent-crew-member="s5"]')?.getAttribute("aria-expanded") === "false",
          );
          expect(
            await page.evaluate(() => document.activeElement?.getAttribute("data-agent-crew-member")),
          ).toBe("s5");

          // Pointer tap on S5 opens same attempt 2 details
          await activateControl(page.locator('button[data-agent-crew-member="s5"]'), viewport.hasTouch);
          await page.waitForFunction(
            () => document.querySelector('button[data-agent-crew-member="s5"]')?.getAttribute("aria-expanded") === "true",
          );
          const s5AfterTap = await page.evaluate(() => {
            const detail = document.querySelector<HTMLElement>('[data-member-id="s5"] [data-slot="agent-crew-detail"]')!;
            return {
              statusLine: detail.querySelector('[data-slot="agent-crew-status-line"]')?.textContent?.trim(),
              outputText: detail.querySelector('[data-slot="agent-crew-output"]')?.textContent?.trim(),
              detailText: detail.textContent?.trim() ?? "",
            };
          });
          expect(s5AfterTap.statusLine).toBe("Running · attempt 2 · current step run_tests");
          expect(s5AfterTap.outputText).toBe("Output not kept");
          expect(s5AfterTap.detailText).not.toContain("$");

          // Pointer tap on S6 switches open detail to failed worker S6
          await activateControl(page.locator('button[data-agent-crew-member="s6"]'), viewport.hasTouch);
          await page.waitForFunction(
            () =>
              document.querySelector('button[data-agent-crew-member="s6"]')?.getAttribute("aria-expanded") === "true" &&
              document.querySelector('button[data-agent-crew-member="s5"]')?.getAttribute("aria-expanded") === "false",
          );
          const s6Detail = await page.evaluate(() =>
            document
              .querySelector('[data-member-id="s6"] [data-slot="agent-crew-detail"]')
              ?.textContent?.trim(),
          );
          expect(s6Detail).toContain("Failed · attempt 1");
          expect(s6Detail).toContain("Asset check exited 1.");

          // Props-driven check: swap to a different crew with explicit elapsed/cost on A1
          await page.evaluate((alt: { lead: AgentCrewLead; members: AgentCrewMember[] }) => {
            const fx = (window as unknown as {
              __agentCrewFixture: {
                renderCrew: (lead: AgentCrewLead | undefined, members: AgentCrewMember[], title?: string) => void;
              };
            }).__agentCrewFixture;
            fx.renderCrew(alt.lead, alt.members, "Other crew");
          }, ALT_CREW_FIXTURE);

          await activateControl(page.locator('button[data-agent-crew-member="a1"]'), viewport.hasTouch);
          await page.waitForFunction(
            () => document.querySelector('button[data-agent-crew-member="a1"]')?.getAttribute("aria-expanded") === "true",
          );

          const altText = await page.evaluate(() => document.getElementById("crew-host")?.textContent ?? "");
          expect(altText).toContain("W-9 lead");
          expect(altText).toContain("Elapsed");
          expect(altText).toContain("42s");
          expect(altText).toContain("Cost");
          expect(altText).toContain("$0.45");
          expect(altText).not.toContain("T-15");
          expect(altText).not.toContain("run_tests");
          expect(altText).not.toContain("Output not kept");
        });
      },
      25_000,
    );
  }
});
