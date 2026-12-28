import { describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Button,
  buttonVariants,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "cc-ui/shadcn";

const REPO_ROOT = resolve(import.meta.dir, "..");
const h = React.createElement;

describe("cc-ui/shadcn reusable React and style entries", () => {
  test("renders Button, Card, and Collapsible from cc-ui/shadcn and compiles cc-ui/shadcn/styles.css for light and shadow hosts", () => {
    const standaloneButtonHtml = renderToStaticMarkup(h(Button, { type: "button" }, "Approve"));
    expect(standaloneButtonHtml).toMatch(/^<button\b[^>]*>Approve<\/button>$/);
    expect(standaloneButtonHtml).toContain('data-slot="button"');
    expect(standaloneButtonHtml).toContain('data-variant="default"');
    expect(standaloneButtonHtml).toContain('data-size="default"');
    expect(standaloneButtonHtml).toContain('type="button"');
    expect(standaloneButtonHtml).toContain("bg-primary");

    const html = renderToStaticMarkup(
      h(Collapsible, { defaultOpen: true },
        h(Card, null,
          h(CardHeader, null,
            h(CardTitle, null, "Release gate"),
            h(CardDescription, null, "One check remaining"),
            h(CardAction, null,
              h(CollapsibleTrigger, { asChild: true }, h(Button, { variant: "outline", size: "sm" }, "Hide")),
            ),
          ),
          h(CollapsibleContent, null,
            h(CardContent, null, "Details"),
            h(CardFooter, null, h("a", { className: buttonVariants() }, "Pick")),
          ),
        ),
      ),
    );

    for (const slot of ["collapsible", "card", "card-header", "card-title", "card-description", "card-action", "collapsible-trigger", "collapsible-content", "card-content", "card-footer"]) {
      expect(html).toContain(`data-slot="${slot}"`);
    }
    const triggerMatch = html.match(/<button\b([^>]*)>Hide<\/button>/);
    expect(triggerMatch).not.toBeNull();
    expect(html.match(/<button\b/g)?.length).toBe(1);
    const triggerAttrs = triggerMatch?.[1] ?? "";
    expect(triggerAttrs).toContain('data-slot="collapsible-trigger"');
    expect(triggerAttrs).toContain('data-variant="outline"');
    expect(triggerAttrs).toContain('data-size="sm"');
    expect(triggerAttrs).toContain('type="button"');
    expect(triggerAttrs).toContain('aria-expanded="true"');
    expect(triggerAttrs).toContain('data-state="open"');
    const controlsId = triggerAttrs.match(/aria-controls="([^"]+)"/)?.[1];
    expect(controlsId).toBeTruthy();
    const contentTag = html.match(/<div\b[^>]*data-slot="collapsible-content"[^>]*>/)?.[0] ?? "";
    expect(contentTag).toContain(`id="${controlsId}"`);
    expect(contentTag).toContain('data-state="open"');
    expect(html).toContain("bg-primary");

    const scan = new Bun.Transpiler({ loader: "js" }).scan(readFileSync(resolve(REPO_ROOT, "dist/shadcn.js"), "utf8"));
    expect([...new Set(scan.imports.map((i) => i.path))].sort()).toEqual([
      "class-variance-authority",
      "cn",
      "radix-ui",
      "react/jsx-runtime",
    ]);

    const dir = mkdtempSync(join(tmpdir(), "cc-ui-shadcn-css-"));
    try {
      mkdirSync(join(dir, "node_modules"));
      symlinkSync(REPO_ROOT, join(dir, "node_modules/cc-ui"));
      symlinkSync(resolve(REPO_ROOT, "node_modules/tailwindcss"), join(dir, "node_modules/tailwindcss"));
      const entry = join(dir, "entry.css");
      writeFileSync(entry, '@import "cc-ui/shadcn/styles.css";\n');
      const tw = Bun.spawnSync([resolve(REPO_ROOT, "node_modules/.bin/tailwindcss"), "-i", entry, "--minify"], {
        cwd: dir,
        stdout: "pipe",
        stderr: "pipe",
      });
      expect(tw.exitCode).toBe(0);
      const css = new TextDecoder().decode(tw.stdout);
      expect(css).toContain(":root");
      expect(css).toContain(":host");
      expect(css).toContain(".bg-primary");
      expect(css).toContain(".bg-card");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
