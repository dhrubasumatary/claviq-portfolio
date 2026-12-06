// Hero key geometry, consumed by scripts/gen-key-3d.mjs to render public/key.png.

/** Key geometry in local coordinates (bow left, bit right) for the raster generator. Shapes are unions; holes are subtracted. */
export const KEY_GEOMETRY = {
  viewBox: 600,
  angleDeg: 35,
  rings: [{ cx: -190, cy: 0, r: 108 }],
  holes: [{ cx: -190, cy: 0, r: 46 }],
  rects: [
    { x1: -90, y1: -32, x2: 250, y2: 32 },
    { x1: 128, y1: 32, x2: 170, y2: 112 },
    { x1: 190, y1: 32, x2: 232, y2: 82 },
  ],
} as const;
