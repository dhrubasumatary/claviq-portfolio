# Verification report

Everything below ran in the sandbox on Playwright Chromium (headless, software rendering) against `next build` + `next start` on localhost:3100. Nothing was run against a deployed URL; the site is not deployed. Raw output: `docs/verify-results.json`, `docs/contrast-results.json`, `docs/lighthouse-{mobile,desktop}.json`. Screenshots: `docs/screenshots/`.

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
| A9 | **Fail (partly)** | At the 6 px fallback cell, 4x CPU throttle, 42 frames: mean 1.1 to 2.3 ms across five runs (this run 2.27, median 1.8), max 8 to 12 ms. The max is the frame next to the page swap (one frame over 6 ms each run). At 4 px the mean was 1.6 to 2.2 ms and the max 8.6 to 10 ms, so the 6 px fallback in `lib/motion.ts` was applied, as the plan says. The mean gate is met only in some runs and the max gate in none. The timing includes GSAP tick overhead and software rendering, and varies with machine load. 8 px, the next fallback, was not applied |
| A10 | Pass | Enter on the CTA lands with focus on the heading in 6 to 8 ms, canvas never shown |
| A11 | Pass | reduced motion: canvas never visible, 0 running animations, 0 hidden text (except the intentional "Due" state replaced by "Sent"), CTA lands on the showcase. Defect fixed: below-fold cards and text stayed at opacity 0 until scrolled; they are now fully visible |
| A12 | Pass | all 12 token pairs at least 4.58:1 (lowest: `--mono-paper` on paper). Token pairs only, not every rendered pixel; Lighthouse color-contrast also passes |
| A13 | Pass | H1 in server HTML, minimum opacity 1, hero settled at about 913 ms |
| A14 | **Fail (SEO)** | Mobile: Performance 99, Accessibility 100, Best Practices 100, SEO 60. Desktop: 100, 100, 100, 60. SEO 60 is the `is-crawlable` audit: the page sets `noindex` on purpose because it is a private pitch link. Everything else is 95 or above |
| A15 | **Fail (LCP)** | CLS 0 on both presets (fixed, see below). Mobile LCP is 2.1 to 2.3 s in Lighthouse's simulated throttling, over the 1.7 s limit. The observed unthrottled LCP in the same run is 66 ms and desktop LCP is 0.55 to 0.6 s. Not resolved: an attempt to inline CSS made mobile LCP worse (2.7 s) and was reverted |
| A16 | **Fail** | First-load JS for `/` is 195.5 KB gzip (limit 160), excluding the `noModule` polyfill chunk that modern browsers do not fetch. React DOM 72 KB plus the Next client about 67 KB is about 139 KB before any site code. The animation chunk with GSAP and ScrollTrigger is 49 KB (limit 55, pass) and Lenis is 11 KB. The budget was not reachable without lazy-loading the motion layer, which was not done |
| A17 | Pass | tab order at 1440: skip link, logo, four index links, email, CTA, four chips, close CTA, footer email. At 390 the header index is hidden. All stops have a 2 px outline (lime, ink on the lime band). Cards are not focusable while they have no url |
| A18 | Pass | four cards in order, no GovTech, `url` and `preview` empty, no `href="#"`, one h1. With a url set on a card (temporary build, reverted) it renders `<a target="_blank" rel="noopener noreferrer">` |
| A19 | Pass | `npm run antislop` ok (31 files) |
| A20 | **Fail (marginal)** | Card border reaches `rgb(92,102,75)` in 197 ms (pass). The arrow reaches `translate(3px,-3px)` in 413 ms on a live card, over the 400 ms limit. The CSS transition is itself 400 ms, so polling and the pointer round trip push the measurement past it. The gate in `scripts/verify-live-card.mjs` is back to 400 ms and the script now exits FAIL. The 413 ms figure is from the earlier run and is not in `docs/verify-results.json` |
| A21 | Pass | every section at 1440 and 390, full pages, hover, focus, reduced motion, and a CTA frame strip at 0, 100, 200, 320, 450, 600 and 720 ms. The strip uses CDP screencast frames nearest to each time; actual frame times are printed under each frame |
| A22 | Pass | review of the copy and `lib/prototypes.ts`: no client names, testimonials, metrics or logos; numbers are the 01 to 04 indexes and 2026. The footer places and company name come from the briefs |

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
