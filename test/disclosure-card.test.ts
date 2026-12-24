import { beforeAll, describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import type { Browser } from "playwright-core";
import { getBrowser } from "./browser.ts";

const REPO_ROOT = resolve(import.meta.dir, "..");
const UPSTREAM_SHADCN_REVISION = "3f0c4acdb926c227e3d39f500802815f8de261c3";

function startStaticServer(html: string) {
  const mime: Record<string, string> = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
  };
  return Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(req) {
      const pathname = new URL(req.url).pathname;
      if (pathname === "/" || pathname === "/index.html") {
        return new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
      }
      const rel = pathname.replace(/^\/+/, "");
      const file = join(REPO_ROOT, rel);
      if (!existsSync(file)) return new Response("Not Found", { status: 404 });
      return new Response(Bun.file(file), {
        headers: { "content-type": mime[extname(file)] ?? "application/octet-stream" },
      });
    },
  });
}

const STATIC_PAGE_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link rel="icon" href="data:," />
    <title>Disclosure card static fixture</title>
    <style>
      body { margin: 0; padding: 16px; font-family: system-ui, sans-serif; }
      main { display: grid; gap: 12px; max-width: 720px; margin: 0 auto; }
    </style>
  </head>
  <body>
    <main>
      <button id="before-btn" type="button">Before card</button>
      <div id="card-host"></div>
      <button id="after-btn" type="button">After card</button>
    </main>
    <script type="module">
      import { mount, mountDisclosureCard } from "/dist/disclosure-card.js";

      const host = document.getElementById("card-host");
      const events = [];
      const spec = {
        title: "Warehouse temperature check",
        summary: "Cold room B exceeded the 4 C alert threshold for 12 minutes.",
        meta: "Resolved",
        body: "Compressor fan restarted automatically after the door seal closed.",
        details: [
          { label: "Sensor", value: "cold-room-b-2" },
          { label: "Peak reading", value: "6.4 C" },
        ],
        renderBody(container) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.setAttribute("data-inner-action", "");
          btn.textContent = "Inspect sensor log";
          container.appendChild(btn);
        },
        onOpenChange(open) {
          events.push(open);
        },
      };

      const handle = mount(host, spec);
      window.__disclosureFixture = { mount, mountDisclosureCard, host, spec, handle, events };
      document.documentElement.dataset.fixtureReady = "yes";
    </script>
  </body>
</html>`;

describe("shadcn/ui disclosure card provenance", () => {
  test("includes upstream MIT license notice and pinned GitHub revision", () => {
    const notice = readFileSync(resolve(REPO_ROOT, "src/shadcn/LICENSE.md"), "utf8");
    expect(notice).toContain("MIT License");
    expect(notice).toContain("Copyright (c) 2023 shadcn");
    expect(notice).toContain("https://github.com/shadcn-ui/ui");
    expect(notice).toContain(UPSTREAM_SHADCN_REVISION);
    for (const file of ["src/shadcn/ui/card.tsx", "src/shadcn/ui/collapsible.tsx", "src/shadcn/ui/button.tsx"]) {
      expect(existsSync(resolve(REPO_ROOT, file))).toBe(true);
      expect(notice).toContain(file);
    }
  });
});

describe("disclosure card static browser entry", () => {
  let browser: Browser;

  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  for (const viewport of [
    { name: "desktop-1280", width: 1280, height: 900 },
    { name: "phone-390", width: 390, height: 844 },
  ]) {
    test(
      `renders, toggles via keyboard and pointer, preserves focus, and unmounts cleanly on a static page (${viewport.name})`,
      async () => {
        const server = startStaticServer(STATIC_PAGE_HTML);
        const context = await browser.newContext({
          viewport: { width: viewport.width, height: viewport.height },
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
          await page.waitForFunction(() => document.documentElement.dataset.fixtureReady === "yes");

          expect(requests.length).toBeGreaterThanOrEqual(2);
          for (const url of requests) {
            expect(url.startsWith(`${origin}/`)).toBe(true);
          }

          const initial = await page.evaluate(() => {
            const fx = (window as unknown as {
              __disclosureFixture: {
                host: HTMLElement;
                handle: { isOpen(): boolean };
                events: boolean[];
              };
            }).__disclosureFixture;
            const shadow = fx.host.shadowRoot!;
            const card = shadow.querySelector<HTMLElement>('[data-slot="card"]')!;
            const collapsible = shadow.querySelector<HTMLElement>('[data-slot="collapsible"]')!;
            const trigger = shadow.querySelector<HTMLButtonElement>('button[data-slot="collapsible-trigger"]')!;
            const content = shadow.querySelector<HTMLElement>('[data-slot="collapsible-content"]')!;
            const cardStyle = getComputedStyle(card);
            const triggerStyle = getComputedStyle(trigger);
            return {
              hasPropertyStyle: document.head.querySelector("style[data-cc-ui-shadcn-properties]") !== null,
              isOpen: fx.handle.isOpen(),
              collapsibleState: collapsible.getAttribute("data-state"),
              triggerVariant: trigger.getAttribute("data-variant"),
              triggerExpanded: trigger.getAttribute("aria-expanded"),
              triggerControls: trigger.getAttribute("aria-controls"),
              contentId: content.id,
              triggerText: trigger.textContent?.trim(),
              contentHidden: content.hidden,
              hasCardContent: shadow.querySelector('[data-slot="card-content"]') !== null,
              hasHeader: shadow.querySelector('[data-slot="card-header"]') !== null,
              titleText: shadow.querySelector('[data-slot="card-title"]')?.textContent?.trim(),
              descriptionText: shadow.querySelector('[data-slot="card-description"]')?.textContent?.trim(),
              metaText: shadow.querySelector('[data-slot="disclosure-meta"]')?.textContent?.trim(),
              cardBorderWidth: parseFloat(cardStyle.borderTopWidth),
              cardRadius: parseFloat(cardStyle.borderTopLeftRadius),
              cardShadow: cardStyle.boxShadow,
              cardBg: cardStyle.backgroundColor,
              unfocusedTriggerShadow: triggerStyle.boxShadow,
              overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(initial.hasPropertyStyle).toBe(true);
          expect(initial.isOpen).toBe(false);
          expect(initial.collapsibleState).toBe("closed");
          expect(initial.triggerVariant).toBe("outline");
          expect(initial.triggerExpanded).toBe("false");
          expect(initial.triggerControls).toBeNull();
          expect(initial.contentId).toBeTruthy();
          expect(initial.triggerText).toBe("Show details");
          expect(initial.contentHidden).toBe(true);
          expect(initial.hasCardContent).toBe(false);
          expect(initial.hasHeader).toBe(true);
          expect(initial.titleText).toBe("Warehouse temperature check");
          expect(initial.descriptionText).toContain("Cold room B");
          expect(initial.metaText).toBe("Resolved");
          expect(initial.cardBorderWidth).toBeGreaterThanOrEqual(1);
          expect(initial.cardRadius).toBeGreaterThan(0);
          expect(initial.cardShadow).not.toBe("none");
          expect(initial.cardBg).not.toBe("rgba(0, 0, 0, 0)");
          expect(initial.overflow).toBe(false);

          // Keyboard focus reaches the trigger via Tab and shows the focus-visible ring
          await page.locator("#before-btn").focus();
          await page.keyboard.press("Tab");
          await page.waitForFunction((unfocusedShadow: string) => {
            const trigger = document
              .getElementById("card-host")
              ?.shadowRoot?.querySelector<HTMLButtonElement>('button[data-slot="collapsible-trigger"]');
            return Boolean(trigger && getComputedStyle(trigger).boxShadow !== unfocusedShadow);
          }, initial.unfocusedTriggerShadow);

          const focused = await page.evaluate(() => {
            const host = document.getElementById("card-host")!;
            const shadow = host.shadowRoot!;
            const trigger = shadow.querySelector<HTMLButtonElement>('button[data-slot="collapsible-trigger"]')!;
            return {
              docActiveId: document.activeElement?.id,
              shadowActiveIsTrigger: shadow.activeElement === trigger,
              focusVisible: trigger.matches(":focus-visible"),
              focusedShadow: getComputedStyle(trigger).boxShadow,
            };
          });
          expect(focused.docActiveId).toBe("card-host");
          expect(focused.shadowActiveIsTrigger).toBe(true);
          expect(focused.focusVisible).toBe(true);
          expect(focused.focusedShadow).not.toBe("none");
          expect(focused.focusedShadow).not.toBe(initial.unfocusedTriggerShadow);

          // While collapsed, Tab skips hidden disclosed content straight to #after-btn
          await page.keyboard.press("Tab");
          expect(await page.evaluate(() => document.activeElement?.id)).toBe("after-btn");

          // Shift+Tab returns to trigger, Enter expands and keeps focus on trigger
          await page.keyboard.press("Shift+Tab");
          await page.keyboard.press("Enter");
          await page.waitForFunction(() => {
            const host = document.getElementById("card-host");
            const shadow = host?.shadowRoot;
            return Boolean(shadow?.querySelector("[data-inner-action]"));
          });

          const afterEnter = await page.evaluate(() => {
            const fx = (window as unknown as {
              __disclosureFixture: {
                host: HTMLElement;
                handle: { isOpen(): boolean };
                events: boolean[];
              };
            }).__disclosureFixture;
            const shadow = fx.host.shadowRoot!;
            const trigger = shadow.querySelector<HTMLButtonElement>('button[data-slot="collapsible-trigger"]')!;
            const content = shadow.querySelector<HTMLElement>('[data-slot="collapsible-content"]')!;
            return {
              isOpen: fx.handle.isOpen(),
              triggerExpanded: trigger.getAttribute("aria-expanded"),
              triggerControls: trigger.getAttribute("aria-controls"),
              contentId: content.id,
              triggerText: trigger.textContent?.trim(),
              contentHidden: content.hidden,
              bodyText: shadow.querySelector('[data-slot="disclosure-body"]')?.textContent?.trim(),
              detailsCount: shadow.querySelectorAll('[data-slot="disclosure-details"] dt').length,
              shadowActiveIsTrigger: shadow.activeElement === trigger,
              events: [...fx.events],
              overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(afterEnter.isOpen).toBe(true);
          expect(afterEnter.triggerExpanded).toBe("true");
          expect(afterEnter.triggerControls).toBe(afterEnter.contentId);
          expect(afterEnter.triggerText).toBe("Hide details");
          expect(afterEnter.contentHidden).toBe(false);
          expect(afterEnter.bodyText).toContain("Compressor fan restarted");
          expect(afterEnter.detailsCount).toBe(2);
          expect(afterEnter.shadowActiveIsTrigger).toBe(true);
          expect(afterEnter.events).toEqual([true]);
          expect(afterEnter.overflow).toBe(false);

          // While expanded, Tab enters disclosed custom content; Shift+Tab returns to trigger
          await page.keyboard.press("Tab");
          const onInnerButton = await page.evaluate(() => {
            const shadow = document.getElementById("card-host")!.shadowRoot!;
            return shadow.activeElement?.hasAttribute("data-inner-action") ?? false;
          });
          expect(onInnerButton).toBe(true);

          await page.keyboard.press("Shift+Tab");
          await page.keyboard.press("Space");
          await page.waitForFunction(() => {
            const fx = (window as unknown as {
              __disclosureFixture: { host: HTMLElement; handle: { isOpen(): boolean } };
            }).__disclosureFixture;
            const content = fx.host.shadowRoot?.querySelector<HTMLElement>('[data-slot="collapsible-content"]');
            return !fx.handle.isOpen() && Boolean(content?.hidden);
          });

          const afterSpace = await page.evaluate(() => {
            const fx = (window as unknown as {
              __disclosureFixture: {
                host: HTMLElement;
                handle: { isOpen(): boolean };
                events: boolean[];
              };
            }).__disclosureFixture;
            const shadow = fx.host.shadowRoot!;
            const trigger = shadow.querySelector<HTMLButtonElement>('button[data-slot="collapsible-trigger"]')!;
            const content = shadow.querySelector<HTMLElement>('[data-slot="collapsible-content"]')!;
            return {
              isOpen: fx.handle.isOpen(),
              triggerExpanded: trigger.getAttribute("aria-expanded"),
              triggerControls: trigger.getAttribute("aria-controls"),
              contentHidden: content.hidden,
              shadowActiveIsTrigger: shadow.activeElement === trigger,
              events: [...fx.events],
            };
          });

          expect(afterSpace.isOpen).toBe(false);
          expect(afterSpace.triggerExpanded).toBe("false");
          expect(afterSpace.triggerControls).toBeNull();
          expect(afterSpace.contentHidden).toBe(true);
          expect(afterSpace.shadowActiveIsTrigger).toBe(true);
          expect(afterSpace.events).toEqual([true, false]);

          // Pointer click, update, setOpen, toggle, unmount, remount, and validation
          await page.locator("#card-host").locator('button[data-slot="collapsible-trigger"]').click();
          await page.waitForFunction(() => {
            const fx = (window as unknown as {
              __disclosureFixture: { handle: { isOpen(): boolean } };
            }).__disclosureFixture;
            return fx.handle.isOpen();
          });

          const imperative = await page.evaluate(() => {
            const fx = (window as unknown as {
              __disclosureFixture: {
                mount: (host: HTMLElement, spec: Record<string, unknown>) => {
                  isOpen(): boolean;
                  setOpen(open: boolean): void;
                  toggle(): void;
                  update(patch: Record<string, unknown>): void;
                  unmount(): void;
                };
                host: HTMLElement;
                handle: {
                  isOpen(): boolean;
                  setOpen(open: boolean): void;
                  toggle(): void;
                  update(patch: Record<string, unknown>): void;
                  unmount(): void;
                };
                events: boolean[];
              };
            }).__disclosureFixture;

            fx.handle.update({ title: "Warehouse temperature check (updated)" });
            const shadow = fx.host.shadowRoot!;
            const updatedTitle = shadow.querySelector('[data-slot="card-title"]')?.textContent?.trim();
            const openAfterUpdate = fx.handle.isOpen();

            fx.handle.setOpen(false);
            fx.handle.setOpen(false);
            const openAfterSetFalse = fx.handle.isOpen();
            const eventsAfterSetFalse = [...fx.events];

            fx.handle.toggle();
            const openAfterToggle = fx.handle.isOpen();
            const eventsAfterToggle = [...fx.events];

            fx.handle.unmount();
            const nodesAfterUnmount = shadow.childNodes.length;
            fx.handle.unmount();
            fx.handle.setOpen(false);
            fx.handle.toggle();
            const eventsAfterUnmount = [...fx.events];

            const second = fx.mount(fx.host, {
              title: "Backup generator test",
              body: "Monthly transfer switch check passed.",
              defaultOpen: true,
            });
            const defaultOpenState = second.isOpen();
            const defaultOpenExpanded = shadow
              .querySelector('button[data-slot="collapsible-trigger"]')
              ?.getAttribute("aria-expanded");

            const third = fx.mount(fx.host, {
              title: "Locked inspection record",
              body: "Read-only archive entry.",
              disabled: true,
            });
            const cardCountAfterRemount = shadow.querySelectorAll('[data-slot="card"]').length;
            const disabledTrigger = shadow.querySelector<HTMLButtonElement>(
              'button[data-slot="collapsible-trigger"]',
            )!.disabled;
            third.unmount();

            let invalidTitleError = "";
            try {
              fx.mount(fx.host, { title: "   " });
            } catch (err) {
              invalidTitleError = err instanceof Error ? err.name : String(err);
            }

            return {
              updatedTitle,
              openAfterUpdate,
              openAfterSetFalse,
              eventsAfterSetFalse,
              openAfterToggle,
              eventsAfterToggle,
              nodesAfterUnmount,
              eventsAfterUnmount,
              defaultOpenState,
              defaultOpenExpanded,
              cardCountAfterRemount,
              disabledTrigger,
              invalidTitleError,
            };
          });

          expect(imperative.updatedTitle).toBe("Warehouse temperature check (updated)");
          expect(imperative.openAfterUpdate).toBe(true);
          expect(imperative.openAfterSetFalse).toBe(false);
          expect(imperative.eventsAfterSetFalse).toEqual([true, false, true, false]);
          expect(imperative.openAfterToggle).toBe(true);
          expect(imperative.eventsAfterToggle).toEqual([true, false, true, false, true]);
          expect(imperative.nodesAfterUnmount).toBe(0);
          expect(imperative.eventsAfterUnmount).toEqual([true, false, true, false, true]);
          expect(imperative.defaultOpenState).toBe(true);
          expect(imperative.defaultOpenExpanded).toBe("true");
          expect(imperative.cardCountAfterRemount).toBe(1);
          expect(imperative.disabledTrigger).toBe(true);
          expect(imperative.invalidTitleError).toBe("TypeError");
          expect(errors).toEqual([]);
        } finally {
          await context.close();
          server.stop(true);
        }
      },
      25_000,
    );
  }
});
