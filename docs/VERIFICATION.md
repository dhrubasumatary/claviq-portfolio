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
| A9 | **Fail (partly)** | Latest run, 4x CPU throttle, 43 frames, 6 px cell: mean 1.69 ms (pass, gate 2 ms), median 1.1 ms, max 9.4 ms (gate 6 ms, fail). The max is the frame beside the page swap (one frame over 6 ms). Mean was 1.1 to 2.3 ms in earlier runs, so it is load dependent. Found during this pass: a live SVG key with pattern fills in the hero cut the transition to 13 frames and mean 3 to 4 ms; the key is now a pre-rendered `public/key.svg` (`scripts/gen-key.mjs`), which restored 43 frames. Headless software rendering, not a real GPU |
| A10 | Pass | Enter on the CTA lands with focus on the heading in 6 to 8 ms, canvas never shown |
| A11 | Pass | reduced motion: canvas never visible, 0 running animations, 0 hidden text (except the intentional "Due" state replaced by "Sent"), CTA lands on the showcase. Defect fixed: below-fold cards and text stayed at opacity 0 until scrolled; they are now fully visible |
| A12 | Pass | all 12 token pairs at least 4.58:1 (lowest: `--mono-paper` on paper). Token pairs only, not every rendered pixel; Lighthouse color-contrast also passes |
| A13 | Pass | H1 in server HTML, minimum opacity 1, hero settled at about 913 ms |
| A14 | **Fail (SEO)** | Mobile: Performance 99, Accessibility 100, Best Practices 100, SEO 60. Desktop: 100, 100, 100, 60. SEO 60 is the `is-crawlable` audit: the page sets `noindex` on purpose because it is a private pitch link. Everything else is 95 or above |
| A15 | **Fail (LCP, simulated only)** | CLS 0 on both presets. Mobile LCP 2.37 s with Lighthouse's default simulated throttling, over the 1.7 s limit (Performance 98). With `LH_THROTTLING=devtools` (same slow 4G and 4x CPU profile, applied for real) mobile LCP is 1.58 s and equals FCP (Performance 99). Desktop 0.52 s simulated, 0.09 s devtools. Cause: see "Mobile LCP investigation" below. The simulated number was not brought under the gate |
| A16 | **Pass** | First-load JS for `/` is 145.8 KB gzip (was 195.5, limit 160). GSAP now loads with the dither engine on idle or first hover, Lenis loads after idle on fine pointers only, scroll reveals, header index and progress bar use IntersectionObserver and passive scroll listeners instead of ScrollTrigger |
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
- Hero LCP element. In the trace the LCP element is the hero section or headline text, never the key image (`/key.svg` is preloaded and is not the largest element). Two changes were tried and measured, and both were reverted because neither moved simulated LCP: (1) the hero grain changed from an SVG `feTurbulence` data URI to a PNG tile and was turned off on phones; (2) on phones the headline words started 40% visible instead of fully clipped by their masks. With (2) the observed LCP moved to the first paint, but simulated LCP stayed at 2.4 s.

Cause: observed LCP lands on the first paint (115 ms unthrottled). Lighthouse's simulation (Lantern) then estimates LCP by replaying the page's network and CPU graph on slow 4G. The estimate includes every request that started before the observed LCP time, and the Next.js script chunks (about 146 KB gzip) are requested from the head before first paint. On the simulated connection those scripts add about 1.5 s to LCP while FCP does not count them. When the throttle is actually applied, the browser paints the headline before the scripts finish, and LCP equals FCP at 1.58 s.

So the 2.37 s is a modelling result, not something measured in a browser. To pass the simulated gate, the page would need less JS requested before first paint, for example by loading the client components that render the hero later or by making more of the hero a server component. That is a structural change and was not made in this pass. Neither number comes from a real phone.

## Opening sequence (FEAT-003)

Measured with `scripts/opening-strip.mjs` against `next start` (headless Chromium, software rendering, no throttling), three runs each. Time is from navigation start to the last hero animation finished and the dither veil removed.

| Viewport | Settled | Veil gone |
| --- | --- | --- |
| 1440 | 1241 to 1257 ms | about 1075 ms |
| 390 | 1230 to 1248 ms | about 1080 ms |

Frame strips: `docs/screenshots/1440-opening-strip.jpg`, `docs/screenshots/390-opening-strip.jpg`. First-load JS is 147.6 KB gzip. A13 settles at 953 ms. A9 still fails on max frame (9.7 ms, same as the baseline 9.4 ms; mean 1.79 ms against 1.69 ms, the veil does not run during that test). The grain was raised to .06 on the existing feTurbulence tile and no Lighthouse run was repeated in this pass.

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
