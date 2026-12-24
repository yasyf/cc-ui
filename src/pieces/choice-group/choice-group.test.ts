import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ChoiceGroup, type ChoiceGroupOption } from "./index.tsx";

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

describe("choice-group static render and scoped styles", () => {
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
      expect(classes).toContain("whitespace-normal!");
      expect(classes).toContain("[overflow-wrap:anywhere]");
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

  test("provides minimal scoped styling without global resets", () => {
    const css = readFileSync(resolve(import.meta.dir, "styles.css"), "utf8");
    expect(css).not.toContain("@import");
    expect(css).not.toMatch(/\*/);
    expect(css).not.toMatch(/:root|\bhtml\b|\bbody\b/);
    expect(css).toContain("min-height: 44px;");
    expect(css).toContain("flex-wrap: wrap;");
    expect(css).toContain("white-space: normal;");
    expect(css).toContain("overflow-wrap: anywhere;");
    expect(css).toContain('[aria-pressed="true"]');

    const selectorLines = css
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.endsWith("{") && !line.startsWith("@"));
    expect(selectorLines.length).toBeGreaterThan(0);
    for (const line of selectorLines) {
      expect(line).toContain('[data-piece="choice-group"]');
    }
  });
});
