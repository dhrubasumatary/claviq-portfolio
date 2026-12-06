// Writes public/key.png, a lit and bevelled raster of the hero key, with no dependencies beyond node built-ins.
// Regenerate: npm run gen:key   (node --experimental-strip-types scripts/gen-key-3d.mjs)
// Method: analytic signed distance of the key outline gives a rounded bevel heightfield; normals from the height
// gradient; light from top-left (Lambert + tight specular + rim on the lower-right edge); soft cast shadow offset
// down-right; tone quantised to a palette-only ramp with 8x8 Bayer dithering on a 2 px cell; 8-bit palette PNG
// with transparency written by hand (zlib + CRC32).
import { writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { KEY_GEOMETRY as G } from "../lib/key.ts";

// Usage: gen-key-3d.mjs [size cell outfile]. Defaults write the desktop asset; `npm run gen:key` also writes public/key-m.png.
const SIZE = Number(process.argv[2] ?? 1240);
const CELL = Number(process.argv[3] ?? 2);
const OUT = process.argv[4] ?? "key.png";
const S = SIZE / 1240;
const K = SIZE / G.viewBox;
const BEVEL = 30 * S; // px, rounded bevel width
const SHADOW = { dx: 30 * S, dy: 38 * S, blur: 34 * S };

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const RULE = hex("#363a30");
const LIME = hex("#d0ec91");
const PAPER = hex("#eaece3");
const INK = hex("#11130f");
const SHADOW_RGB = mix(INK, [0, 0, 0], 0.7);
const RAMP = [
  mix(INK, RULE, 0.55),
  RULE,
  mix(RULE, LIME, 0.3),
  mix(RULE, LIME, 0.62),
  LIME,
  mix(LIME, PAPER, 0.55),
  PAPER,
];

// Signed distance (negative inside) in output pixels.
const a = (G.angleDeg * Math.PI) / 180;
const ca = Math.cos(a), sa = Math.sin(a);
const C = SIZE / 2;
function toLocal(px, py) {
  const x = (px - C) / K, y = (py - C) / K;
  return [x * ca + y * sa, -x * sa + y * ca];
}
const sdCircle = (x, y, c, r) => Math.hypot(x - c.cx, y - c.cy) - r;
function sdRect(x, y, r) {
  const cx = (r.x1 + r.x2) / 2, cy = (r.y1 + r.y2) / 2, hx = (r.x2 - r.x1) / 2, hy = (r.y2 - r.y1) / 2;
  const dx = Math.abs(x - cx) - hx, dy = Math.abs(y - cy) - hy;
  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0);
}
function sdf(px, py) {
  const [x, y] = toLocal(px, py);
  let d = Infinity;
  for (const r of G.rings) d = Math.min(d, sdCircle(x, y, r, r.r));
  for (const r of G.rects) d = Math.min(d, sdRect(x, y, r));
  for (const h of G.holes) d = Math.max(d, -sdCircle(x, y, h, h.r));
  return d * K;
}

// Heightfield with a rounded bevel.
const H = new Float32Array(SIZE * SIZE);
const D = new Float32Array(SIZE * SIZE);
for (let y = 0; y < SIZE; y++)
  for (let x = 0; x < SIZE; x++) {
    const d = sdf(x + 0.5, y + 0.5);
    D[y * SIZE + x] = d;
    const t = Math.min(Math.max(-d / BEVEL, 0), 1);
    H[y * SIZE + x] = d < 0 ? Math.sqrt(1 - (1 - t) * (1 - t)) * BEVEL : 0;
  }

// 8x8 Bayer matrix.
const B2 = [[0, 2], [3, 1]];
const bayer = (n) => (n === 1 ? B2 : (() => {
  const m = bayer(n / 2), s = n / 2, out = Array.from({ length: n }, () => Array(n));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) out[y][x] = 4 * m[y % s][x % s] + B2[Math.floor(y / s)][Math.floor(x / s)];
  return out;
})());
const BAY = bayer(8);
const thr = (x, y) => (BAY[Math.floor(y / CELL) % 8][Math.floor(x / CELL) % 8] + 0.5) / 64;

const L = (() => { const v = [-0.55, -0.62, 0.56]; const n = Math.hypot(...v); return v.map((c) => c / n); })();
const Hv = (() => { const v = [L[0], L[1], L[2] + 1]; const n = Math.hypot(...v); return v.map((c) => c / n); })();
const smooth = (e0, e1, x) => { const t = Math.min(Math.max((x - e0) / (e1 - e0), 0), 1); return t * t * (3 - 2 * t); };

// Palette: index 0 transparent, 1 shadow, then the ramp.
const PAL = [[0, 0, 0], SHADOW_RGB, ...RAMP];
const px = new Uint8Array(SIZE * SIZE);
for (let y = 0; y < SIZE; y++)
  for (let x = 0; x < SIZE; x++) {
    const i = y * SIZE + x, d = D[i];
    const th = thr(x, y);
    if (d >= 0.5) {
      // Cast shadow from the outline shifted down-right.
      const sd = sdf(x - SHADOW.dx + 0.5, y - SHADOW.dy + 0.5);
      const s = 0.92 * (1 - smooth(-SHADOW.blur * 0.4, SHADOW.blur, sd));
      px[i] = s > th ? 1 : 0;
      continue;
    }
    const gx = (H[y * SIZE + Math.min(x + 1, SIZE - 1)] - H[y * SIZE + Math.max(x - 1, 0)]) / 2;
    const gy = (H[Math.min(y + 1, SIZE - 1) * SIZE + x] - H[Math.max(y - 1, 0) * SIZE + x]) / 2;
    const nl = Math.hypot(gx, gy, 1);
    const n = [-gx / nl, -gy / nl, 1 / nl];
    const diff = Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]);
    const spec = Math.pow(Math.max(0, n[0] * Hv[0] + n[1] * Hv[1] + n[2] * Hv[2]), 38);
    const edge = 1 - smooth(0, BEVEL, -d); // 1 at the outline
    const rim = Math.max(0, n[0] * 0.7 + n[1] * 0.7) * edge * 0.55;
    // Slight brushed falloff across the key so the flat face is not one tone.
    const sweep = 0.06 * Math.sin((x * 0.7 + y * 0.7) / (90 * S));
    let tone = 0.16 + 0.62 * diff + 0.62 * spec + rim + sweep;
    tone = Math.min(Math.max(tone, 0), 1) * (RAMP.length - 1);
    const lo = Math.floor(tone);
    const lvl = Math.min(lo + (tone - lo > th ? 1 : 0), RAMP.length - 1);
    px[i] = 2 + lvl;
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
