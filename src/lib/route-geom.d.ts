export type Point = readonly [number, number];

export function segHit(a: Point, b: Point, c: Point, d: Point): boolean;
export function leadHits(lead: readonly [Point, Point], poly: readonly Point[]): boolean;
