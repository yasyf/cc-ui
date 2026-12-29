import type { Browser } from "playwright-core";
import { launchChromium } from "../src/shot.ts";

// Share one Chromium process per scale across test files: in Bun 1.3.x, closing a Playwright
// browser and launching a second one in the same process lets GC finalizers for the
// first ChildProcess double-close reused stdio pipe fds on the second browser.
const shared = new Map<number, Promise<Browser>>();

export function getBrowser(scale?: number): Promise<Browser> {
  const key = scale ?? 0;
  let promise = shared.get(key);
  if (!promise) {
    promise = launchChromium(scale ? { scale } : undefined).catch((err) => {
      shared.delete(key);
      throw err;
    });
    shared.set(key, promise);
  }
  return promise;
}
