import { DITHER_CELL } from "./motion";

// 8x8 Bayer matrix, normalised to 0..1.
export const BAYER8 = (() => {
  let m = [[0]];
  while (m.length < 8) {
    const n = m.length;
    const next: number[][] = Array.from({ length: n * 2 }, () => new Array<number>(n * 2).fill(0));
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const v = m[y][x] * 4;
        next[y][x] = v;
        next[y][x + n] = v + 2;
        next[y + n][x] = v + 3;
        next[y + n][x + n] = v + 1;
      }
    }
    m = next;
  }
  const out = new Float32Array(64);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) out[y * 8 + x] = (m[y][x] + 0.5) / 64;
  return out;
})();

const LIME_SHIFT = 0.12;

export type Rgb = readonly [number, number, number];

const pack = (c: Rgb) => ((255 << 24) | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0;

export interface Dither {
  resize(): void;
  setOrigin(x: number, y: number): void;
  paint(p: number, mode: "cover" | "reveal", color: Rgb, sprinkle: Rgb): void;
  clear(): void;
}

export function createDither(canvas: HTMLCanvasElement): Dither | null {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  let w = 0;
  let h = 0;
  let img: ImageData;
  let px: Uint32Array;
  let base = new Float32Array(0);
  let spr = new Uint8Array(0);
  let ox = 0;
  let oy = 0;

  function build() {
    const maxDist = Math.max(
      Math.hypot(ox, oy),
      Math.hypot(w - ox, oy),
      Math.hypot(ox, h - oy),
      Math.hypot(w - ox, h - oy),
    );
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        base[i] = 0.5 * BAYER8[(y & 7) * 8 + (x & 7)] + (0.5 * Math.hypot(x - ox, y - oy)) / maxDist;
      }
    }
  }

  function resize() {
    w = Math.ceil(window.innerWidth / DITHER_CELL);
    h = Math.ceil(window.innerHeight / DITHER_CELL);
    canvas.width = w;
    canvas.height = h;
    img = ctx!.createImageData(w, h);
    px = new Uint32Array(img.data.buffer);
    base = new Float32Array(w * h);
    spr = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) spr[y * w + x] = ((x * 73856093) ^ (y * 19349663)) % 24 === 0 ? 1 : 0;
    build();
  }

  resize();

  return {
    resize,
    setOrigin(x, y) {
      ox = x / DITHER_CELL;
      oy = y / DITHER_CELL;
      build();
    },
    paint(p, mode, color, sprinkle) {
      const a = pack(color);
      const b = pack(sprinkle);
      const n = w * h;
      if (mode === "cover") {
        for (let i = 0; i < n; i++) {
          const g = base[i];
          px[i] = g < p ? (spr[i] && g + LIME_SHIFT < p ? b : a) : 0;
        }
      } else {
        const q = 1 - p;
        for (let i = 0; i < n; i++) {
          const g = base[i];
          px[i] = g >= q ? a : 0; // lime sprinkle shows on the cover only
        }
      }
      ctx.putImageData(img, 0, 0);
    },
    clear() {
      ctx.clearRect(0, 0, w, h);
    },
  };
}
