# RESEARCH-C: motion and interaction principles, techniques, budget

Scope: numeric motion values and code sketches for the Next.js (App Router, TypeScript, Tailwind, GSAP + ScrollTrigger, Lenis, next/font) rebuild of the Claviq site. Sources were fetched on the day of writing. Each value is tagged:

- **[S]** stated in a source (cited).
- **[P]** measured in our prototypes under `docs/research/proto/`.
- **[R]** our recommendation (a judgement, not a sourced fact; tune on device).

## 1. Sources fetched

1. Emil Kowalski, You Don't Need Animations: https://emilkowal.ski/ui/you-dont-need-animations
2. Emil Kowalski, 7 Practical Animation Tips: https://emilkowal.ski/ui/7-practical-animation-tips
3. animations.dev, The Easing Blueprint: https://animations.dev/learn/animation-theory/the-easing-blueprint
4. Rauno Freiberg, Invisible Details of Interaction Design: https://rauno.me/craft/interaction-design
5. Wikipedia, Twelve basic principles of animation: https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation
6. NN/g, Response Times: The 3 Important Limits: https://www.nngroup.com/articles/response-times-3-important-limits/
7. GSAP ScrollTrigger docs: https://gsap.com/docs/v3/Plugins/ScrollTrigger/
8. GSAP React guide, useGSAP: https://gsap.com/resources/React/
9. GSAP matchMedia: https://gsap.com/docs/v3/GSAP/gsap.matchMedia()/
10. GSAP SplitText: https://gsap.com/docs/v3/Plugins/SplitText/
11. Lenis README and options: https://github.com/darkroomengineering/lenis
12. Chrome, same-document View Transitions: https://developer.chrome.com/docs/web-platform/view-transitions/same-document
13. Next.js, View Transitions guide: https://nextjs.org/docs/app/guides/view-transitions
14. MDN, clip-path: https://developer.mozilla.org/en-US/docs/Web/CSS/clip-path
15. Wikipedia, Ordered dithering: https://en.wikipedia.org/wiki/Ordered_dithering
16. MDN, prefers-reduced-motion: https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion
17. W3C, WCAG 2.3.3 Animation from Interactions (AAA): https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html
18. W3C, WCAG 2.2.2 Pause, Stop, Hide (A): https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html
19. web.dev INP: https://web.dev/articles/inp
20. web.dev CLS: https://web.dev/articles/cls
21. web.dev LCP: https://web.dev/articles/lcp
22. Next.js next/font API: https://nextjs.org/docs/app/api-reference/components/font

## 2. Principles that decide values

**Frequency decides whether to animate (1).** Kowalski: a Raycast-style action used hundreds of times a day should have no animation, and keyboard-initiated actions "should never" be animated. For us: animate the rare, high-intent moments (hero load, CTA click, section entrance). Do not animate nav hover states with anything slower than a colour change, and do not animate keyboard focus.

**Duration (2).** [S] UI animations "should generally stay under 300ms". [S] A 180ms select feels more responsive than a 400ms one. [S] Tooltip example: `0.125s ease-out`, `scale(0.97)` start. [S] Press feedback: `scale(0.97)` on `:active`, 150ms transition (3).

**Easing (2, 3).** [S] Use `ease-out` for things entering or exiting and for user-initiated interactions, because the fast start reads as responsive; the same 300ms dropdown feels slower with `ease-in`. [S] Use `ease-in-out` for elements already on screen that move or morph. [S] Built-in CSS curves are weak; custom curves feel more energetic. Do not use `ease-in` for UI.

**Interruptibility and direct manipulation (4).** Rauno: gestures and transitions should be interruptible (a page flip you must wait out feels broken), and feedback should apply immediately while the animation fires past a threshold. Consequence for the CTA theme change: respond on `pointerdown`/`click` within one frame, never block input, and let a second click retarget instead of queueing.

**Disney principles that map to UI (5).** Slow in and slow out (easing), anticipation (a 150ms press-down before release), staging (one focal change at a time, so the colour flip leads and the text follows), follow through and overlapping action (stagger line reveals), timing (duration communicates weight), appeal. Squash and stretch and exaggeration: skip, they read as playful, not as a revenue consultancy.

**Perceived performance (6).** [S] 0.1 s is the limit for feeling instantaneous; 1.0 s is the limit for uninterrupted flow of thought; 10 s keeps attention. [R] So the first visible response to a click lands inside 100 ms, and the whole transition completes well inside 1.0 s. The live claviq-flax page changes in roughly 1 to 3 seconds (per orchestrator briefing, not re-measured here); ours should be perceptibly faster and finish in about 0.8 s.

## 3. Recommended motion tokens [R unless tagged]

| Token | Value | Use |
|---|---|---|
| `--dur-press` | 150ms | button `:active` scale 0.97 [S] |
| `--dur-hover` | 150ms to 200ms | colour, border, underline |
| `--dur-ui` | 200ms to 300ms | menus, tooltips (<=300 [S]) |
| `--dur-reveal` | 600ms to 800ms | hero line reveals, section entrances (marketing, not repeated UI) |
| `--dur-theme` | 780ms total (360 in + 420 out) | CTA page-wide theme transition (prototype value [P]) |
| `--ease-out` | `cubic-bezier(.22,1,.36,1)` (GSAP `expo.out` is similar; `power3.out` is the safe default) | enter, exit, reveals |
| `--ease-inout` | `cubic-bezier(.65,0,.35,1)` (GSAP `power3.inOut`) | on-screen moves, theme sweep in |
| stagger | 60ms to 80ms per line, 20ms to 30ms per word | lines of a headline (70ms used in proto [P]) |
| translate | 105% of line height inside a mask | line reveal |
| press scale | 0.97 [S] | buttons |
| popover origin scale | start 0.95 to 0.97 [S: 0.97 tooltip] | never from `scale(0)` |
| magnetic pull | 0.25 to 0.35 of cursor offset, radius about 1.5x button size, return 500ms to 700ms `elastic.out(1,0.5)` | primary CTA only, pointer: fine only |
| scroll scrub | `scrub: 0.6` to `1` (1 means one second catch-up [S]) | scrubbed sections only |
| reveal trigger | `start: "top 85%"` | `once: true` for entrances |

Budget rules: at most one large-area motion at a time; at most 2 simultaneous scrubbed scenes in view; nothing moves longer than 5 s without a stop control (WCAG 2.2.2 [S], 18); no looping decorative motion above the fold except what a pause control can stop.

## 4. Techniques

### 4.1 Page-wide theme/colour state change on CTA click (the headline requirement)

Mechanism: state lives in one attribute on `<html>` (`data-theme`), all colours are CSS variables, so the swap is one style recalculation. The transition is a cover that hides the swap, not 40 separate element transitions. Three implementation options:

| Option | Cost | Support | Verdict |
|---|---|---|---|
| A. Canvas 2D ordered-dither sweep (proto 1) | 0.23 ms mean paint per frame at 1440x900, max 2.2 ms [P]; 0.13 ms mean at 390x844 [P]; 1.27 ms mean, max 3 ms at 4x CPU throttle [P] | All browsers | **Recommended**: signature look, cheap, deterministic |
| B. View Transitions API (`document.startViewTransition`) with a `clip-path` circle on `::view-transition-new(root)` | Browser snapshots the page | Same-document in Chrome 111+ (12); React `<ViewTransition>` needs React 19.3 and Chromium 125+ or recent Safari/Firefox (13) | Progressive enhancement for route changes. Feature-detect, fall back to A |
| C. WebGL fragment shader (Bayer in GLSL) | Context creation, shader compile, extra GPU memory; no visual gain at an 8px cell | Wide | Not worth it for a 8px-cell dither; revisit only for per-pixel noise or large animated shader backgrounds |

Why canvas 2D wins: the effect is a low-resolution threshold mask. We render a `ceil(vw/8) x ceil(vh/8)` canvas (180x113 at 1440x900) with `putImageData`, scale it up with CSS `image-rendering: pixelated`, so work is about 20k pixels per frame, with no per-cell `fillRect`.

Dither technique (15): ordered dithering compares each pixel to a tiled threshold map; with an 8x8 Bayer map the result shows the characteristic crosshatch. We add a diagonal gradient (`0.6x + 0.4y`, halved) to the Bayer value so the sweep travels across the page instead of flashing everywhere at once.

Sequence (prototype, `proto/dither-resolve.html`):

1. t=0, click: no input is blocked. Canvas starts painting the destination background colour with threshold `p` going 0 to 1, 360ms, `power3.inOut`-style (`easeIO` cubic in proto). First dithered pixels show on the first frame, inside the 0.1 s instant limit (6).
2. At p=1 the canvas fully covers the viewport. Swap `html[data-theme]` (and any text the CTA changes). Nothing is visible, so no flash.
3. Resolve: threshold sweeps back 1 to 0 over 420ms with `power3.out`, uncovering the new theme. Total 780ms [P] (measured 808 ms wall including rAF granularity).
4. Reduced motion: skip the canvas, swap the attribute immediately (see 4.8).

Sketch (the proto is the reference implementation):

```ts
const BAYER8 = [/* 64 values, normalised (v+.5)/64 */];
function paint(p: number, rgb: number[], reveal: boolean) {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const g = (x / W * .6 + y / H * .4) * .5 + BAYER8[(y & 7) * 8 + (x & 7)] * .5;
    const on = reveal ? g > p : g < p;
    /* write rgba into ImageData */
  }
  ctx.putImageData(img, 0, 0);
}
```

In React: a single client component `ThemeTransition` mounted in the root layout, exposing `useThemeTransition()`; drive the progress with `gsap.to(state, { p: 1, duration: .36, ease: "power3.inOut", onUpdate })` inside `useGSAP`, and call `gsap.ticker`-driven paint, not setState. Resize handler recomputes `W,H`. Respect `devicePixelRatio` by not scaling: the canvas is intentionally low resolution.

Other buttons: same tokens at a smaller scale. [R] Secondary buttons use the 150ms press scale plus a colour wash by `clip-path: circle()` from the pointer position, 400ms `ease-out`; only the primary CTA triggers the page-wide dither, so the big effect stays meaningful (frequency principle, 1).

Prototype evidence: `proto/frames/dither-strip-sheet.png` (progress 0, .25, .5, .75, 1, then reveal .5, .25) and `proto/frames/dither-00.png` to `dither-19.png` (live screenshots, 30 to 35 ms apart).

### 4.2 Line mask reveal / SplitText-style

CSS only version (prototype `proto/line-mask-reveal.html`): each line is an `overflow: hidden` wrapper around an inner span that starts at `translateY(105%)`; `transition: transform 700ms cubic-bezier(.22,1,.36,1)`, delay `calc(var(--i) * 70ms)`. Lines are found by measuring `offsetTop` of word spans after `document.fonts.ready`. Measured: 4 lines at 1440, 5 at 390, split cost 4 ms [P]. Descenders: `padding-bottom: .08em; margin-bottom: -.08em` on the mask so `g`, `y` are not clipped. Keep the original string in `aria-label` and mark the line spans `aria-hidden`.

Production version with GSAP SplitText (10; the onSplit and mask API needs v3.13.0 or later [S]):

```ts
useGSAP(() => {
  SplitText.create(".hero-title", {
    type: "lines", mask: "lines", autoSplit: true, // re-split on resize/font load
    onSplit: (self) =>
      gsap.from(self.lines, { yPercent: 105, duration: .8, ease: "expo.out", stagger: .07 }),
  });
}, { scope: ref });
```

[S] SplitText adds `aria-label` on the split element and `aria-hidden` on pieces, supports `mask`, and `autoSplit` with `onSplit` for re-splitting on resize or font load, and integrates with `useGSAP`/`matchMedia`. Return the tween from `onSplit` so it is reverted and resumed correctly.

### 4.3 clip-path reveals

[S] `clip-path` accepts `inset()`, `circle()`, `ellipse()`, `polygon()`, `path()` (14). Image reveal: `clip-path: inset(0 0 100% 0)` to `inset(0)`, 800ms `expo.out`, with inner image `scale: 1.15` to `1` over 1.2 s [R]. Circle wipe for secondary buttons: animate `circle(0% at var(--x) var(--y))` to `circle(150% at var(--x) var(--y))`. Animating `clip-path` repaints; keep it on one or two elements at a time and avoid it over large video.

### 4.4 Scroll choreography: GSAP ScrollTrigger + Lenis

[S] Lenis (11) defaults: `lerp 0.1`, `duration 1.2` (ignored when `lerp` is set), `smoothWheel: true`, `syncTouch: false`, `respectReducedMotion: true` (smoothing off, programmatic scrolls instant), `anchors` option for anchor links, `autoRaf`. [S] Official GSAP sync recipe: `lenis.on('scroll', ScrollTrigger.update)`, add `lenis.raf(time * 1000)` to `gsap.ticker`, and `gsap.ticker.lagSmoothing(0)`.

```tsx
"use client";
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  useGSAP(() => {
    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true, anchors: true });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(tick); lenis.destroy(); };
  }, []);
  return <>{children}</>;
}
```

Rules [R]: leave `syncTouch` off (native touch scroll is better on phones); use `gsap.matchMedia()` so scroll scenes exist only under `(prefers-reduced-motion: no-preference)` (9); entrances use `once: true` triggers; scrubbed scenes use `scrub: 0.6` to `1` [S: `scrub: 1` is a one-second catch-up]; never nest scrub inside pin more than one level.

Pitfalls with Next App Router and React:
- Any GSAP/Lenis code runs only in `"use client"` components, in `useGSAP` or effects, never at module scope (SSR has no `window`).
- React Strict Mode runs effects twice in development. `useGSAP` reverts everything created in its callback on cleanup via `gsap.context()` (8), so double-invoke is safe. [S] ScrollTriggers and SplitText created inside are reverted too. Anything created in event handlers needs `contextSafe`. Plain `useEffect` without a context leaks triggers.
- Register plugins once: `gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText)` in a client module imported by the layout.
- Soft navigations keep the layout mounted: a single `SmoothScroll` in `app/layout.tsx`, scoped animations per page component, and `ScrollTrigger.refresh()` after route content and fonts settle. Call `lenis.scrollTo(0, { immediate: true })` on pathname change (`stopInertiaOnNavigate` exists for inertia [S]).
- Image or font changes alter layout: refresh triggers after `document.fonts.ready` (also what `autoSplit` does for text).
- Set `invalidateOnRefresh: true` on triggers using function-based values, and fixed `min-height` on sections to avoid CLS.

### 4.5 Route transitions and View Transitions

[S] `document.startViewTransition(cb)` snapshots old state, runs the callback, snapshots new state, and cross-fades via `::view-transition-old/new(root)` (12). The pseudo-element animation duration can be set in CSS like any animation. [S] In Next, React's `<ViewTransition>` works in the App Router and is activated by Transitions, Suspense and `useDeferredValue`, not plain `setState`; browsers without support navigate normally (13). [R] Because this is a one-page-plus-few-routes pitch site, use: named `<ViewTransition>` only if the installed React ships it, `::view-transition-group(root) { animation-duration: 300ms }` with `ease-out`, and always keep the dither (4.1) as the fallback. Do not rely on it for the CTA effect.

```css
@media (prefers-reduced-motion: no-preference) {
  ::view-transition-old(root), ::view-transition-new(root) { animation-duration: 300ms; animation-timing-function: cubic-bezier(.22,1,.36,1); }
}
```

### 4.6 Magnetic button

[R] Only for `(pointer: fine)` and no reduced motion. Use `gsap.quickTo` for x and y (no allocation per mousemove), pull factor 0.3, reset on `pointerleave` with `elastic.out(1, 0.5)` over 600ms. Do not move the hit area farther than the visible button, and do not apply to keyboard focus.

```ts
const xTo = gsap.quickTo(btn, "x", { duration: .4, ease: "power3.out" });
const yTo = gsap.quickTo(btn, "y", { duration: .4, ease: "power3.out" });
btn.addEventListener("pointermove", e => { const r = btn.getBoundingClientRect();
  xTo((e.clientX - (r.left + r.width / 2)) * .3); yTo((e.clientY - (r.top + r.height / 2)) * .3); });
btn.addEventListener("pointerleave", () => { xTo(0); yTo(0); });
```

### 4.7 Fonts with next/font

[S] `next/font` self-hosts files at build time, sends no browser requests to Google, and is designed to avoid layout shift; `display: 'swap'`, `subsets`, `variable`, `preload` (default true) and `adjustFontFallback` are options (22). [R] Load Instrument Sans (variable) and IBM Plex Mono (weights 400 and 500 only) with `display: "swap"`, `variable: "--font-sans"` and `--font-mono`, apply the variable classes on `<html>`. The size-adjusted fallback keeps CLS near zero and keeps SplitText line breaks stable; still call `ScrollTrigger.refresh()` and re-split after `document.fonts.ready`.

### 4.8 Reduced motion and accessibility

- [S] `prefers-reduced-motion` signals a request to remove, reduce or replace motion; scaling or panning large objects can trigger vestibular disorders (16). [S] WCAG 2.3.3 (AAA) says interaction-triggered motion should be disableable, and calls out parallax (17). [S] WCAG 2.2.2 (A): automatically starting motion lasting more than five seconds needs pause/stop/hide (18).
- [R] Strategy: replace, do not just delete. With `reduce`: no dither, no parallax, no magnetic, no scrub, Lenis off (its default `respectReducedMotion: true` [S] does this); the CTA still changes theme with a 150ms colour cross-fade so the state change is visible. Entrances become opacity-only, 200ms.
- Implement with `gsap.matchMedia()` (9) so everything inside reverts if the user toggles the setting while the page is open:

```ts
const mm = gsap.matchMedia();
mm.add({ ok: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" }, (ctx) => {
  if (ctx.conditions!.reduce) { gsap.set(".reveal", { autoAlpha: 1 }); return; }
  /* full choreography */
});
```

- Prototype check: with `reducedMotion: 'reduce'` the line spans compute `transform: none` and are readable immediately [P].
- Keep focus visible (2px lime outline, offset 3px [R]), no motion on focus, content visible without JS (`opacity` start states set by GSAP, not CSS, or gated on a `.js` class), `aria-live` not needed for the theme swap but the CTA must remain a real `<a>` or `<button>`.

### 4.9 Performance budgets

- [S] Core Web Vitals at the 75th percentile: INP good at or under 200 ms, poor above 500 ms (19); CLS good at or under 0.1 (20); LCP good at or under 2.5 s (21).
- [R] Targets for this build: INP under 200 ms measured in lab via Playwright interaction timing on the CTA click; main-thread work per animation frame under 4 ms (dither measured 0.23 ms mean, 2.2 ms max at 1440 [P]); CLS 0 from animations (animate only `transform`, `opacity`, `clip-path`, never layout properties); hero LCP element is text, rendered without waiting for GSAP (no `opacity: 0` on the LCP element before hydration; reveal starts from `translateY` inside a mask but the text is in the HTML).
- JS: GSAP core + ScrollTrigger + SplitText + Lenis are loaded only in client components; dynamic-import the dither module on first CTA hover or idle so it is off the critical path [R].
- Use `will-change: transform` only on elements mid-animation; remove after.
- Do not run Lenis and native `scroll-behavior: smooth` together.

## 5. Prototype results

Files: `proto/dither-resolve.html`, `proto/line-mask-reveal.html`, `proto/run.mjs` (Playwright runner), `proto/sheet.mjs` (contact sheets), `proto/frames/`.

| Measure | Result |
|---|---|
| Console/page errors across both protos (1440, 390, reduced motion) | 0 |
| Dither total wall time | 808 ms for a 780 ms sequence |
| Dither paint per frame, 1440x900 | mean 0.23 ms, max 2.2 ms (51 frames) |
| Dither paint per frame, 390x844 | mean 0.13 ms, max 1.4 ms (51 frames) |
| Dither paint per frame, 1440x900, 4x CPU throttle | mean 1.27 ms, max 3 ms (50 frames) |
| Line split cost | 4 ms; 4 lines at 1440, 5 at 390 |
| Reduced motion | text visible, transform none |

Caveat: headless Chromium, software rendering, `file://`. It proves feasibility and relative cost, not real-device frame pacing. The strip shows the dither as intended: the page dissolves into a diagonal Bayer pattern, the new paper theme sits fully covered at p=1, then resolves around the heading. The line reveal shows lines rising one after another, with no descender clipping.

## 6. Decisions for PLAN.md

1. Primary CTA ("Book an AI Revenue Audit") triggers the 780 ms dither theme transition (360 in, 420 out), first pixels inside 100 ms; clicking again mid-flight retargets.
2. Other buttons: 150 ms press scale 0.97 and a 200 to 400 ms local colour or clip-path wash; no page-wide effect.
3. Hero and section headlines: line mask reveal, 700 to 800 ms, `expo.out`, 70 ms stagger, `once`.
4. One Lenis instance synced to the GSAP ticker; reduced motion disables it.
5. `gsap.matchMedia()` gates all choreography; `useGSAP` for cleanup; Strict Mode safe.
6. View Transitions: optional enhancement only.
7. Verify with Playwright: console errors 0, reduced-motion path, INP under 200 ms on CTA click, CLS under 0.1, Lighthouse on desktop and mobile.
