# Verification report

Everything below ran in the sandbox on Playwright Chromium (headless, software rendering) against `next build` + `next start` on localhost:3100. Nothing was run against a deployed URL; the site is not deployed. Raw output: `docs/verify-results.json`, `docs/contrast-results.json`, `docs/lighthouse-{mobile,desktop}.json` (simulated throttling), `docs/lighthouse-{mobile,desktop}-devtools.json` (applied throttling). Screenshots: `docs/screenshots/`.

Playwright is not a dependency: install it anywhere and set `VERIFY_PW` to its `index.mjs` path (for example `VERIFY_PW=$PWD/node_modules/playwright/index.mjs` after `npm i --no-save playwright`).

Reproduce: `npm run build && npm run verify && npm run verify:browser && npm run lighthouse`. A18 live-card and the A20 arrow need a build with one `url` set: see the header of `scripts/verify-live-card.mjs`.

## Acceptance criteria A1 to A22

| # | Result | Evidence |
|---|---|---|
| A1 | Pass | `npm run lint`, `npm run typecheck`, `npm run build` exit 0 |
| A2 | Pass | 0 console errors, 0 failed requests, 0 responses >= 400 at 1440 and 390; 404 page renders with no errors |
| A3 | Pass | scrollWidth equals innerWidth at 1440, 390 and 320 |
| A4 | Pass | first non-transparent canvas frame 8 ms (1440) and 7 ms (390) after click |
| A5 | Pass | click to canvas hidden 724 ms at 1440 (limit 800), 607 ms at 390 (limit 650) |
| A6 | Pass | wheel at 150 ms resolves in 44 to 55 ms (includes Playwright round trip); `html` and `body` never `overflow:hidden` |
| A7 | Pass | `#prototypes` top equals its scroll margin (88 px at 1440, 68 px at 390); focus on `prototypes-title` |
| A8 | Pass | second click does not queue: transitions completed = 1, total 606 to 667 ms from first click (includes the 80 ms gap) |
| A9 | **Fail (partly)** | Latest run (depth and opening pass), 4x CPU throttle, 44 frames, 6 px cell: mean 1.72 ms (pass, gate 2 ms), median 1.1 ms, max 9.7 ms (gate 6 ms, fail). One frame is over 6 ms (frame 23 of 44 in the latest run); the page-swap frame is reported separately at 6.7 ms. Mean was 1.1 to 2.3 ms in earlier runs, so it is load dependent. Found during this pass: a live SVG key with pattern fills in the hero cut the transition to 13 frames and mean 3 to 4 ms; the key became a pre-rendered asset (an SVG then, a lit PNG now, `npm run gen:key`), which restored the frame count. Headless software rendering, not a real GPU |
| A10 | Pass | Enter on the CTA lands with focus on the heading in 6 to 8 ms, canvas never shown |
| A11 | Pass | reduced motion: canvas never visible, 0 running animations, 0 hidden text (except the intentional "Due" state replaced by "Sent"), CTA lands on the showcase. Defect fixed: below-fold cards and text stayed at opacity 0 until scrolled; they are now fully visible |
| A12 | Pass | all 12 token pairs at least 4.58:1 (lowest: `--mono-paper` on paper). Token pairs only, not every rendered pixel; Lighthouse color-contrast also passes |
| A13 | Pass | H1 in server HTML, minimum opacity 1, hero settled at about 913 ms |
| A14 | **Fail (SEO)** | Mobile: Performance 99, Accessibility 100, Best Practices 100, SEO 60 (latest run). Desktop: 100, 100, 100, 60. SEO 60 is the `is-crawlable` audit: the page sets `noindex` on purpose because it is a private pitch link. Everything else is 95 or above |
| A15 | **Fail (LCP, simulated only)** | CLS 0 on both presets. Mobile LCP 2.11 s with Lighthouse's default simulated throttling in the latest run, over the 1.7 s limit (Performance 99). With `LH_THROTTLING=devtools` (same slow 4G and 4x CPU profile, applied for real) mobile LCP is 1.60 s and equals FCP (Performance 99). Desktop 0.54 s simulated, 0.09 s devtools. The 2.37 s quoted in the investigation section below is from the earlier pass. Cause: see "Mobile LCP investigation" below. The simulated number was not brought under the gate |
| A16 | **Pass** | First-load JS for `/` is 147.6 KB gzip in the latest run (145.8 before the opening pass) (was 195.5, limit 160). GSAP now loads with the dither engine on idle or first hover, Lenis loads after idle on fine pointers only, scroll reveals, header index and progress bar use IntersectionObserver and passive scroll listeners instead of ScrollTrigger |
| A17 | Pass | tab order at 1440: skip link, logo, four index links, email, CTA, four chips, close CTA, footer email. At 390 the header index is hidden. All stops have a 2 px outline (lime, ink on the lime band). Cards are not focusable while they have no url |
| A18 | Pass | four cards in order, no GovTech, `url` and `preview` empty, no `href="#"`, one h1. With a url set on a card (temporary build, reverted) it renders `<a target="_blank" rel="noopener noreferrer">` |
| A19 | Pass | `npm run antislop` ok (31 files) |
| A20 | **Pass** | Card border reaches `rgb(92,102,75)` in 197 ms. Arrow reaches `translate(3px,-3px)` in 312 ms on a live card (`scripts/verify-live-card.mjs`, temporary build with one url set, reverted). Arrow transition shortened from 400 ms to 300 ms |
| A21 | Pass | every section at 1440 and 390, full pages, hover, focus, reduced motion, and a CTA frame strip at 0, 100, 200, 320, 450, 600 and 720 ms. The strip uses CDP screencast frames nearest to each time; actual frame times are printed under each frame |
| A22 | Pass | review of the copy and `lib/prototypes.ts`: no client names, testimonials, metrics or logos; numbers are the 01 to 04 indexes and 2026. The footer places and company name come from the briefs |

## Polish pass (FEAT-003)

Reviewed in screenshots at 1440 and 390 against `docs/research/refs/ref-flax-*`, five rounds. Changes: large Bayer-banded key in the hero (light to shadow, seven density bands) with a lime accent line in the headline; `text-wrap: balance` and `pretty`; tabular numerals on mono labels; `touch-action: manipulation` and a tap highlight; safe-area insets on header and footer; larger section heads with top rules; bigger method numerals and close headline; card hover lift, mock scale and mock parallax (scroll-driven CSS, only where supported, off for reduced motion); static film grain over the hero; animations pause during the dither transition.

Not adopted: the gradient glow on card previews failed `npm run antislop` (no gradients), so it was removed. `clip-path` is still used for the preview and close-band reveals. The page has no GSAP ScrollTrigger pinning: reveals are CSS driven.

Results this run: `npm run verify` pass, `verify:browser` 31 of 32 (only A9 max), Lighthouse mobile 98 / 100 / 100 / 60, desktop 100 / 100 / 100 / 60 (SEO 60 is the intentional noindex). No horizontal overflow at 1440, 390 and 320. Reduced motion check passes. Timings are headless software rendering. Real-device pacing was not tested.

## Review follow-up (2026-12-05 review)

Fixed:

- Reveals for elements already scrolled past. `MotionProvider` now also marks an observed element as in when it is not intersecting but its top is above the viewport (scroll restore, `/#contact` jump). Checked in Chromium: after loading `/#contact` at 1440, 0 reveal elements above the viewport were left without `data-in`.
- Key at 1440. `.hero-mark` now sits at `right: var(--gutter)` with `width: min(42vw, 620px)`. Its box right edge measured 1381 px at 1440 and 1055 px at 1100, equal to the chip rule edge in both, so the tip no longer crosses the content column. At 390 the key still bleeds right on purpose (`scrollWidth` stays 390).
- Secondary hero link. "How we would work" has a resting underline at 60% opacity on all devices; on hover it goes to full opacity and lime.
- One term. The showcase heading is now "Four prototypes." to match the hero, nav and CTA.
- `@gsap/react` removed from `package.json`; no source file imported it.
- The dither engine import failure now logs a warning in development. Production still falls back to instant navigation silently.

Not fixed, with reasons:

- A9 dither max frame (9.4 ms this run, gate 6 ms). Mean 1.69 ms and median 1.1 ms pass, and only 1 of 43 frames is over 6 ms: frame 22, the one where the page content is swapped and scrolled under the cover. Pre-warming the first frame would not help because the slow frame is mid-transition, not the first. Moving the swap off that frame would need a different transition design. Measured with headless software rendering at 4x CPU throttle, so a real GPU should do better, but that is untested.
- A15 mobile LCP under simulated throttling (2.37 s, gate 1.7 s). With the same throttle applied for real (`LH_THROTTLING=devtools`) LCP is 1.58 s and equals FCP, so a user on that profile sees the headline within the gate. Two hero changes were tried and reverted (see below) because the simulated number did not move. Turning the hero into a fully server-rendered block would not remove the shared Next.js chunks that the simulation counts. This gate needs the client's sign-off to be measured with devtools throttling, or stays a recorded failure.

## Mobile LCP investigation (FEAT-004)

What Lighthouse reports for the committed build, mobile preset:

| Run | FCP | LCP | Observed LCP (unthrottled trace) |
| --- | --- | --- | --- |
| Simulated (default, `npm run lighthouse`) | 0.8 to 1.2 s | 2.37 s | 115 ms |
| Devtools (`LH_THROTTLING=devtools npm run lighthouse`) | 1.58 s | 1.58 s | 1.58 s |

Checked and ruled out:

- Render-blocking CSS. One stylesheet, 9.4 KB transfer. Lighthouse puts its cost at about 150 ms, and it delays FCP as much as LCP, so it does not explain the 1.2 s or more between them.
- Fonts. Both families use `display: swap` with size-adjusted fallbacks, and the three woff2 subsets are preloaded in the head. Text paints in the fallback font before the font arrives.
- Hero LCP element. In the trace the LCP element is the hero section or headline text, never the key image (the key image is preloaded and is not the largest element). Two changes were tried and measured, and both were reverted because neither moved simulated LCP: (1) the hero grain changed from an SVG `feTurbulence` data URI to a PNG tile and was turned off on phones; (2) on phones the headline words started 40% visible instead of fully clipped by their masks. With (2) the observed LCP moved to the first paint, but simulated LCP stayed at 2.4 s.

Cause: observed LCP lands on the first paint (115 ms unthrottled). Lighthouse's simulation (Lantern) then estimates LCP by replaying the page's network and CPU graph on slow 4G. The estimate includes every request that started before the observed LCP time, and the Next.js script chunks (about 146 KB gzip) are requested from the head before first paint. On the simulated connection those scripts add about 1.5 s to LCP while FCP does not count them. When the throttle is actually applied, the browser paints the headline before the scripts finish, and LCP equals FCP at 1.58 s.

So the 2.37 s is a modelling result, not something measured in a browser. To pass the simulated gate, the page would need less JS requested before first paint, for example by loading the client components that render the hero later or by making more of the hero a server component. That is a structural change and was not made in this pass. Neither number comes from a real phone.

## Depth and opening pass (FEAT-004 re-verification)

All numbers below come from runs in this pass: `next build`, `npm run verify`, `npm run verify:browser`, `npm run lighthouse` and `LH_THROTTLING=devtools npm run lighthouse`, plus `scripts/opening-strip.mjs` and `scripts/capture-compare.mjs`. Headless software-rendered Chromium on localhost. Nothing is deployed and no real device was tested.

| Measure | Before this pass | Now |
| --- | --- | --- |
| `npm run verify` (lint, typecheck, antislop, contrast) | pass | pass |
| `verify:browser` | 31 of 32 | 34 of 35 (only A9 max fails) |
| Opening settled, 1440 (3 runs) | none (word rise about 913 ms) | 1233 to 1271 ms |
| Opening settled, 390 (3 runs) | none | 1231 to 1265 ms |
| Veil gone | none | 1066 to 1082 ms |
| A13 headline settled | 913 ms | 953 ms |
| First-load JS, gzip | 145.8 KB | 147.6 KB (gate 160, pass) |
| Dither frames, mean, max (4x CPU) | 43, 1.69 ms, 9.4 ms | 44, 1.72 ms, 9.7 ms (swap frame 6.7 ms) |
| Lighthouse mobile, simulated | 98 / 100 / 100 / 60, LCP 2.37 s | 99 / 100 / 100 / 60, LCP 2.11 s (observed 71 ms) |
| Lighthouse mobile, devtools | 99, LCP 1.58 s | 99, LCP 1.60 s, TBT 60 ms |
| Lighthouse desktop, simulated / devtools | 100 / 100 | 100 (LCP 0.54 s) / 100 (LCP 0.09 s) |
| CLS | 0 | 0 on all four runs |

Gates that still fail, and why:

- A9 max frame: 9.7 ms against 6 ms (9.7 to 10.8 ms across runs in this pass). The mean passes. The slowest frame is frame 23 of 44, mid transition. The change in this pass does not touch the dither transition, and the veil does not run during that test, so the small rise from 9.4 ms is run-to-run noise, not a regression I can attribute. Software rendering only.
- A14 SEO 60: the page is `noindex` on purpose (private pitch link).
- A15 simulated mobile LCP 2.11 s against 1.7 s. It improved from 2.37 s but I did not change anything aimed at it, so I treat the move as variance. With throttling applied for real it is 1.60 s, FCP equal to LCP. The cause is the Lantern model counting the Next.js chunks, as described below.

Review follow-up (opening and key):

- Key palette. `public/key.png` and `key-m.png` now use only palette tokens: rule, muted, lime and paper in a four step ramp with Bayer dithering, and the cast shadow is rule dithered on the ink page. No blends and no black. The old seven step blended ramp and near-black shadow are gone. The dither makes the bevel read as lit steps, not a smooth gradient.
- Veil follows the key. The canvas now lives in `.key-stage`, the element that runs `key-in`, so the mask and the key move together.
- Late hydration. The CSS failsafe fades the ink cover at 1900 ms (`HERO.failsafe`). If hydration runs after that, `playVeil` skips the veil instead of painting ink over a visible key. Not tested under a throttled run.
- New automated checks in `verify.mjs`: A11b (reduced motion: no `data-intro="run"`, no `.hero-veil`, no tilt), A23 (veil appears inside `.key-stage`, `data-intro` runs then is `done`, canvas removed), A24 (tilt rotation flips between right and left pointer positions). The first-250 ms Tab, wheel and touch checks below stay manual.
- Removed the unused `keySvg()` generator from `lib/key.ts`.

Interaction during the opening (Playwright, manual script, not part of `verify.mjs`):

- Tab at 250 ms after navigation focuses the skip link (`Skip to prototypes`). The veil has `pointer-events: none`.
- Wheel of 600 px sent at 150, 400, 800 and 2500 ms after navigation: scroll starts and reaches about 600 px within 700 ms every time (Lenis smooths it). No scroll lock on `html` or `body` (overflow `visible` and `clip visible`).
- Touch drag of 400 px dispatched with CDP touch events on a 390 x 844 mobile context at 250 ms and 2500 ms scrolled the page (385 px and 451 px). The first attempt with `Input.synthesizeScrollGesture` did not scroll even after the opening, so that method does not work in this headless setup and was discarded. A synthetic touch is not a finger on a phone.

Key depth: the lit raster is `public/key.png` and `public/key-m.png` (mobile), generated by `npm run gen:key`. Opening frame strips are in `docs/screenshots/1440-opening-strip.jpg` and `390-opening-strip.jpg`. Fresh captures: `after-1440.jpg`, `after-390.jpg`, `flax-1440.jpg`, `flax-390.jpg`, `after-1440-close.jpg`, `flax-1440-close.jpg`, all taken in one run.

Not run: Vercel deploy, any real device or GPU, Lighthouse on flax.

## Fixes made during verification

- Reduced motion left below-fold content hidden until scrolled. Now fully visible with no transitions.
- Footer wordmark `<p aria-label>` was an invalid ARIA use (Lighthouse accessibility 95). Replaced with an `sr-only` text node. Accessibility is now 100.
- CLS 0.00008 from the IBM Plex Mono swap. The font is now preloaded. CLS is 0.
- Dither cell raised from 4 px to 6 px (transition canvas, hero mark and card grain together, so the site keeps one grain) after the 4 px paint cost failed the gate.
- Recall mock on narrow screens was cropped mid row. Rows beyond the third are hidden below 600 px.

## Not run

- Vercel deploy (no account).
- Real GPU or real-device timing. All timings are headless software rendering.
- Frame-by-frame load capture for A13 beyond the in-page sampling.
