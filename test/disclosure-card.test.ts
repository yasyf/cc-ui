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
      #host-probe-wrap {
        --tw-border-style: dashed;
        --tw-shadow: 0 0 0 4px rgb(12, 34, 56);
        --tw-ring-offset-width: 6px;
      }
      #host-probe {
        border-width: 2px;
        border-style: var(--tw-border-style, dotted);
        box-shadow: var(--tw-shadow, none);
        padding-left: var(--tw-ring-offset-width, 1px);
      }
    </style>
  </head>
  <body>
    <main>
      <div id="host-probe-wrap"><div id="host-probe">Host probe</div></div>
      <button id="before-btn" type="button">Before card</button>
      <div id="card-host"></div>
      <button id="after-btn" type="button">After card</button>
    </main>
    <script type="module">
      import { mount, mountDisclosureCard } from "/dist/disclosure-card.js";

      function snapshotHost() {
        const probe = document.getElementById("host-probe");
        const probeStyle = getComputedStyle(probe);
        return {
          headHtml: document.head.innerHTML,
          headCount: document.head.childNodes.length,
          styleSheetCount: document.styleSheets.length,
          hasPropertyStyle: document.head.querySelector("style[data-cc-ui-shadcn-properties]") !== null,
          probeBorderStyle: probeStyle.borderTopStyle,
          probeBoxShadow: probeStyle.boxShadow,
          probePaddingLeft: probeStyle.paddingLeft,
        };
      }

      const hostBeforeMount = snapshotHost();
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
      window.__disclosureFixture = {
        mount,
        mountDisclosureCard,
        host,
        spec,
        handle,
        events,
        hostBeforeMount,
        snapshotHost,
      };
      document.documentElement.dataset.fixtureReady = "yes";
    </script>
  </body>
</html>`;

describe("shadcn/ui disclosure card provenance", () => {
  test("includes upstream MIT license notice, pinned GitHub revision, and dist third-party notices", () => {
    const notice = readFileSync(resolve(REPO_ROOT, "src/shadcn/LICENSE.md"), "utf8");
    expect(notice).toContain("MIT License");
    expect(notice).toContain("Copyright (c) 2023 shadcn");
    expect(notice).toContain("https://github.com/shadcn-ui/ui");
    expect(notice).toContain(UPSTREAM_SHADCN_REVISION);
    for (const file of ["src/shadcn/ui/card.tsx", "src/shadcn/ui/collapsible.tsx", "src/shadcn/ui/button.tsx"]) {
      expect(existsSync(resolve(REPO_ROOT, file))).toBe(true);
      expect(notice).toContain(file);
    }

    const srcThirdParty = readFileSync(resolve(REPO_ROOT, "src/disclosure-card.THIRD-PARTY-NOTICES.txt"), "utf8");
    const distThirdParty = readFileSync(resolve(REPO_ROOT, "dist/disclosure-card.THIRD-PARTY-NOTICES.txt"), "utf8");
    expect(distThirdParty).toBe(srcThirdParty);

    const distBundle = readFileSync(resolve(REPO_ROOT, "dist/disclosure-card.js"), "utf8");
    expect(/@property\b/.test(distBundle)).toBe(false);
    expect(distBundle).not.toContain("data-cc-ui-shadcn-properties");
  });
});

describe("disclosure card static browser entry", () => {
  let browser: Browser;

  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  for (const viewport of [
    { name: "desktop-1280", width: 1280, height: 900, hasTouch: false, isMobile: false },
    { name: "phone-390", width: 390, height: 844, hasTouch: true, isMobile: true },
  ]) {
    test(
      `renders, toggles via keyboard and pointer, preserves focus, and unmounts cleanly on a static page (${viewport.name})`,
      async () => {
        const server = startStaticServer(STATIC_PAGE_HTML);
        const context = await browser.newContext({
          viewport: { width: viewport.width, height: viewport.height },
          hasTouch: viewport.hasTouch,
          isMobile: viewport.isMobile,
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
            type HostSnapshot = {
              headHtml: string;
              headCount: number;
              styleSheetCount: number;
              hasPropertyStyle: boolean;
              probeBorderStyle: string;
              probeBoxShadow: string;
              probePaddingLeft: string;
            };
            const fx = (window as unknown as {
              __disclosureFixture: {
                host: HTMLElement;
                handle: { isOpen(): boolean };
                events: boolean[];
                hostBeforeMount: HostSnapshot;
                snapshotHost: () => HostSnapshot;
              };
            }).__disclosureFixture;
            const shadow = fx.host.shadowRoot!;
            const shadowStyleText =
              shadow.querySelector("style[data-cc-ui-disclosure-card-styles]")?.textContent ?? "";
            const card = shadow.querySelector<HTMLElement>('[data-slot="card"]')!;
            const collapsible = shadow.querySelector<HTMLElement>('[data-slot="collapsible"]')!;
            const trigger = shadow.querySelector<HTMLButtonElement>('button[data-slot="collapsible-trigger"]')!;
            const content = shadow.querySelector<HTMLElement>('[data-slot="collapsible-content"]')!;
            const cardStyle = getComputedStyle(card);
            const triggerStyle = getComputedStyle(trigger);
            return {
              hostBeforeMount: fx.hostBeforeMount,
              hostWhileMounted: fx.snapshotHost(),
              shadowStyleHasAtProperty: /@property\b/.test(shadowStyleText),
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
              cardBorderStyle: cardStyle.borderTopStyle,
              cardRadius: parseFloat(cardStyle.borderTopLeftRadius),
              cardShadow: cardStyle.boxShadow,
              cardBg: cardStyle.backgroundColor,
              coarsePointer: window.matchMedia("(pointer: coarse)").matches,
              triggerHeight: trigger.getBoundingClientRect().height,
              unfocusedTriggerShadow: triggerStyle.boxShadow,
              overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(initial.hostBeforeMount.hasPropertyStyle).toBe(false);
          expect(initial.hostBeforeMount.probeBorderStyle).toBe("dashed");
          expect(initial.hostBeforeMount.probeBoxShadow).toContain("rgb(12, 34, 56)");
          expect(initial.hostBeforeMount.probeBoxShadow).toContain("4px");
          expect(initial.hostBeforeMount.probePaddingLeft).toBe("6px");
          expect(initial.hostWhileMounted).toEqual(initial.hostBeforeMount);
          expect(initial.shadowStyleHasAtProperty).toBe(false);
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
          expect(initial.cardBorderStyle).toBe("solid");
          expect(initial.cardRadius).toBeGreaterThan(0);
          expect(initial.cardShadow).not.toBe("none");
          expect(initial.cardBg).not.toBe("rgba(0, 0, 0, 0)");
          expect(initial.coarsePointer).toBe(viewport.hasTouch);
          if (viewport.hasTouch) {
            expect(initial.triggerHeight).toBeGreaterThanOrEqual(44);
          } else {
            expect(initial.triggerHeight).toBeLessThan(44);
          }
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
            type HostSnapshot = {
              headHtml: string;
              headCount: number;
              styleSheetCount: number;
              hasPropertyStyle: boolean;
              probeBorderStyle: string;
              probeBoxShadow: string;
              probePaddingLeft: string;
            };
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
                snapshotHost: () => HostSnapshot;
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
            const hostAfterUnmount = fx.snapshotHost();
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
            const hostAfterThirdUnmount = fx.snapshotHost();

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
              hostAfterUnmount,
              eventsAfterUnmount,
              defaultOpenState,
              defaultOpenExpanded,
              cardCountAfterRemount,
              disabledTrigger,
              hostAfterThirdUnmount,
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
          expect(imperative.hostAfterUnmount).toEqual(initial.hostBeforeMount);
          expect(imperative.eventsAfterUnmount).toEqual([true, false, true, false, true]);
          expect(imperative.defaultOpenState).toBe(true);
          expect(imperative.defaultOpenExpanded).toBe("true");
          expect(imperative.cardCountAfterRemount).toBe(1);
          expect(imperative.disabledTrigger).toBe(true);
          expect(imperative.hostAfterThirdUnmount).toEqual(initial.hostBeforeMount);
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

  test(
    "preserves custom body DOM state and focus across unrelated updates and runs teardown on replacement and unmount",
    async () => {
      const server = startStaticServer(STATIC_PAGE_HTML);
      const context = await browser.newContext({
        viewport: { width: 1280, height: 900 },
      });
      const page = await context.newPage();
      const errors: string[] = [];
      page.on("pageerror", (err) => errors.push(err.message));
      page.on("console", (msg) => {
        if (msg.type() === "error") errors.push(msg.text());
      });

      try {
        const origin = `http://127.0.0.1:${server.port}`;
        await page.goto(`${origin}/index.html`, { waitUntil: "load" });
        await page.waitForFunction(() => document.documentElement.dataset.fixtureReady === "yes");

        await page.evaluate(() => {
          const fx = (window as unknown as {
            __disclosureFixture: {
              mount: (host: HTMLElement, spec: Record<string, unknown>) => {
                isOpen(): boolean;
                setOpen(open: boolean): void;
                update(patch: Record<string, unknown>): void;
                unmount(): void;
              };
              host: HTMLElement;
              handle: { unmount(): void };
            };
          }).__disclosureFixture;

          fx.handle.unmount();

          const counts = {
            mounts1: 0,
            teardowns1: 0,
            mounts2: 0,
            teardowns2: 0,
            mounts3: 0,
            teardowns3: 0,
          };

          const renderBody1 = (container: HTMLElement) => {
            counts.mounts1 += 1;
            const input = document.createElement("input");
            input.type = "text";
            input.setAttribute("data-custom-input", "");
            container.appendChild(input);
            return () => {
              counts.teardowns1 += 1;
            };
          };

          const renderBody2 = (container: HTMLElement) => {
            counts.mounts2 += 1;
            const span = document.createElement("span");
            span.setAttribute("data-custom-v2", "");
            span.textContent = "Replacement body";
            container.appendChild(span);
            return () => {
              counts.teardowns2 += 1;
            };
          };

          const renderBody3 = (container: HTMLElement) => {
            counts.mounts3 += 1;
            const span = document.createElement("span");
            span.setAttribute("data-custom-v3", "");
            span.textContent = "Remounted body";
            container.appendChild(span);
            return () => {
              counts.teardowns3 += 1;
            };
          };

          const activeHandle = fx.mount(fx.host, {
            title: "Custom body check",
            defaultOpen: true,
            renderBody: renderBody1,
          });
          const initialInput = fx.host.shadowRoot!.querySelector<HTMLInputElement>("[data-custom-input]")!;
          (window as unknown as Record<string, unknown>).__customBodyFixture = {
            activeHandle,
            initialInput,
            counts,
            renderBody2,
            renderBody3,
          };
        });

        await page.locator("#card-host").locator("[data-custom-input]").click();
        await page.keyboard.type("cold-room-ok");

        const result = await page.evaluate(() => {
          const fx = (window as unknown as {
            __disclosureFixture: {
              mount: (host: HTMLElement, spec: Record<string, unknown>) => {
                unmount(): void;
              };
              host: HTMLElement;
            };
            __customBodyFixture: {
              activeHandle: {
                setOpen(open: boolean): void;
                update(patch: Record<string, unknown>): void;
                unmount(): void;
              };
              initialInput: HTMLInputElement;
              counts: {
                mounts1: number;
                teardowns1: number;
                mounts2: number;
                teardowns2: number;
                mounts3: number;
                teardowns3: number;
              };
              renderBody2: (container: HTMLElement) => () => void;
              renderBody3: (container: HTMLElement) => () => void;
            };
          });

          const host = fx.__disclosureFixture.host;
          const shadow = host.shadowRoot!;
          const { activeHandle, initialInput, counts, renderBody2, renderBody3 } = fx.__customBodyFixture;

          activeHandle.update({
            title: "Custom body check (updated)",
            summary: "Updated summary",
            meta: "Checked",
            body: "Added prose above custom body",
            details: [{ label: "Zone", value: "B2" }],
          });

          const afterAddSiblings = {
            sameInputNode: shadow.querySelector("[data-custom-input]") === initialInput,
            inputValue: initialInput.value,
            shadowFocusPreserved: shadow.activeElement === initialInput,
            docFocusOnHost: document.activeElement === host,
            title: shadow.querySelector('[data-slot="card-title"]')?.textContent?.trim(),
            meta: shadow.querySelector('[data-slot="disclosure-meta"]')?.textContent?.trim(),
            counts: { ...counts },
          };

          activeHandle.update({ body: undefined, details: undefined });
          const afterRemoveSiblings = {
            sameInputNode: shadow.querySelector("[data-custom-input]") === initialInput,
            inputValue: initialInput.value,
            shadowFocusPreserved: shadow.activeElement === initialInput,
            counts: { ...counts },
          };

          activeHandle.update({ renderBody: renderBody2 });
          const afterReplaceRenderer = {
            hasOldInput: shadow.querySelector("[data-custom-input]") !== null,
            v2Text: shadow.querySelector("[data-custom-v2]")?.textContent?.trim(),
            counts: { ...counts },
          };

          activeHandle.setOpen(false);
          const afterCollapse = { counts: { ...counts } };

          activeHandle.setOpen(true);
          const afterReopen = {
            v2Text: shadow.querySelector("[data-custom-v2]")?.textContent?.trim(),
            counts: { ...counts },
          };

          const remounted = fx.__disclosureFixture.mount(host, {
            title: "Replaced mount",
            defaultOpen: true,
            renderBody: renderBody3,
          });
          const afterRemount = {
            v3Text: shadow.querySelector("[data-custom-v3]")?.textContent?.trim(),
            counts: { ...counts },
          };

          remounted.unmount();
          remounted.unmount();
          const afterUnmount = {
            shadowNodes: shadow.childNodes.length,
            counts: { ...counts },
          };

          return {
            afterAddSiblings,
            afterRemoveSiblings,
            afterReplaceRenderer,
            afterCollapse,
            afterReopen,
            afterRemount,
            afterUnmount,
          };
        });

        expect(result.afterAddSiblings.sameInputNode).toBe(true);
        expect(result.afterAddSiblings.inputValue).toBe("cold-room-ok");
        expect(result.afterAddSiblings.shadowFocusPreserved).toBe(true);
        expect(result.afterAddSiblings.docFocusOnHost).toBe(true);
        expect(result.afterAddSiblings.title).toBe("Custom body check (updated)");
        expect(result.afterAddSiblings.meta).toBe("Checked");
        expect(result.afterAddSiblings.counts).toEqual({
          mounts1: 1,
          teardowns1: 0,
          mounts2: 0,
          teardowns2: 0,
          mounts3: 0,
          teardowns3: 0,
        });

        expect(result.afterRemoveSiblings.sameInputNode).toBe(true);
        expect(result.afterRemoveSiblings.inputValue).toBe("cold-room-ok");
        expect(result.afterRemoveSiblings.shadowFocusPreserved).toBe(true);
        expect(result.afterRemoveSiblings.counts.mounts1).toBe(1);
        expect(result.afterRemoveSiblings.counts.teardowns1).toBe(0);

        expect(result.afterReplaceRenderer.hasOldInput).toBe(false);
        expect(result.afterReplaceRenderer.v2Text).toBe("Replacement body");
        expect(result.afterReplaceRenderer.counts.teardowns1).toBe(1);
        expect(result.afterReplaceRenderer.counts.mounts2).toBe(1);
        expect(result.afterReplaceRenderer.counts.teardowns2).toBe(0);

        expect(result.afterCollapse.counts.teardowns2).toBe(1);
        expect(result.afterReopen.v2Text).toBe("Replacement body");
        expect(result.afterReopen.counts.mounts2).toBe(2);
        expect(result.afterReopen.counts.teardowns2).toBe(1);

        expect(result.afterRemount.v3Text).toBe("Remounted body");
        expect(result.afterRemount.counts.teardowns2).toBe(2);
        expect(result.afterRemount.counts.mounts3).toBe(1);
        expect(result.afterRemount.counts.teardowns3).toBe(0);

        expect(result.afterUnmount.shadowNodes).toBe(0);
        expect(result.afterUnmount.counts.teardowns3).toBe(1);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
        server.stop(true);
      }
    },
    25_000,
  );
});
