// Writes public/key.png (and key-m.png), a printed-looking ordered-dither key, with no dependencies beyond node built-ins.
// Regenerate: npm run gen:key
// Method: a milled key (rounded bow plate with the Claviq mark engraved, eyelet, shaft, collar, two-tooth bit) is lit as
// a solid heightfield (bevel from the signed distance, engraved grooves, light from the top left, no specular, no soft
// shadow). Tone is reduced with a 4x4 Bayer matrix on a visible grid of GRID x GRID cells, each drawn as SCALE x SCALE
// pixels. Only lime #d0ec91 (lit), rule #363a30 (shadow side) and transparent exist in the file.
import { writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { KEY_GEOMETRY as G, MARK } from "../lib/key.ts";

// Usage: gen-key-3d.mjs [grid scale outfile]. Defaults write the desktop asset (125 cells x 8 px = 1000 px, shown at 500 px).
const GRID = Number(process.argv[2] ?? 125);
const SCALE = Number(process.argv[3] ?? 8);
const OUT = process.argv[4] ?? "key.png";
const SIZE = GRID * SCALE;

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const RULE = hex("#363a30");
const LIME = hex("#d0ec91");

const a = (G.angleDeg * Math.PI) / 180;
const ca = Math.cos(a), sa = Math.sin(a);
const U = G.viewBox / GRID; // local units per cell
function toLocal(cx, cy) {
  const x = (cx / GRID - 0.5) * G.viewBox, y = (cy / GRID - 0.5) * G.viewBox;
  return [x * ca + y * sa, -x * sa + y * ca];
}

const sdBox = (x, y, cx, cy, hx, hy, r) => {
  const dx = Math.abs(x - cx) - (hx - r), dy = Math.abs(y - cy) - (hy - r);
  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
};
function sdf(x, y) {
  let d = sdBox(x, y, G.plate.cx, G.plate.cy, G.plate.half, G.plate.half, G.plate.radius);
  for (const r of G.rects) d = Math.min(d, sdBox(x, y, (r.x1 + r.x2) / 2, (r.y1 + r.y2) / 2, (r.x2 - r.x1) / 2, (r.y2 - r.y1) / 2, 0));
  return Math.max(d, -(Math.hypot(x - G.eyelet.cx, y - G.eyelet.cy) - G.eyelet.r));
}
// Distance to the cut mark, in local units (negative inside the cut). The mark is counter-rotated so it stands upright
// on screen like the header logo, and each stroke is a square-ended box (butt caps at the ends, square joins at the
// corners), matching the SVG path exactly instead of rounding the ends into blobs.
const MARK_SEGS = MARK.polylines.flatMap((pl) =>
  pl.slice(0, -1).map((p, i) => {
    const q = pl[i + 1], h = MARK.stroke / 2 / MARK.scale;
    const ext0 = i > 0 ? h : 0, ext1 = i < pl.length - 2 ? h : 0;
    const vertical = p[0] === q[0];
    const lo = Math.min(vertical ? p[1] : p[0], vertical ? q[1] : q[0]), hi = Math.max(vertical ? p[1] : p[0], vertical ? q[1] : q[0]);
    // Extend toward interior joins only.
    const loExt = (vertical ? p[1] : p[0]) === lo ? ext0 : ext1, hiExt = (vertical ? p[1] : p[0]) === hi ? ext0 : ext1;
    const a0 = lo - loExt, a1 = hi + hiExt;
    return vertical ? { x1: p[0] - h, x2: p[0] + h, y1: a0, y2: a1 } : { x1: a0, x2: a1, y1: p[1] - h, y2: p[1] + h };
  }),
);
function sdMark(x, y) {
  const dx = x - G.plate.cx, dy = y - G.plate.cy;
  const sx = (dx * ca - dy * sa) / MARK.scale + 16, sy = (dx * sa + dy * ca) / MARK.scale + 16; // screen-upright mark units
  let d = Infinity;
  for (const r of MARK_SEGS) d = Math.min(d, sdBox(sx, sy, (r.x1 + r.x2) / 2, (r.y1 + r.y2) / 2, (r.x2 - r.x1) / 2, (r.y2 - r.y1) / 2, 0));
  return d * MARK.scale;
}
const BEV = 30, DEPTH = 22;
const smooth = (e0, e1, x) => { const t = Math.min(Math.max((x - e0) / (e1 - e0), 0), 1); return t * t * (3 - 2 * t); };
function height(x, y) {
  const d = sdf(x, y);
  if (d >= 0) return 0;
  const t = Math.min(-d / BEV, 1);
  let h = Math.sqrt(1 - (1 - t) * (1 - t)) * BEV;
  if (x < G.plate.cx + G.plate.half + 4) h -= DEPTH * (1 - smooth(-2, 3, sdMark(x, y)));
  return h;
}

const BAY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const thr = (x, y) => (BAY[y & 3][x & 3] + 0.5) / 16;
const L = (() => { const v = [-0.55, -0.62, 0.56]; const n = Math.hypot(...v); return v.map((c) => c / n); })();

// Palette: 0 transparent, 1 rule, 2 lime. One index per cell.
const cells = new Uint8Array(GRID * GRID);
const E = U * 0.9;
for (let y = 0; y < GRID; y++)
  for (let x = 0; x < GRID; x++) {
    const [lx, ly] = toLocal(x + 0.5, y + 0.5);
    if (sdf(lx, ly) >= 0) continue;
    // Light is defined in screen space, so rotate the surface gradient back to the screen.
    const gxl = (height(lx + E, ly) - height(lx - E, ly)) / (2 * E);
    const gyl = (height(lx, ly + E) - height(lx, ly - E)) / (2 * E);
    const gx = gxl * ca - gyl * sa, gy = gxl * sa + gyl * ca;
    const nl = Math.hypot(gx, gy, 1);
    const diff = Math.max(0, (-gx * L[0] - gy * L[1] + L[2]) / nl);
    const floor = lx < G.plate.cx + G.plate.half + 4 ? 1 - 0.97 * (1 - smooth(-2, 2, sdMark(lx, ly))) : 1; // engraved floor sits in shadow
    if (lx < G.plate.cx + G.plate.half + 4 && sdMark(lx, ly) < -1) continue; // the mark is cut clean through the bow
    const fall = 1.0 - 0.7 * ((x + y) / (2 * GRID)); // dense at the lit top left, sparser toward the bit
    const tone = Math.min(1, Math.pow(diff / L[2], 1.6) * 0.9 * fall) * floor;
    const th = thr(x, y);
    cells[y * GRID + x] = tone > th ? 2 : tone + 0.45 > th ? 1 : 0;
  }
const PAL = [[0, 0, 0], RULE, LIME];
const px = new Uint8Array(SIZE * SIZE);
for (let y = 0; y < SIZE; y++) {
  const cy = Math.floor(y / SCALE);
  for (let x = 0; x < SIZE; x++) px[y * SIZE + x] = cells[cy * GRID + Math.floor(x / SCALE)];
}

// PNG writer.
const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function chunk(type, data) {
  const t = Buffer.from(type, "ascii");
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  t.copy(out, 4);
  Buffer.from(data).copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([t, Buffer.from(data)])), 8 + data.length);
  return out;
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(SIZE, 0); ihdr.writeUInt32BE(SIZE, 4);
ihdr[8] = 8; ihdr[9] = 3; // 8-bit, palette
// Filter each row with whichever of None/Sub/Up gives the smallest sum of absolute values.
const raw = Buffer.alloc((SIZE + 1) * SIZE);
for (let y = 0; y < SIZE; y++) {
  const row = px.subarray(y * SIZE, (y + 1) * SIZE);
  const up = y ? px.subarray((y - 1) * SIZE, y * SIZE) : new Uint8Array(SIZE);
  const cands = [
    [0, (x) => row[x]],
    [1, (x) => (row[x] - (x ? row[x - 1] : 0)) & 255],
    [2, (x) => (row[x] - up[x]) & 255],
  ];
  let best = null, bestSum = Infinity;
  for (const [f, fn] of cands) {
    let s = 0;
    for (let x = 0; x < SIZE; x++) { const v = fn(x); s += v < 128 ? v : 256 - v; }
    if (s < bestSum) { bestSum = s; best = [f, fn]; }
  }
  raw[y * (SIZE + 1)] = best[0];
  for (let x = 0; x < SIZE; x++) raw[y * (SIZE + 1) + 1 + x] = best[1](x);
}
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk("IHDR", ihdr),
  chunk("PLTE", Buffer.from(PAL.flat())),
  chunk("tRNS", Buffer.from([0])),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]);
writeFileSync(new URL(`../public/${OUT}`, import.meta.url), png);
console.log(`wrote public/${OUT} ${(png.length / 1024).toFixed(1)} KB`);
