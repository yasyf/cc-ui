import { beforeAll, describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import type { Browser, Page } from "playwright-core";
import {
  COORDINATOR_SUMMARY,
  PRACTICE_BANNER_TEXT,
  T14_RUN_ROWS,
  T14_SUMMARY,
  T14_V1_SEQUENCE_ACTOR,
  T14_V1_SEQUENCE_CALLS,
  T15_SUMMARY,
  T15_WORKER_ROWS,
  deriveCoordinatorSummary,
  deriveT14Summary,
  deriveT15Summary,
} from "../src/demos/orchard-practice/data.ts";
import { UNPAIRED_REPLIES_TEXT } from "../src/pieces/agent-sequence/index.tsx";
import { getBrowser } from "./browser.ts";

const REPO_ROOT = resolve(import.meta.dir, "..");
const DEMO_SRC_DIR = resolve(REPO_ROOT, "src/demos/orchard-practice");
const DEMO_OUT_DIR = resolve(REPO_ROOT, "demos/orchard-practice");
const UPSTREAM_SHADCN_REVISION = "3f0c4acdb926c227e3d39f500802815f8de261c3";

const NINE_PIECE_DIRS = [
  "agent-lanes",
  "agent-task-card",
  "agent-branches",
  "fan-out-grid",
  "agent-tree",
  "agent-crew",
  "multi-agent-run",
  "agent-group",
  "agent-sequence",
] as const;

function startDemoServer() {
  const mime: Record<string, string> = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".txt": "text/plain; charset=utf-8",
  };
  return Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(req) {
      const pathname = new URL(req.url).pathname;
      const rel = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
      if (rel.includes("..")) return new Response("Forbidden", { status: 403 });
      const file = join(DEMO_OUT_DIR, rel);
      if (!existsSync(file)) return new Response("Not Found", { status: 404 });
      return new Response(Bun.file(file), {
        headers: {
          "content-type": mime[extname(file)] ?? "application/octet-stream",
        },
      });
    },
  });
}

async function auditLayoutAndTouch(
  page: Page,
  requireTouch44: boolean,
): Promise<{
  overflow: boolean;
  storageCount: number;
  headPropertyStyle: boolean;
  shadowAtProperty: boolean;
  visibleButtonCount: number;
  undersizedButtons: Array<{ label: string; width: number; height: number }>;
}> {
  return page.evaluate((checkTouch: boolean) => {
    const host = document.getElementById("orchard-practice-host")!;
    const shadow = host.shadowRoot!;
    const styleText =
      shadow.querySelector("style[data-cc-ui-orchard-practice-styles]")
        ?.textContent ?? "";
    const buttons = Array.from(shadow.querySelectorAll<HTMLButtonElement>("button"));
    const visibleButtons = buttons.filter((btn) => {
      if (btn.closest("[hidden]")) return false;
      const rect = btn.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    });
    const undersizedButtons: Array<{ label: string; width: number; height: number }> = [];
    if (checkTouch) {
      for (const btn of visibleButtons) {
        const rect = btn.getBoundingClientRect();
        if (rect.height < 44 || rect.width < 44) {
          undersizedButtons.push({
            label: (btn.getAttribute("aria-label") ?? btn.textContent ?? "").trim(),
            width: Math.round(rect.width * 100) / 100,
            height: Math.round(rect.height * 100) / 100,
          });
        }
      }
    }
    return {
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      storageCount: localStorage.length + sessionStorage.length,
      headPropertyStyle:
        document.head.querySelector("style[data-cc-ui-shadcn-properties]") !== null,
      shadowAtProperty: /@property\b/.test(styleText),
      visibleButtonCount: visibleButtons.length,
      undersizedButtons,
    };
  }, requireTouch44);
}

async function tabToShadowSelector(
  page: Page,
  selector: string,
  maxPresses = 40,
): Promise<{
  reached: boolean;
  focusVisible: boolean;
  boxShadow: string;
}> {
  for (let i = 0; i < maxPresses; i += 1) {
    await page.keyboard.press("Tab");
    const hit = await page.evaluate((sel: string) => {
      const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
      const active = shadow?.activeElement as HTMLElement | null;
      if (!active || !active.matches(sel)) return null;
      return {
        reached: true,
        focusVisible: active.matches(":focus-visible"),
        boxShadow: getComputedStyle(active).boxShadow,
      };
    }, selector);
    if (hit) return hit;
  }
  return { reached: false, focusVisible: false, boxShadow: "none" };
}

async function assertUnavailableForcedFocus(
  page: Page,
  activeSel: string,
  enabledSel: string,
  surfaceSel: string,
): Promise<void> {
  const normalOpacity = await page.evaluate((sel: string) => {
    const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
    return getComputedStyle(shadow.querySelector<HTMLButtonElement>(sel)!).opacity;
  }, activeSel);
  expect(normalOpacity).toBe("0.5");

  await page.emulateMedia({ forcedColors: "active" });
  try {
    const state = await page.evaluate(
      (args: { activeSel: string; enabledSel: string; surfaceSel: string }) => {
        const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
        const activeBtn = shadow.querySelector<HTMLButtonElement>(args.activeSel)!;
        const enabledBtn = shadow.querySelector<HTMLButtonElement>(args.enabledSel)!;
        const surface = shadow.querySelector<HTMLElement>(args.surfaceSel)!;
        const style = getComputedStyle(activeBtn);
        return {
          forced: window.matchMedia("(forced-colors: active)").matches,
          active: shadow.activeElement === activeBtn,
          focusVisible: activeBtn.matches(":focus-visible"),
          ariaDisabled: activeBtn.getAttribute("aria-disabled"),
          opacity: style.opacity,
          boxShadow: style.boxShadow,
          outlineStyle: style.outlineStyle,
          outlineWidth: parseFloat(style.outlineWidth),
          outlineOffset: parseFloat(style.outlineOffset),
          outlineColor: style.outlineColor,
          color: style.color,
          borderColor: style.borderTopColor,
          enabledColor: getComputedStyle(enabledBtn).color,
          surfaceBg: getComputedStyle(surface).backgroundColor,
          idleOutlineStyle: getComputedStyle(enabledBtn).outlineStyle,
        };
      },
      { activeSel, enabledSel, surfaceSel },
    );
    expect(state.forced).toBe(true);
    expect(state.active).toBe(true);
    expect(state.focusVisible).toBe(true);
    expect(state.ariaDisabled).toBe("true");
    expect(state.opacity).toBe("1");
    expect(state.boxShadow).toBe("none");
    expect(state.outlineStyle).toBe("solid");
    expect(state.outlineWidth).toBeGreaterThanOrEqual(2);
    expect(state.outlineOffset).toBeGreaterThanOrEqual(2);
    expect(state.outlineColor).not.toBe("rgba(0, 0, 0, 0)");
    expect(state.outlineColor).not.toBe("transparent");
    expect(state.outlineColor).not.toBe(state.surfaceBg);
    expect(state.color).not.toBe("rgba(0, 0, 0, 0)");
    expect(state.color).not.toBe(state.surfaceBg);
    expect(state.color).not.toBe(state.enabledColor);
    expect(state.borderColor).toBe(state.color);
    expect(state.idleOutlineStyle).toBe("none");
  } finally {
    await page.emulateMedia({ forcedColors: "none" });
  }
}

describe("orchard practice dataset, standalone bundle, and notices", () => {
  test("derives T-14, T-15, and Coordinator totals directly from row arrays", () => {
    const t14 = deriveT14Summary(T14_RUN_ROWS);
    const t15 = deriveT15Summary(T15_WORKER_ROWS);
    const coord = deriveCoordinatorSummary(t14, t15);

    expect(t14).toEqual({
      runCount: 5,
      totalDurationMinutes: 56,
      totalDuration: "56 min",
      totalCostCents: 528,
      totalCost: "$5.28",
      reworkCount: 1,
    });
    expect(t15).toEqual({
      workerCount: 6,
      recordedRunCount: 6,
      initialAttemptCostCents: 60,
      initialAttemptCost: "$0.60",
      totalCostCents: 360,
      totalCost: "$3.60",
      doneCount: 4,
      runningIds: ["S5"],
      failedIds: ["S6"],
      hasUnknownRetryCost: true,
    });
    expect(coord).toEqual({
      runCount: 11,
      totalCostCents: 888,
      totalCost: "$8.88",
    });
    expect(T14_SUMMARY).toEqual(t14);
    expect(T15_SUMMARY).toEqual(t15);
    expect(COORDINATOR_SUMMARY).toEqual(coord);
    expect(T14_V1_SEQUENCE_ACTOR).toBe("Reviewer V1");
    expect(T14_V1_SEQUENCE_CALLS).toEqual([
      {
        id: "v1-read-file",
        tool: "read_file",
        at: "6:32 AM",
        outcome: "succeeded",
        duration: "40 ms",
        cleanedArguments: [{ name: "path", value: "site/map.js" }],
      },
      {
        id: "v1-run-tests",
        tool: "run_tests",
        at: "6:33 AM",
        outcome: "failed",
        duration: "12.4 s",
        cleanedArguments: [{ name: "filter", value: "map label 390" }],
      },
      {
        id: "v1-grep",
        tool: "grep",
        at: "6:39 AM",
        outcome: "succeeded",
        duration: "0.2 s",
        cleanedArguments: [{ name: "pattern", value: "label-width" }],
      },
    ]);
  });

  test("tracks a standalone zero-import JS bundle, scoped styles, real nine pieces, and matching license notices", () => {
    const bundlePath = resolve(DEMO_OUT_DIR, "orchard-practice.js");
    const htmlPath = resolve(DEMO_OUT_DIR, "index.html");
    const outNoticesPath = resolve(
      DEMO_OUT_DIR,
      "orchard-practice.THIRD-PARTY-NOTICES.txt",
    );
    const srcNoticesPath = resolve(DEMO_SRC_DIR, "THIRD-PARTY-NOTICES.txt");

    expect(existsSync(bundlePath)).toBe(true);
    expect(existsSync(htmlPath)).toBe(true);
    expect(existsSync(outNoticesPath)).toBe(true);

    const bundle = readFileSync(bundlePath, "utf8");
    const transpiler = new Bun.Transpiler({ loader: "js" });
    const scan = transpiler.scan(bundle);
    expect(scan.imports).toEqual([]);
    expect(scan.exports.sort()).toEqual([
      "ORCHARD_STEPS",
      "mount",
      "mountOrchardPractice",
    ]);
    expect(/@property\b/.test(bundle)).toBe(false);
    expect(bundle).not.toContain("data-cc-ui-shadcn-properties");

    const html = readFileSync(htmlPath, "utf8");
    expect(html).not.toMatch(/https?:\/\//);
    expect(html).toContain("./orchard-practice.js");

    const srcNotices = readFileSync(srcNoticesPath, "utf8");
    const outNotices = readFileSync(outNoticesPath, "utf8");
    expect(outNotices).toBe(srcNotices);
    expect(outNotices).toContain("demos/orchard-practice/orchard-practice.js");
    expect(outNotices).toContain("react@19.3.1");
    expect(outNotices).toContain("react-dom@19.3.1");
    expect(outNotices).toContain("radix-ui@1.9.1");
    expect(outNotices).toContain("class-variance-authority@0.7.1");
    expect(outNotices).toContain("cn@0.2.6");
    expect(outNotices).toContain("tailwindcss@4.3.5");
    expect(outNotices).toContain(UPSTREAM_SHADCN_REVISION);

    const styles = readFileSync(resolve(DEMO_SRC_DIR, "styles.css"), "utf8");
    expect(styles).toContain('@source "../../shadcn";');
    expect(styles).toContain('@source "../../pieces/agent-shared";');
    for (const dir of NINE_PIECE_DIRS) {
      expect(styles).toContain(`@source "../../pieces/${dir}";`);
    }

    const appSource = readFileSync(resolve(DEMO_SRC_DIR, "app.tsx"), "utf8");
    for (const dir of NINE_PIECE_DIRS) {
      expect(appSource).toContain(`../../pieces/${dir}/index.tsx`);
    }
    expect(appSource).not.toMatch(/https?:\/\//);
  });
});

describe("orchard practice standalone demo interactions", () => {
  let browser: Browser;

  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "walks T-15 and separate T-14 via touch at 390x844 with >=44px targets including Hide, zero overflow, and reset",
    async () => {
      const server = startDemoServer();
      const context = await browser.newContext({
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
      });
      const page = await context.newPage();
      const errors: string[] = [];
      const requests: string[] = [];
      page.on("pageerror", (err) => errors.push(err.message));
      page.on("console", (msg) => {
        if (msg.type() === "error") errors.push(msg.text());
      });
      page.on("request", (req) => requests.push(req.url()));

      const host = page.locator("#orchard-practice-host");
      const tapShadow = async (selector: string) => {
        const loc = host.locator(selector);
        await loc.evaluate((el) =>
          el.scrollIntoView({ block: "center", inline: "nearest" }),
        );
        await loc.tap();
      };

      try {
        const origin = `http://127.0.0.1:${server.port}`;
        await page.goto(`${origin}/index.html`, { waitUntil: "load" });
        await page.waitForFunction(
          () => document.documentElement.dataset.orchardPracticeReady === "yes",
        );

        expect(requests).toEqual([
          `${origin}/index.html`,
          `${origin}/orchard-practice.js`,
        ]);

        // Initial 8 AM screen leads with failed S6 and running S5, shows banner and Reset practice
        const initial = await page.evaluate(() => {
          const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
          return {
            banner: shadow.querySelector('[data-slot="practice-banner"]')?.textContent?.trim(),
            resetLabel: shadow.querySelector("button[data-demo-reset]")?.textContent?.trim(),
            leadText: shadow.querySelector('[data-slot="demo-lead-summary"]')?.textContent ?? "",
            coordMetrics: shadow
              .querySelector('button[data-agent-tree-node="coordinator"] [data-slot="agent-tree-metrics"]')
              ?.textContent?.trim(),
            t15Metrics: shadow
              .querySelector('button[data-agent-tree-node="t-15"] [data-slot="agent-tree-metrics"]')
              ?.textContent?.trim(),
            t14Metrics: shadow
              .querySelector('button[data-agent-tree-node="t-14"] [data-slot="agent-tree-metrics"]')
              ?.textContent?.trim(),
            activeStep: shadow
              .querySelector('[data-slot="demo-stage"]')
              ?.getAttribute("data-active-step"),
          };
        });

        expect(initial.banner).toBe(PRACTICE_BANNER_TEXT);
        expect(initial.resetLabel).toBe("Reset practice");
        expect(initial.leadText).toContain("8 AM");
        expect(initial.leadText).toContain("Bay C export failed");
        expect(initial.leadText).toContain("3:40 AM");
        expect(initial.leadText).toContain("Attempt 2 running run_tests");
        expect(initial.leadText).toContain("since 6:30 AM");
        expect(initial.leadText).toContain("Separate task · T-14");
        expect(initial.coordMetrics).toBe("11 runs · $8.88");
        expect(initial.t15Metrics).toBe("6 runs · $3.60");
        expect(initial.t14Metrics).toBe("5 runs · $5.28 · 56 min · 1 rework");
        expect(initial.activeStep).toBe("t15-tree-group");

        const step1Audit = await auditLayoutAndTouch(page, true);
        expect(step1Audit.overflow).toBe(false);
        expect(step1Audit.headPropertyStyle).toBe(false);
        expect(step1Audit.shadowAtProperty).toBe(false);
        expect(step1Audit.undersizedButtons).toEqual([]);

        // Step 1: select S6 in tree, then expand T-15 worker group
        await tapShadow('button[data-agent-tree-node="t-15-s6"]');
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return shadow
            ?.querySelector('[data-slot="demo-selection-result"]')
            ?.textContent?.includes("Bay C export failed at 3:40 AM");
        });

        await tapShadow("button[data-agent-group-trigger]");
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return shadow?.querySelectorAll('[data-slot="agent-group-worker"]').length === 6;
        });
        const groupAudit = await auditLayoutAndTouch(page, true);
        expect(groupAudit.overflow).toBe(false);
        expect(groupAudit.undersizedButtons).toEqual([]);

        // Step 2: Next -> FanOutGrid + AgentBranches, check S6 and S5 plus 44px Hide buttons
        await tapShadow("button[data-demo-next]");
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return (
            shadow
              ?.querySelector('[data-slot="demo-stage"]')
              ?.getAttribute("data-active-step") === "t15-grid-branches"
          );
        });

        await tapShadow('button[data-fan-out-id="S6"]');
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return Boolean(shadow?.querySelector('[data-slot="fan-out-detail"]'));
        });

        const gridDetailCheck = await page.evaluate(() => {
          const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
          const hideBtn = shadow.querySelector<HTMLButtonElement>(
            '[data-piece="fan-out-grid"] button[data-hide-detail]',
          )!;
          const rect = hideBtn.getBoundingClientRect();
          return {
            statusLine: shadow
              .querySelector('[data-slot="fan-out-detail-status"]')
              ?.textContent?.trim(),
            hideWidth: rect.width,
            hideHeight: rect.height,
            announcement: shadow
              .querySelector('[data-slot="demo-announcement"]')
              ?.textContent?.trim(),
          };
        });
        expect(gridDetailCheck.statusLine).toBe("Failed · 3:40 AM");
        expect(gridDetailCheck.hideWidth).toBeGreaterThanOrEqual(44);
        expect(gridDetailCheck.hideHeight).toBeGreaterThanOrEqual(44);
        expect(gridDetailCheck.announcement).toContain("S6");

        const gridAudit = await auditLayoutAndTouch(page, true);
        expect(gridAudit.overflow).toBe(false);
        expect(gridAudit.undersizedButtons).toEqual([]);

        await tapShadow('[data-piece="fan-out-grid"] button[data-hide-detail]');
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return shadow?.querySelector('[data-slot="fan-out-detail"]') === null;
        });

        await tapShadow('button[data-branch-id="S5"]');
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return Boolean(shadow?.querySelector('[data-slot="branch-detail"]'));
        });

        const branchDetailCheck = await page.evaluate(() => {
          const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
          const hideBtn = shadow.querySelector<HTMLButtonElement>(
            '[data-piece="agent-branches"] button[data-hide-detail]',
          )!;
          const rect = hideBtn.getBoundingClientRect();
          return {
            splitText: shadow
              .querySelector('[data-slot="branch-split"]')
              ?.textContent?.trim(),
            joinWaiters: shadow
              .querySelector('[data-slot="branch-join-waiters"]')
              ?.textContent?.trim(),
            joinFailed: shadow
              .querySelector('[data-slot="branch-join-failed"]')
              ?.textContent?.trim(),
            statusLine: shadow
              .querySelector('[data-slot="branch-detail-status"]')
              ?.textContent?.trim(),
            hideWidth: rect.width,
            hideHeight: rect.height,
          };
        });
        expect(branchDetailCheck.splitText).toContain("3 AM");
        expect(branchDetailCheck.joinWaiters).toBe("join waits for S5");
        expect(branchDetailCheck.joinFailed).toBe("Failed: S6");
        expect(branchDetailCheck.statusLine).toContain("Running (attempt 2)");
        expect(branchDetailCheck.statusLine).toContain("join waits for S5");
        expect(branchDetailCheck.hideWidth).toBeGreaterThanOrEqual(44);
        expect(branchDetailCheck.hideHeight).toBeGreaterThanOrEqual(44);

        const branchAudit = await auditLayoutAndTouch(page, true);
        expect(branchAudit.overflow).toBe(false);
        expect(branchAudit.undersizedButtons).toEqual([]);

        // Drill down from S5 selection into Step 3 (AgentCrew with S5 open)
        await tapShadow('button[data-demo-drilldown-action="open-crew-s5"]');
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return (
            shadow
              ?.querySelector('[data-slot="demo-stage"]')
              ?.getAttribute("data-active-step") === "t15-crew" &&
            shadow?.querySelector('[data-member-id="s5"] [data-slot="agent-crew-detail"]') !==
              null
          );
        });

        const crewCheck = await page.evaluate(() => {
          const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
          return {
            leadMetrics: shadow
              .querySelector('[data-slot="agent-crew-lead-metrics"]')
              ?.textContent?.trim(),
            leadSummary: shadow
              .querySelector('[data-slot="agent-crew-lead-summary"]')
              ?.textContent?.trim(),
            s5StatusLine: shadow
              .querySelector('[data-member-id="s5"] [data-slot="agent-crew-status-line"]')
              ?.textContent?.trim(),
            s5Output: shadow
              .querySelector('[data-member-id="s5"] [data-slot="agent-crew-output"]')
              ?.textContent?.trim(),
            s5Details: shadow
              .querySelector('[data-member-id="s5"] [data-slot="agent-crew-details"]')
              ?.textContent?.trim(),
          };
        });
        expect(crewCheck.leadMetrics).toBe("6 runs · $3.60");
        expect(crewCheck.leadSummary).toContain("$0.60");
        expect(crewCheck.leadSummary?.toLowerCase()).toContain("retry cost unknown");
        expect(crewCheck.s5StatusLine).toBe("Running · attempt 2 · current step run_tests");
        expect(crewCheck.s5Output).toBe("Output not kept");
        expect(crewCheck.s5Details).toContain("6:30 AM");
        expect(crewCheck.s5Details).toContain("Unknown");

        const crewAudit = await auditLayoutAndTouch(page, true);
        expect(crewAudit.overflow).toBe(false);
        expect(crewAudit.undersizedButtons).toEqual([]);

        // Step 4: Link separately to T-14 map labels replay (MultiAgentRun)
        await tapShadow('button[data-demo-drilldown-action="open-t14-replay"]');
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return (
            shadow
              ?.querySelector('[data-slot="demo-stage"]')
              ?.getAttribute("data-active-step") === "t14-replay"
          );
        });

        await tapShadow("button[data-multi-agent-run-next]");
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return shadow?.querySelector('[data-event-id="v2"]') !== null;
        });

        const replayCheck = await page.evaluate(() => {
          const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
          return {
            progress: shadow
              .querySelector('[data-slot="multi-agent-run-progress"]')
              ?.textContent?.trim(),
            reviewerStatus: shadow
              .querySelector('[data-lead-id="reviewer"] [data-slot="multi-agent-run-lead-status"]')
              ?.textContent?.trim(),
            v1Text: shadow.querySelector('[data-event-id="v1"]')?.textContent ?? "",
            v2Text: shadow.querySelector('[data-event-id="v2"]')?.textContent ?? "",
          };
        });
        expect(replayCheck.progress).toBe("5 of 5 events");
        expect(replayCheck.reviewerStatus).toBe("Done");
        expect(replayCheck.v1Text).toContain("label still overlaps at 390 px");
        expect(replayCheck.v2Text).toContain("6:53–6:58");

        const replayAudit = await auditLayoutAndTouch(page, true);
        expect(replayAudit.overflow).toBe(false);
        expect(replayAudit.undersizedButtons).toEqual([]);

        // Step 5: Next -> AgentLanes at 6:45 AM -> tap Builder -> AgentTaskCard as of 8 AM
        await tapShadow("button[data-demo-next]");
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return (
            shadow
              ?.querySelector('[data-slot="demo-stage"]')
              ?.getAttribute("data-active-step") === "t14-lanes-card"
          );
        });

        await tapShadow('button[data-lane-trigger="builder"]');
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return shadow?.querySelector('[data-piece="agent-task-card"][data-task-id="T-14"]') !== null;
        });
        expect(
          await page.evaluate(() => {
            const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
            const inView = (sel: string) => {
              const r = shadow.querySelector<HTMLElement>(sel)?.getBoundingClientRect();
              return Boolean(
                r && r.height > 0 && r.top >= -1 && r.bottom <= window.innerHeight + 1,
              );
            };
            return {
              builderInView: inView('button[data-lane-trigger="builder"]'),
              headingInView: inView('[data-piece="agent-task-card"] [data-slot="card-header"]'),
              historyTriggerInView: inView('button[data-task-history-trigger="T-14"]'),
              historyFocused: Boolean(
                shadow.activeElement?.matches('button[data-task-history-trigger="T-14"]'),
              ),
            };
          }),
        ).toEqual({
          builderInView: true,
          headingInView: true,
          historyTriggerInView: true,
          historyFocused: false,
        });

        await tapShadow('button[data-task-history-trigger="T-14"]');
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return shadow?.querySelectorAll('[data-slot="task-run"]').length === 5;
        });

        const taskCardCheck = await page.evaluate(() => {
          const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
          const v1Sequence = shadow.querySelector<HTMLElement>(
            '[data-run-id="V1"] [data-piece="agent-sequence"]',
          );
          const v1Steps = v1Sequence
            ? Array.from(
                v1Sequence.querySelectorAll<HTMLElement>('[data-slot="sequence-step"]'),
              ).map((stepEl) => {
                const outcomeEl = stepEl.querySelector<HTMLElement>(
                  '[data-slot="sequence-outcome"]',
                );
                return [
                  stepEl.getAttribute("data-step-index"),
                  stepEl.querySelector('[data-slot="sequence-tool"]')?.textContent?.trim(),
                  stepEl.querySelector('[data-slot="sequence-time"]')?.textContent?.trim(),
                  outcomeEl?.textContent?.trim(),
                  outcomeEl?.getAttribute("data-variant"),
                ];
              })
            : [];
          return {
            replayBadge: shadow
              .querySelector('[data-slot="agent-lanes-replay-badge"]')
              ?.textContent?.trim(),
            totals: shadow
              .querySelector('[data-slot="task-card-totals"]')
              ?.textContent?.trim(),
            rework: shadow
              .querySelector('[data-slot="task-card-rework"]')
              ?.textContent?.trim(),
            scope: shadow
              .querySelector('[data-slot="task-card-history-scope"]')
              ?.textContent?.trim(),
            timeframeNote: shadow
              .querySelector('[data-slot="task-card-timeframe-note"]')
              ?.textContent?.trim(),
            historyTriggerCount: shadow.querySelectorAll(
              "button[data-task-history-trigger]",
            ).length,
            runIds: Array.from(
              shadow.querySelectorAll<HTMLElement>('[data-slot="task-run"]'),
            ).map((el) => el.getAttribute("data-run-id")),
            v1Note: shadow
              .querySelector('[data-run-id="V1"] [data-slot="task-run-note"]')
              ?.textContent?.trim(),
            v1SequenceSummary: v1Sequence
              ?.querySelector('[data-slot="sequence-summary"]')
              ?.textContent?.trim(),
            v1SequenceReplyNote: v1Sequence
              ?.querySelector('[data-slot="sequence-reply-note"]')
              ?.textContent?.trim(),
            v1SequenceSteps: v1Steps,
            v1SequenceDetailOpen: Boolean(
              v1Sequence?.querySelector('[data-slot="sequence-detail"]'),
            ),
          };
        });
        expect(taskCardCheck.replayBadge).toBe("Replay · 6:45 AM");
        expect(taskCardCheck.totals).toBe("56 min · $5.28");
        expect(taskCardCheck.rework).toBe("1 rework");
        expect(taskCardCheck.scope).toBe("Completed history · as of 8 AM");
        expect(taskCardCheck.timeframeNote).toBe("Distinct from 6:45 AM replay");
        expect(taskCardCheck.historyTriggerCount).toBe(1);
        expect(taskCardCheck.runIds).toEqual(["R1", "B1", "V1", "B2", "V2"]);
        expect(taskCardCheck.v1Note).toBe("label still overlaps at 390 px");
        expect(taskCardCheck.v1SequenceSummary).toBe(
          "3 calls · 2 succeeded · 1 failed",
        );
        expect(taskCardCheck.v1SequenceReplyNote).toBe(UNPAIRED_REPLIES_TEXT);
        expect(taskCardCheck.v1SequenceSteps).toEqual([
          ["1", "read_file", "6:32 AM", "Succeeded", "secondary"],
          ["2", "run_tests", "6:33 AM", "Failed", "destructive"],
          ["3", "grep", "6:39 AM", "Succeeded", "secondary"],
        ]);
        expect(taskCardCheck.v1SequenceDetailOpen).toBe(false);

        await tapShadow(
          '[data-run-id="V1"] [data-piece="agent-sequence"] button[data-sequence-step="2"]',
        );
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return (
            shadow?.querySelector('[data-run-id="V1"] [data-slot="sequence-detail"]') !==
            null
          );
        });

        const v1FailedDetail = await page.evaluate(() => {
          const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
          const seq = shadow.querySelector<HTMLElement>(
            '[data-run-id="V1"] [data-piece="agent-sequence"]',
          )!;
          const detail = seq.querySelector<HTMLElement>('[data-slot="sequence-detail"]')!;
          const names = Array.from(
            detail.querySelectorAll<HTMLElement>('[data-slot="sequence-arg-name"]'),
          ).map((el) => el.textContent?.trim());
          const values = Array.from(
            detail.querySelectorAll<HTMLElement>('[data-slot="sequence-arg-value"]'),
          ).map((el) => el.textContent?.trim());
          return {
            outcomeLine: detail
              .querySelector('[data-slot="sequence-detail-outcome"]')
              ?.textContent?.trim(),
            args: names.map((name, idx) => [name, values[idx]]),
            replyNote: detail
              .querySelector('[data-slot="sequence-detail-reply-note"]')
              ?.textContent?.trim(),
            sequenceText: seq.textContent ?? "",
          };
        });
        expect(v1FailedDetail.outcomeLine).toBe("Failed · 12.4 s");
        expect(v1FailedDetail.args).toEqual([["filter", "map label 390"]]);
        expect(v1FailedDetail.replyNote).toBe(UNPAIRED_REPLIES_TEXT);
        expect(v1FailedDetail.sequenceText).not.toMatch(/\b(token|retry|approve)\b/i);

        const step5Audit = await auditLayoutAndTouch(page, true);
        expect(step5Audit.overflow).toBe(false);
        expect(step5Audit.undersizedButtons).toEqual([]);

        // Reset practice returns cleanly to Step 1 with cleared state
        await tapShadow("button[data-demo-reset]");
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return (
            shadow
              ?.querySelector('[data-slot="demo-stage"]')
              ?.getAttribute("data-active-step") === "t15-tree-group"
          );
        });

        const afterReset = await page.evaluate(() => {
          const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
          return {
            announcement: shadow
              .querySelector('[data-slot="demo-announcement"]')
              ?.textContent?.trim(),
            groupExpanded: shadow
              .querySelector("button[data-agent-group-trigger]")
              ?.getAttribute("aria-expanded"),
            selectedNodes: shadow.querySelectorAll('[data-agent-tree-node][data-selected="true"]')
              .length,
          };
        });
        expect(afterReset.announcement).toBe("Practice reset to the 8 AM overview.");
        expect(afterReset.groupExpanded).toBe("false");
        expect(afterReset.selectedNodes).toBe(0);

        const resetAudit = await auditLayoutAndTouch(page, true);
        expect(resetAudit.overflow).toBe(false);
        expect(resetAudit.storageCount).toBe(0);
        expect(resetAudit.undersizedButtons).toEqual([]);

        // Zero network calls during demo interactions
        expect(requests).toEqual([
          `${origin}/index.html`,
          `${origin}/orchard-practice.js`,
        ]);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
        server.stop(true);
      }
    },
    45_000,
  );

  test(
    "walks full demo via keyboard at 1280x800 with visible focus, Escape focus return, Back/Next, and Reset practice",
    async () => {
      const server = startDemoServer();
      const context = await browser.newContext({
        viewport: { width: 1280, height: 800 },
        hasTouch: false,
      });
      const page = await context.newPage();
      const errors: string[] = [];
      const requests: string[] = [];
      page.on("pageerror", (err) => errors.push(err.message));
      page.on("console", (msg) => {
        if (msg.type() === "error") errors.push(msg.text());
      });
      page.on("request", (req) => requests.push(req.url()));

      try {
        const origin = `http://127.0.0.1:${server.port}`;
        await page.goto(`${origin}/index.html`, { waitUntil: "load" });
        await page.waitForFunction(
          () => document.documentElement.dataset.orchardPracticeReady === "yes",
        );

        expect(requests).toEqual([
          `${origin}/index.html`,
          `${origin}/orchard-practice.js`,
        ]);

        const initialAudit = await auditLayoutAndTouch(page, false);
        expect(initialAudit.overflow).toBe(false);
        expect(initialAudit.headPropertyStyle).toBe(false);
        expect(initialAudit.shadowAtProperty).toBe(false);
        expect(initialAudit.storageCount).toBe(0);

        const unfocusedResetShadow = await page.evaluate(() => {
          const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
          return getComputedStyle(shadow.querySelector("button[data-demo-reset]")!).boxShadow;
        });

        // 1. Tab reaches Reset practice with visible focus-visible ring
        const resetFocus = await tabToShadowSelector(page, "button[data-demo-reset]", 5);
        expect(resetFocus.reached).toBe(true);
        expect(resetFocus.focusVisible).toBe(true);
        expect(resetFocus.boxShadow).not.toBe("none");
        expect(resetFocus.boxShadow).not.toBe(unfocusedResetShadow);

        // 2. Step 1: Tab into Coordinator tree, ArrowDown to S6, Enter selects, Escape returns focus
        const coordFocus = await tabToShadowSelector(
          page,
          'button[data-agent-tree-node="coordinator"]',
          20,
        );
        expect(coordFocus.reached).toBe(true);
        expect(coordFocus.focusVisible).toBe(true);

        await page.keyboard.press("ArrowDown"); // t-15
        await page.keyboard.press("ArrowDown"); // t-15-s6
        await page.keyboard.press("Enter");
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return shadow
            ?.querySelector('[data-slot="demo-selection-result"]')
            ?.textContent?.includes("Bay C export failed at 3:40 AM");
        });

        await page.keyboard.press("Escape");
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return (
            shadow?.querySelector('button[data-agent-tree-node="t-15-s6"]')?.getAttribute(
              "data-selected",
            ) === "false"
          );
        });
        const treeEscActive = await page.evaluate(() => {
          const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
          return {
            activeNode: shadow.activeElement?.getAttribute("data-agent-tree-node") ?? null,
            announcement: shadow
              .querySelector('[data-slot="demo-announcement"]')
              ?.textContent?.trim(),
          };
        });
        expect(treeEscActive.activeNode).toBe("t-15-s6");
        expect(treeEscActive.announcement).toContain("focus returned");

        // Tab to AgentGroup trigger and expand via Enter
        const groupFocus = await tabToShadowSelector(
          page,
          "button[data-agent-group-trigger]",
          10,
        );
        expect(groupFocus.reached).toBe(true);
        expect(groupFocus.focusVisible).toBe(true);
        await page.keyboard.press("Enter");
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return shadow?.querySelectorAll('[data-slot="agent-group-worker"]').length === 6;
        });

        // 3. Plain Next and Back controls via keyboard
        await page.evaluate(() => {
          const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
          shadow.querySelector<HTMLButtonElement>("button[data-demo-back]")?.focus();
        });
        const nextFocus = await tabToShadowSelector(page, "button[data-demo-next]", 5);
        expect(nextFocus.reached).toBe(true);
        expect(nextFocus.focusVisible).toBe(true);
        await page.keyboard.press("Enter");
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return (
            shadow
              ?.querySelector('[data-slot="demo-stage"]')
              ?.getAttribute("data-active-step") === "t15-grid-branches"
          );
        });

        // Back returns to Step 1, then Next returns to Step 2
        await page.keyboard.press("Shift+Tab");
        await page.keyboard.press("Enter");
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return (
            shadow
              ?.querySelector('[data-slot="demo-stage"]')
              ?.getAttribute("data-active-step") === "t15-tree-group"
          );
        });
        await assertUnavailableForcedFocus(
          page,
          "button[data-demo-back]",
          "button[data-demo-next]",
          '[data-slot="demo-nav"]',
        );
        await page.keyboard.press("Tab");
        await page.keyboard.press("Enter");
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return (
            shadow
              ?.querySelector('[data-slot="demo-stage"]')
              ?.getAttribute("data-active-step") === "t15-grid-branches"
          );
        });

        // 4. Step 2: FanOutGrid 3-column arrows -> S6 -> Enter -> Tab to Hide -> Escape returns focus to S6
        const gridFocus = await tabToShadowSelector(page, 'button[data-fan-out-id="S1"]', 15);
        expect(gridFocus.reached).toBe(true);
        expect(gridFocus.focusVisible).toBe(true);
        await page.keyboard.press("ArrowRight"); // S2
        await page.keyboard.press("ArrowRight"); // S3
        await page.keyboard.press("ArrowDown"); // S6
        await page.keyboard.press("Enter");
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return Boolean(shadow?.querySelector('[data-slot="fan-out-detail"]'));
        });

        const gridHideFocus = await tabToShadowSelector(
          page,
          '[data-piece="fan-out-grid"] button[data-hide-detail]',
          5,
        );
        expect(gridHideFocus.reached).toBe(true);
        expect(gridHideFocus.focusVisible).toBe(true);
        await page.keyboard.press("Escape");
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return shadow?.querySelector('[data-slot="fan-out-detail"]') === null;
        });
        expect(
          await page.evaluate(
            () =>
              document
                .getElementById("orchard-practice-host")!
                .shadowRoot!.activeElement?.getAttribute("data-fan-out-id") ?? null,
          ),
        ).toBe("S6");

        // AgentBranches: Tab to S1 -> ArrowDown to S5 -> Enter -> Tab to Hide -> Escape returns focus to S5
        const branchFocus = await tabToShadowSelector(page, 'button[data-branch-id="S1"]', 5);
        expect(branchFocus.reached).toBe(true);
        expect(branchFocus.focusVisible).toBe(true);
        for (let i = 0; i < 4; i += 1) {
          await page.keyboard.press("ArrowDown");
        }
        await page.keyboard.press("Enter");
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return Boolean(shadow?.querySelector('[data-slot="branch-detail"]'));
        });

        const branchHideFocus = await tabToShadowSelector(
          page,
          '[data-piece="agent-branches"] button[data-hide-detail]',
          5,
        );
        expect(branchHideFocus.reached).toBe(true);
        await page.keyboard.press("Escape");
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return shadow?.querySelector('[data-slot="branch-detail"]') === null;
        });
        expect(
          await page.evaluate(
            () =>
              document
                .getElementById("orchard-practice-host")!
                .shadowRoot!.activeElement?.getAttribute("data-branch-id") ?? null,
          ),
        ).toBe("S5");
        expect((await auditLayoutAndTouch(page, false)).overflow).toBe(false);

        // 5. Step 3 (AgentCrew): open S5 via Enter, Escape closes and returns focus to S5
        await page.evaluate(() => {
          const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
          shadow.querySelector<HTMLButtonElement>("button[data-demo-back]")?.focus();
        });
        await tabToShadowSelector(page, "button[data-demo-next]", 5);
        await page.keyboard.press("Enter");
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return (
            shadow
              ?.querySelector('[data-slot="demo-stage"]')
              ?.getAttribute("data-active-step") === "t15-crew"
          );
        });

        const s5CrewFocus = await tabToShadowSelector(
          page,
          'button[data-agent-crew-member="s5"]',
          20,
        );
        expect(s5CrewFocus.reached).toBe(true);
        expect(s5CrewFocus.focusVisible).toBe(true);
        await page.keyboard.press("Enter");
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return (
            shadow?.querySelector('[data-member-id="s5"] [data-slot="agent-crew-detail"]') !==
            null
          );
        });
        await page.keyboard.press("Escape");
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return (
            shadow?.querySelector('[data-member-id="s5"] [data-slot="agent-crew-detail"]') ===
            null
          );
        });
        expect(
          await page.evaluate(
            () =>
              document
                .getElementById("orchard-practice-host")!
                .shadowRoot!.activeElement?.getAttribute("data-agent-crew-member") ?? null,
          ),
        ).toBe("s5");
        expect((await auditLayoutAndTouch(page, false)).overflow).toBe(false);

        // 6. Step 4 (MultiAgentRun): advance to V2 via keyboard
        await page.evaluate(() => {
          const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
          shadow.querySelector<HTMLButtonElement>("button[data-demo-back]")?.focus();
        });
        await tabToShadowSelector(page, "button[data-demo-next]", 5);
        await page.keyboard.press("Enter");
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return (
            shadow
              ?.querySelector('[data-slot="demo-stage"]')
              ?.getAttribute("data-active-step") === "t14-replay"
          );
        });

        const replayNextFocus = await tabToShadowSelector(
          page,
          "button[data-multi-agent-run-next]",
          15,
        );
        expect(replayNextFocus.reached).toBe(true);
        expect(replayNextFocus.focusVisible).toBe(true);
        await page.keyboard.press("Enter");
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return shadow?.querySelector('[data-event-id="v2"]') !== null;
        });
        await page.keyboard.press("Tab");
        await page.keyboard.press("Enter");
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return shadow?.querySelector('[data-event-id="v2"]') === null;
        });
        await assertUnavailableForcedFocus(
          page,
          "button[data-multi-agent-run-reset]",
          "button[data-multi-agent-run-next]",
          '[data-piece="multi-agent-run"]',
        );
        expect((await auditLayoutAndTouch(page, false)).overflow).toBe(false);

        // 7. Step 5 (AgentLanes + AgentTaskCard): open T-14, expand 5 runs, two Escapes return focus cleanly
        await page.evaluate(() => {
          const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
          shadow.querySelector<HTMLButtonElement>("button[data-demo-back]")?.focus();
        });
        await tabToShadowSelector(page, "button[data-demo-next]", 5);
        await page.keyboard.press("Enter");
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return (
            shadow
              ?.querySelector('[data-slot="demo-stage"]')
              ?.getAttribute("data-active-step") === "t14-lanes-card"
          );
        });

        const builderFocus = await tabToShadowSelector(
          page,
          'button[data-lane-trigger="builder"]',
          15,
        );
        expect(builderFocus.reached).toBe(true);
        expect(builderFocus.focusVisible).toBe(true);
        await page.keyboard.press("Enter");
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return shadow?.querySelector('[data-piece="agent-task-card"][data-task-id="T-14"]') !== null;
        });

        const historyFocus = await tabToShadowSelector(
          page,
          'button[data-task-history-trigger="T-14"]',
          10,
        );
        expect(historyFocus.reached).toBe(true);
        expect(historyFocus.focusVisible).toBe(true);
        await page.keyboard.press("Enter");
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return shadow?.querySelectorAll('[data-slot="task-run"]').length === 5;
        });
        expect((await auditLayoutAndTouch(page, false)).overflow).toBe(false);

        // First Escape collapses history and returns focus to history button
        await page.keyboard.press("Escape");
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return shadow?.querySelectorAll('[data-slot="task-run"]').length === 0;
        });
        expect(
          await page.evaluate(
            () =>
              document
                .getElementById("orchard-practice-host")!
                .shadowRoot!.activeElement?.getAttribute("data-task-history-trigger") ?? null,
          ),
        ).toBe("T-14");

        // Second Escape closes T-14 task card drill-down and returns focus to Builder lane trigger
        await page.keyboard.press("Escape");
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return shadow?.querySelector('[data-piece="agent-task-card"]') === null;
        });
        expect(
          await page.evaluate(
            () =>
              document
                .getElementById("orchard-practice-host")!
                .shadowRoot!.activeElement?.getAttribute("data-lane-trigger") ?? null,
          ),
        ).toBe("builder");

        // 8. Reset practice via keyboard returns to Step 1
        await page.evaluate(() => {
          const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
          shadow.querySelector<HTMLButtonElement>("button[data-demo-reset]")?.focus();
        });
        await page.keyboard.press("Enter");
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return (
            shadow
              ?.querySelector('[data-slot="demo-stage"]')
              ?.getAttribute("data-active-step") === "t15-tree-group"
          );
        });

        const finalAudit = await auditLayoutAndTouch(page, false);
        expect(finalAudit.overflow).toBe(false);
        expect(finalAudit.storageCount).toBe(0);
        expect(requests).toEqual([
          `${origin}/index.html`,
          `${origin}/orchard-practice.js`,
        ]);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
        server.stop(true);
      }
    },
    45_000,
  );

  test(
    "phone jump actions reveal targets and Next event shows appended event without page scroll or focus loss",
    async () => {
      const server = startDemoServer();
      const origin = `http://127.0.0.1:${server.port}`;

      const readViewportFit = async (page: Page, selector: string) =>
        page.evaluate((sel: string) => {
          const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
          const el = shadow.querySelector<HTMLElement>(sel);
          if (!el) return { found: false, inView: false };
          const rect = el.getBoundingClientRect();
          return {
            found: true,
            inView:
              rect.height > 0 &&
              rect.top >= -1 &&
              rect.bottom <= window.innerHeight + 1,
          };
        }, selector);

      const readDetailActionOverlap = async (page: Page, detailSel: string) =>
        page.evaluate((sel: string) => {
          const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
          const detail = shadow.querySelector<HTMLElement>(sel);
          const action = shadow.querySelector<HTMLElement>(
            '[data-slot="demo-selection-result"]',
          );
          if (!detail || !action) return true;
          const d = detail.getBoundingClientRect();
          const a = action.getBoundingClientRect();
          return (
            d.left < a.right &&
            d.right > a.left &&
            d.top < a.bottom &&
            d.bottom > a.top
          );
        }, detailSel);

      const readReplayV2State = async (page: Page) =>
        page.evaluate(() => {
          const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
          const log = shadow.querySelector<HTMLElement>('[data-slot="multi-agent-run-log"]')!;
          const v2 = shadow.querySelector<HTMLElement>('[data-event-id="v2"]')!;
          const nextBtn = shadow.querySelector<HTMLButtonElement>(
            "button[data-multi-agent-run-next]",
          )!;
          const logRect = log.getBoundingClientRect();
          const v2Rect = v2.getBoundingClientRect();
          const viewTop = logRect.top + log.clientTop;
          const viewBottom = viewTop + log.clientHeight;
          return {
            scrollY: window.scrollY,
            nextStillFocused: shadow.activeElement === nextBtn,
            v2InLog: v2Rect.top >= viewTop - 1 && v2Rect.bottom <= viewBottom + 1,
            v2InViewport: v2Rect.top >= -1 && v2Rect.bottom <= window.innerHeight + 1,
          };
        });

      try {
        for (const viewport of [
          { width: 320, height: 568 },
          { width: 390, height: 844 },
        ]) {
          const context = await browser.newContext({
            viewport,
            hasTouch: true,
            isMobile: true,
          });
          const page = await context.newPage();
          const errors: string[] = [];
          page.on("pageerror", (err) => errors.push(err.message));
          page.on("console", (msg) => {
            if (msg.type() === "error") errors.push(msg.text());
          });
          const host = page.locator("#orchard-practice-host");
          const reachAndTap = async (selector: string) => {
            const loc = host.locator(selector);
            await loc.evaluate((el) =>
              el.scrollIntoView({ block: "center", inline: "nearest" }),
            );
            await loc.tap();
          };

          try {
            await page.goto(`${origin}/index.html`, { waitUntil: "load" });
            await page.waitForFunction(
              () => document.documentElement.dataset.orchardPracticeReady === "yes",
            );

            await reachAndTap('button[data-demo-jump="t15-s6"]');
            await page.waitForFunction(() => {
              const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
              return Boolean(shadow?.querySelector('[data-slot="fan-out-detail"]'));
            });
            expect((await readViewportFit(page, '[data-slot="fan-out-detail"]')).inView).toBe(
              true,
            );
            expect(
              (await readViewportFit(page, '[data-piece="fan-out-grid"] button[data-hide-detail]'))
                .inView,
            ).toBe(true);
            expect(
              (
                await readViewportFit(
                  page,
                  'button[data-demo-drilldown-action="open-crew-s6"]',
                )
              ).inView,
            ).toBe(true);
            expect(await readDetailActionOverlap(page, '[data-slot="fan-out-detail"]')).toBe(
              false,
            );

            await reachAndTap('button[data-demo-jump="t15-s5"]');
            await page.waitForFunction(() => {
              const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
              return Boolean(shadow?.querySelector('[data-slot="branch-detail"]'));
            });
            expect((await readViewportFit(page, '[data-slot="branch-detail"]')).inView).toBe(true);
            expect(
              (
                await readViewportFit(
                  page,
                  '[data-piece="agent-branches"] button[data-hide-detail]',
                )
              ).inView,
            ).toBe(true);
            expect(
              (
                await readViewportFit(
                  page,
                  'button[data-demo-drilldown-action="open-crew-s5"]',
                )
              ).inView,
            ).toBe(true);
            expect(await readDetailActionOverlap(page, '[data-slot="branch-detail"]')).toBe(false);

            // Reopen grid S6 then pick branch S5 without hiding: full detail + crew action in view, no overlap
            await reachAndTap('button[data-fan-out-id="S6"]');
            await page.waitForFunction(() => {
              const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
              return Boolean(shadow?.querySelector('[data-slot="fan-out-detail"]'));
            });
            await reachAndTap('button[data-branch-id="S5"]');
            await page.waitForFunction(() => {
              const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
              return Boolean(shadow?.querySelector('[data-slot="branch-detail"]'));
            });
            expect((await readViewportFit(page, '[data-slot="branch-detail"]')).inView).toBe(true);
            expect(
              (
                await readViewportFit(
                  page,
                  '[data-piece="agent-branches"] button[data-hide-detail]',
                )
              ).inView,
            ).toBe(true);
            expect(
              (
                await readViewportFit(
                  page,
                  'button[data-demo-drilldown-action="open-crew-s5"]',
                )
              ).inView,
            ).toBe(true);
            expect(await readDetailActionOverlap(page, '[data-slot="branch-detail"]')).toBe(false);

            await reachAndTap('button[data-demo-jump="t14-replay"]');
            await page.waitForFunction(() => {
              const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
              return (
                shadow
                  ?.querySelector('[data-slot="demo-stage"]')
                  ?.getAttribute("data-active-step") === "t14-replay"
              );
            });
            expect((await readViewportFit(page, "button[data-multi-agent-run-next]")).inView).toBe(
              true,
            );
            expect((await readViewportFit(page, '[data-slot="multi-agent-run-log"]')).inView).toBe(
              true,
            );

            const scrollBeforeTap = await page.evaluate(() => window.scrollY);
            await host.locator("button[data-multi-agent-run-next]").tap();
            await page.waitForFunction(() => {
              const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
              return shadow?.querySelector('[data-event-id="v2"]') !== null;
            });

            const afterTap = await readReplayV2State(page);
            expect(Math.abs(afterTap.scrollY - scrollBeforeTap)).toBeLessThanOrEqual(1);
            expect(afterTap.v2InLog).toBe(true);
            expect(afterTap.v2InViewport).toBe(true);

            await host.locator("button[data-multi-agent-run-reset]").tap();
            await page.waitForFunction(() => {
              const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
              return shadow?.querySelector('[data-event-id="v2"]') === null;
            });

            const scrollBeforeKey = await page.evaluate(() => {
              const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
              shadow
                .querySelector<HTMLButtonElement>("button[data-multi-agent-run-next]")!
                .focus({ preventScroll: true });
              return window.scrollY;
            });
            await page.keyboard.press("Enter");
            await page.waitForFunction(() => {
              const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
              return shadow?.querySelector('[data-event-id="v2"]') !== null;
            });

            const afterKey = await readReplayV2State(page);
            expect(Math.abs(afterKey.scrollY - scrollBeforeKey)).toBeLessThanOrEqual(1);
            expect(afterKey.nextStillFocused).toBe(true);
            expect(afterKey.v2InLog).toBe(true);
            expect(afterKey.v2InViewport).toBe(true);

            const waitSel = (sel: string, present = true) =>
              page.waitForFunction(
                ({ s, p }: { s: string; p: boolean }) =>
                  Boolean(
                    document.getElementById("orchard-practice-host")?.shadowRoot?.querySelector(s),
                  ) === p,
                { s: sel, p: present },
              );
            const readT14Focus = () =>
              page.evaluate(() => {
                const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
                const b = shadow.querySelector<HTMLButtonElement>('button[data-lane-trigger="builder"]')!;
                const t = shadow.querySelector<HTMLButtonElement>('button[data-task-history-trigger="T-14"]');
                const br = b.getBoundingClientRect();
                const tr = t?.getBoundingClientRect();
                return {
                  builderFocused: shadow.activeElement === b,
                  builderFocusVisible: b.matches(":focus-visible"),
                  builderRingClear: br.top >= 4 && br.bottom <= window.innerHeight - 4,
                  historyFocused: Boolean(t && shadow.activeElement === t),
                  historyFocusVisible: Boolean(t?.matches(":focus-visible")),
                  historyRingClear: Boolean(tr && tr.top >= 4 && tr.bottom <= window.innerHeight - 4),
                };
              });

            if (viewport.width === 320) {
              await reachAndTap("button[data-demo-next]");
              await waitSel('[data-slot="demo-stage"][data-active-step="t14-lanes-card"]');
              await reachAndTap('button[data-lane-trigger="builder"]');
              await waitSel('button[data-task-history-trigger="T-14"]');
              expect(await readT14Focus()).toMatchObject({
                builderFocusVisible: false,
                historyFocused: false,
                historyRingClear: true,
              });

              await page.evaluate(() => {
                document
                  .getElementById("orchard-practice-host")!
                  .shadowRoot!.querySelector<HTMLButtonElement>('button[data-lane-trigger="builder"]')!
                  .focus();
              });
              await page.keyboard.press("Escape");
              await waitSel('[data-piece="agent-task-card"]', false);
              await page.keyboard.press("Enter");
              await waitSel('button[data-task-history-trigger="T-14"]');
              await page.keyboard.press("Escape");
              await waitSel('[data-piece="agent-task-card"]', false);
              expect((await readT14Focus()).builderFocusVisible).toBe(true);

              await host.locator('button[data-lane-trigger="builder"]').tap();
              await waitSel('button[data-task-history-trigger="T-14"]');
              expect(await readT14Focus()).toMatchObject({
                builderFocusVisible: false,
                historyFocused: true,
                historyFocusVisible: true,
                historyRingClear: true,
              });
            } else {
              await page.setViewportSize({ width: 390, height: 657 });
              await reachAndTap("button[data-demo-next]");
              await waitSel('[data-slot="demo-stage"][data-active-step="t14-lanes-card"]');
              expect((await tabToShadowSelector(page, 'button[data-lane-trigger="builder"]', 20)).reached).toBe(true);
              await page.keyboard.press("Enter");
              await waitSel('button[data-task-history-trigger="T-14"]');
              expect(await readT14Focus()).toMatchObject({
                builderFocused: true,
                builderFocusVisible: true,
                builderRingClear: true,
                historyFocused: false,
                historyRingClear: true,
              });
              expect((await auditLayoutAndTouch(page, true)).undersizedButtons).toEqual([]);
              expect((await tabToShadowSelector(page, 'button[data-task-history-trigger="T-14"]', 10)).reached).toBe(true);
              await page.keyboard.press("Enter");
              await waitSel('[data-slot="task-run"]');
              expect(await readT14Focus()).toMatchObject({
                historyFocused: true,
                historyFocusVisible: true,
                historyRingClear: true,
              });
              await reachAndTap('button[data-lane-trigger="builder"]');
              await waitSel('[data-slot="task-run"]', false);
              expect(await readT14Focus()).toMatchObject({
                builderRingClear: true,
                historyRingClear: true,
              });
              await page.evaluate(() => {
                document
                  .getElementById("orchard-practice-host")!
                  .shadowRoot!.querySelector<HTMLButtonElement>('button[data-lane-trigger="builder"]')!
                  .focus();
              });
              await page.keyboard.press("Escape");
              await waitSel('[data-piece="agent-task-card"]', false);
              await host.locator('button[data-lane-trigger="builder"]').tap();
              await waitSel('button[data-task-history-trigger="T-14"]');
              expect(await readT14Focus()).toMatchObject({
                builderRingClear: true,
                historyFocused: false,
                historyRingClear: true,
              });
            }
            expect(errors).toEqual([]);
          } finally {
            await context.close();
          }
        }
      } finally {
        server.stop(true);
      }
    },
    45_000,
  );

  test(
    "keyboard jumps focus visible results and keep fitting tile with detail",
    async () => {
      const server = startDemoServer();
      const origin = `http://127.0.0.1:${server.port}`;

      const pressJump = async (page: Page, jumpSel: string, readySel: string) => {
        await page.evaluate((sel: string) => {
          const btn = document
            .getElementById("orchard-practice-host")!
            .shadowRoot!.querySelector<HTMLButtonElement>(sel)!;
          btn.scrollIntoView({ block: "center", inline: "nearest" });
          btn.focus();
        }, jumpSel);
        await page.keyboard.press("Enter");
        await page.waitForFunction(
          (sel: string) =>
            Boolean(
              document
                .getElementById("orchard-practice-host")
                ?.shadowRoot?.querySelector(sel),
            ),
          readySel,
        );
      };

      const readJump = (
        page: Page,
        focusSel: string,
        resSel: string,
        tileSel: string | null,
        actionSel: string | null = null,
      ) =>
        page.evaluate(
          (args: {
            focusSel: string;
            resSel: string;
            tileSel: string | null;
            actionSel: string | null;
          }) => {
            const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
            const inView = (el: HTMLElement | null) => {
              if (!el) return false;
              const r = el.getBoundingClientRect();
              return r.height > 0 && r.top >= -1 && r.bottom <= window.innerHeight + 1;
            };
            const active = shadow.activeElement as HTMLElement | null;
            const res = shadow.querySelector<HTMLElement>(args.resSel);
            const tile = args.tileSel ? shadow.querySelector<HTMLElement>(args.tileSel) : null;
            const action = args.actionSel
              ? shadow.querySelector<HTMLElement>(args.actionSel)
              : null;
            const fits =
              tile !== null &&
              res !== null &&
              res.getBoundingClientRect().bottom - tile.getBoundingClientRect().top <=
                window.innerHeight - 2;
            return {
              focusMatches: Boolean(active?.matches(args.focusSel)),
              focusInView: inView(active),
              resultInView: inView(res),
              tileInView: tile ? inView(tile) : null,
              actionInView: args.actionSel ? inView(action) : null,
              fits,
            };
          },
          { focusSel, resSel, tileSel, actionSel },
        );

      try {
        for (const viewport of [
          { width: 320, height: 568 },
          { width: 390, height: 844 },
          { width: 1280, height: 800 },
        ]) {
          const context = await browser.newContext({ viewport, hasTouch: false });
          const page = await context.newPage();
          const errors: string[] = [];
          page.on("pageerror", (err) => errors.push(err.message));
          page.on("console", (msg) => {
            if (msg.type() === "error") errors.push(msg.text());
          });

          try {
            await page.goto(`${origin}/index.html`, { waitUntil: "load" });
            await page.waitForFunction(
              () => document.documentElement.dataset.orchardPracticeReady === "yes",
            );

            await pressJump(page, 'button[data-demo-jump="t15-s6"]', '[data-slot="fan-out-detail"]');
            const s6 = await readJump(
              page,
              '[data-piece="fan-out-grid"] button[data-hide-detail]',
              '[data-slot="fan-out-detail"]',
              '[data-piece="fan-out-grid"] button[data-fan-out-id="S6"]',
              'button[data-demo-drilldown-action="open-crew-s6"]',
            );
            expect(s6).toEqual({
              focusMatches: true,
              focusInView: true,
              resultInView: true,
              tileInView: true,
              actionInView: true,
              fits: true,
            });

            await pressJump(page, 'button[data-demo-jump="t15-s5"]', '[data-slot="branch-detail"]');
            const s5 = await readJump(
              page,
              '[data-piece="agent-branches"] button[data-hide-detail]',
              '[data-slot="branch-detail"]',
              '[data-piece="agent-branches"] button[data-branch-id="S5"]',
              'button[data-demo-drilldown-action="open-crew-s5"]',
            );
            expect(s5.focusMatches).toBe(true);
            expect(s5.focusInView).toBe(true);
            expect(s5.resultInView).toBe(true);
            expect(s5.actionInView).toBe(true);
            if (viewport.height >= 800) expect(s5.fits).toBe(true);
            if (s5.fits) expect(s5.tileInView).toBe(true);

            await pressJump(
              page,
              'button[data-demo-jump="t14-replay"]',
              '[data-slot="demo-stage"][data-active-step="t14-replay"]',
            );
            const replay = await readJump(
              page,
              "button[data-multi-agent-run-next]",
              '[data-slot="multi-agent-run-log"]',
              null,
            );
            expect(replay).toEqual({
              focusMatches: true,
              focusInView: true,
              resultInView: true,
              tileInView: null,
              actionInView: null,
              fits: false,
            });
            expect(errors).toEqual([]);
          } finally {
            await context.close();
          }
        }
      } finally {
        server.stop(true);
      }
    },
    45_000,
  );

  test(
    "step 2 keeps latest pick consistent and view-replacement keyboard paths focus visible controls",
    async () => {
      const server = startDemoServer();
      const origin = `http://127.0.0.1:${server.port}`;

      const focusAndEnter = async (
        page: Page,
        selector: string,
        readySel: string,
        block: ScrollLogicalPosition = "center",
      ) => {
        await page.evaluate(
          (args: { sel: string; block: ScrollLogicalPosition }) => {
            const btn = document
              .getElementById("orchard-practice-host")!
              .shadowRoot!.querySelector<HTMLButtonElement>(args.sel)!;
            btn.scrollIntoView({ block: args.block, inline: "nearest" });
            btn.focus();
          },
          { sel: selector, block },
        );
        await page.keyboard.press("Enter");
        await page.waitForFunction(
          (sel: string) =>
            Boolean(
              document
                .getElementById("orchard-practice-host")
                ?.shadowRoot?.querySelector(sel),
            ),
          readySel,
        );
      };

      const readDestination = (page: Page, focusSel: string, regionSel: string) =>
        page.evaluate(
          (args: { focusSel: string; regionSel: string }) => {
            const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
            const inView = (el: HTMLElement | null) => {
              if (!el) return false;
              const r = el.getBoundingClientRect();
              return r.height > 0 && r.top >= -1 && r.bottom <= window.innerHeight + 1;
            };
            const active = shadow.activeElement as HTMLElement | null;
            return {
              focusMatches: Boolean(active?.matches(args.focusSel)),
              focusVisible: Boolean(active?.matches(":focus-visible")),
              focusInView: inView(active),
              regionInView: inView(shadow.querySelector<HTMLElement>(args.regionSel)),
            };
          },
          { focusSel, regionSel },
        );

      const readStep2State = (page: Page) =>
        page.evaluate(() => {
          const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
          const inView = (el: HTMLElement | null) => {
            if (!el) return false;
            const r = el.getBoundingClientRect();
            return r.height > 0 && r.top >= -1 && r.bottom <= window.innerHeight + 1;
          };
          const active = shadow.activeElement as HTMLElement | null;
          const actionCard = shadow.querySelector<HTMLElement>(
            '[data-slot="demo-selection-result"]',
          );
          const actionBtn =
            actionCard?.querySelector<HTMLButtonElement>("button[data-demo-drilldown-action]") ??
            null;
          const detail = shadow.querySelector<HTMLElement>(
            '[data-slot="fan-out-detail"], [data-slot="branch-detail"]',
          );
          const detailStatus = shadow.querySelector<HTMLElement>(
            '[data-slot="fan-out-detail-status"], [data-slot="branch-detail-status"]',
          );
          const hideBtn = detail?.querySelector<HTMLButtonElement>(
            "button[data-hide-detail]",
          ) ?? null;
          const detailRect = detail?.getBoundingClientRect() ?? null;
          const actionRect = actionCard?.getBoundingClientRect() ?? null;
          const detailActionOverlap =
            detailRect !== null &&
            actionRect !== null &&
            detailRect.left < actionRect.right &&
            detailRect.right > actionRect.left &&
            detailRect.top < actionRect.bottom &&
            detailRect.bottom > actionRect.top;
          return {
            fanOutDetail: shadow.querySelector('[data-slot="fan-out-detail"]') !== null,
            branchDetail: shadow.querySelector('[data-slot="branch-detail"]') !== null,
            s6Selected: shadow
              .querySelector('button[data-fan-out-id="S6"]')
              ?.getAttribute("data-selected"),
            s5Selected: shadow
              .querySelector('button[data-branch-id="S5"]')
              ?.getAttribute("data-selected"),
            announcement:
              shadow.querySelector('[data-slot="demo-announcement"]')?.textContent?.trim() ?? "",
            resultText: actionCard?.textContent?.trim() ?? "",
            crewAction: actionBtn?.getAttribute("data-demo-drilldown-action") ?? null,
            crewLabel: actionBtn?.textContent?.trim() ?? null,
            activeFanOutId: active?.getAttribute("data-fan-out-id") ?? null,
            activeBranchId: active?.getAttribute("data-branch-id") ?? null,
            activeHideDetail: Boolean(active?.matches("button[data-hide-detail]")),
            activeInView: inView(active),
            detailInView: inView(detail),
            detailStatusInView: inView(detailStatus),
            hideInView: inView(hideBtn),
            crewActionInView: inView(actionBtn),
            detailActionOverlap,
          };
        });

      try {
        for (const viewport of [
          { width: 320, height: 568 },
          { width: 390, height: 844 },
          { width: 1280, height: 800 },
        ]) {
          const context = await browser.newContext({ viewport, hasTouch: false });
          const page = await context.newPage();
          const errors: string[] = [];
          page.on("pageerror", (err) => errors.push(err.message));
          page.on("console", (msg) => {
            if (msg.type() === "error") errors.push(msg.text());
          });

          try {
            await page.goto(`${origin}/index.html`, { waitUntil: "load" });
            await page.waitForFunction(
              () => document.documentElement.dataset.orchardPracticeReady === "yes",
            );

            // Tree "Inspect S5 in crew" moves focus to visible S5 crew trigger
            const coord = await tabToShadowSelector(
              page,
              'button[data-agent-tree-node="coordinator"]',
              20,
            );
            expect(coord.reached).toBe(true);
            await page.keyboard.press("ArrowDown"); // t-15
            await page.keyboard.press("ArrowDown"); // t-15-s6
            await page.keyboard.press("ArrowDown"); // t-15-s5
            await page.keyboard.press("Enter");
            await page.waitForFunction(() =>
              Boolean(
                document
                  .getElementById("orchard-practice-host")
                  ?.shadowRoot?.querySelector('button[data-demo-drilldown-action="open-s5-crew"]'),
              ),
            );
            const crewJump = await tabToShadowSelector(
              page,
              'button[data-demo-drilldown-action="open-s5-crew"]',
              10,
            );
            expect(crewJump.reached).toBe(true);
            expect(crewJump.focusVisible).toBe(true);
            await page.keyboard.press("Enter");
            await page.waitForFunction(() => {
              const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
              return (
                shadow
                  ?.querySelector('[data-slot="demo-stage"]')
                  ?.getAttribute("data-active-step") === "t15-crew" &&
                shadow?.querySelector('[data-member-id="s5"] [data-slot="agent-crew-detail"]') !==
                  null
              );
            });
            expect(
              await readDestination(
                page,
                '[data-piece="agent-crew"] button[data-agent-crew-member="s5"]',
                '[data-member-id="s5"] [data-slot="agent-crew-detail"]',
              ),
            ).toEqual({
              focusMatches: true,
              focusVisible: true,
              focusInView: true,
              regionInView: true,
            });

            // Replay "Open 6:45 AM lanes" moves focus to visible Builder lane trigger
            const replayJump = await tabToShadowSelector(
              page,
              'button[data-demo-drilldown-action="open-t14-replay"]',
              10,
            );
            expect(replayJump.reached).toBe(true);
            await page.keyboard.press("Enter");
            await page.waitForFunction(() => {
              const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
              return (
                shadow
                  ?.querySelector('[data-slot="demo-stage"]')
                  ?.getAttribute("data-active-step") === "t14-replay"
              );
            });
            const lanesJump = await tabToShadowSelector(
              page,
              'button[data-demo-drilldown-action="open-t14-lanes"]',
              10,
            );
            expect(lanesJump.reached).toBe(true);
            expect(lanesJump.focusVisible).toBe(true);
            await page.keyboard.press("Enter");
            await page.waitForFunction(() => {
              const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
              return (
                shadow
                  ?.querySelector('[data-slot="demo-stage"]')
                  ?.getAttribute("data-active-step") === "t14-lanes-card"
              );
            });
            expect(
              await readDestination(
                page,
                '[data-piece="agent-lanes"] button[data-lane-trigger="builder"]',
                '[data-piece="agent-lanes"] [data-lane-id="builder"]',
              ),
            ).toEqual({
              focusMatches: true,
              focusVisible: true,
              focusInView: true,
              regionInView: true,
            });

            const waitSel = (sel: string, present = true) =>
              page.waitForFunction(
                ({ s, p }: { s: string; p: boolean }) =>
                  Boolean(
                    document
                      .getElementById("orchard-practice-host")
                      ?.shadowRoot?.querySelector(s),
                  ) === p,
                { s: sel, p: present },
              );
            const assertT14KeyboardReveal = async (
              focusSel: string,
              regions: readonly string[],
            ) => {
              for (const regionSel of regions) {
                expect(
                  await readDestination(page, focusSel, regionSel),
                ).toEqual({
                  focusMatches: true,
                  focusVisible: true,
                  focusInView: true,
                  regionInView: true,
                });
              }
            };

            await page.keyboard.press("Enter");
            await waitSel('button[data-task-history-trigger="T-14"]');
            await assertT14KeyboardReveal(
              viewport.width === 320
                ? 'button[data-task-history-trigger="T-14"]'
                : 'button[data-lane-trigger="builder"]',
              [
                '[data-piece="agent-task-card"] [data-slot="card-header"]',
                'button[data-task-history-trigger="T-14"]',
              ],
            );
            if (viewport.width !== 320) {
              expect(
                (
                  await tabToShadowSelector(
                    page,
                    'button[data-task-history-trigger="T-14"]',
                    10,
                  )
                ).reached,
              ).toBe(true);
            }
            await page.keyboard.press("Enter");
            await waitSel('[data-run-id="V1"] button[data-sequence-step="1"]');

            if (viewport.width === 320) {
              const step2Sel = '[data-run-id="V1"] button[data-sequence-step="2"]';
              const outcomeSel = '[data-run-id="V1"] [data-slot="sequence-detail-outcome"]';
              expect(
                (
                  await tabToShadowSelector(
                    page,
                    '[data-run-id="V1"] button[data-sequence-step="1"]',
                    10,
                  )
                ).reached,
              ).toBe(true);
              await page.keyboard.press("ArrowDown");
              await page.keyboard.press("Enter");
              await waitSel(outcomeSel);

              await page.evaluate(() => {
                window.scrollTo(0, document.documentElement.scrollHeight);
              });
              await page.keyboard.press("Escape");
              await waitSel('[data-run-id="V1"] [data-slot="sequence-detail"]', false);

              expect(
                await page.evaluate((sel: string) => {
                  const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
                  const trigger = shadow.querySelector<HTMLButtonElement>(sel)!;
                  const r = trigger.getBoundingClientRect();
                  const maxScroll = Math.max(
                    0,
                    document.documentElement.scrollHeight - window.innerHeight,
                  );
                  return {
                    atBottom: Math.abs(window.scrollY - maxScroll) <= 2,
                    focused: shadow.activeElement === trigger,
                    inView: r.top >= 0 && r.bottom <= window.innerHeight,
                  };
                }, step2Sel),
              ).toEqual({ atBottom: true, focused: true, inView: true });

              await page.keyboard.press("Enter");
              await waitSel(outcomeSel);
              expect(
                await page.evaluate(
                  ({ tSel, oSel }: { tSel: string; oSel: string }) => {
                    const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
                    const trigger = shadow.querySelector<HTMLButtonElement>(tSel)!;
                    const outcome = shadow.querySelector<HTMLElement>(oSel)!;
                    const t = trigger.getBoundingClientRect();
                    const o = outcome.getBoundingClientRect();
                    return {
                      focused: shadow.activeElement === trigger,
                      focusVisible: trigger.matches(":focus-visible"),
                      hasRing: getComputedStyle(trigger).boxShadow !== "none",
                      triggerInViewWithRing: t.top >= 3 && t.bottom <= window.innerHeight,
                      outcomeText: outcome.textContent?.trim() ?? "",
                      outcomeInView:
                        o.height > 0 && o.top >= 0 && o.bottom <= window.innerHeight,
                    };
                  },
                  { tSel: step2Sel, oSel: outcomeSel },
                ),
              ).toEqual({
                focused: true,
                focusVisible: true,
                hasRing: true,
                triggerInViewWithRing: true,
                outcomeText: "Failed · 12.4 s",
                outcomeInView: true,
              });
            }

            await focusAndEnter(
              page,
              'button[data-lane-trigger="builder"]',
              'button[data-task-history-trigger="T-14"]',
              "end",
            );
            await waitSel('[data-slot="task-run"]', false);
            await assertT14KeyboardReveal(
              viewport.width === 320
                ? 'button[data-task-history-trigger="T-14"]'
                : 'button[data-lane-trigger="builder"]',
              [
                '[data-piece="agent-task-card"] [data-slot="card-header"]',
                'button[data-task-history-trigger="T-14"]',
              ],
            );

            if (viewport.width === 320) {
              for (let i = 0; i < 6; i += 1) {
                await page.keyboard.press("Shift+Tab");
                const onBuilder = await page.evaluate(() =>
                  Boolean(
                    document
                      .getElementById("orchard-practice-host")!
                      .shadowRoot!.activeElement?.matches(
                        'button[data-lane-trigger="builder"]',
                      ),
                  ),
                );
                if (onBuilder) break;
              }
            }

            const scrollBuilderNearBottom = () =>
              page.evaluate(() => {
                const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
                const builder = shadow.querySelector<HTMLButtonElement>(
                  'button[data-lane-trigger="builder"]',
                )!;
                const rect = builder.getBoundingClientRect();
                const targetY = Math.max(
                  0,
                  Math.floor(window.scrollY + rect.bottom - window.innerHeight + 24),
                );
                window.scrollTo({ top: targetY, left: window.scrollX, behavior: "instant" });
                const bAfter = builder.getBoundingClientRect();
                const trigger = shadow.querySelector<HTMLElement>(
                  'button[data-task-history-trigger="T-14"]',
                )!;
                return {
                  scrollY: window.scrollY,
                  builderInView: bAfter.top >= 0 && bAfter.bottom <= window.innerHeight,
                  triggerBelowView: trigger.getBoundingClientRect().bottom > window.innerHeight,
                };
              });
            const waitFrames = () =>
              page.evaluate(
                () =>
                  new Promise<void>((r) =>
                    requestAnimationFrame(() => requestAnimationFrame(() => r())),
                  ),
              );

            const beforeUnchangedKey = await scrollBuilderNearBottom();
            expect(beforeUnchangedKey.builderInView).toBe(true);
            expect(beforeUnchangedKey.triggerBelowView).toBe(true);
            await page.keyboard.press("Enter");
            await waitFrames();
            expect(await page.evaluate(() => window.scrollY)).toBe(
              beforeUnchangedKey.scrollY,
            );
            await assertT14KeyboardReveal('button[data-lane-trigger="builder"]', [
              'button[data-lane-trigger="builder"]',
            ]);

            await page.keyboard.press("Escape");
            await waitSel('[data-piece="agent-task-card"]', false);
            expect(
              await readDestination(
                page,
                'button[data-lane-trigger="builder"]',
                'button[data-lane-trigger="builder"]',
              ),
            ).toEqual({
              focusMatches: true,
              focusVisible: true,
              focusInView: true,
              regionInView: true,
            });

            await page
              .locator("#orchard-practice-host")
              .locator('button[data-lane-trigger="builder"]')
              .click();
            await waitSel('button[data-task-history-trigger="T-14"]');
            for (const regionSel of [
              '[data-piece="agent-task-card"] [data-slot="card-header"]',
              'button[data-task-history-trigger="T-14"]',
              ...(viewport.width === 320
                ? []
                : ['button[data-lane-trigger="builder"]']),
            ]) {
              expect(
                await readDestination(
                  page,
                  'button[data-task-history-trigger="T-14"]',
                  regionSel,
                ),
              ).toMatchObject(
                viewport.width === 320
                  ? {
                      focusMatches: true,
                      focusVisible: true,
                      focusInView: true,
                      regionInView: true,
                    }
                  : {
                      focusMatches: false,
                      regionInView: true,
                    },
              );
            }

            if (viewport.width === 320) {
              await page.keyboard.press("Escape");
              await waitSel('[data-piece="agent-task-card"]', false);
              await page
                .locator("#orchard-practice-host")
                .locator('[data-slot="demo-announcement"]')
                .click();
              await page
                .locator("#orchard-practice-host")
                .locator('button[data-lane-trigger="builder"]')
                .click();
              await waitSel('button[data-task-history-trigger="T-14"]');
              expect(
                await readDestination(
                  page,
                  'button[data-task-history-trigger="T-14"]',
                  'button[data-task-history-trigger="T-14"]',
                ),
              ).toMatchObject({
                focusMatches: false,
                regionInView: true,
              });
            }

            const beforeUnchangedClick = await scrollBuilderNearBottom();
            expect(beforeUnchangedClick.builderInView).toBe(true);
            expect(beforeUnchangedClick.triggerBelowView).toBe(true);
            await page
              .locator("#orchard-practice-host")
              .locator('button[data-lane-trigger="builder"]')
              .click();
            await waitFrames();
            expect(
              await page.evaluate(() => {
                const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
                return {
                  scrollY: window.scrollY,
                  activeLane:
                    shadow.activeElement?.getAttribute("data-lane-trigger") ?? null,
                  historyFocused: Boolean(
                    shadow.activeElement?.matches(
                      'button[data-task-history-trigger="T-14"]',
                    ),
                  ),
                };
              }),
            ).toEqual({
              scrollY: beforeUnchangedClick.scrollY,
              activeLane: "builder",
              historyFocused: false,
            });

            if (viewport.width === 390) {
              await page.setViewportSize({ width: 390, height: 664 });
              const t14Span = await page.evaluate(() => {
                const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
                const b = shadow.querySelector<HTMLElement>('button[data-lane-trigger="builder"]')!;
                const t = shadow.querySelector<HTMLElement>('button[data-task-history-trigger="T-14"]')!;
                return t.getBoundingClientRect().bottom - b.getBoundingClientRect().top;
              });
              await page.keyboard.press("Escape");
              await waitSel('[data-piece="agent-task-card"]', false);
              for (const height of [657, 664, Math.floor(t14Span) + 6, Math.ceil(t14Span) + 8]) {
                await page.setViewportSize({ width: 390, height });
                await page.keyboard.press("Enter");
                await waitSel('button[data-task-history-trigger="T-14"]');
                const afterOpen = await page.evaluate(() => {
                  const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
                  const active = shadow.activeElement as HTMLElement | null;
                  const r = active?.getBoundingClientRect();
                  return {
                    onBuilder: Boolean(active?.matches('button[data-lane-trigger="builder"]')),
                    onHistory: Boolean(active?.matches('button[data-task-history-trigger="T-14"]')),
                    focusVisible: Boolean(active?.matches(":focus-visible")),
                    ringClear: Boolean(r && r.top >= 4 && r.bottom <= window.innerHeight - 4),
                  };
                });
                expect(afterOpen.onBuilder || afterOpen.onHistory).toBe(true);
                if (height === 657 || height === 664) {
                  expect(afterOpen.onBuilder).toBe(true);
                }
                expect(afterOpen.focusVisible).toBe(true);
                expect(afterOpen.ringClear).toBe(true);
                if (afterOpen.onBuilder) {
                  expect((await tabToShadowSelector(page, 'button[data-task-history-trigger="T-14"]', 10)).reached).toBe(true);
                }
                await page.keyboard.press("Enter");
                await waitSel('[data-slot="task-run"]');
                expect(
                  await page.evaluate(() => {
                    const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
                    const t = shadow.querySelector<HTMLButtonElement>('button[data-task-history-trigger="T-14"]')!;
                    const r = t.getBoundingClientRect();
                    return {
                      focused: shadow.activeElement === t,
                      focusVisible: t.matches(":focus-visible"),
                      ringClear: r.top >= 4 && r.bottom <= window.innerHeight - 4,
                    };
                  }),
                ).toEqual({ focused: true, focusVisible: true, ringClear: true });
                await page.keyboard.press("Escape");
                await waitSel('[data-slot="task-run"]', false);
                await page.keyboard.press("Escape");
                await waitSel('[data-piece="agent-task-card"]', false);
              }
              await page.setViewportSize(viewport);
            }

            if (viewport.width === 1280) {
              await page.keyboard.press("Escape");
              await waitSel('[data-piece="agent-task-card"]', false);
              await page
                .locator("#orchard-practice-host")
                .locator('[data-slot="demo-announcement"]')
                .click();
              await page.evaluate(() => {
                const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
                const builder = shadow.querySelector<HTMLButtonElement>(
                  'button[data-lane-trigger="builder"]',
                )!;
                const rect = builder.getBoundingClientRect();
                window.scrollTo({
                  top: Math.max(
                    0,
                    Math.floor(window.scrollY + rect.bottom - window.innerHeight + 40),
                  ),
                  left: window.scrollX,
                  behavior: "instant",
                });
              });
              await waitFrames();
              const heightBefore = await page.evaluate(() => {
                const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
                const w = window as Window & {
                  __orchardScrollYs?: number[];
                  __orchardStopScroll?: () => void;
                };
                w.__orchardScrollYs = [];
                const onScroll = () => w.__orchardScrollYs!.push(window.scrollY);
                window.addEventListener("scroll", onScroll, { passive: true });
                w.__orchardStopScroll = () => window.removeEventListener("scroll", onScroll);
                return shadow
                  .querySelector<HTMLElement>('button[data-lane-trigger="builder"]')!
                  .getBoundingClientRect().height;
              });
              await page
                .locator("#orchard-practice-host")
                .locator('button[data-lane-trigger="builder"]')
                .click();
              await waitSel('button[data-task-history-trigger="T-14"]');
              const immediateY = await page.evaluate(() => window.scrollY);
              await page.waitForTimeout(250);
              const settled = await page.evaluate(() => {
                const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
                const w = window as Window & {
                  __orchardScrollYs?: number[];
                  __orchardStopScroll?: () => void;
                };
                w.__orchardStopScroll?.();
                delete w.__orchardStopScroll;
                const events = w.__orchardScrollYs ?? [];
                delete w.__orchardScrollYs;
                return {
                  scrollY: window.scrollY,
                  events,
                  heightAfter: shadow
                    .querySelector<HTMLElement>('button[data-lane-trigger="builder"]')!
                    .getBoundingClientRect().height,
                };
              });
              expect(settled.heightAfter).toBe(heightBefore);
              expect(settled.scrollY).toBe(immediateY);
              expect(settled.events.length).toBeLessThanOrEqual(1);
              expect(settled.events.every((y) => y === settled.scrollY)).toBe(true);
            }

            // Step 2: select grid S6 then branch S5 without hiding S6 -> latest pick consistent
            await focusAndEnter(
              page,
              'button[data-demo-step="t15-grid-branches"]',
              '[data-slot="demo-stage"][data-active-step="t15-grid-branches"]',
            );
            await focusAndEnter(page, 'button[data-fan-out-id="S6"]', '[data-slot="fan-out-detail"]');
            const afterS6 = await readStep2State(page);
            expect(afterS6.fanOutDetail).toBe(true);
            expect(afterS6.branchDetail).toBe(false);
            expect(afterS6.s6Selected).toBe("true");
            expect(afterS6.announcement).toContain("S6");
            expect(afterS6.resultText).toContain("S6 · Bay C export");
            expect(afterS6.crewAction).toBe("open-crew-s6");
            expect(afterS6.crewLabel).toBe("Inspect S6 in crew");
            expect(afterS6.activeFanOutId).toBe("S6");
            expect(afterS6.activeInView).toBe(true);
            expect(afterS6.detailInView).toBe(true);
            expect(afterS6.hideInView).toBe(true);
            expect(afterS6.crewActionInView).toBe(true);
            expect(afterS6.detailActionOverlap).toBe(false);

            await focusAndEnter(page, 'button[data-branch-id="S5"]', '[data-slot="branch-detail"]');
            const afterS5 = await readStep2State(page);
            expect(afterS5.fanOutDetail).toBe(false);
            expect(afterS5.s6Selected).toBe("false");
            expect(afterS5.branchDetail).toBe(true);
            expect(afterS5.s5Selected).toBe("true");
            expect(afterS5.announcement).toContain("S5");
            expect(afterS5.resultText).toContain("S5 · Phone chart layout");
            expect(afterS5.crewAction).toBe("open-crew-s5");
            expect(afterS5.crewLabel).toBe("Inspect S5 in crew");
            if (viewport.height >= 800) {
              expect(afterS5.activeBranchId).toBe("S5");
            } else {
              expect(afterS5.activeHideDetail).toBe(true);
            }
            expect(afterS5.activeInView).toBe(true);
            expect(afterS5.detailStatusInView).toBe(true);
            expect(afterS5.detailInView).toBe(true);
            expect(afterS5.hideInView).toBe(true);
            expect(afterS5.crewActionInView).toBe(true);
            expect(afterS5.detailActionOverlap).toBe(false);

            // Re-picking grid S6 without hiding S5 switches view back cleanly
            await focusAndEnter(
              page,
              'button[data-fan-out-id="S6"]',
              '[data-slot="fan-out-detail"]',
              "end",
            );
            const afterS6Again = await readStep2State(page);
            expect(afterS6Again.fanOutDetail).toBe(true);
            expect(afterS6Again.branchDetail).toBe(false);
            expect(afterS6Again.s5Selected).toBe("false");
            expect(afterS6Again.s6Selected).toBe("true");
            expect(afterS6Again.crewAction).toBe("open-crew-s6");
            expect(afterS6Again.crewLabel).toBe("Inspect S6 in crew");
            expect(afterS6Again.activeFanOutId).toBe("S6");
            expect(afterS6Again.activeInView).toBe(true);
            expect(afterS6Again.detailInView).toBe(true);
            expect(afterS6Again.hideInView).toBe(true);
            expect(afterS6Again.crewActionInView).toBe(true);
            expect(afterS6Again.detailActionOverlap).toBe(false);

            expect(errors).toEqual([]);
          } finally {
            await context.close();
          }
        }
      } finally {
        server.stop(true);
      }
    },
    45_000,
  );

  test(
    "320x568 branches keyboard navigation follows rendered CSS order without changing selection",
    async () => {
      const server = startDemoServer();
      const origin = `http://127.0.0.1:${server.port}`;
      const context = await browser.newContext({
        viewport: { width: 320, height: 568 },
        hasTouch: false,
      });
      const page = await context.newPage();
      const errors: string[] = [];
      page.on("pageerror", (err) => errors.push(err.message));
      page.on("console", (msg) => {
        if (msg.type() === "error") errors.push(msg.text());
      });

      const readBranchNav = () =>
        page.evaluate(() => {
          const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
          const active = shadow.activeElement as HTMLElement | null;
          const selected = shadow.querySelector<HTMLButtonElement>(
            '[data-piece="agent-branches"] button[data-branch-id][data-selected="true"]',
          );
          return {
            activeBranchId: active?.getAttribute("data-branch-id") ?? null,
            selectedBranchId: selected?.getAttribute("data-branch-id") ?? null,
            detailOpen: shadow.querySelector('[data-slot="branch-detail"]') !== null,
          };
        });

      try {
        await page.goto(`${origin}/index.html`, { waitUntil: "load" });
        await page.waitForFunction(
          () => document.documentElement.dataset.orchardPracticeReady === "yes",
        );

        await page.evaluate(() => {
          const btn = document
            .getElementById("orchard-practice-host")!
            .shadowRoot!.querySelector<HTMLButtonElement>('button[data-demo-jump="t15-s5"]')!;
          btn.scrollIntoView({ block: "center", inline: "nearest" });
          btn.focus();
        });
        await page.keyboard.press("Enter");
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return Boolean(
            shadow?.querySelector('[data-slot="branch-detail"]') &&
              shadow.activeElement?.matches(
                '[data-piece="agent-branches"] button[data-hide-detail]',
              ),
          );
        });

        await page.keyboard.press("Shift+Tab");

        const placement = await page.evaluate(() => {
          const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
          const s5 = shadow.querySelector<HTMLButtonElement>(
            '[data-piece="agent-branches"] button[data-branch-id="S5"]',
          )!;
          const s6 = shadow.querySelector<HTMLButtonElement>(
            '[data-piece="agent-branches"] button[data-branch-id="S6"]',
          )!;
          return {
            s5Order: getComputedStyle(s5).order,
            s6Order: getComputedStyle(s6).order,
            s5Top: s5.getBoundingClientRect().top,
            s6Bottom: s6.getBoundingClientRect().bottom,
          };
        });
        expect(placement.s5Order).toBe("1");
        expect(placement.s6Order).toBe("0");
        expect(placement.s5Top).toBeGreaterThanOrEqual(placement.s6Bottom);
        expect(await readBranchNav()).toEqual({
          activeBranchId: "S5",
          selectedBranchId: "S5",
          detailOpen: true,
        });

        for (const [key, expectedBranchId] of [
          ["ArrowUp", "S6"],
          ["ArrowUp", "S4"],
          ["Home", "S1"],
          ["End", "S5"],
          ["ArrowDown", "S5"],
        ] as const) {
          await page.keyboard.press(key);
          expect(await readBranchNav()).toEqual({
            activeBranchId: expectedBranchId,
            selectedBranchId: "S5",
            detailOpen: true,
          });
        }

        expect(errors).toEqual([]);
      } finally {
        await context.close();
        server.stop(true);
      }
    },
    45_000,
  );

  test(
    "prefers-reduced-motion disables control transitions while default lane still transitions",
    async () => {
      const server = startDemoServer();
      const origin = `http://127.0.0.1:${server.port}`;
      const context = await browser.newContext({
        viewport: { width: 320, height: 568 },
        hasTouch: false,
      });
      const page = await context.newPage();
      const errors: string[] = [];
      page.on("pageerror", (err) => errors.push(err.message));
      page.on("console", (msg) => {
        if (msg.type() === "error") errors.push(msg.text());
      });

      const readTransition = (selector: string) =>
        page.evaluate((sel: string) => {
          const el = document
            .getElementById("orchard-practice-host")!
            .shadowRoot!.querySelector<HTMLElement>(sel);
          if (!el) throw new Error(`Missing control: ${sel}`);
          const style = getComputedStyle(el);
          return {
            property: style.transitionProperty,
            duration: style.transitionDuration,
            durationSec: Number.parseFloat(style.transitionDuration),
          };
        }, selector);

      try {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.goto(`${origin}/index.html`, { waitUntil: "load" });
        await page.waitForFunction(
          () => document.documentElement.dataset.orchardPracticeReady === "yes",
        );

        const collapsibleTrigger = await readTransition(
          'button[data-agent-group-trigger][data-slot="collapsible-trigger"]',
        );

        await page.evaluate(() => {
          const btn = document
            .getElementById("orchard-practice-host")!
            .shadowRoot!.querySelector<HTMLButtonElement>('button[data-demo-jump="t15-s5"]')!;
          btn.scrollIntoView({ block: "center", inline: "nearest" });
          btn.focus();
        });
        await page.keyboard.press("Enter");
        await page.waitForFunction(() => {
          const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
          return Boolean(shadow?.querySelector('[data-slot="branch-detail"]'));
        });

        const laneButton = await readTransition(
          '[data-piece="agent-branches"] button[data-branch-id="S5"]',
        );
        const hideButton = await readTransition(
          '[data-piece="agent-branches"] button[data-hide-detail]',
        );
        const fanOutTile = await readTransition(
          '[data-piece="fan-out-grid"] button[data-fan-out-id="S6"]',
        );

        for (const control of [collapsibleTrigger, laneButton, hideButton, fanOutTile]) {
          expect(control.property).toBe("none");
          expect(control.duration).toBe("0s");
          expect(control.durationSec).toBe(0);
        }

        await page.emulateMedia({ reducedMotion: "no-preference" });
        const defaultLane = await readTransition(
          '[data-piece="agent-branches"] button[data-branch-id="S5"]',
        );
        expect(defaultLane.property).not.toBe("none");
        expect(defaultLane.durationSec).toBeGreaterThan(0);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
        server.stop(true);
      }
    },
    45_000,
  );

  test(
    "320x568 normal motion keeps S6 detail and Hide fully in view after settled S1 then S6 by tap and keyboard",
    async () => {
      const server = startDemoServer();
      const origin = `http://127.0.0.1:${server.port}`;

      const waitForMotionSettle = (page: Page) =>
        page.evaluate(async () => {
          const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
          const raf = () =>
            new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
          await raf();
          await raf();
          const running = shadow
            .getAnimations()
            .filter((anim) => anim.playState !== "finished" && anim.playState !== "idle");
          if (running.length > 0) {
            await Promise.allSettled(running.map((anim) => anim.finished));
          }
          await new Promise<void>((resolve) => setTimeout(resolve, 250));
          await raf();
          await raf();
        });

      const waitForBranchOpen = (
        page: Page,
        id: string,
        status: string | null = null,
      ) =>
        page.waitForFunction(
          (args: { id: string; status: string | null }) => {
            const shadow = document.getElementById("orchard-practice-host")?.shadowRoot;
            if (!shadow) return false;
            const selected = shadow.querySelector(
              `[data-piece="agent-branches"] button[data-branch-id="${args.id}"][data-selected="true"]`,
            );
            const detail = shadow.querySelector('[data-slot="branch-detail"]');
            const hideFocused = shadow.activeElement?.matches(
              '[data-piece="agent-branches"] button[data-hide-detail]',
            );
            const statusOk =
              args.status === null ||
              Boolean(
                shadow
                  .querySelector('[data-slot="branch-detail-status"]')
                  ?.textContent?.includes(args.status),
              );
            return Boolean(selected && detail && hideFocused && statusOk);
          },
          { id, status },
        );

      try {
        for (const mode of ["tap", "keyboard"] as const) {
          const context = await browser.newContext({
            viewport: { width: 320, height: 568 },
            hasTouch: mode === "tap",
            isMobile: mode === "tap",
          });
          const page = await context.newPage();
          const errors: string[] = [];
          page.on("pageerror", (err) => errors.push(err.message));
          page.on("console", (msg) => {
            if (msg.type() === "error") errors.push(msg.text());
          });

          const host = page.locator("#orchard-practice-host");
          const tapShadow = async (selector: string) => {
            const loc = host.locator(selector);
            await loc.evaluate((el) =>
              el.scrollIntoView({ block: "center", inline: "nearest" }),
            );
            await loc.tap();
          };
          const enterShadow = async (selector: string) => {
            await page.evaluate((sel: string) => {
              const btn = document
                .getElementById("orchard-practice-host")!
                .shadowRoot!.querySelector<HTMLButtonElement>(sel)!;
              btn.scrollIntoView({ block: "center", inline: "nearest" });
              btn.focus();
            }, selector);
            await page.keyboard.press("Enter");
          };

          try {
            await page.emulateMedia({ reducedMotion: "no-preference" });
            await page.goto(`${origin}/index.html`, { waitUntil: "load" });
            await page.waitForFunction(
              () => document.documentElement.dataset.orchardPracticeReady === "yes",
            );

            if (mode === "tap") {
              await tapShadow('button[data-demo-step="t15-grid-branches"]');
            } else {
              await enterShadow('button[data-demo-step="t15-grid-branches"]');
            }
            await page.waitForFunction(
              () =>
                document
                  .getElementById("orchard-practice-host")
                  ?.shadowRoot?.querySelector('[data-slot="demo-stage"]')
                  ?.getAttribute("data-active-step") === "t15-grid-branches",
            );

            if (mode === "tap") {
              await tapShadow('[data-piece="agent-branches"] button[data-branch-id="S1"]');
            } else {
              await enterShadow('[data-piece="agent-branches"] button[data-branch-id="S1"]');
            }
            await waitForBranchOpen(page, "S1");
            await waitForMotionSettle(page);

            if (mode === "tap") {
              await tapShadow('[data-piece="agent-branches"] button[data-branch-id="S6"]');
            } else {
              await page.keyboard.press("Shift+Tab");
              await page.keyboard.press("ArrowUp");
              expect(
                await page.evaluate(
                  () =>
                    document
                      .getElementById("orchard-practice-host")!
                      .shadowRoot!.activeElement?.getAttribute("data-branch-id") ?? null,
                ),
              ).toBe("S6");
              await page.keyboard.press("Enter");
            }

            await waitForBranchOpen(page, "S6", "Failed · 3:40 AM");
            const immediateScrollY = await page.evaluate(() => window.scrollY);
            await waitForMotionSettle(page);

            const settled = await page.evaluate(() => {
              const shadow = document.getElementById("orchard-practice-host")!.shadowRoot!;
              const fullBoundsInView = (el: HTMLElement | null) => {
                if (!el) return false;
                const r = el.getBoundingClientRect();
                return (
                  r.width > 0 &&
                  r.height > 0 &&
                  r.left >= -1 &&
                  r.right <= window.innerWidth + 1 &&
                  r.top >= -1 &&
                  r.bottom <= window.innerHeight + 1
                );
              };
              const transitionProps = (el: HTMLElement) =>
                getComputedStyle(el)
                  .transitionProperty.split(",")
                  .map((prop) => prop.trim());
              const s1 = shadow.querySelector<HTMLButtonElement>(
                '[data-piece="agent-branches"] button[data-branch-id="S1"]',
              )!;
              const s6 = shadow.querySelector<HTMLButtonElement>(
                '[data-piece="agent-branches"] button[data-branch-id="S6"]',
              )!;
              const detail = shadow.querySelector<HTMLElement>('[data-slot="branch-detail"]');
              const hide =
                detail?.querySelector<HTMLButtonElement>("button[data-hide-detail]") ?? null;
              return {
                scrollY: window.scrollY,
                s1Order: getComputedStyle(s1).order,
                s6Order: getComputedStyle(s6).order,
                s1TransitionProps: transitionProps(s1),
                s6TransitionProps: transitionProps(s6),
                hideFocused: hide !== null && shadow.activeElement === hide,
                hideInView: fullBoundsInView(hide),
                detailInView: fullBoundsInView(detail),
              };
            });

            expect(Math.abs(settled.scrollY - immediateScrollY)).toBeLessThanOrEqual(1);
            expect(settled.s1Order).toBe("0");
            expect(settled.s6Order).toBe("1");
            for (const props of [settled.s1TransitionProps, settled.s6TransitionProps]) {
              expect(props).not.toEqual(["none"]);
              expect(props).not.toContain("all");
              expect(props).not.toContain("order");
              expect(props).not.toContain("row-gap");
              expect(props).not.toContain("gap");
            }
            expect(settled.hideFocused).toBe(true);
            expect(settled.hideInView).toBe(true);
            expect(settled.detailInView).toBe(true);
            expect(errors).toEqual([]);
          } finally {
            await context.close();
          }
        }
      } finally {
        server.stop(true);
      }
    },
    45_000,
  );
});
