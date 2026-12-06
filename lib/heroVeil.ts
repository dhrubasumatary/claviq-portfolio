import { BAYER8 } from "./bayer";
import { DITHER_CELL, HERO } from "./motion";

const CELL = DITHER_CELL; // css px, the grain used by the route transition
const BIT = { x: 0.851, y: 0.746 }; // shaft end (250, 0) rotated 35 degrees about the 584 box centre, as a fraction of the mark box
const INK = 0xff0f1311; // #11130f as ABGR
const LIME = 0xff91ecd0; // #d0ec91 as ABGR

/**
 * Dissolves an ink veil over the key from the bit to the bow, a Bayer dither with a lime frontier.
 * The canvas lives in `stage`, the element that carries the key-in animation, so veil and key move together.
 * If hydration lands after the CSS failsafe has started its fade, that fade is left to finish and the canvas is skipped.
 * Cells outside the key are never drawn. Resolves when the veil is gone.
 */
export function playVeil(box: HTMLElement, stage: HTMLElement, img: HTMLImageElement, onStart: () => void, onDone: () => void): () => void {
  let raf = 0;
  let dead = false;
  const canvas = document.createElement("canvas");

  const run = () => {
    if (dead) return;
    // The CSS failsafe has started fading the veil: let it finish instead of popping it off mid-fade.
    const cssVeil = Number(getComputedStyle(box, "::after").opacity);
    if (cssVeil < 1) return waitForCssVeil();
    const rect = box.getBoundingClientRect();
    const n = Math.max(1, Math.round(rect.width / CELL));
    // Which cells hold key pixels (including its shadow).
    const probe = document.createElement("canvas");
    probe.width = probe.height = n;
    const pctx = probe.getContext("2d", { willReadFrequently: true });
    const ctx = canvas.getContext("2d");
    if (!pctx || !ctx) return onDone();
    pctx.drawImage(img, 0, 0, n, n);
    const alpha = pctx.getImageData(0, 0, n, n).data;
    const idx: number[] = [];
    for (let i = 0; i < n * n; i++) if (alpha[i * 4 + 3] > 40) idx.push(i);
    const dist = new Float32Array(idx.length);
    let maxD = 1;
    for (let k = 0; k < idx.length; k++) {
      const x = idx[k] % n;
      const y = (idx[k] / n) | 0;
      dist[k] = Math.hypot(x + 0.5 - BIT.x * n, y + 0.5 - BIT.y * n);
      if (dist[k] > maxD) maxD = dist[k];
    }
    const thr = new Float32Array(idx.length);
    for (let k = 0; k < idx.length; k++) {
      const x = idx[k] % n;
      const y = (idx[k] / n) | 0;
      thr[k] = 0.35 * BAYER8[(y & 7) * 8 + (x & 7)] + (0.65 * dist[k]) / maxD;
    }
    const eps = (1.5 * 0.65) / maxD; // lime frontier about one cell wide
    canvas.width = canvas.height = n;
    canvas.setAttribute("aria-hidden", "true");
    canvas.className = "hero-veil";
    const data = ctx.createImageData(n, n);
    const px = new Uint32Array(data.data.buffer);
    const paint = (p: number) => {
      const f = p * (1 + eps);
      for (let k = 0; k < idx.length; k++) {
        const t = thr[k];
        px[idx[k]] = t > f ? INK : t > f - eps ? LIME : 0;
      }
      ctx.putImageData(data, 0, 0);
    };
    paint(0);
    stage.appendChild(canvas);
    onStart();
    // Timeline is anchored to first paint so late hydration skips ahead, with a floor so the dissolve is always seen.
    const end = Math.max(HERO.keyStart + HERO.keyDissolve, performance.now() + 450);
    const begin = Math.min(HERO.keyStart, performance.now());
    const tick = () => {
      const p = Math.min(1, Math.max(0, (performance.now() - begin) / (end - begin)));
      paint(p);
      if (p < 1) raf = requestAnimationFrame(tick);
      else {
        canvas.remove();
        onDone();
      }
    };
    raf = requestAnimationFrame(tick);
  };

  const waitForCssVeil = () => {
    // A veil that is display:none or whose animation was cancelled never fades, so give up after the hero timeline.
    const t0 = performance.now();
    const poll = () => {
      if (dead) return;
      if (Number(getComputedStyle(box, "::after").opacity) <= 0.01 || performance.now() - t0 > HERO.failsafe) onDone();
      else raf = requestAnimationFrame(poll);
    };
    poll();
  };

  const ready = () => (img.decode ? img.decode().catch(() => undefined) : Promise.resolve());
  const failed = () => {
    if (!dead) onDone(); // no key image to dissolve: release the veil now
  };
  if (img.complete) {
    if (img.naturalWidth === 0) failed();
    else ready().then(run);
  } else {
    img.addEventListener("load", () => ready().then(run), { once: true });
    img.addEventListener("error", failed, { once: true });
  }

  return () => {
    dead = true;
    cancelAnimationFrame(raf);
    canvas.remove();
  };
}
