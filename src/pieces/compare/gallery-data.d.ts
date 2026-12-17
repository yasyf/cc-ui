import type { CompareSpec } from "./compare.js";

export interface GalleryCase {
  id: string;
  tabLabel: string;
  kindBadge: string;
  blurb: string;
  visualKind: "phases" | "none" | "spend";
  visuals?: Record<string, unknown>;
  spec: CompareSpec;
}

export const GALLERY_CASES: GalleryCase[];
