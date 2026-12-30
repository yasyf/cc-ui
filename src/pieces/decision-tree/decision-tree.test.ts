import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, resolve } from "node:path";
import type { Page } from "playwright-core";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  buildPieceFixture,
  withPiecePage,
  type BuiltPieceFixture,
  type PieceViewport,
} from "../../../test/agent-piece-fixture.ts";
import { getBrowser } from "../../../test/browser.ts";
import { T14DecisionTreeApp } from "../../demos/t14-decision-tree/app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_DECISION_TREE_CARD_TITLE,
  T14_DECISION_TREE_CODE,
  T14_DECISION_TREE_DESCRIPTION,
  T14_DECISION_TREE_MODEL,
  T14_DECISION_TREE_ROOT,
  T14_DECISION_TREE_SAVED_NOTE,
  T14_DECISION_TREE_SCOPE_LABEL,
} from "../../demos/t14-decision-tree/data.ts";
import {
  CHOSEN_BADGE_TEXT,
  CUSTOM_EMPTY_ERROR_TEXT,
  CUSTOM_OUTCOME_NOT_MODELED_TEXT,
  CUSTOM_UNSAFE_ERROR_TEXT,
  DEFAULT_DECISION_TREE_TITLE,
  DecisionTree,
  MAX_TREE_DEPTH,
  PREVIEW_BADGE_TEXT,
  UNEXPLORED_FOLLOW_UP_NOTE_TEXT,
  buildAuthoredChoiceDetail,
  buildCustomChoiceDetail,
  buildDecisionTreeModel,
  formatStepBadge,
  resolveDecisionTrail,
  validateCustomChoiceText,
  validateDecisionTreeProps,
  type DecisionTreeNode,
  type DecisionTreeProps,
} from "./index.tsx";

const DEMO_FIXTURE: DecisionTreeProps = {
  title: T14_DECISION_TREE_CARD_TITLE,
  code: T14_DECISION_TREE_CODE,
  scopeLabel: T14_DECISION_TREE_SCOPE_LABEL,
  description: T14_DECISION_TREE_DESCRIPTION,
  savedNote: T14_DECISION_TREE_SAVED_NOTE,
  root: T14_DECISION_TREE_ROOT,
};

const LONG_NARROW_FIXTURE: DecisionTreeProps = {
  title: "Narrow_320_decision_tree_unbroken_title_token_0001",
  code: "TREE_320_UNBROKEN_0001",
  scopeLabel: "Unbroken_scope_label_for_320px_viewport_audit_0001",
  root: {
    id: "narrow-root",
    prompt: "Unbroken_root_decision_prompt_for_320px_wrapping_audit_0001",
    context: "Unbroken_context_description_token_for_narrow_viewport_0001",
    constraint: "Unbroken_constraint_clause_for_320px_viewport_audit_0001",
    options: [
      {
        id: "narrow-opt-1",
        label: "Unbroken_branch_option_label_for_320px_wrapping_0001",
        summary: "Unbroken_option_summary_token_for_320px_wrapping_0001",
        badge: "Unbroken_badge_token_320px_0001",
        tone: "positive",
        consequences: [
          {
            label: "Unbroken_consequence_label_0001",
            detail:
              "Unbroken_consequence_detail_token_without_spaces_for_320px_0001",
            tone: "positive",
          },
        ],
        next: {
          id: "narrow-child",
          prompt: "Unbroken_followup_prompt_for_320px_wrapping_audit_0001",
          options: [
            {
              id: "narrow-leaf-1",
              label: "Unbroken_leaf_option_label_for_320px_wrapping_0001",
              summary: "Unbroken_leaf_summary_for_320px_audit_0001",
              tone: "neutral",
              consequences: [
                {
                  label: "Leaf_effect_0001",
                  detail: "Unbroken_leaf_effect_detail_token_320px_0001",
                  tone: "neutral",
                },
              ],
              outcome: "Unbroken_leaf_outcome_summary_token_320px_0001",
            },
          ],
        },
      },
      {
        id: "narrow-opt-2",
        label: "Second narrow leaf option",
        summary: "Short leaf option for quick verification.",
        tone: "danger",
        consequences: [
          {
            label: "Risk",
            detail: "Unbroken_risk_detail_token_320px_0001",
            tone: "danger",
          },
        ],
        outcome: "Leaf risk outcome.",
      },
    ],
  },
};

const PHONE_320_VIEWPORT: PieceViewport = {
  name: "phone-320",
  width: 320,
  height: 568,
  hasTouch: true,
};

const PHONE_390_VIEWPORT: PieceViewport = {
  name: "phone-390",
  width: 390,
  height: 844,
  hasTouch: true,
};

const DESKTOP_1280_VIEWPORT: PieceViewport = {
  name: "desktop-1280",
  width: 1280,
  height: 800,
  hasTouch: false,
};

describe("decision-tree model, validation, SSR, and asset hygiene", () => {
  test("builds tree model, resolves trails, and separates authored vs custom choices without fabricating outcomes", () => {
    const model = buildDecisionTreeModel(DEMO_FIXTURE);
    expect(model.title).toBe(T14_DECISION_TREE_CARD_TITLE);
    expect(model.maxDepth).toBe(1);
    expect(model.nodeCount).toBe(3);
    expect(model.optionCount).toBe(7);
    expect(model.leafCount).toBe(5);
    expect(T14_DECISION_TREE_MODEL.leafCount).toBe(5);
    expect(formatStepBadge(0, 1)).toBe("Step 1 of up to 2");
    expect(formatStepBadge(1, 1)).toBe("Step 2 of up to 2");
    expect(formatStepBadge(0, 0)).toBe("Step 1");

    const trail = resolveDecisionTrail(model, ["opt-wrap-labels"]);
    expect(trail.depth).toBe(1);
    expect(trail.currentNode.id).toBe("t14-wrap-overflow");
    expect(trail.steps.map((s) => s.option.id)).toEqual(["opt-wrap-labels"]);

    const authoredLeaf = buildAuthoredChoiceDetail(
      model,
      ["opt-wrap-labels"],
      "opt-wrap-allow-third",
    );
    expect(authoredLeaf.kind).toBe("authored");
    if (authoredLeaf.kind === "authored") {
      expect(authoredLeaf.pathOptionIds).toEqual([
        "opt-wrap-labels",
        "opt-wrap-allow-third",
      ]);
      expect(authoredLeaf.hasUnexploredFollowUp).toBe(false);
      expect(authoredLeaf.consequences).toHaveLength(5);
    }

    const authoredIntermediate = buildAuthoredChoiceDetail(
      model,
      [],
      "opt-wrap-labels",
    );
    expect(authoredIntermediate.kind).toBe("authored");
    if (authoredIntermediate.kind === "authored") {
      expect(authoredIntermediate.hasUnexploredFollowUp).toBe(true);
    }

    const customChoice = buildCustomChoiceDetail(
      model,
      ["opt-short-codes"],
      "Show full names on tap while keeping codes collapsed",
    );
    expect(customChoice.kind).toBe("custom");
    if (customChoice.kind === "custom") {
      expect(customChoice.consequences).toEqual([]);
      expect(customChoice.priorSteps.map((s) => s.option.id)).toEqual([
        "opt-short-codes",
      ]);
    }

    expect(validateCustomChoiceText("   \n  ")).toEqual({
      ok: false,
      error: CUSTOM_EMPTY_ERROR_TEXT,
    });
    expect(validateCustomChoiceText("bad\u202etext")).toEqual({
      ok: false,
      error: CUSTOM_UNSAFE_ERROR_TEXT,
    });
    expect(validateCustomChoiceText("  Keep full names\n  with smaller badge  ")).toEqual({
      ok: true,
      text: "Keep full names with smaller badge",
    });
  });

  test("rejects invalid shapes, cycles, duplicate IDs, missing consequences, and unsafe text while ignoring unknown keys", () => {
    const withUnknown = {
      ...DEMO_FIXTURE,
      title: undefined,
      extraIgnoredKey: "ok",
    } as DecisionTreeProps;
    expect(validateDecisionTreeProps(withUnknown).title).toBe(
      DEFAULT_DECISION_TREE_TITLE,
    );

    expect(() =>
      validateDecisionTreeProps(null as unknown as DecisionTreeProps),
    ).toThrow(TypeError);

    expect(() =>
      validateDecisionTreeProps({
        root: {
          id: "empty-opts",
          prompt: "No options",
          options: [],
        },
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateDecisionTreeProps({
        root: {
          id: "no-consequences",
          prompt: "Missing authored consequences",
          options: [
            {
              id: "opt-1",
              label: "Option 1",
              summary: "Summary",
              consequences: [],
            },
          ],
        },
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateDecisionTreeProps({
        root: {
          id: "dup-root",
          prompt: "Duplicate option IDs",
          options: [
            {
              id: "same-opt",
              label: "A",
              summary: "A",
              consequences: [{ label: "L", detail: "D" }],
            },
            {
              id: "same-opt",
              label: "B",
              summary: "B",
              consequences: [{ label: "L", detail: "D" }],
            },
          ],
        },
      }),
    ).toThrow(TypeError);

    // Cycle detection
    const cyclicNode: DecisionTreeNode = {
      id: "cycle-root",
      prompt: "Cycle",
      options: [],
    };
    (cyclicNode as { options: DecisionTreeNode["options"] }).options = [
      {
        id: "cycle-opt",
        label: "Loop",
        summary: "Loops back",
        consequences: [{ label: "Loop", detail: "Loops" }],
        next: cyclicNode,
      },
    ];
    expect(() => validateDecisionTreeProps({ root: cyclicNode })).toThrow(
      TypeError,
    );

    // Excess depth detection
    let deepNode: DecisionTreeNode = {
      id: `depth-${MAX_TREE_DEPTH + 1}`,
      prompt: "Too deep",
      options: [
        {
          id: `opt-${MAX_TREE_DEPTH + 1}`,
          label: "Leaf",
          summary: "Leaf",
          consequences: [{ label: "End", detail: "End" }],
        },
      ],
    };
    for (let d = MAX_TREE_DEPTH; d >= 0; d--) {
      deepNode = {
        id: `depth-${d}`,
        prompt: `Depth ${d}`,
        options: [
          {
            id: `opt-${d}`,
            label: `Step ${d}`,
            summary: "Next",
            consequences: [{ label: "Step", detail: "Step" }],
            next: deepNode,
          },
        ],
      };
    }
    expect(() => validateDecisionTreeProps({ root: deepNode })).toThrow(
      TypeError,
    );

    // Unsafe bidi text
    expect(() =>
      validateDecisionTreeProps({
        title: "Bad\u202etitle",
        root: T14_DECISION_TREE_ROOT,
      }),
    ).toThrow(TypeError);

    // Invalid default trail pointing to leaf
    expect(() =>
      validateDecisionTreeProps({
        root: T14_DECISION_TREE_ROOT,
        defaultTrailOptionIds: ["opt-scroll-rail"],
      }),
    ).toThrow(TypeError);
  });

  test("renders SSR markup cleanly and satisfies standalone bundle size and asset hygiene rules", () => {
    const pieceHtml = renderToStaticMarkup(
      React.createElement(DecisionTree, DEMO_FIXTURE),
    );
    expect(pieceHtml).toContain(PREVIEW_BADGE_TEXT);
    expect(pieceHtml).toContain("Wrap bay names to two lines");
    expect(pieceHtml).toContain("Explore follow-up");

    const appHtml = renderToStaticMarkup(
      React.createElement(T14DecisionTreeApp),
    );
    expect(appHtml).toContain(PRACTICE_BANNER_TEXT);

    const repoRoot = resolve(import.meta.dir, "../../..");
    const demoDir = resolve(repoRoot, "demos/t14-decision-tree");
    const bundlePath = resolve(demoDir, "t14-decision-tree.js");
    const indexPath = resolve(demoDir, "index.html");
    const noticesPath = resolve(
      demoDir,
      "t14-decision-tree.THIRD-PARTY-NOTICES.txt",
    );

    expect(existsSync(bundlePath)).toBe(true);
    expect(existsSync(indexPath)).toBe(true);
    expect(existsSync(noticesPath)).toBe(true);

    const bundleSource = readFileSync(bundlePath, "utf8");
    const transpiler = new Bun.Transpiler({ loader: "js" });
    const scan = transpiler.scan(bundleSource);
    expect(scan.imports).toEqual([]);
    expect(scan.exports).toContain("mountT14DecisionTree");
    expect(scan.exports).toContain("mount");

    const indexHtml = readFileSync(indexPath, "utf8");
    expect(indexHtml).toContain("./t14-decision-tree.js");
    expect(indexHtml).not.toMatch(/https?:\/\//i);

    const totalServedBytes =
      statSync(bundlePath).size +
      statSync(indexPath).size +
      statSync(noticesPath).size;
    expect(totalServedBytes).toBeLessThanOrEqual(400_000);

    const harnessCss = readFileSync(
      resolve(repoRoot, "test/agent-pieces-harness.css"),
      "utf8",
    );
    expect(harnessCss).toContain('@source "../src/pieces/decision-tree";');

    const readme = readFileSync(resolve(repoRoot, "README.md"), "utf8");
    expect(readme).toContain("src/pieces/decision-tree/index.tsx");
    expect(readme).toContain('@source "../src/pieces/decision-tree";');
  });
});

describe("decision-tree browser piece interactions (320, 390, 1280)", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    fixture = await buildPieceFixture({
      name: "decision-tree",
      title: "DecisionTree interaction fixture",
      pieceDir: import.meta.dir,
      beforeId: "before-btn",
      beforeLabel: "Before",
      hostId: "decision-tree-host",
      afterId: "after-btn",
      afterLabel: "After",
      spacers: true,
      harnessCode: `
import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  DecisionTree,
  type DecisionTreeProps,
} from ${JSON.stringify(resolve(import.meta.dir, "index.tsx"))};

const DEFAULT_SPEC: DecisionTreeProps = ${JSON.stringify(DEMO_FIXTURE)};
const host = document.getElementById("decision-tree-host")!;
const root = createRoot(host);
let renderKey = 0;

const renderSpec = (spec: DecisionTreeProps, remount = true) => {
  if (remount) renderKey++;
  flushSync(() => {
    root.render(
      React.createElement(DecisionTree, {
        key: renderKey,
        ...spec,
        onExploreChange: (event) => {
          (window as unknown as { __exploreLog: unknown[] }).__exploreLog.push({
            nodeId: event.nodeId,
            depth: event.depth,
            previewKind: event.previewKind,
            previewOptionId: event.previewOptionId,
          });
        },
        onChoiceChange: (choice) => {
          (window as unknown as { __choiceLog: unknown[] }).__choiceLog.push(
            choice
              ? {
                  kind: choice.kind,
                  nodeId: choice.nodeId,
                  optionId: choice.kind === "authored" ? choice.optionId : null,
                  customText: choice.kind === "custom" ? choice.customText : null,
                  consequenceCount: choice.consequences.length,
                }
              : null,
          );
        },
      }),
    );
  });
};

(window as unknown as { __exploreLog: unknown[] }).__exploreLog = [];
(window as unknown as { __choiceLog: unknown[] }).__choiceLog = [];
(window as unknown as { __renderTreeSpec: typeof renderSpec }).__renderTreeSpec =
  renderSpec;
renderSpec(DEFAULT_SPEC, false);
document.documentElement.dataset.fixtureReady = "yes";
`,
    });
  }, 30_000);

  afterAll(() => {
    fixture?.cleanup();
  });

  const renderTreeSpec = (page: Page, spec: DecisionTreeProps) =>
    page.evaluate((next: DecisionTreeProps) => {
      const w = window as unknown as {
        __exploreLog: unknown[];
        __choiceLog: unknown[];
        __renderTreeSpec: (s: DecisionTreeProps, r?: boolean) => void;
      };
      w.__exploreLog = [];
      w.__choiceLog = [];
      w.__renderTreeSpec(next, true);
    }, spec);

  const measureLayoutAndControls = (page: Page) =>
    page.evaluate(() => {
      const root = document.querySelector<HTMLElement>(
        '[data-slot="decision-tree"]',
      )!;
      const controls = Array.from(
        root.querySelectorAll<HTMLElement>("button, textarea"),
      ).filter((el) => {
        if (el.closest("[hidden]")) return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      });
      const minControl = controls.reduce(
        (acc, el) => {
          const r = el.getBoundingClientRect();
          return {
            width: Math.min(acc.width, r.width),
            height: Math.min(acc.height, r.height),
          };
        },
        { width: Infinity, height: Infinity },
      );
      return {
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        minControl,
        mode: root.getAttribute("data-mode"),
        nodeId: root.getAttribute("data-node-id"),
        depth: root.getAttribute("data-depth"),
        previewKind: root.getAttribute("data-preview-kind"),
        previewOptionId: root.getAttribute("data-preview-option-id"),
        choiceKind: root.getAttribute("data-choice-kind"),
        chosenOptionId: root.getAttribute("data-chosen-option-id"),
        modeBadge:
          root
            .querySelector('[data-slot="decision-tree-mode-badge"]')
            ?.textContent?.trim() ?? "",
      };
    });

  test(
    "supports keyboard preview, exploring follow-ups, one-step choice without second confirmation, custom choice, branch map Escape, back, and reset at 1280",
    async () => {
      await withPiecePage(fixture, DESKTOP_1280_VIEWPORT, async (page) => {
        const initial = await measureLayoutAndControls(page);
        expect(initial.overflow).toBe(false);
        expect(initial.minControl.width).toBeGreaterThanOrEqual(44);
        expect(initial.minControl.height).toBeGreaterThanOrEqual(44);
        expect(initial.mode).toBe("preview");
        expect(initial.modeBadge).toBe(PREVIEW_BADGE_TEXT);
        expect(initial.previewOptionId).toBe("opt-wrap-labels");

        // Roving arrow keys preview consequences without recording a choice.
        await page.focus('button[data-option-id="opt-wrap-labels"]');
        await page.keyboard.press("ArrowDown");
        const afterDown = await measureLayoutAndControls(page);
        expect(afterDown.mode).toBe("preview");
        expect(afterDown.previewOptionId).toBe("opt-short-codes");
        expect(
          await page.evaluate(
            () =>
              document.activeElement?.getAttribute("data-option-id") ?? null,
          ),
        ).toBe("opt-short-codes");

        // ArrowUp back to opt-wrap-labels, Tab to Explore follow-up, Enter -> Step 2 still in preview.
        await page.keyboard.press("ArrowUp");
        await page.keyboard.press("Tab");
        expect(
          await page.evaluate(
            () => document.activeElement?.getAttribute("data-action") ?? null,
          ),
        ).toBe("explore-branch");
        await page.keyboard.press("Enter");

        const step2 = await measureLayoutAndControls(page);
        expect(step2.mode).toBe("preview");
        expect(step2.modeBadge).toBe(PREVIEW_BADGE_TEXT);
        expect(step2.nodeId).toBe("t14-wrap-overflow");
        expect(step2.depth).toBe("1");
        expect(step2.previewOptionId).toBe("opt-wrap-allow-third");
        expect(
          await page.evaluate(
            () =>
              document.activeElement?.getAttribute("data-option-id") ?? null,
          ),
        ).toBe("opt-wrap-allow-third");

        // Tab to Choose this path -> hold Enter (initial press + 4 repeats):
        // must commit one-step practice choice once without activating Go back (no null).
        await page.keyboard.press("Tab");
        expect(
          await page.evaluate(
            () => document.activeElement?.getAttribute("data-action") ?? null,
          ),
        ).toBe("choose-path");
        await page.evaluate(() => {
          (window as unknown as { __choiceLog: unknown[] }).__choiceLog = [];
        });
        for (let i = 0; i < 5; i++) {
          await page.keyboard.down("Enter");
        }
        await page.keyboard.up("Enter");

        const chosenLeaf = await measureLayoutAndControls(page);
        expect(chosenLeaf.mode).toBe("chosen");
        expect(chosenLeaf.modeBadge).toBe(CHOSEN_BADGE_TEXT);
        expect(chosenLeaf.choiceKind).toBe("authored");
        expect(chosenLeaf.chosenOptionId).toBe("opt-wrap-allow-third");
        expect(chosenLeaf.overflow).toBe(false);
        expect(
          await page.evaluate(() => ({
            activeAction:
              document.activeElement?.getAttribute("data-action") ?? null,
            dialogCount: document.querySelectorAll('[role="dialog"], [role="alertdialog"]').length,
            consequenceCount: document.querySelectorAll(
              '[data-slot="chosen-consequences"] li',
            ).length,
            choiceLog: (window as unknown as { __choiceLog: unknown[] })
              .__choiceLog,
          })),
        ).toEqual({
          activeAction: "chosen-back",
          dialogCount: 0,
          consequenceCount: 5,
          choiceLog: [
            {
              kind: "authored",
              nodeId: "t14-wrap-overflow",
              optionId: "opt-wrap-allow-third",
              customText: null,
              consequenceCount: 5,
            },
          ],
        });

        // Fresh Enter on Go back returns to Step 2 preview with focus on previously chosen option and emits null.
        await page.keyboard.press("Enter");
        const backToStep2 = await measureLayoutAndControls(page);
        expect(backToStep2.mode).toBe("preview");
        expect(backToStep2.nodeId).toBe("t14-wrap-overflow");
        expect(
          await page.evaluate(() => ({
            activeOption:
              document.activeElement?.getAttribute("data-option-id") ?? null,
            choiceLogLen: (window as unknown as { __choiceLog: unknown[] })
              .__choiceLog.length,
            lastChoice: (window as unknown as { __choiceLog: unknown[] })
              .__choiceLog.at(-1),
          })),
        ).toEqual({
          activeOption: "opt-wrap-allow-third",
          choiceLogLen: 2,
          lastChoice: null,
        });

        await page.click('button[data-action="back"]');
        const backToStep1 = await measureLayoutAndControls(page);
        expect(backToStep1.nodeId).toBe("t14-root");
        expect(backToStep1.depth).toBe("0");
        expect(
          await page.evaluate(
            () =>
              document.activeElement?.getAttribute("data-option-id") ?? null,
          ),
        ).toBe("opt-wrap-labels");

        // Open branch map, jump to a deep option, and press Escape inside map to close + restore trigger focus.
        await page.click('button[data-action="toggle-branch-map"]');
        await page.focus('button[data-map-option-id="opt-codes-inline-key"]');
        await page.keyboard.press("Escape");
        expect(
          await page.evaluate(
            () => document.activeElement?.getAttribute("data-action") ?? null,
          ),
        ).toBe("toggle-branch-map");

        // End key selects Write a different choice, blank submit shows alert, valid custom choice records with zero fabricated consequences.
        await page.focus('button[data-option-id="opt-wrap-labels"]');
        await page.keyboard.press("End");
        expect(
          await page.evaluate(() =>
            document.activeElement?.hasAttribute("data-option-custom"),
          ),
        ).toBe(true);
        await page.keyboard.press("Tab");
        expect(
          await page.evaluate(() =>
            document.activeElement?.hasAttribute("data-custom-input"),
          ),
        ).toBe(true);

        await page.click('button[data-action="choose-custom"]');
        expect(
          await page.textContent('[data-slot="custom-error"]'),
        ).toContain(CUSTOM_EMPTY_ERROR_TEXT);

        await page.fill(
          "[data-custom-input]",
          "Keep full bay names on two lines and test on 360 px devices",
        );
        await page.evaluate(() => {
          (window as unknown as { __choiceLog: unknown[] }).__choiceLog = [];
        });
        await page.focus('button[data-action="choose-custom"]');
        for (let i = 0; i < 5; i++) {
          await page.keyboard.down("Enter");
        }
        await page.keyboard.up("Enter");

        const customChosen = await measureLayoutAndControls(page);
        expect(customChosen.mode).toBe("chosen");
        expect(customChosen.choiceKind).toBe("custom");
        expect(
          await page.evaluate(() => ({
            activeAction:
              document.activeElement?.getAttribute("data-action") ?? null,
            choiceLog: (window as unknown as { __choiceLog: unknown[] })
              .__choiceLog,
          })),
        ).toEqual({
          activeAction: "chosen-back",
          choiceLog: [
            {
              kind: "custom",
              nodeId: "t14-root",
              optionId: null,
              customText:
                "Keep full bay names on two lines and test on 360 px devices",
              consequenceCount: 0,
            },
          ],
        });
        expect(
          await page.textContent('[data-slot="custom-no-outcome-note"]'),
        ).toContain(CUSTOM_OUTCOME_NOT_MODELED_TEXT);
        expect(
          await page.locator('[data-slot="chosen-consequences"] li').count(),
        ).toBe(0);

        // Fresh Enter on Go back works after custom held-Enter suppression, then re-commit and reset.
        await page.keyboard.press("Enter");
        const backFromCustom = await measureLayoutAndControls(page);
        expect(backFromCustom.mode).toBe("preview");
        expect(backFromCustom.previewKind).toBe("custom");
        expect(
          await page.evaluate(() =>
            (window as unknown as { __choiceLog: unknown[] }).__choiceLog.at(
              -1,
            ),
          ),
        ).toBeNull();
        await page.click('button[data-action="choose-custom"]');

        // Reset restores root Step 1 preview and moves focus to first option (never body).
        await page.click('button[data-action="chosen-reset"]');
        const afterReset = await measureLayoutAndControls(page);
        expect(afterReset.mode).toBe("preview");
        expect(afterReset.nodeId).toBe("t14-root");
        expect(afterReset.previewOptionId).toBe("opt-wrap-labels");
        expect(
          await page.evaluate(
            () =>
              document.activeElement?.getAttribute("data-option-id") ?? null,
          ),
        ).toBe("opt-wrap-labels");
      });
    },
    30_000,
  );

  for (const vp of [PHONE_320_VIEWPORT, PHONE_390_VIEWPORT]) {
    test(
      `supports touch exploration, preview visibility after option taps, 44px controls, and zero overflow at ${vp.width}px (including long unbroken text)`,
      async () => {
        await withPiecePage(fixture, vp, async (page) => {
          const initial = await measureLayoutAndControls(page);
          expect(initial.overflow).toBe(false);
          expect(initial.minControl.width).toBeGreaterThanOrEqual(44);
          expect(initial.minControl.height).toBeGreaterThanOrEqual(44);
          expect(await page.evaluate(() => window.scrollY)).toBe(0);

          const readPreviewVisibility = () =>
            page.evaluate(() => {
              const panel = document.querySelector<HTMLElement>(
                '[data-slot="consequence-preview"]',
              )!;
              const list = panel.querySelector<HTMLElement>(
                '[data-slot="preview-consequences"]',
              )!;
              const firstItem = list.querySelector<HTMLElement>("li")!;
              const panelRect = panel.getBoundingClientRect();
              const listRect = list.getBoundingClientRect();
              const itemRect = firstItem.getBoundingClientRect();
              return {
                vh: window.innerHeight,
                panelTop: panelRect.top,
                listTop: listRect.top,
                itemTop: itemRect.top,
                itemBottom: itemRect.bottom,
                choiceLogLen: (
                  window as unknown as { __choiceLog: unknown[] }
                ).__choiceLog.length,
              };
            });

          // Deliberate tap on every option (including the default first option) brings
          // the actual consequence preview into view without committing a choice.
          for (const optionId of [
            "opt-wrap-labels",
            "opt-short-codes",
            "opt-scroll-rail",
          ]) {
            await page.tap(`button[data-option-id="${optionId}"]`);
            const state = await measureLayoutAndControls(page);
            expect(state.mode).toBe("preview");
            expect(state.previewOptionId).toBe(optionId);
            expect(state.overflow).toBe(false);

            const vis = await readPreviewVisibility();
            expect(vis.choiceLogLen).toBe(0);
            expect(vis.panelTop).toBeGreaterThanOrEqual(0);
            expect(vis.panelTop).toBeLessThan(vis.vh);
            expect(vis.listTop).toBeGreaterThanOrEqual(0);
            expect(vis.listTop).toBeLessThan(vis.vh);
            expect(vis.itemTop).toBeGreaterThanOrEqual(0);
            expect(vis.itemBottom).toBeLessThanOrEqual(vis.vh);
          }

          // Choose currently previewed leaf option in one step without second confirmation.
          await page.tap('button[data-action="choose-path"]');
          const chosen = await measureLayoutAndControls(page);
          expect(chosen.mode).toBe("chosen");
          expect(chosen.chosenOptionId).toBe("opt-scroll-rail");
          expect(chosen.overflow).toBe(false);
          expect(chosen.minControl.width).toBeGreaterThanOrEqual(44);
          expect(chosen.minControl.height).toBeGreaterThanOrEqual(44);

          // Go back and verify choosing intermediate branch discloses unexplored follow-up honestly.
          await page.tap('button[data-action="chosen-back"]');
          await page.tap('button[data-option-id="opt-wrap-labels"]');
          await page.tap('button[data-action="choose-path"]');
          expect(
            await page.textContent('[data-slot="chosen-unexplored-note"]'),
          ).toContain(UNEXPLORED_FOLLOW_UP_NOTE_TEXT);

          // Stress test narrow unbroken text with branch map expanded.
          await renderTreeSpec(page, LONG_NARROW_FIXTURE);
          await page.tap('button[data-action="toggle-branch-map"]');
          const narrow = await measureLayoutAndControls(page);
          expect(narrow.overflow).toBe(false);
          expect(narrow.minControl.width).toBeGreaterThanOrEqual(44);
          expect(narrow.minControl.height).toBeGreaterThanOrEqual(44);
        });
      },
      30_000,
    );
  }
});

describe("standalone demos/t14-decision-tree bundle tests (320, 390, 1280)", () => {
  test(
    "loads standalone Shadow DOM demo with zero errors, 44px controls, no overflow, preview vs one-step choice, custom choice, and Reset practice",
    async () => {
      const repoRoot = resolve(import.meta.dir, "../../..");
      const demoDir = resolve(repoRoot, "demos/t14-decision-tree");
      const mimeByExt: Record<string, string> = {
        ".html": "text/html; charset=utf-8",
        ".js": "text/javascript; charset=utf-8",
        ".txt": "text/plain; charset=utf-8",
      };

      const server = Bun.serve({
        hostname: "127.0.0.1",
        port: 0,
        fetch(req) {
          const pathname = new URL(req.url).pathname;
          const rel = pathname === "/" ? "index.html" : pathname.slice(1);
          const filePath = resolve(demoDir, rel);
          if (!filePath.startsWith(demoDir) || !existsSync(filePath)) {
            return new Response("Not Found", { status: 404 });
          }
          const mime =
            mimeByExt[extname(filePath)] ?? "application/octet-stream";
          return new Response(readFileSync(filePath), {
            headers: { "content-type": mime },
          });
        },
      });

      const browser = await getBrowser();
      try {
        const origin = `http://127.0.0.1:${server.port}`;

        for (const vp of [
          PHONE_320_VIEWPORT,
          PHONE_390_VIEWPORT,
          DESKTOP_1280_VIEWPORT,
        ]) {
          const context = await browser.newContext({
            viewport: { width: vp.width, height: vp.height },
            hasTouch: vp.hasTouch,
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
            await page.goto(`${origin}/index.html`, { waitUntil: "load" });
            await page.waitForFunction(
              () =>
                document.documentElement.dataset.t14DecisionTreeReady === "yes",
            );

            const readDemo = () =>
              page.evaluate(() => {
                const shadow = document.getElementById(
                  "t14-decision-tree-host",
                )!.shadowRoot!;
                const controls = Array.from(
                  shadow.querySelectorAll<HTMLElement>("button, textarea"),
                ).filter((el) => {
                  if (el.closest("[hidden]")) return false;
                  const r = el.getBoundingClientRect();
                  return r.width > 0 && r.height > 0;
                });
                const minControl = controls.reduce(
                  (acc, el) => {
                    const r = el.getBoundingClientRect();
                    return {
                      width: Math.min(acc.width, r.width),
                      height: Math.min(acc.height, r.height),
                    };
                  },
                  { width: Infinity, height: Infinity },
                );
                const root = shadow.querySelector(
                  '[data-slot="decision-tree"]',
                )!;
                return {
                  overflow:
                    document.documentElement.scrollWidth >
                    window.innerWidth + 1,
                  minControl,
                  banner:
                    shadow
                      .querySelector('[data-slot="practice-banner"]')
                      ?.textContent?.trim() ?? "",
                  mode: root.getAttribute("data-mode"),
                  nodeId: root.getAttribute("data-node-id"),
                  previewOptionId: root.getAttribute("data-preview-option-id"),
                  choiceKind: root.getAttribute("data-choice-kind"),
                  chosenOptionId: root.getAttribute("data-chosen-option-id"),
                  customNoOutcome:
                    shadow
                      .querySelector('[data-slot="custom-no-outcome-note"]')
                      ?.textContent?.trim() ?? "",
                  activeAttr:
                    shadow.activeElement?.getAttribute("data-action") ??
                    shadow.activeElement?.getAttribute("data-option-id") ??
                    null,
                };
              });

            const first = await readDemo();
            expect(errors).toEqual([]);
            for (const url of requests) {
              expect(url.startsWith(`${origin}/`)).toBe(true);
            }
            expect(first.overflow).toBe(false);
            expect(first.minControl.width).toBeGreaterThanOrEqual(44);
            expect(first.minControl.height).toBeGreaterThanOrEqual(44);
            expect(first.banner).toBe(PRACTICE_BANNER_TEXT);
            expect(first.mode).toBe("preview");
            expect(first.previewOptionId).toBe("opt-wrap-labels");
            expect(await page.evaluate(() => window.scrollY)).toBe(0);

            // On touch viewports (320 / 390), tapping the first option reveals its consequences onscreen without committing.
            if (vp.hasTouch) {
              await page
                .locator(
                  '#t14-decision-tree-host button[data-option-id="opt-wrap-labels"]',
                )
                .tap();
              const shadowVis = await page.evaluate(() => {
                const shadow = document.getElementById(
                  "t14-decision-tree-host",
                )!.shadowRoot!;
                const panel = shadow.querySelector<HTMLElement>(
                  '[data-slot="consequence-preview"]',
                )!;
                const firstItem = panel.querySelector<HTMLElement>(
                  '[data-slot="preview-consequences"] li',
                )!;
                const panelRect = panel.getBoundingClientRect();
                const itemRect = firstItem.getBoundingClientRect();
                return {
                  vh: window.innerHeight,
                  mode: shadow
                    .querySelector('[data-slot="decision-tree"]')!
                    .getAttribute("data-mode"),
                  panelTop: panelRect.top,
                  itemTop: itemRect.top,
                  itemBottom: itemRect.bottom,
                };
              });
              expect(shadowVis.mode).toBe("preview");
              expect(shadowVis.panelTop).toBeGreaterThanOrEqual(0);
              expect(shadowVis.panelTop).toBeLessThan(shadowVis.vh);
              expect(shadowVis.itemTop).toBeGreaterThanOrEqual(0);
              expect(shadowVis.itemBottom).toBeLessThanOrEqual(shadowVis.vh);
            }

            // Explore follow-up branch, then choose leaf in one step (via held Enter on desktop to verify repeat suppression in Shadow DOM).
            await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-decision-tree-host",
              )!.shadowRoot!;
              shadow
                .querySelector<HTMLButtonElement>(
                  'button[data-action="explore-branch"]',
                )!
                .click();
            });
            const step2 = await readDemo();
            expect(step2.mode).toBe("preview");
            expect(step2.nodeId).toBe("t14-wrap-overflow");
            expect(step2.overflow).toBe(false);

            if (vp.hasTouch) {
              await page.evaluate(() => {
                const shadow = document.getElementById(
                  "t14-decision-tree-host",
                )!.shadowRoot!;
                shadow
                  .querySelector<HTMLButtonElement>(
                    'button[data-action="choose-path"]',
                  )!
                  .click();
              });
            } else {
              await page.evaluate(() => {
                const shadow = document.getElementById(
                  "t14-decision-tree-host",
                )!.shadowRoot!;
                shadow
                  .querySelector<HTMLButtonElement>(
                    'button[data-action="choose-path"]',
                  )!
                  .focus();
              });
              for (let i = 0; i < 5; i++) {
                await page.keyboard.down("Enter");
              }
              await page.keyboard.up("Enter");
            }
            const chosen = await readDemo();
            expect(chosen.mode).toBe("chosen");
            expect(chosen.choiceKind).toBe("authored");
            expect(chosen.chosenOptionId).toBe("opt-wrap-allow-third");
            expect(chosen.activeAttr).toBe("chosen-back");
            expect(chosen.overflow).toBe(false);

            // Shadow DOM branch map Escape returns focus to trigger.
            await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-decision-tree-host",
              )!.shadowRoot!;
              const trigger = shadow.querySelector<HTMLButtonElement>(
                'button[data-action="toggle-branch-map"]',
              )!;
              trigger.focus();
              trigger.click();
            });
            await page.waitForFunction(() => {
              const shadow = document.getElementById(
                "t14-decision-tree-host",
              )?.shadowRoot;
              return Boolean(
                shadow?.querySelector(
                  '[data-slot="decision-tree-map-content"]',
                ),
              );
            });
            await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-decision-tree-host",
              )!.shadowRoot!;
              const content = shadow.querySelector<HTMLElement>(
                '[data-slot="decision-tree-map-content"]',
              )!;
              content.setAttribute("tabindex", "-1");
              content.focus();
            });
            await page.keyboard.press("Escape");
            const afterMapEsc = await readDemo();
            expect(afterMapEsc.activeAttr).toBe("toggle-branch-map");

            // Go back, write a custom choice, and confirm no outcomes are fabricated.
            await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-decision-tree-host",
              )!.shadowRoot!;
              shadow
                .querySelector<HTMLButtonElement>(
                  'button[data-action="chosen-back"]',
                )!
                .click();
            });
            await page.waitForFunction(() => {
              const shadow = document.getElementById(
                "t14-decision-tree-host",
              )?.shadowRoot;
              return Boolean(
                shadow?.querySelector("button[data-option-custom]"),
              );
            });
            await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-decision-tree-host",
              )!.shadowRoot!;
              shadow
                .querySelector<HTMLButtonElement>(
                  "button[data-option-custom]",
                )!
                .click();
            });
            await page.waitForFunction(() => {
              const shadow = document.getElementById(
                "t14-decision-tree-host",
              )?.shadowRoot;
              return Boolean(shadow?.querySelector("[data-custom-input]"));
            });
            await page
              .locator("#t14-decision-tree-host [data-custom-input]")
              .fill("Test two-line bay labels on 360 px phones first");
            await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-decision-tree-host",
              )!.shadowRoot!;
              shadow
                .querySelector<HTMLButtonElement>(
                  'button[data-action="choose-custom"]',
                )!
                .click();
            });
            const customState = await readDemo();
            expect(customState.mode).toBe("chosen");
            expect(customState.choiceKind).toBe("custom");
            expect(customState.customNoOutcome).toBe(
              CUSTOM_OUTCOME_NOT_MODELED_TEXT,
            );
            expect(customState.overflow).toBe(false);

            // Reset practice restores initial state cleanly.
            await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-decision-tree-host",
              )!.shadowRoot!;
              shadow
                .querySelector<HTMLButtonElement>("button[data-demo-reset]")!
                .click();
            });
            const afterReset = await readDemo();
            expect(afterReset.mode).toBe("preview");
            expect(afterReset.nodeId).toBe("t14-root");
            expect(afterReset.previewOptionId).toBe("opt-wrap-labels");
            expect(afterReset.overflow).toBe(false);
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
