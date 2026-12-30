import { describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Badge,
  badgeVariants,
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
  Input,
  Textarea,
  type BadgeSize,
  type BadgeVariant,
} from "cc-ui/shadcn";
import { Badge as AgentSharedBadge, badgeVariants as agentSharedBadgeVariants } from "../src/pieces/agent-shared/badge.tsx";
import { Badge as ShadcnSourceBadge, badgeVariants as shadcnSourceBadgeVariants } from "../src/shadcn/ui/badge.tsx";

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
      expect(css).toContain(".border-input");
      expect(css).toContain(".field-sizing-content");
      expect(css).toContain(".bg-muted");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test("renders shared Badge, Input, and Textarea with variants, refs, native attrs, overrides, and tree shaking", async () => {
    expect(AgentSharedBadge).toBe(ShadcnSourceBadge);
    expect(agentSharedBadgeVariants).toBe(shadcnSourceBadgeVariants);

    const badgeVariantsList: BadgeVariant[] = ["default", "secondary", "destructive", "outline", "muted"];
    const badgeSizes: BadgeSize[] = ["default", "compact"];
    for (const variant of badgeVariantsList) {
      for (const size of badgeSizes) {
        const html = renderToStaticMarkup(h(Badge, { variant, size }, variant));
        expect(html).toContain('data-slot="badge"');
        expect(html).toContain(`data-variant="${variant}"`);
        expect(html).toContain(`data-size="${size}"`);
      }
    }

    const badgeRef = React.createRef<HTMLSpanElement>();
    const badgeEl = Badge({ ref: badgeRef, id: "drive-state", variant: "secondary", hidden: true, className: "rounded-full px-2.5", children: "Active" });
    expect((badgeEl.props as { ref?: unknown }).ref).toBe(badgeRef);
    const badgeHtml = renderToStaticMarkup(badgeEl);
    const badgeClasses = (badgeHtml.match(/class="([^"]*)"/)?.[1] ?? "").split(/\s+/);
    expect(badgeHtml).toContain('id="drive-state"');
    expect(badgeHtml).toContain("hidden");
    expect(badgeClasses).toContain("rounded-full");
    expect(badgeClasses).not.toContain("rounded-md");
    expect(badgeClasses).toContain("px-2.5");
    expect(badgeClasses).not.toContain("px-2");

    const badgeLinkHtml = renderToStaticMarkup(
      h(Badge, { asChild: true, variant: "outline" }, h("a", { href: "#approval" }, "Open approval")),
    );
    expect(badgeLinkHtml).toMatch(/^<a\b[^>]*>Open approval<\/a>$/);
    expect(badgeLinkHtml).toContain('data-slot="badge"');
    expect(badgeLinkHtml).toContain('href="#approval"');
    expect(badgeVariants({ variant: "outline" })).toContain("border-border");

    const inputRef = React.createRef<HTMLInputElement>();
    const inputEl = Input({
      ref: inputRef,
      type: "text",
      value: "Paused by owner",
      disabled: true,
      "aria-label": "Reason to stop",
      "aria-invalid": true,
      placeholder: "Reason (optional)",
      className: "stop-reason-input h-auto bg-background px-2.5 py-1.5 text-xs md:text-xs",
      onChange: () => {},
    });
    expect((inputEl.props as { ref?: unknown }).ref).toBe(inputRef);
    const inputHtml = renderToStaticMarkup(inputEl);
    expect(inputHtml).toMatch(/^<input\b[^>]*\/>$/);
    expect(inputHtml).toContain('data-slot="input"');
    expect(inputHtml).toContain('type="text"');
    expect(inputHtml).toContain('value="Paused by owner"');
    expect(inputHtml).toContain("disabled");
    expect(inputHtml).toContain('aria-label="Reason to stop"');
    expect(inputHtml).toContain('aria-invalid="true"');
    expect(inputHtml).toContain("stop-reason-input");
    expect(inputHtml).toContain("h-auto");
    expect(inputHtml).not.toContain("h-9");
    expect(inputHtml).toContain("bg-background");
    expect(inputHtml).not.toContain("bg-transparent");

    const textareaRef = React.createRef<HTMLTextAreaElement>();
    const textareaEl = Textarea({
      ref: textareaRef,
      id: "ask-input",
      rows: 2,
      value: "Check status",
      readOnly: true,
      "aria-label": "Ask coordinator",
      placeholder: "Message coordinator",
      className: "ask-input min-h-14 resize-y bg-background px-2.5 py-1.5 field-sizing-fixed",
      onChange: () => {},
    });
    expect((textareaEl.props as { ref?: unknown }).ref).toBe(textareaRef);
    const textareaHtml = renderToStaticMarkup(textareaEl);
    expect(textareaHtml).toMatch(/^<textarea\b[^>]*>Check status<\/textarea>$/);
    expect(textareaHtml).toContain('data-slot="textarea"');
    expect(textareaHtml).toContain('id="ask-input"');
    expect(textareaHtml).toContain('rows="2"');
    expect(textareaHtml).toContain("readonly");
    expect(textareaHtml).toContain('aria-label="Ask coordinator"');
    expect(textareaHtml).toContain("ask-input");
    expect(textareaHtml).toContain("min-h-14");
    expect(textareaHtml).not.toContain("min-h-16");
    expect(textareaHtml).toContain("field-sizing-fixed");
    expect(textareaHtml).not.toContain("field-sizing-content");

    const dir = mkdtempSync(join(tmpdir(), "cc-ui-shadcn-treeshake-"));
    try {
      const entry = join(dir, "entry.js");
      writeFileSync(entry, `import { Input } from ${JSON.stringify(resolve(REPO_ROOT, "dist/shadcn.js"))}; export { Input };\n`);
      const built = await Bun.build({
        entrypoints: [entry],
        format: "esm",
        target: "browser",
        minify: true,
        external: ["react", "react-dom", "react/jsx-runtime", "class-variance-authority", "cn", "radix-ui"],
      });
      expect(built.success).toBe(true);
      const out = await built.outputs[0]!.text();
      expect(out).toContain('"data-slot":"input"');
      expect(out).not.toContain('"data-slot":"textarea"');
      expect(out).not.toContain('"data-slot":"badge"');
      expect(out).not.toContain('"data-slot":"card"');
      expect(out).not.toContain('"data-slot":"slider"');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
