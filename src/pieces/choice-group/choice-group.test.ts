import { beforeAll, describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { Browser } from "playwright-core";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { getBrowser } from "../../../test/browser.ts";
import {
  compilePieceStyles,
  type CompiledPieceStyles,
} from "../../../test/parallel-piece-fixture.ts";
import { ChoiceGroup, type ChoiceGroupOption } from "./index.tsx";

let cachedStyles: CompiledPieceStyles | null = null;
function getCompiledStyles(): CompiledPieceStyles {
  if (!cachedStyles) {
    cachedStyles = compilePieceStyles(resolve(import.meta.dir, "styles.css"));
  }
  return cachedStyles;
}

const DELIVERY_OPTIONS: readonly ChoiceGroupOption[] = [
  { value: "standard", label: "Standard ground" },
  { value: "express", label: "Express courier" },
  {
    value: "overnight",
    label: "Overnight insulated air freight with cold-pack monitoring",
  },
];

const PACKAGING_OPTIONS: readonly ChoiceGroupOption[] = [
  { value: "sleeve", label: "Paper sleeve" },
  { value: "liner", label: "Thermal liner" },
];

function extractGroupTag(html: string): string {
  const match = html.match(/<div\b[^>]*data-piece="choice-group"[^>]*>/);
  if (!match) {
    throw new Error("Missing choice-group wrapper in rendered markup");
  }
  return match[0];
}

function extractButtons(html: string): Array<{ tag: string; text: string }> {
  return [...html.matchAll(/<button\b([^>]*)>([^<]*)<\/button>/g)].map(
    (match) => ({
      tag: `<button${match[1] ?? ""}>`,
      text: match[2] ?? "",
    }),
  );
}

function readAttr(tag: string, name: string): string | null {
  const match = tag.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`));
  return match?.[1] ?? null;
}

describe("choice-group static render and shared theme styles", () => {
  test("imports shared shadcn Button and renders labelled native buttons with one selected value", () => {
    const source = readFileSync(resolve(import.meta.dir, "index.tsx"), "utf8");
    expect(source).toContain('../../shadcn/ui/button.tsx"');

    const html = renderToStaticMarkup(
      React.createElement(ChoiceGroup, {
        condition: "delivery",
        label: "Delivery pace",
        value: "express",
        options: DELIVERY_OPTIONS,
      }),
    );

    expect(html).not.toContain("<script");
    expect(html).not.toMatch(/\sonclick=/i);

    const groupTag = extractGroupTag(html);
    expect(readAttr(groupTag, "role")).toBe("group");
    expect(readAttr(groupTag, "aria-label")).toBe("Delivery pace");
    expect(readAttr(groupTag, "aria-labelledby")).toBeNull();
    expect(readAttr(groupTag, "data-cond")).toBeNull();
    expect(readAttr(groupTag, "data-val")).toBeNull();

    const buttons = extractButtons(html);
    expect(buttons).toHaveLength(3);

    const pressedValues = buttons
      .filter((btn) => readAttr(btn.tag, "aria-pressed") === "true")
      .map((btn) => readAttr(btn.tag, "data-val"));
    expect(pressedValues).toEqual(["express"]);

    const classStrings = new Set<string>();
    for (let i = 0; i < DELIVERY_OPTIONS.length; i += 1) {
      const expected = DELIVERY_OPTIONS[i]!;
      const btn = buttons[i]!;
      expect(btn.text).toBe(expected.label);
      expect(readAttr(btn.tag, "data-slot")).toBe("button");
      expect(readAttr(btn.tag, "data-variant")).toBe("outline");
      expect(readAttr(btn.tag, "data-size")).toBe("default");
      expect(readAttr(btn.tag, "type")).toBe("button");
      expect(readAttr(btn.tag, "tabindex")).toBeNull();
      expect(readAttr(btn.tag, "data-cond")).toBe("delivery");
      expect(readAttr(btn.tag, "data-val")).toBe(expected.value);
      expect(readAttr(btn.tag, "aria-pressed")).toBe(
        expected.value === "express" ? "true" : "false",
      );

      const classes = readAttr(btn.tag, "class") ?? "";
      classStrings.add(classes);
      expect(classes).toContain("min-h-11");
      expect(classes).toContain("text-foreground");
      expect(classes).toContain("whitespace-normal!");
      expect(classes).toContain("[overflow-wrap:anywhere]");
      expect(classes).toContain("motion-reduce:transition-none");
      expect(classes).toContain("motion-reduce:duration-0");
      expect(classes).toContain("aria-pressed:bg-primary!");
    }

    // Pressed state must be driven by aria-pressed alone so external updates work without React.
    expect(classStrings.size).toBe(1);
  });

  test("renders zero pressed buttons when value is null and supports aria-labelledby", () => {
    const html = renderToStaticMarkup(
      React.createElement(ChoiceGroup, {
        condition: "packaging",
        labelledBy: "packaging-heading",
        value: null,
        options: PACKAGING_OPTIONS,
      }),
    );

    const groupTag = extractGroupTag(html);
    expect(readAttr(groupTag, "role")).toBe("group");
    expect(readAttr(groupTag, "aria-labelledby")).toBe("packaging-heading");
    expect(readAttr(groupTag, "aria-label")).toBeNull();

    const buttons = extractButtons(html);
    expect(buttons).toHaveLength(2);
    expect(
      buttons.map((btn) => ({
        cond: readAttr(btn.tag, "data-cond"),
        val: readAttr(btn.tag, "data-val"),
        pressed: readAttr(btn.tag, "aria-pressed"),
        slot: readAttr(btn.tag, "data-slot"),
      })),
    ).toEqual([
      { cond: "packaging", val: "sleeve", pressed: "false", slot: "button" },
      { cond: "packaging", val: "liner", pressed: "false", slot: "button" },
    ]);
  });

  test("rejects duplicate option values before rendering", () => {
    expect(() =>
      renderToStaticMarkup(
        React.createElement(ChoiceGroup, {
          condition: "delivery",
          label: "Delivery pace",
          value: "express",
          options: [
            { value: "standard", label: "Standard ground" },
            { value: "express", label: "Express courier" },
            { value: "express", label: "Express air" },
          ],
        }),
      ),
    ).toThrow(/duplicate option value "express"/i);
  });

  test("compiles shared shadcn light and dark shadow-host theme styles without duplicate button overrides", () => {
    const { shadowCss } = getCompiledStyles();

    expect(shadowCss).toContain("@layer properties{*,");
    expect(shadowCss).not.toMatch(/@property\b/);
    expect(shadowCss).toMatch(/:host,\s*:root\{[^}]*--primary:/);
    expect(shadowCss).toMatch(
      /:host\(\.dark\),:host\(\[data-theme=["']?dark["']?\]\),\.dark,\[data-theme=["']?dark["']?\]\{[^}]*--primary:/,
    );

    expect(shadowCss).toContain(
      ".bg-background{background-color:var(--background)}",
    );
    expect(shadowCss).toContain(".text-foreground{color:var(--foreground)}");
    expect(shadowCss).toContain(
      ".focus-visible\\:border-ring:focus-visible{border-color:var(--ring)}",
    );
    expect(shadowCss).toContain(
      ".focus-visible\\:ring-ring:focus-visible{--tw-ring-color:var(--ring)}",
    );
    expect(shadowCss).toContain(
      ".focus-visible\\:ring-offset-background:focus-visible{--tw-ring-offset-color:var(--background)}",
    );
    expect(shadowCss).not.toContain("ring-ring\\/50");
    expect(shadowCss).toMatch(
      /\.dark\\:border-input:where\([^)]*:host\(\.dark\)\s*\*[^)]*:host\(\[data-theme=["']?dark["']?\]\)\s*\*[^)]*\)\{border-color:var\(--input\)\}/,
    );
    expect(shadowCss).toMatch(
      /\.dark\\:bg-input\\\/30:where\([^)]*:host\(\.dark\)\s*\*[^)]*:host\(\[data-theme=["']?dark["']?\]\)\s*\*[^)]*\)\{background-color:var\(--input\)\}/,
    );

    expect(shadowCss).toMatch(
      /\.min-h-11\{min-height:calc\(var\(--spacing\)\s*\*\s*11\)\}/,
    );
    expect(shadowCss).toMatch(
      /\.whitespace-normal\\!\{white-space:normal\s*!important\}/,
    );
    expect(shadowCss).toMatch(
      /\.\\\[overflow-wrap\\:anywhere\\\]\{overflow-wrap:anywhere\}/,
    );
    expect(shadowCss).toMatch(
      /@media\s*\(prefers-reduced-motion:\s*reduce\)\{(?:[^{}]*\{[^{}]*\})*\.motion-reduce\\:transition-none\{transition-property:none\}/,
    );
    expect(shadowCss).toMatch(
      /@media\s*\(prefers-reduced-motion:\s*reduce\)\{(?:[^{}]*\{[^{}]*\})*\.motion-reduce\\:duration-0\{[^}]*transition-duration:0m?s[^}]*\}/,
    );
    expect(shadowCss).toMatch(
      /\.aria-pressed\\:border-primary\\!\[aria-pressed=["']?true["']?\]\{border-color:var\(--primary\)\s*!important\}/,
    );
    expect(shadowCss).toMatch(
      /\.aria-pressed\\:bg-primary\\!\[aria-pressed=["']?true["']?\]\{background-color:var\(--primary\)\s*!important\}/,
    );
    expect(shadowCss).toMatch(
      /\.aria-pressed\\:text-primary-foreground\\!\[aria-pressed=["']?true["']?\]\{color:var\(--primary-foreground\)\s*!important\}/,
    );
    expect(shadowCss).not.toMatch(/data-piece=["']?choice-group["']?/);
    expect(shadowCss).not.toContain("--cc-choice-");
  });
});

describe("choice-group computed dark light-DOM and reduced-motion styles", () => {
  let browser: Browser;

  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "uses dark foreground token on unpressed labels in light-DOM dark containers and disables transitions with reduced motion",
    async () => {
      const markup = renderToStaticMarkup(
        React.createElement(ChoiceGroup, {
          condition: "delivery",
          label: "Delivery pace",
          value: "express",
          options: DELIVERY_OPTIONS,
        }),
      );
      const { shadowCss } = getCompiledStyles();
      const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <style>${shadowCss}</style>
    <style>
      body { margin: 0; color: rgb(0, 0, 0); background: rgb(255, 255, 255); }
    </style>
  </head>
  <body>
    <button id="before-choice" type="button">Before choices</button>
    <div id="dark-class" class="dark" style="background: var(--background)">
      <span class="fg-probe" style="color: var(--foreground)"></span>
      <span class="primary-fg-probe" style="color: var(--primary-foreground)"></span>
      <span class="primary-bg-probe" style="background-color: var(--primary)"></span>
      ${markup}
    </div>
    <div id="dark-attr" data-theme="dark" style="background: var(--background)">
      <span class="fg-probe" style="color: var(--foreground)"></span>
      ${markup}
    </div>
    <button id="before-light-choice" type="button">Before light choices</button>
    <div id="light-default" style="background: var(--background)">
      ${markup}
    </div>
  </body>
</html>`;

      const context = await browser.newContext({
        viewport: { width: 1280, height: 900 },
      });
      const page = await context.newPage();
      const errors: string[] = [];
      page.on("pageerror", (err) => errors.push(err.message));
      page.on("console", (msg) => {
        if (msg.type() === "error") errors.push(msg.text());
      });

      const readStyles = () =>
        page.evaluate(() => {
          const readContainer = (id: string) => {
            const container = document.getElementById(id);
            const fgProbe = container?.querySelector<HTMLElement>(".fg-probe");
            const unpressed = container?.querySelector<HTMLButtonElement>(
              'button[aria-pressed="false"]',
            );
            const pressed = container?.querySelector<HTMLButtonElement>(
              'button[aria-pressed="true"]',
            );
            if (!container || !fgProbe || !unpressed || !pressed) {
              throw new Error(`Missing expected nodes inside #${id}`);
            }
            const unpressedStyle = getComputedStyle(unpressed);
            const pressedStyle = getComputedStyle(pressed);
            const primaryFgProbe =
              container.querySelector<HTMLElement>(".primary-fg-probe");
            const primaryBgProbe =
              container.querySelector<HTMLElement>(".primary-bg-probe");
            return {
              fgProbe: getComputedStyle(fgProbe).color,
              primaryFgProbe: primaryFgProbe
                ? getComputedStyle(primaryFgProbe).color
                : null,
              primaryBgProbe: primaryBgProbe
                ? getComputedStyle(primaryBgProbe).backgroundColor
                : null,
              unpressedColor: unpressedStyle.color,
              pressedColor: pressedStyle.color,
              pressedBg: pressedStyle.backgroundColor,
              unpressedTransitionProperty: unpressedStyle.transitionProperty,
              unpressedTransitionDuration: unpressedStyle.transitionDuration,
              pressedTransitionProperty: pressedStyle.transitionProperty,
              pressedTransitionDuration: pressedStyle.transitionDuration,
            };
          };
          return {
            bodyColor: getComputedStyle(document.body).color,
            darkClass: readContainer("dark-class"),
            darkAttr: readContainer("dark-attr"),
          };
        });

      try {
        await page.emulateMedia({ reducedMotion: "no-preference" });
        await page.setContent(html, { waitUntil: "load" });
        const normalMotion = await readStyles();

        expect(normalMotion.darkClass.fgProbe).not.toBe(normalMotion.bodyColor);
        expect(normalMotion.darkClass.unpressedColor).toBe(
          normalMotion.darkClass.fgProbe,
        );
        const { primaryFgProbe, primaryBgProbe } = normalMotion.darkClass;
        if (primaryFgProbe === null || primaryBgProbe === null) {
          throw new Error("Missing expected primary probes inside #dark-class");
        }
        expect(normalMotion.darkClass.pressedColor).toBe(primaryFgProbe);
        expect(normalMotion.darkClass.pressedBg).toBe(primaryBgProbe);
        expect(normalMotion.darkClass.pressedColor).not.toBe(
          normalMotion.darkClass.unpressedColor,
        );
        expect(normalMotion.darkAttr.fgProbe).not.toBe(normalMotion.bodyColor);
        expect(normalMotion.darkAttr.unpressedColor).toBe(
          normalMotion.darkAttr.fgProbe,
        );
        expect(normalMotion.darkClass.unpressedTransitionProperty).toBe("all");
        expect(
          parseFloat(normalMotion.darkClass.unpressedTransitionDuration),
        ).toBeGreaterThan(0);
        expect(normalMotion.darkClass.pressedTransitionProperty).toBe("all");
        expect(
          parseFloat(normalMotion.darkClass.pressedTransitionDuration),
        ).toBeGreaterThan(0);

        await page.emulateMedia({ reducedMotion: "reduce" });
        const reducedMotion = await readStyles();

        expect(reducedMotion.darkClass.unpressedTransitionProperty).toBe(
          "none",
        );
        expect(reducedMotion.darkClass.unpressedTransitionDuration).toBe("0s");
        expect(reducedMotion.darkClass.pressedTransitionProperty).toBe("none");
        expect(reducedMotion.darkClass.pressedTransitionDuration).toBe("0s");

        await page.emulateMedia({
          reducedMotion: "no-preference",
          forcedColors: "none",
        });

        const readFocus = (containerId: string, selector: string) =>
          page.evaluate(
            ({ id, sel }) => {
              const container = document.getElementById(id)!;
              const btn = container.querySelector<HTMLButtonElement>(sel)!;
              const idle = container.querySelector<HTMLButtonElement>(
                'button[data-val="overnight"]',
              )!;
              const style = getComputedStyle(btn);
              const containerBg = getComputedStyle(container).backgroundColor;
              const ringLayers: Array<{ color: string; spread: number }> = [];
              if (style.boxShadow !== "none") {
                for (const layer of style.boxShadow.split(/,(?![^(]*\))/)) {
                  const match =
                    /^(.+?)\s+0px\s+0px\s+0px\s+(\d+(?:\.\d+)?)px$/.exec(
                      layer.trim(),
                    );
                  if (!match) continue;
                  const spread = parseFloat(match[2]!);
                  if (spread > 0) {
                    ringLayers.push({ color: match[1]!.trim(), spread });
                  }
                }
              }
              const canvas = document.createElement("canvas");
              canvas.width = 1;
              canvas.height = 1;
              const ctx = canvas.getContext("2d")!;
              const sampleOver = (bgColor: string, fgColor?: string) => {
                ctx.clearRect(0, 0, 1, 1);
                ctx.fillStyle = bgColor;
                ctx.fillRect(0, 0, 1, 1);
                if (fgColor) {
                  ctx.fillStyle = fgColor;
                  ctx.fillRect(0, 0, 1, 1);
                }
                const d = ctx.getImageData(0, 0, 1, 1).data;
                return [d[0]!, d[1]!, d[2]!] as const;
              };
              const lum = (rgb: readonly [number, number, number]) => {
                const lin = (c: number) => {
                  const v = c / 255;
                  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
                };
                return 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]);
              };
              const contrast = (
                a: readonly [number, number, number],
                b: readonly [number, number, number],
              ) => {
                const [la, lb] = [lum(a), lum(b)];
                return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
              };
              const offsetLayer = ringLayers.length >= 2 ? ringLayers[0]! : null;
              const outerRingLayer = ringLayers[ringLayers.length - 1] ?? null;
              const bgRgb = sampleOver(containerBg);
              const btnRgb = sampleOver(containerBg, style.backgroundColor);
              const offsetRgb = offsetLayer
                ? sampleOver(containerBg, offsetLayer.color)
                : null;
              const ringRgb = outerRingLayer
                ? sampleOver(containerBg, outerRingLayer.color)
                : null;
              return {
                forced: window.matchMedia("(forced-colors: active)").matches,
                active: document.activeElement === btn,
                focusVisible: btn.matches(":focus-visible"),
                pressed: btn.getAttribute("aria-pressed"),
                boxShadow: style.boxShadow,
                ringOffsetWidth: offsetLayer?.spread ?? 0,
                ringWidth: outerRingLayer
                  ? outerRingLayer.spread - (offsetLayer?.spread ?? 0)
                  : 0,
                ringVsBgContrast: ringRgb ? contrast(ringRgb, bgRgb) : 0,
                ringVsOffsetContrast:
                  ringRgb && offsetRgb ? contrast(ringRgb, offsetRgb) : 0,
                offsetVsBtnContrast: offsetRgb
                  ? contrast(offsetRgb, btnRgb)
                  : 0,
                outlineStyle: style.outlineStyle,
                outlineWidth: parseFloat(style.outlineWidth),
                outlineOffset: parseFloat(style.outlineOffset),
                outlineColor: style.outlineColor,
                transitionProperty: style.transitionProperty,
                containerBg,
                idleOutlineStyle: getComputedStyle(idle).outlineStyle,
              };
            },
            { id: containerId, sel: selector },
          );

        for (const [beforeSelector, containerId, checkForced] of [
          ["#before-choice", "dark-class", true],
          ["#before-light-choice", "light-default", false],
        ] as const) {
          await page.locator(beforeSelector).focus();
          for (const [selector, pressed] of [
            ['button[data-val="standard"]', "false"],
            ['button[data-val="express"]', "true"],
          ] as const) {
            await page.keyboard.press("Tab");
            const normalFocus = await readFocus(containerId, selector);
            expect(normalFocus.forced).toBe(false);
            expect(normalFocus.active).toBe(true);
            expect(normalFocus.focusVisible).toBe(true);
            expect(normalFocus.pressed).toBe(pressed);
            expect(normalFocus.outlineStyle).toBe("none");
            expect(normalFocus.ringOffsetWidth).toBeGreaterThanOrEqual(2);
            expect(normalFocus.ringWidth).toBeGreaterThanOrEqual(2);
            expect(normalFocus.ringVsBgContrast).toBeGreaterThanOrEqual(3);
            expect(normalFocus.ringVsOffsetContrast).toBeGreaterThanOrEqual(3);
            if (pressed === "true") {
              expect(normalFocus.offsetVsBtnContrast).toBeGreaterThanOrEqual(3);
            }

            if (checkForced) {
              await page.emulateMedia({ forcedColors: "active" });
              try {
                const forcedFocus = await readFocus(containerId, selector);
                expect(forcedFocus.forced).toBe(true);
                expect(forcedFocus.active).toBe(true);
                expect(forcedFocus.focusVisible).toBe(true);
                expect(forcedFocus.pressed).toBe(pressed);
                expect(forcedFocus.boxShadow).toBe("none");
                expect(forcedFocus.outlineStyle).toBe("solid");
                expect(forcedFocus.outlineWidth).toBeGreaterThanOrEqual(2);
                expect(forcedFocus.outlineOffset).toBeGreaterThanOrEqual(2);
                expect(forcedFocus.outlineColor).not.toBe("rgba(0, 0, 0, 0)");
                expect(forcedFocus.outlineColor).not.toBe("transparent");
                expect(forcedFocus.outlineColor).not.toBe(
                  forcedFocus.containerBg,
                );
                expect(forcedFocus.transitionProperty).toBe("none");
                expect(forcedFocus.idleOutlineStyle).toBe("none");
              } finally {
                await page.emulateMedia({ forcedColors: "none" });
              }
            }
          }
        }
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    },
    25_000,
  );
});
