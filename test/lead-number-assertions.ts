import { describe, expect, test } from "bun:test";

export type NumericLeadCheck = RegExp | ((text: string) => boolean);

export interface NumericLeadCase {
  readonly label: string;
  readonly token: string;
  readonly nearMiss: string;
  readonly check: NumericLeadCheck;
  readonly validText: string;
  readonly mutateFrom?: string;
  readonly mutateTo?: string;
}

export function patternAt(patterns: readonly RegExp[], index: number, label: string): RegExp {
  const pat = patterns[index];
  if (!pat) throw new Error(`Missing pattern at ${label}[${index}]`);
  return pat;
}

export function mutateSingleToken(text: string, from: string, to: string): string {
  const idx = text.indexOf(from);
  if (idx === -1) throw new Error(`Token "${from}" not found in "${text}"`);
  if (text.indexOf(from, idx + 1) !== -1) {
    throw new Error(`Token "${from}" appears more than once in "${text}"`);
  }
  return `${text.slice(0, idx)}${to}${text.slice(idx + from.length)}`;
}

export function describeNumericLeadChecks(grader: string, buildCases: () => readonly NumericLeadCase[]): void {
  describe(`${grader} exact numeric lead checks`, () => {
    for (const entry of buildCases()) {
      test(`${grader} | ${entry.label} | ${entry.token} rejects ${entry.nearMiss}`, () => {
        const evalCheck = (text: string): boolean =>
          typeof entry.check === "function" ? entry.check(text) : entry.check.test(text);
        const from = entry.mutateFrom ?? entry.token;
        const to = entry.mutateTo ?? entry.nearMiss;
        const nearMissText = mutateSingleToken(entry.validText, from, to);
        expect(nearMissText).not.toBe(entry.validText);
        expect(evalCheck(entry.validText)).toBe(true);
        expect(evalCheck(nearMissText)).toBe(false);
      });
    }
  });
}
