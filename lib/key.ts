// Hero key geometry, consumed by scripts/gen-key-3d.mjs to render public/key.png.
// Local coordinates: bow on the left, bit on the right, rotated by angleDeg when rasterised.

/** Brand mark path "M8 24V8h16M8 16h8v8M16 8v8h8" (32 unit box, stroke 3) as polylines, engraved into the bow. */
export const MARK = {
  scale: 6.4,
  stroke: 20,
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
  plate: { cx: -178, cy: 0, half: 104, radius: 46 },
  /** Eyelet punched through the plate corner, so it reads as a key and not a tile. */
  eyelet: { cx: -250, cy: -62, r: 17 },
  rects: [
    { x1: -80, y1: -27, x2: 250, y2: 27 }, // shaft
    { x1: -84, y1: -42, x2: -52, y2: 42 }, // collar
    { x1: 120, y1: 27, x2: 168, y2: 108 }, // long tooth
    { x1: 192, y1: 27, x2: 234, y2: 76 }, // short tooth
  ],
} as const;
