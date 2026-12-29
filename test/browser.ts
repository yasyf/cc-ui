import type { Browser } from "playwright-core";
import { launchChromium } from "../src/shot.ts";

// Share one Chromium process across test files: in Bun 1.3.x, closing a Playwright
// browser and launching a second one in the same process lets GC finalizers for the
// first ChildProcess double-close reused stdio pipe fds on the second browser.
let shared: Promise<Browser> | null = null;

export function getBrowser(): Promise<Browser> {
  if (!shared) {
    shared = launchChromium({ scale: 2 }).catch((err) => {
      shared = null;
      throw err;
    });
  }
  return shared;
}
