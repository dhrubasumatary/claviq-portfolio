# Verification report

Everything below ran in the sandbox on Playwright Chromium (headless, software rendering) against `next build` + `next start` on localhost:3100. Nothing was run against a deployed URL; the site is not deployed. Raw output: `docs/verify-results.json`, `docs/contrast-results.json`, `docs/lighthouse-{mobile,desktop}.json` (simulated throttling), `docs/lighthouse-{mobile,desktop}-devtools.json` (applied throttling). Screenshots: `docs/screenshots/`.

Playwright is not a dependency: install it anywhere and set `VERIFY_PW` to its `index.mjs` path (for example `VERIFY_PW=$PWD/node_modules/playwright/index.mjs` after `npm i --no-save playwright`).

Reproduce: `npm run build && npm run verify && npm run verify:browser && npm run lighthouse`. A18 live-card and the A20 arrow need a build with one `url` set: see the header of `scripts/verify-live-card.mjs`.

## Acceptance criteria A1 to A22

The numbers that change from run to run (A9 timings, A16 size) are not written into these rows. They are generated from `docs/verify-results.json` into the blocks marked `gen:` in this file by `npm run gen:docs`.

| # | Result | Evidence |
|---|---|---|
| A1 | Pass | `npm run lint`, `npm run typecheck`, `npm run build` exit 0 |
| A2 | Pass | 0 console errors, 0 failed requests, 0 responses >= 400 at 1440 and 390; 404 page renders with no errors |
| A3 | Pass | scrollWidth equals innerWidth at 1440, 390 and 320 |
| A4 | Pass | first non-transparent canvas frame 30 ms (1440) and 24 ms (390) after click |
| A5 | Pass | click to canvas hidden 742 ms at 1440 (limit 800), 641 ms at 390 (limit 650) |
| A6 | Pass | wheel at 150 ms resolves in 44 to 55 ms (includes Playwright round trip); `html` and `body` never `overflow:hidden` |
| A7 | Pass | `#prototypes` top equals its scroll margin (88 px at 1440, 68 px at 390); focus on `prototypes-title` |
| A8 | Pass | second click does not queue: transitions completed = 1, total 606 to 667 ms from first click (includes the 80 ms gap) |
| A9 | See the recorded run below | Gate: 43 paint frames at 4x CPU throttle and a 6 px cell, mean at most 2 ms, max at most 6 ms. The measured values are in the generated block "Recorded run". The check is noisy: it fails intermittently on the unchanged base build in headless software rendering, so treat a single run as a sample. The reveal no longer paints the lime sprinkle. The gate covers paint frames only: the swap frame also runs scroll, history and focus work and is reported apart as `swap_frame_ms`. Not measured on a real GPU |
| A10 | Pass | Enter on the CTA lands with focus on the heading in 6 to 8 ms, canvas never shown |
| A11 | Pass | reduced motion: canvas never visible, 0 running animations, 0 hidden text (except the intentional "Due" state replaced by "Sent"), CTA lands on the showcase. Defect fixed: below-fold cards and text stayed at opacity 0 until scrolled; they are now fully visible |
| A12 | Pass | all 12 token pairs at least 4.58:1 (lowest: `--mono-paper` on paper). Token pairs only, not every rendered pixel; Lighthouse color-contrast also passes |
| A13 | Pass | H1 in server HTML, minimum opacity 1, hero settled at about 977 ms |
| A14 | **Fail (SEO)** | Mobile: Performance 99, Accessibility 100, Best Practices 100, SEO 60 (latest run). Desktop: 100, 100, 100, 60. SEO 60 is the `is-crawlable` audit: the page sets `noindex` on purpose because it is a private pitch link. Everything else is 95 or above |
| A15 | **Fail (LCP, simulated only)** | CLS 0 on both presets. Mobile LCP 2.11 s with Lighthouse's default simulated throttling in the latest run, over the 1.7 s limit (Performance 99). With `LH_THROTTLING=devtools` (same slow 4G and 4x CPU profile, applied for real) mobile LCP is 1.60 s and equals FCP (Performance 99). Desktop 0.54 s simulated, 0.09 s devtools. The 2.37 s quoted in the investigation section below is from the earlier pass. Cause: see "Mobile LCP investigation" below. The simulated number was not brought under the gate |
| A16 | **Pass** | First-load JS for `/` is under the 160 KB gzip limit (the measured size is in the generated block "Recorded run"; it was 195.5 KB before the split). GSAP now loads with the dither engine on idle or first hover, Lenis loads after idle on fine pointers only, scroll reveals, header index and progress bar use IntersectionObserver and passive scroll listeners instead of ScrollTrigger |
| A17 | Pass | tab order at 1440: skip link, logo, four index links, email, CTA, four chips, close CTA, footer email. At 390 the header index is hidden. All stops have a 2 px outline (lime, ink on the lime band). Cards are not focusable while they have no url |
| A18 | Pass | four cards in order, no GovTech, `url` and `preview` empty, no `href="#"`, one h1. With a url set on a card (temporary build, reverted) it renders `<a target="_blank" rel="noopener noreferrer">` |
| A19 | Pass | `npm run antislop` ok (31 files) |
| A20 | **Pass** | Card border reaches `rgb(92,102,75)` in 197 ms. Arrow reaches `translate(3px,-3px)` in 312 ms on a live card (`scripts/verify-live-card.mjs`, temporary build with one url set, reverted). Arrow transition shortened from 400 ms to 300 ms |
| A21 | Pass | every section at 1440 and 390, full pages, hover, focus, reduced motion, and a CTA frame strip at 0, 100, 200, 320, 450, 600 and 720 ms. The strip uses CDP screencast frames nearest to each time; actual frame times are printed under each frame |
| A22 | Pass | review of the copy and `lib/prototypes.ts`: no client names, testimonials, metrics or logos; numbers are the 01 to 04 indexes and 2026. The footer places and company name come from the briefs |

### Recorded run

Generated from `docs/verify-results.json`.

<!-- gen:headline -->
- First-load JS for `/`: 151.7 KB gzip in 7 chunks (gate 160 KB).
- A9 dither paint cost: 43 frames, mean 2.25 ms (gate 2), max 6.3 ms (gate 6), 1 over 6 ms. Fail.
<!-- /gen:headline -->

### All browser checks in the recorded run

The check ids come from `scripts/verify.mjs`. The demo checks that were numbered A22 in the script are now A31, so they no longer share a number with the copy review above. A25 to A31 have no row in the criteria table because they were added after it.

<!-- gen:browser-checks -->
| Check | Result | Detail |
| --- | --- | --- |
| A2 console and requests at 1440 | Pass | `0 console errors, 0 failed requests, 0 http>=400` |
| A18 one h1 and no href="#" at 1440 | Pass | `{"h1s":1,"badHref":0}` |
| A2 console and requests at 390 | Pass | `0 console errors, 0 failed requests, 0 http>=400` |
| A18 one h1 and no href="#" at 390 | Pass | `{"h1s":1,"badHref":0}` |
| A2 404 page renders and has no errors besides the 404 resource | Pass | `{"status":404,"probs":[]}` |
| A3 no horizontal scroll at 1440 | Pass | `{"sw":1440,"iw":1440}` |
| A3 no horizontal scroll at 390 | Pass | `{"sw":390,"iw":390}` |
| A3 no horizontal scroll at 320 | Pass | `{"sw":320,"iw":320}` |
| A13 H1 in server HTML, opacity never below 1, settled by 1000 ms | Pass | `{"inHtml":true,"minOpacity":1,"settledAt":976.5999999996275}` |
| A4 first transition paint within 100 ms at 1440 | Pass | `first non-transparent canvas frame 26 ms after click` |
| A5 transition total <= 800 ms at 1440 | Pass | `click to canvas hidden 742 ms` |
| A6 html never overflow:hidden at 1440 | Pass | `never seen` |
| A7 destination reached with focus on heading at 1440 | Pass | `{"top":88,"margin":88,"focus":"prototypes-title","ok":true,"scrollY":737}` |
| A6 wheel at 150 ms changes scroll or skips within 100 ms at 1440 | Pass | `response 58 ms after wheel dispatch (includes Playwright round trip)` |
| A8 second click does not queue at 1440 | Pass | `{"completed":"1","totalMsFromFirstClick":688,"note":"total includes the 80 ms click gap and Playwright roun...` |
| A10 keyboard Enter lands with focus in <= 200 ms, no canvas at 1440 | Pass | `{"ms":5.299999998882413,"shown":false}` |
| A11 reduced motion at 1440 | Pass | `{"canvasEver":false,"anims":0,"hidden":0,"y":737,"focus":"prototypes-title","top":88}` |
| A11b reduced motion: no opening veil, no intro state, key does not tilt | Pass | `{"intro":null,"veil":0,"tilt":"matrix(1, 0, 0, 1, 0, 0)"}` |
| A23 opening veil appears inside the key stage, runs, and is removed | Pass | `{"seen":true,"run":true,"inStage":true,"intro":"done","left":0}` |
| A24 pointer tilt follows the pointer (rotation flips between right and left) | Pass | `{"on":"matrix(0.99644, 0.0843039, -0.0843039, 0.99644, 8.06, 3.112)","back":"matrix(0.995938, -0.0900416, 0...` |
| A4 first transition paint within 100 ms at 390 | Pass | `first non-transparent canvas frame 27 ms after click` |
| A5 transition total <= 650 ms at 390 | Pass | `click to canvas hidden 644 ms` |
| A6 html never overflow:hidden at 390 | Pass | `never seen` |
| A7 destination reached with focus on heading at 390 | Pass | `{"top":68,"margin":68,"focus":"prototypes-title","ok":true,"scrollY":617}` |
| A6 wheel at 150 ms changes scroll or skips within 100 ms at 390 | Pass | `response 60 ms after wheel dispatch (includes Playwright round trip)` |
| A8 second click does not queue at 390 | Pass | `{"completed":"1","totalMsFromFirstClick":603,"note":"total includes the 80 ms click gap and Playwright roun...` |
| A10 keyboard Enter lands with focus in <= 200 ms, no canvas at 390 | Pass | `{"ms":5.199999999254942,"shown":false}` |
| A11 reduced motion at 390 | Pass | `{"canvasEver":false,"anims":0,"hidden":0,"y":617,"focus":"prototypes-title","top":68}` |
| A9 dither paint cost at 4x CPU throttle (1440x900) | **Fail** | `{"frames":43,"mean_ms":2.25,"max_ms":6.3,"max_at_frame":24,"median_ms":2,"over_6ms":1,"swap_frame_ms":[8.2]...` |
| A17 tab order and 2 px outlines at 1440 | Pass | `{"count":15,"stops":["Skip to prototypes [2px solid (208, 236, 145)]","Claviq, back to the top [2px solid (...` |
| A17 tab order and 2 px outlines at 390 | Pass | `{"count":13,"stops":["Skip to prototypes [2px solid (208, 236, 145)]","Claviq, back to the top [2px solid (...` |
| A20 card border reaches rgb(92,102,75) within 250 ms (real pointer, 1440) | Pass | `{"ms":195.90000000037253,"col":"rgb(92,102,75)"}` |
| A16 first-load JS for / (script tags in HTML, gzip) | Pass | `{"totalKB":151.7,"chunks":7,"containsGsap":["1o5df8bqle8li.js 10.7KB"]}` |
| A31 demo strip captured at 1440, first and last frames differ | Pass | `{"frames":6,"moved":true}` |
| A31 demo strip captured at 390, first and last frames differ | Pass | `{"frames":6,"moved":true}` |
| A31 every demo plays (data-demo=run seen), ends in the static state, no height change while playing, no horizontal scroll at 1440 | Pass | `{"played":[true,true,true,true,true],"same":[true,true,true,true,true],"stable":[true,true,true,true,true],...` |
| A31 every demo plays (data-demo=run seen), ends in the static state, no height change while playing, no horizontal scroll at 390 | Pass | `{"played":[true,true,true,true,true],"same":[true,true,true,true,true],"stable":[true,true,true,true,true],...` |
| A31 every demo plays (data-demo=run seen), ends in the static state, no height change while playing, no horizontal scroll at 360 | Pass | `{"played":[true,true,true,true,true],"same":[true,true,true,true,true],"stable":[true,true,true,true,true],...` |
| A31 reduced motion: demos never arm | Pass | `{"armed":0}` |
| A25 anchor jump leaves no armed blank mock behind | Pass | `{"stuck":0}` |
| A26 phone height budget at 390 | Pass | `{"cards":1021,"hero":616,"cropped":false}` |
| A26 phone height budget at 360 | Pass | `{"cards":1043,"hero":594,"cropped":false}` |
| A27 chip row, card sizes, wide fifth card and Government status at 1440 | Pass | `{"chips":[56,56,56,56,56],"cards":[649,649,649,649,1322],"heights":[690,690,690,690],"gov":"Routed toWater ...` |
| A29 hero composes at 980x2100 | Pass | `{"heroH":530,"maxBand":49,"gapY":-359,"gapX":108,"overlapY":333,"minChipGap":29,"touch":false,"clipped":fal...` |
| A29 hero composes at 1024x1366 | Pass | `{"heroH":543,"maxBand":51,"gapY":-371,"gapX":114,"overlapY":348,"minChipGap":31,"touch":false,"clipped":fal...` |
| A29 hero composes at 1280x800 | Pass | `{"heroH":712,"maxBand":108,"gapY":-443,"gapX":148,"overlapY":435,"minChipGap":99,"touch":false,"clipped":fa...` |
| A29 hero composes at 1440x900 | Pass | `{"heroH":736,"maxBand":99,"gapY":-489,"gapX":166,"overlapY":489,"minChipGap":136,"touch":false,"clipped":fa...` |
| A29 hero composes at 1920x1080 | Pass | `{"heroH":736,"maxBand":84,"gapY":-515,"gapX":93,"overlapY":510,"minChipGap":126,"touch":false,"clipped":fal...` |
| A29 hero composes at 390x844 | Pass | `{"heroH":616,"maxBand":32,"gapY":-41,"gapX":-157,"overlapY":41,"minChipGap":20,"touch":false,"clipped":fals...` |
| A29 hero composes at 360x780 | Pass | `{"heroH":594,"maxBand":32,"gapY":-37,"gapX":-152,"overlapY":37,"minChipGap":20,"touch":false,"clipped":fals...` |
| A30 fast full-page capture shows every section at 1440 | Pass | `{"armed":0,"hidden":0}` |
| A30 fast full-page capture shows every section at 980 | Pass | `{"armed":0,"hidden":0}` |
| A30 fast full-page capture shows every section at 390 | Pass | `{"armed":0,"hidden":0}` |
| A28 card widths, chip lines and cards tab stop at 390 | Pass | `{"widths":[287,287,287,287,287],"chips":[44,44,44,44,44],"lines":[1,1,1,1,1],"scrolls":true,"tab":"0"}` |
| A28 card widths, chip lines and cards tab stop at 360 | Pass | `{"widths":[262,262,262,262,262],"chips":[44,44,44,44,44],"lines":[1,1,1,1,1],"scrolls":true,"tab":"0"}` |
| A28 card widths, chip lines and cards tab stop at 1440 | Pass | `{"widths":[649,649,649,649,1322],"chips":[56,56,56,56,56],"lines":[1,1,1,1,1],"scrolls":false,"tab":null}` |
| A21 CTA frame strip at 1440 | Pass | `{"screencastFrames":103,"picked":["0->4","100->104","200->204","320->321","450->454","600->604","720->721"]}` |
| A21 CTA frame strip at 390 | Pass | `{"screencastFrames":105,"picked":["0->-1","100->99","200->199","320->316","450->449","600->599","720->716"]}` |

57 of 58 browser checks passed in the recorded run.
<!-- /gen:browser-checks -->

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

| Run | FCP | LCP | Observed LCP (trace of that run) |
| --- | --- | --- | --- |
| Simulated (default, `npm run lighthouse`) | 0.8 to 1.2 s | 2.37 s | 115 ms |
| Devtools (`LH_THROTTLING=devtools npm run lighthouse`) | 1.58 s | 1.58 s | 1.58 s |

Checked and ruled out:

- Render-blocking CSS. One stylesheet, 9.4 KB transfer. Lighthouse puts its cost at about 150 ms, and it delays FCP as much as LCP, so it does not explain the 1.2 s or more between them.
- Fonts. Both families use `display: swap` with size-adjusted fallbacks, and the three woff2 subsets are preloaded in the head. Text paints in the fallback font before the font arrives.
- Hero LCP element. In the trace the LCP element is the hero section or headline text, never the key image (the key image is preloaded and is not the largest element). Two changes were tried and measured, and both were reverted because neither moved simulated LCP: (1) the hero grain changed from an SVG `feTurbulence` data URI to a PNG tile and was turned off on phones; (2) on phones the headline words started 40% visible instead of fully clipped by their masks. With (2) the observed LCP moved to the first paint, but simulated LCP stayed at 2.4 s. Both were reverted; the committed build already reaches observed LCP at first paint without (2), as the next paragraph shows.

Cause: observed LCP lands on the first paint (115 ms unthrottled). Lighthouse's simulation (Lantern) then estimates LCP by replaying the page's network and CPU graph on slow 4G. The estimate includes every request that started before the observed LCP time, and the Next.js script chunks (about 146 KB gzip) are requested from the head before first paint. On the simulated connection those scripts add about 1.5 s to LCP while FCP does not count them. When the throttle is actually applied, the browser paints the headline before the scripts finish, and LCP equals FCP at 1.58 s.

So the 2.37 s is a modelling result, not something measured in a browser. To pass the simulated gate, the page would need less JS requested before first paint, for example by loading the client components that render the hero later or by making more of the hero a server component. That is a structural change and was not made in this pass. Neither number comes from a real phone.

## Depth and opening pass (FEAT-004 re-verification)

The tables in this section and in the polish and follow-up sections are snapshots from the pass they describe. They are not regenerated, so they differ from the recorded run above.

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
