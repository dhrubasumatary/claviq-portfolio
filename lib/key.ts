// Bayer 4x4 thresholds. A cell is on when its value is below the density (out of 16).
const B4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];
const CELL = 8; // viewBox units
const LIME = "#d0ec91";

function pattern(on: number) {
  const rects = B4.flatMap((row, y) =>
    row.map((v, x) =>
      v < on ? `<rect x="${x * CELL}" y="${y * CELL}" width="${CELL}" height="${CELL}" fill="${LIME}" shape-rendering="crispEdges"/>` : "",
    ),
  );
  return `<pattern id="bayer-${on}" width="${CELL * 4}" height="${CELL * 4}" patternUnits="userSpaceOnUse">${rects.join("")}</pattern>`;
}

// Key drawn in local coordinates (bow left, bit right), then rotated 35 degrees about the viewBox centre.
const ANGLE = (35 * Math.PI) / 180;
const rot = (x: number, y: number) =>
  [300 + x * Math.cos(ANGLE) - y * Math.sin(ANGLE), 300 + x * Math.sin(ANGLE) + y * Math.cos(ANGLE)] as const;
const poly = (pts: ReadonlyArray<readonly [number, number]>) =>
  "M" + pts.map(([x, y]) => rot(x, y).map((n) => n.toFixed(1)).join(" ")).join("L") + "z";
const rect = (x1: number, y1: number, x2: number, y2: number) =>
  poly([[x1, y1], [x2, y1], [x2, y2], [x1, y2]]);
const ring = (cx: number, cy: number, r: number) => {
  const [x, y] = rot(cx, cy);
  return `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
};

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

const KEY = [
  ring(-190, 0, 108),
  ring(-190, 0, 46),
  rect(-90, -32, 250, 32),
  rect(128, 32, 170, 112),
  rect(190, 32, 232, 82),
].join("");

// Diagonal light bands, perpendicular to (1,1). t is the x+y threshold.
const band = (a: number, b: number) => `M${a} 0L${b} 0L${b - 900} 900L${a - 900} 900z`;
const LEVELS = [14, 12, 10, 8, 6, 4, 3]; // Bayer densities, light to shadow
const BANDS = [
  { id: "k-b0", d: band(-2000, 360), fill: "var(--lime)", on: 16 },
  ...LEVELS.map((on, i) => ({
    id: `k-b${i + 1}`,
    d: band(360 + i * 62, i === LEVELS.length - 1 ? 2400 : 360 + (i + 1) * 62),
    fill: `url(#bayer-${on})`,
    on,
  })),
];


/** Standalone SVG of the key in light-to-shadow Bayer bands. Written to public/key.svg by scripts/gen-key.mjs. */
export function keySvg(): string {
  const defs = [
    ...LEVELS.map(pattern),
    `<path id="key-shape" d="${KEY}" fill-rule="evenodd"/>`,
    ...BANDS.map((b) => `<clipPath id="${b.id}"><path d="${b.d}"/></clipPath>`),
  ].join("");
  const uses = BANDS.map((b) => `<g clip-path="url(#${b.id})"><use href="#key-shape" fill="${b.fill.replace("var(--lime)", LIME)}"/></g>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600"><defs>${defs}</defs>${uses}</svg>\n`;
}
