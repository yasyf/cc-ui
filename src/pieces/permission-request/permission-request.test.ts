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
import { T14PermissionRequestApp } from "../../demos/t14-permission-request/app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_PERMISSION_AGENT_LABEL,
  T14_PERMISSION_CARD_TITLE,
  T14_PERMISSION_DESCRIPTION,
  T14_PERMISSION_DETAILS,
  T14_PERMISSION_IMPACT_LABEL,
  T14_PERMISSION_MODEL,
  T14_PERMISSION_NEW_DAEMON_BINDING_GAPS,
  T14_PERMISSION_REASON,
  T14_PERMISSION_REQUESTED_AT,
  T14_PERMISSION_RIGHT_CODE,
  T14_PERMISSION_RIGHT_LABEL,
  T14_PERMISSION_SCOPE,
  T14_PERMISSION_TASK_LABEL,
  T14_PERMISSION_TITLE,
} from "../../demos/t14-permission-request/data.ts";
import {
  DEFAULT_GRANT_ALWAYS_LABEL,
  DEFAULT_GRANT_HOUR_LABEL,
  DEFAULT_GRANT_ONCE_LABEL,
  DEFAULT_REVOKE_LABEL,
  DEFAULT_TITLE_TEXT,
  PERMISSION_GRANT_DURATIONS,
  PermissionRequest,
  TIME_NOT_RECORDED_TEXT,
  buildPermissionRequestModel,
  getGrantDurationInfo,
  getPermissionStatusSummary,
  validatePermissionRequestProps,
  type PermissionGrantDuration,
  type PermissionRequestProps,
} from "./index.tsx";

const DEMO_FIXTURE: PermissionRequestProps = {
  title: T14_PERMISSION_CARD_TITLE,
  description: T14_PERMISSION_DESCRIPTION,
  agentLabel: T14_PERMISSION_AGENT_LABEL,
  rightLabel: T14_PERMISSION_RIGHT_LABEL,
  rightCode: T14_PERMISSION_RIGHT_CODE,
  scope: T14_PERMISSION_SCOPE,
  taskLabel: T14_PERMISSION_TASK_LABEL,
  impactLabel: T14_PERMISSION_IMPACT_LABEL,
  requestedAt: T14_PERMISSION_REQUESTED_AT,
  reason: T14_PERMISSION_REASON,
  details: T14_PERMISSION_DETAILS,
};

const LONG_NARROW_FIXTURE: PermissionRequestProps = {
  title: "Narrow_320_permission_request_wrapping_audit_header_0001",
  description:
    "Unbroken_description_token_without_spaces_for_320px_viewport_audit_0001",
  agentLabel: "Unbroken_Field_Coordinator_B2_Identifier_0001",
  rightLabel: "Unbroken_write_irrigation_valve_schedule_capability_0001",
  rightCode: "orchard.very_long_unbroken_namespace.valve_schedule:write_0001",
  scope: "orchard://unbroken_block_c_segment/valve_c_3_north_drip_row_4_0001",
  taskLabel: "Unbroken_T14_frost_advisory_task_token_0001",
  impactLabel: "Unbroken_field_hardware_write_badge_0001",
  requestedAt: null,
  reason:
    "Unbroken_rationale_token_without_whitespace_to_prove_zero_horizontal_overflow_at_320px_0001",
  details: [
    {
      label: "Unbroken_detail_key_0001",
      value: "Unbroken_detail_value_for_narrow_viewport_wrapping_check_0001",
    },
  ],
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

describe("permission-request model, validation, SSR, and asset hygiene", () => {
  test("builds model, duration info, status summary, and documents new-daemon binding gaps", () => {
    const model = buildPermissionRequestModel(DEMO_FIXTURE);
    expect(model.title).toBe(T14_PERMISSION_CARD_TITLE);
    expect(model.agentLabel).toBe(T14_PERMISSION_AGENT_LABEL);
    expect(model.rightLabel).toBe(T14_PERMISSION_RIGHT_LABEL);
    expect(model.rightCode).toBe(T14_PERMISSION_RIGHT_CODE);
    expect(model.scope).toBe(T14_PERMISSION_SCOPE);
    expect(model.details).toHaveLength(4);
    expect(model.defaultGrantDuration).toBeNull();
    expect(model.grantOnceLabel).toBe(DEFAULT_GRANT_ONCE_LABEL);
    expect(model.grantHourLabel).toBe(DEFAULT_GRANT_HOUR_LABEL);
    expect(model.grantAlwaysLabel).toBe(DEFAULT_GRANT_ALWAYS_LABEL);
    expect(model.revokeLabel).toBe(DEFAULT_REVOKE_LABEL);
    expect(T14_PERMISSION_MODEL.rightCode).toBe(T14_PERMISSION_RIGHT_CODE);
    expect(T14_PERMISSION_NEW_DAEMON_BINDING_GAPS.length).toBeGreaterThanOrEqual(
      3,
    );

    expect(PERMISSION_GRANT_DURATIONS).toEqual(["once", "hour", "always"]);
    expect(getGrantDurationInfo("once").badgeLabel).toBe("Granted · Once");
    expect(getGrantDurationInfo("hour").badgeLabel).toBe("Granted · 1 hour");
    expect(getGrantDurationInfo("always").badgeLabel).toBe("Granted · Always");
    expect(() =>
      getGrantDurationInfo("week" as unknown as PermissionGrantDuration),
    ).toThrow(TypeError);

    expect(getPermissionStatusSummary("pending", null).badgeLabel).toBe(
      "Permission requested",
    );
    expect(getPermissionStatusSummary("granted", "hour").badgeLabel).toBe(
      "Granted · 1 hour",
    );
    expect(getPermissionStatusSummary("revoked", null).badgeLabel).toBe(
      "Permission revoked",
    );
    expect(() => getPermissionStatusSummary("granted", null)).toThrow(
      TypeError,
    );
  });

  test("SSR renders pending request, missing timestamp fallback, and pre-granted folded state", () => {
    const pendingHtml = renderToStaticMarkup(
      React.createElement(PermissionRequest, {
        agentLabel: "Coordinator B2",
        rightLabel: "Write valve schedule",
        scope: "Block C · Valve C-3",
        reason: "Queue a 15-minute flush.",
        requestedAt: null,
      }),
    );
    expect(pendingHtml).toContain('data-piece="permission-request"');
    expect(pendingHtml).toContain('data-folded="false"');
    expect(pendingHtml).toContain('data-grant-state="pending"');
    expect(pendingHtml).toContain(DEFAULT_TITLE_TEXT);
    expect(pendingHtml).toContain("Write valve schedule");
    expect(pendingHtml).toContain("Block C · Valve C-3");
    expect(pendingHtml).toContain(TIME_NOT_RECORDED_TEXT);
    expect(pendingHtml).toContain('data-permission-grant="once"');
    expect(pendingHtml).toContain('data-permission-grant="hour"');
    expect(pendingHtml).toContain('data-permission-grant="always"');
    expect(pendingHtml).not.toContain('data-permission-revoke=""');

    const foldedHtml = renderToStaticMarkup(
      React.createElement(PermissionRequest, {
        ...DEMO_FIXTURE,
        defaultGrantDuration: "hour",
      }),
    );
    expect(foldedHtml).toContain('data-folded="true"');
    expect(foldedHtml).toContain('data-grant-state="granted"');
    expect(foldedHtml).toContain('data-grant-duration="hour"');
    expect(foldedHtml).toContain("Granted · 1 hour");
    expect(foldedHtml).toContain('data-permission-revoke=""');
    expect(foldedHtml).not.toContain('data-permission-grant="once"');
  });

  test("rejects invalid props, unsafe text, invalid durations, and bad details while ignoring extra keys", () => {
    expect(() =>
      validatePermissionRequestProps(null as unknown as PermissionRequestProps),
    ).toThrow(TypeError);
    expect(() =>
      validatePermissionRequestProps({
        ...DEMO_FIXTURE,
        agentLabel: "   ",
      }),
    ).toThrow(TypeError);
    expect(() =>
      validatePermissionRequestProps({
        ...DEMO_FIXTURE,
        rightLabel: "Line1\nLine2",
      }),
    ).toThrow(TypeError);
    expect(() =>
      validatePermissionRequestProps({
        ...DEMO_FIXTURE,
        scope: "Block C \u202e override",
      }),
    ).toThrow(TypeError);
    expect(() =>
      validatePermissionRequestProps({
        ...DEMO_FIXTURE,
        reason: "Bad\u2028separator",
      }),
    ).toThrow(TypeError);
    expect(() =>
      validatePermissionRequestProps({
        ...DEMO_FIXTURE,
        defaultGrantDuration:
          "forever" as unknown as PermissionGrantDuration,
      }),
    ).toThrow(TypeError);
    expect(() =>
      validatePermissionRequestProps({
        ...DEMO_FIXTURE,
        grantDuration: "day" as unknown as PermissionGrantDuration,
      }),
    ).toThrow(TypeError);
    expect(() =>
      validatePermissionRequestProps({
        ...DEMO_FIXTURE,
        defaultDetailsOpen: "yes" as unknown as boolean,
      }),
    ).toThrow(TypeError);
    expect(() =>
      validatePermissionRequestProps({
        ...DEMO_FIXTURE,
        details: [{ label: "", value: "bad" }],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validatePermissionRequestProps({
        ...DEMO_FIXTURE,
        onGrant: "noop" as unknown as PermissionRequestProps["onGrant"],
      }),
    ).toThrow(TypeError);

    expect(() =>
      validatePermissionRequestProps({
        ...DEMO_FIXTURE,
        extraIgnoredField: { nested: true },
      } as PermissionRequestProps),
    ).not.toThrow();
  });

  test("verifies demo SSR, zero-import standalone bundle, <400KB budget, and CSS harness registration", () => {
    const html = renderToStaticMarkup(
      React.createElement(T14PermissionRequestApp),
    );
    expect(html).toContain('data-t14-permission-request-app=""');
    expect(html).toContain('data-piece="permission-request"');
    expect(html).toContain(PRACTICE_BANNER_TEXT);
    expect(html).toContain(T14_PERMISSION_TITLE);
    expect(html).toContain(T14_PERMISSION_RIGHT_LABEL);
    expect(html).toContain(T14_PERMISSION_RIGHT_CODE);

    const demoOutDir = resolve(
      import.meta.dir,
      "../../../demos/t14-permission-request",
    );
    const bundlePath = resolve(demoOutDir, "t14-permission-request.js");
    const indexPath = resolve(demoOutDir, "index.html");
    const noticesPath = resolve(
      demoOutDir,
      "t14-permission-request.THIRD-PARTY-NOTICES.txt",
    );

    expect(existsSync(bundlePath)).toBe(true);
    expect(existsSync(indexPath)).toBe(true);
    expect(existsSync(noticesPath)).toBe(true);

    const bundleSource = readFileSync(bundlePath, "utf8");
    const transpiler = new Bun.Transpiler({ loader: "js" });
    const scan = transpiler.scan(bundleSource);
    expect(scan.imports).toEqual([]);
    expect(scan.exports).toContain("mountT14PermissionRequest");
    expect(scan.exports).toContain("mount");

    const indexHtml = readFileSync(indexPath, "utf8");
    expect(indexHtml).toContain("./t14-permission-request.js");
    expect(indexHtml).not.toMatch(/https?:\/\//i);

    const totalServedBytes =
      statSync(bundlePath).size +
      statSync(indexPath).size +
      statSync(noticesPath).size;
    expect(totalServedBytes).toBeLessThanOrEqual(400_000);

    const harnessCss = readFileSync(
      resolve(import.meta.dir, "../../../test/agent-pieces-harness.css"),
      "utf8",
    );
    expect(harnessCss).toContain('@source "../src/pieces/permission-request";');
  });
});

describe("permission-request piece browser interactions (320/390 touch and 1280 keyboard)", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    fixture = await buildPieceFixture({
      name: "permission-request",
      title: "PermissionRequest interaction fixture",
      pieceDir: import.meta.dir,
      beforeId: "before-btn",
      beforeLabel: "Before",
      hostId: "permission-request-host",
      afterId: "after-btn",
      afterLabel: "After",
      spacers: true,
      harnessCode: `
import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  PermissionRequest,
  type PermissionRequestProps,
} from ${JSON.stringify(resolve(import.meta.dir, "index.tsx"))};

const DEFAULT_SPEC: PermissionRequestProps = ${JSON.stringify(DEMO_FIXTURE)};
const host = document.getElementById("permission-request-host")!;
const root = createRoot(host);
let renderKey = 0;

const renderSpec = (spec: PermissionRequestProps, remount = true) => {
  if (remount) renderKey++;
  flushSync(() => {
    root.render(
      React.createElement(PermissionRequest, {
        key: renderKey,
        ...spec,
        onGrant: (event) => {
          (window as unknown as { __grantLog: unknown[] }).__grantLog.push({
            duration: event.duration,
            durationLabel: event.durationLabel,
            grantCount: event.grantCount,
          });
        },
        onRevoke: (event) => {
          (window as unknown as { __revokeLog: unknown[] }).__revokeLog.push({
            previousDuration: event.previousDuration,
            previousDurationLabel: event.previousDurationLabel,
            revokeCount: event.revokeCount,
          });
        },
      }),
    );
  });
};

(window as unknown as { __grantLog: unknown[] }).__grantLog = [];
(window as unknown as { __revokeLog: unknown[] }).__revokeLog = [];
(window as unknown as { __renderPermissionSpec: typeof renderSpec }).__renderPermissionSpec =
  renderSpec;
renderSpec(DEFAULT_SPEC, false);
document.documentElement.dataset.fixtureReady = "yes";
`,
    });
  }, 30_000);

  afterAll(() => {
    fixture?.cleanup();
  });

  async function renderPermissionSpec(
    page: Page,
    spec: PermissionRequestProps,
  ): Promise<void> {
    await page.evaluate((nextSpec) => {
      (window as unknown as { __grantLog: unknown[] }).__grantLog = [];
      (window as unknown as { __revokeLog: unknown[] }).__revokeLog = [];
      (
        window as unknown as {
          __renderPermissionSpec: (s: PermissionRequestProps) => void;
        }
      ).__renderPermissionSpec(nextSpec);
    }, spec);
  }

  async function readPieceState(page: Page) {
    return page.evaluate(() => {
      const card = document.querySelector<HTMLElement>(
        '[data-piece="permission-request"]',
      )!;
      const root = card.querySelector<HTMLElement>(
        '[data-slot="permission-request"]',
      )!;
      const buttons = Array.from(card.querySelectorAll<HTMLElement>("button")).filter(
        (el) => {
          if (el.closest("[hidden]")) return false;
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0;
        },
      );
      const minControl = buttons.reduce(
        (acc, el) => {
          const r = el.getBoundingClientRect();
          return {
            width: Math.min(acc.width, r.width),
            height: Math.min(acc.height, r.height),
          };
        },
        { width: Infinity, height: Infinity },
      );
      const active = document.activeElement as HTMLElement | null;
      return {
        grantState: root.getAttribute("data-grant-state"),
        grantDuration: root.getAttribute("data-grant-duration"),
        folded: root.getAttribute("data-folded"),
        grantCount: root.getAttribute("data-grant-count"),
        revokeCount: root.getAttribute("data-revoke-count"),
        cardHeight: card.getBoundingClientRect().height,
        durationBadge:
          card
            .querySelector('[data-slot="permission-duration-badge"]')
            ?.textContent?.trim() ?? null,
        durationSummary:
          card
            .querySelector('[data-slot="permission-duration-summary"]')
            ?.textContent?.trim() ?? null,
        revokedNote:
          card
            .querySelector('[data-slot="permission-revoked-note"]')
            ?.textContent?.trim() ?? null,
        liveStatus:
          card
            .querySelector('[data-slot="permission-live-status"]')
            ?.textContent?.trim() ?? null,
        grantButtonCount: card.querySelectorAll("button[data-permission-grant]")
          .length,
        hasRevokeButton:
          card.querySelector("button[data-permission-revoke]") !== null,
        activeIsRevoke: active?.hasAttribute("data-permission-revoke") ?? false,
        activeGrantDuration: active?.getAttribute("data-permission-grant") ?? null,
        activeIsDetailsTrigger:
          active?.hasAttribute("data-permission-details-trigger") ?? false,
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        minControl,
        grantLog: (window as unknown as { __grantLog: unknown[] }).__grantLog,
        revokeLog: (window as unknown as { __revokeLog: unknown[] }).__revokeLog,
      };
    });
  }

  test(
    "grants once, for 1 hour, and always then folds with clear duration and Revoke via touch at 320 and 390",
    async () => {
      for (const vp of [PHONE_320_VIEWPORT, PHONE_390_VIEWPORT]) {
        await withPiecePage(fixture, vp, async (page) => {
          const initial = await readPieceState(page);
          expect(initial.grantState).toBe("pending");
          expect(initial.grantDuration).toBe("none");
          expect(initial.folded).toBe("false");
          expect(initial.grantButtonCount).toBe(3);
          expect(initial.hasRevokeButton).toBe(false);
          expect(initial.overflow).toBe(false);
          expect(initial.minControl.width).toBeGreaterThanOrEqual(44);
          expect(initial.minControl.height).toBeGreaterThanOrEqual(44);

          // Details expand and collapse cleanly on touch without overflow.
          const detailsTrigger = page.locator(
            "button[data-permission-details-trigger]",
          );
          await detailsTrigger.tap();
          expect(await detailsTrigger.getAttribute("aria-expanded")).toBe(
            "true",
          );
          const withDetails = await readPieceState(page);
          expect(withDetails.overflow).toBe(false);
          expect(withDetails.minControl.width).toBeGreaterThanOrEqual(44);
          expect(withDetails.minControl.height).toBeGreaterThanOrEqual(44);

          const expectations: ReadonlyArray<{
            duration: PermissionGrantDuration;
            badge: string;
          }> = [
            { duration: "once", badge: "Granted · Once" },
            { duration: "hour", badge: "Granted · 1 hour" },
            { duration: "always", badge: "Granted · Always" },
          ];

          for (let i = 0; i < expectations.length; i++) {
            const step = expectations[i]!;
            const expandedHeight = (await readPieceState(page)).cardHeight;
            await page
              .locator(`button[data-permission-grant="${step.duration}"]`)
              .tap();

            const granted = await readPieceState(page);
            expect(granted.grantState).toBe("granted");
            expect(granted.grantDuration).toBe(step.duration);
            expect(granted.folded).toBe("true");
            expect(granted.durationBadge).toBe(step.badge);
            expect(granted.durationSummary).toBeTruthy();
            expect(granted.grantButtonCount).toBe(0);
            expect(granted.hasRevokeButton).toBe(true);
            expect(granted.activeIsRevoke).toBe(true);
            expect(granted.cardHeight).toBeLessThan(expandedHeight);
            expect(granted.overflow).toBe(false);
            expect(granted.minControl.width).toBeGreaterThanOrEqual(44);
            expect(granted.minControl.height).toBeGreaterThanOrEqual(44);
            expect(granted.grantLog).toHaveLength(i + 1);

            await page.locator("button[data-permission-revoke]").tap();
            const revoked = await readPieceState(page);
            expect(revoked.grantState).toBe("revoked");
            expect(revoked.grantDuration).toBe("none");
            expect(revoked.folded).toBe("false");
            expect(revoked.grantButtonCount).toBe(3);
            expect(revoked.hasRevokeButton).toBe(false);
            expect(revoked.revokedNote).toContain("revoked");
            expect(revoked.activeGrantDuration).toBe("once");
            expect(revoked.overflow).toBe(false);
            expect(revoked.minControl.width).toBeGreaterThanOrEqual(44);
            expect(revoked.minControl.height).toBeGreaterThanOrEqual(44);
            expect(revoked.revokeLog).toHaveLength(i + 1);
          }
        });
      }
    },
    45_000,
  );

  test(
    "handles 1280 desktop keyboard flow, Escape focus return on details, and held Enter/Space safety through grant and revoke",
    async () => {
      await withPiecePage(fixture, DESKTOP_1280_VIEWPORT, async (page) => {
        // Open details with Enter, then Escape closes details and keeps focus on details trigger.
        const detailsTrigger = page.locator(
          "button[data-permission-details-trigger]",
        );
        await detailsTrigger.focus();
        await page.keyboard.press("Enter");
        expect(await detailsTrigger.getAttribute("aria-expanded")).toBe("true");
        await page.keyboard.press("Escape");
        expect(await detailsTrigger.getAttribute("aria-expanded")).toBe(
          "false",
        );
        expect((await readPieceState(page)).activeIsDetailsTrigger).toBe(true);

        // Held Enter on Grant once grants once, folds, moves focus to Revoke, and does not trigger Revoke.
        await page.locator('button[data-permission-grant="once"]').focus();
        await page.keyboard.down("Enter");
        await page.keyboard.down("Enter");
        await page.keyboard.down("Enter");
        await page.keyboard.up("Enter");

        const afterHeldEnterGrant = await readPieceState(page);
        expect(afterHeldEnterGrant.grantState).toBe("granted");
        expect(afterHeldEnterGrant.grantDuration).toBe("once");
        expect(afterHeldEnterGrant.folded).toBe("true");
        expect(afterHeldEnterGrant.grantCount).toBe("1");
        expect(afterHeldEnterGrant.revokeCount).toBe("0");
        expect(afterHeldEnterGrant.activeIsRevoke).toBe(true);
        expect(afterHeldEnterGrant.liveStatus).toContain("Granted once:");

        // Held Enter on focused Revoke revokes once, unfolds, moves focus to Grant once, and does not re-grant.
        await page.keyboard.down("Enter");
        await page.keyboard.down("Enter");
        await page.keyboard.down("Enter");
        await page.keyboard.up("Enter");

        const afterHeldEnterRevoke = await readPieceState(page);
        expect(afterHeldEnterRevoke.grantState).toBe("revoked");
        expect(afterHeldEnterRevoke.folded).toBe("false");
        expect(afterHeldEnterRevoke.grantCount).toBe("1");
        expect(afterHeldEnterRevoke.revokeCount).toBe("1");
        expect(afterHeldEnterRevoke.activeGrantDuration).toBe("once");
        expect(afterHeldEnterRevoke.liveStatus).toContain("Revoked once grant");

        // Tab to Grant for 1 hour, held Space grants once and moves focus to Revoke.
        await page.keyboard.press("Tab");
        expect((await readPieceState(page)).activeGrantDuration).toBe("hour");
        await page.keyboard.down("Space");
        await page.keyboard.down("Space");
        await page.keyboard.down("Space");
        await page.keyboard.up("Space");

        const afterHeldSpaceGrant = await readPieceState(page);
        expect(afterHeldSpaceGrant.grantState).toBe("granted");
        expect(afterHeldSpaceGrant.grantDuration).toBe("hour");
        expect(afterHeldSpaceGrant.durationBadge).toBe("Granted · 1 hour");
        expect(afterHeldSpaceGrant.grantCount).toBe("2");
        expect(afterHeldSpaceGrant.revokeCount).toBe("1");
        expect(afterHeldSpaceGrant.activeIsRevoke).toBe(true);

        // Held Space on focused Revoke revokes once and returns focus to Grant once.
        await page.keyboard.down("Space");
        await page.keyboard.down("Space");
        await page.keyboard.down("Space");
        await page.keyboard.up("Space");

        const afterHeldSpaceRevoke = await readPieceState(page);
        expect(afterHeldSpaceRevoke.grantState).toBe("revoked");
        expect(afterHeldSpaceRevoke.grantCount).toBe("2");
        expect(afterHeldSpaceRevoke.revokeCount).toBe("2");
        expect(afterHeldSpaceRevoke.activeGrantDuration).toBe("once");

        // Tab twice to Grant always and press Enter.
        await page.keyboard.press("Tab");
        await page.keyboard.press("Tab");
        expect((await readPieceState(page)).activeGrantDuration).toBe("always");
        await page.keyboard.press("Enter");

        const afterAlways = await readPieceState(page);
        expect(afterAlways.grantDuration).toBe("always");
        expect(afterAlways.durationBadge).toBe("Granted · Always");
        expect(afterAlways.activeIsRevoke).toBe(true);
        expect(afterAlways.overflow).toBe(false);
        expect(afterAlways.minControl.width).toBeGreaterThanOrEqual(44);
        expect(afterAlways.minControl.height).toBeGreaterThanOrEqual(44);
      });
    },
    30_000,
  );

  test(
    "wraps unbroken narrow tokens with zero horizontal overflow and >=44px targets at 320 expanded and folded",
    async () => {
      await withPiecePage(fixture, PHONE_320_VIEWPORT, async (page) => {
        await renderPermissionSpec(page, LONG_NARROW_FIXTURE);
        await page.locator("button[data-permission-details-trigger]").tap();

        const expanded = await readPieceState(page);
        expect(expanded.overflow).toBe(false);
        expect(expanded.minControl.width).toBeGreaterThanOrEqual(44);
        expect(expanded.minControl.height).toBeGreaterThanOrEqual(44);

        await page.locator('button[data-permission-grant="always"]').tap();
        const folded = await readPieceState(page);
        expect(folded.folded).toBe("true");
        expect(folded.overflow).toBe(false);
        expect(folded.minControl.width).toBeGreaterThanOrEqual(44);
        expect(folded.minControl.height).toBeGreaterThanOrEqual(44);
      });
    },
    30_000,
  );
});

describe("t14-permission-request standalone Shadow DOM demo checks (320, 390, 1280)", () => {
  const demoOutDir = resolve(
    import.meta.dir,
    "../../../demos/t14-permission-request",
  );

  const startDemoServer = () => {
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
        const name =
          pathname === "/" || pathname === "/index.html"
            ? "index.html"
            : pathname.replace(/^\/+/, "");
        if (name.includes("..") || name.includes("/")) {
          return new Response("Not Found", { status: 404 });
        }
        const filePath = resolve(demoOutDir, name);
        if (!existsSync(filePath)) {
          return new Response("Not Found", { status: 404 });
        }
        return new Response(readFileSync(filePath), {
          headers: {
            "content-type": mime[extname(name)] ?? "application/octet-stream",
          },
        });
      },
    });
  };

  test(
    "loads standalone Shadow DOM demo cleanly at 320/390 touch and 1280 keyboard with focus through grant/revoke/reset, held-key safety, >=44px targets, and no overflow",
    async () => {
      const browser = await getBrowser();
      const server = startDemoServer();

      try {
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
          page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
          page.on("console", (msg) => {
            if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
          });
          page.on("request", (req) => requests.push(req.url()));

          try {
            const origin = `http://127.0.0.1:${server.port}`;
            await page.goto(`${origin}/index.html`, { waitUntil: "load" });
            await page.waitForFunction(
              () =>
                document.documentElement.dataset.t14PermissionRequestReady ===
                "yes",
            );

            const readDemo = () =>
              page.evaluate(() => {
                const shadow = document.getElementById(
                  "t14-permission-request-host",
                )!.shadowRoot!;
                const app = shadow.querySelector<HTMLElement>(
                  "[data-t14-permission-request-app]",
                )!;
                const root = shadow.querySelector<HTMLElement>(
                  '[data-slot="permission-request"]',
                )!;
                const card = shadow.querySelector<HTMLElement>(
                  '[data-piece="permission-request"]',
                )!;
                const buttons = Array.from(
                  shadow.querySelectorAll<HTMLElement>("button"),
                ).filter((el) => {
                  if (el.closest("[hidden]")) return false;
                  const r = el.getBoundingClientRect();
                  return r.width > 0 && r.height > 0;
                });
                const minControl = buttons.reduce(
                  (acc, el) => {
                    const r = el.getBoundingClientRect();
                    return {
                      width: Math.min(acc.width, r.width),
                      height: Math.min(acc.height, r.height),
                    };
                  },
                  { width: Infinity, height: Infinity },
                );
                const active = shadow.activeElement as HTMLElement | null;
                return {
                  overflow:
                    document.documentElement.scrollWidth >
                    window.innerWidth + 1,
                  minControl,
                  resetCount: app.getAttribute("data-reset-count"),
                  resetStatus:
                    shadow
                      .querySelector('[data-slot="practice-reset-status"]')
                      ?.textContent?.trim() ?? null,
                  grantState: root.getAttribute("data-grant-state"),
                  grantDuration: root.getAttribute("data-grant-duration"),
                  folded: root.getAttribute("data-folded"),
                  grantCount: root.getAttribute("data-grant-count"),
                  revokeCount: root.getAttribute("data-revoke-count"),
                  cardHeight: card.getBoundingClientRect().height,
                  durationBadge:
                    shadow
                      .querySelector('[data-slot="permission-duration-badge"]')
                      ?.textContent?.trim() ?? null,
                  activeIsRevoke:
                    active?.hasAttribute("data-permission-revoke") ?? false,
                  activeGrantDuration:
                    active?.getAttribute("data-permission-grant") ?? null,
                  activeIsReset: active?.hasAttribute("data-demo-reset") ?? false,
                  activeIsDetailsTrigger:
                    active?.hasAttribute("data-permission-details-trigger") ??
                    false,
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
            expect(first.grantState).toBe("pending");
            expect(first.folded).toBe("false");

            if (vp.hasTouch) {
              await page
                .locator("button[data-permission-details-trigger]")
                .tap();
              expect((await readDemo()).overflow).toBe(false);

              await page
                .locator('button[data-permission-grant="hour"]')
                .tap();
              const granted = await readDemo();
              expect(granted.grantState).toBe("granted");
              expect(granted.grantDuration).toBe("hour");
              expect(granted.folded).toBe("true");
              expect(granted.durationBadge).toBe("Granted · 1 hour");
              expect(granted.activeIsRevoke).toBe(true);
              expect(granted.cardHeight).toBeLessThan(first.cardHeight);
              expect(granted.overflow).toBe(false);
              expect(granted.minControl.width).toBeGreaterThanOrEqual(44);
              expect(granted.minControl.height).toBeGreaterThanOrEqual(44);

              await page.locator("button[data-permission-revoke]").tap();
              const revoked = await readDemo();
              expect(revoked.grantState).toBe("revoked");
              expect(revoked.folded).toBe("false");
              expect(revoked.activeGrantDuration).toBe("once");
              expect(revoked.overflow).toBe(false);

              await page
                .locator('button[data-permission-grant="always"]')
                .tap();
              expect((await readDemo()).durationBadge).toBe("Granted · Always");

              await page.locator("button[data-demo-reset]").tap();
              const reset = await readDemo();
              expect(reset.resetCount).toBe("1");
              expect(reset.grantState).toBe("pending");
              expect(reset.grantDuration).toBe("none");
              expect(reset.folded).toBe("false");
              expect(reset.activeIsReset).toBe(true);
              expect(reset.resetStatus).toContain("Practice reset");
              expect(reset.overflow).toBe(false);
            } else {
              // Desktop 1280 keyboard: Shadow DOM Escape focus return from details region to trigger.
              await page.evaluate(() => {
                const shadow = document.getElementById(
                  "t14-permission-request-host",
                )!.shadowRoot!;
                shadow
                  .querySelector<HTMLButtonElement>(
                    "button[data-permission-details-trigger]",
                  )!
                  .focus();
              });
              await page.keyboard.press("Enter");
              const expandedDetails = await page.evaluate(() => {
                const shadow = document.getElementById(
                  "t14-permission-request-host",
                )!.shadowRoot!;
                const trigger = shadow.querySelector<HTMLButtonElement>(
                  "button[data-permission-details-trigger]",
                )!;
                const region = shadow.querySelector<HTMLElement>(
                  '[data-slot="permission-details-region"]',
                );
                region?.focus();
                return trigger.getAttribute("aria-expanded");
              });
              expect(expandedDetails).toBe("true");
              await page.keyboard.press("Escape");
              const afterDetailsEsc = await page.evaluate(() => {
                const shadow = document.getElementById(
                  "t14-permission-request-host",
                )!.shadowRoot!;
                const trigger = shadow.querySelector<HTMLButtonElement>(
                  "button[data-permission-details-trigger]",
                )!;
                const active = shadow.activeElement as HTMLElement | null;
                return {
                  expanded: trigger.getAttribute("aria-expanded"),
                  activeIsDetailsTrigger:
                    active?.hasAttribute("data-permission-details-trigger") ??
                    false,
                };
              });
              expect(afterDetailsEsc.expanded).toBe("false");
              expect(afterDetailsEsc.activeIsDetailsTrigger).toBe(true);

              // Held Enter on Grant once -> folds once, focuses Revoke inside Shadow DOM.
              await page.evaluate(() => {
                const shadow = document.getElementById(
                  "t14-permission-request-host",
                )!.shadowRoot!;
                shadow
                  .querySelector<HTMLButtonElement>(
                    'button[data-permission-grant="once"]',
                  )!
                  .focus();
              });
              await page.keyboard.down("Enter");
              await page.keyboard.down("Enter");
              await page.keyboard.down("Enter");
              await page.keyboard.up("Enter");

              const granted = await readDemo();
              expect(granted.grantState).toBe("granted");
              expect(granted.grantDuration).toBe("once");
              expect(granted.folded).toBe("true");
              expect(granted.grantCount).toBe("1");
              expect(granted.revokeCount).toBe("0");
              expect(granted.activeIsRevoke).toBe(true);
              expect(granted.cardHeight).toBeLessThan(first.cardHeight);

              // Held Enter on Revoke -> unfolds once, focuses Grant once inside Shadow DOM.
              await page.keyboard.down("Enter");
              await page.keyboard.down("Enter");
              await page.keyboard.down("Enter");
              await page.keyboard.up("Enter");

              const revoked = await readDemo();
              expect(revoked.grantState).toBe("revoked");
              expect(revoked.folded).toBe("false");
              expect(revoked.grantCount).toBe("1");
              expect(revoked.revokeCount).toBe("1");
              expect(revoked.activeGrantDuration).toBe("once");

              // Grant always, then held Enter on Reset practice resets once and preserves Reset focus.
              await page.keyboard.press("Tab");
              await page.keyboard.press("Tab");
              await page.keyboard.press("Enter");
              expect((await readDemo()).durationBadge).toBe("Granted · Always");

              await page.evaluate(() => {
                const shadow = document.getElementById(
                  "t14-permission-request-host",
                )!.shadowRoot!;
                shadow
                  .querySelector<HTMLButtonElement>("button[data-demo-reset]")!
                  .focus();
              });
              await page.keyboard.down("Enter");
              await page.keyboard.down("Enter");
              await page.keyboard.down("Enter");
              await page.keyboard.up("Enter");

              const reset = await readDemo();
              expect(reset.resetCount).toBe("1");
              expect(reset.grantState).toBe("pending");
              expect(reset.grantDuration).toBe("none");
              expect(reset.folded).toBe("false");
              expect(reset.activeIsReset).toBe(true);
              expect(reset.resetStatus).toContain("Practice reset");
              expect(reset.overflow).toBe(false);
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
});
