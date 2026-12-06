// Hero key geometry, consumed by scripts/gen-key-3d.mjs to render public/key.png.
// Local coordinates: bow on the left, bit on the right, rotated by angleDeg when rasterised.

/**
 * Brand mark path "M8 24V8h16M8 16h8v8M16 8v8h8" (32 unit box, stroke 3) as polylines, engraved into the bow.
 * Stroke is 21 (3.33 source units), heavier than 3 x 6.3 on purpose: at 18.9 the bevelled groove reads thin on the lit key.
 */
export const MARK = {
  scale: 6.3,
  stroke: 21,
  polylines: [
    [[8, 24], [8, 8], [24, 8]],
    [[8, 16], [16, 16], [16, 24]],
    [[16, 8], [16, 16], [24, 16]],
  ],
} as const;

export const KEY_GEOMETRY = {
  viewBox: 584,
  angleDeg: 35,
  /** Milled bow: rounded square plate carrying the engraved Claviq mark. */
  plate: { cx: -170, cy: 0, half: 118, radius: 50 },
  /** Eyelet punched through the plate corner, so it reads as a key and not a tile. */
  eyelet: { cx: -252, cy: -72, r: 17 },
  rects: [
    { x1: -60, y1: -40, x2: 250, y2: 40 }, // shaft
    { x1: -66, y1: -58, x2: -30, y2: 58 }, // collar
    { x1: 112, y1: 40, x2: 172, y2: 118 }, // long tooth
    { x1: 192, y1: 40, x2: 250, y2: 88 }, // short tooth
  ],
} as const;
