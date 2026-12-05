# RESEARCH-A: client sources and the two Claviq sites

Captured 5 Dec 2026 with Playwright + Chromium (headless, 1440x900 and 390x844). Method: CDP `Page.startScreencast` frames with timestamps (about one frame per 16 to 60 ms), a `MutationObserver` on `<html>`, and a read of the production JS bundles of claviq-flax.vercel.app (formatted with prettier). Times are from the click unless stated, with about one frame of error. Headless Chromium on a sandbox CPU, so absolute frame pacing may differ from a real laptop. Nothing here is invented: where a number is read from code it says "code", where it is read from frames it says "frames".

Frames and contact sheets are in `docs/research/claviq/` (see the index at the end). PDFs are extracted in full to `docs/research/pdf-round1.txt` (8 pages) and `docs/research/pdf-round2.txt` (20 pages). The two round 2 PDFs in the sources folder are byte-identical (same md5).

## 0. What the sources say, and what differs from the live sites

The briefs are a starting point. Differences found, trust the live site:

| Source says | Live site shows |
|---|---|
| Round 2 PDF: "no GSAP, no @keyframes anywhere" | Both sites ship GSAP (hero reveals, scroll reveals, the audit flight timeline) and a Lenis instance driven by the GSAP ticker. Still no `@keyframes` in the CSS. |
| Round 2 PDF: stage names Find / Win / Keep | claviq-flax uses "Get Found / Get Chosen / Get Chosen Again" (routes `/services/get-found`, `get-chosen`, `get-chosen-again`). claviq.ai still uses Find / Win / Keep (`/services/find` etc.). |
| Hero CTA | flax: "Book an AI Revenue Audit". claviq.ai: "Enquire about the AI Revenue Audit". claviq.ai H1 is "Grow Revenue Smarter with AI."; flax H1 is "Grow revenue with AI, from first search to repeat sale." |
| Round 2 PDF: "contact open is the best moment" | True, but it is not the biggest. The hero audit click is a 3.3 s three-act sequence with a live WebGL key (section 2). The PDFs never mention it. This is the behaviour the user pointed at. |
| Kiro prompt: "no canvas or WebGL, no looping animation, CSS-first, no animation library" | That is the brief's constraint for the prior Astro build. It conflicts with the new task (GSAP + Lenis, Next.js). Treat as superseded by the task state, but keep the "off under reduced motion" and "hover only on fine pointer" rules. |
| Brief: optional GovTech card | Not on either site. Four verticals only: Healthcare, Real Estate, Consumer / D2C, Financial Services. |
| Round 2 PDF: claviq.ai home FCP 1,512 ms | Measured here: claviq.ai FCP 1,292 ms (1440) and 1,272 ms (390), load event 1,764 ms. flax: FCP 204 ms (1440), 128 ms (390), load 231 ms. Our connection differs from the PDF author's, so compare ratios not values. |

Both sites: Next.js App Router (Turbopack chunks), Tailwind, `html.lenis`, `data-motion="ready"` set on `<html>` once the motion bundle has loaded, one `<dialog id="contact-dialog">` containing a `<canvas>`, 0 console errors across 18 flax routes, no horizontal scroll (scrollWidth 1425 at 1440 and 375 at 390, that is the viewport minus the scrollbar).

Tokens confirmed in the compiled CSS: `--ease: cubic-bezier(.16,1,.3,1)` (also `--ease-editorial`), the only other curve is Tailwind's `cubic-bezier(.4,0,.2,1)`. Hover colours match the round 1 PDF (lime `rgb(208,236,145)`, paper `rgb(234,236,227)`, link `rgb(200,203,192)`).

## 1. Load sequence (frames, flax home, 1440)

Frames: `load-flax-1440/`, sheet `sheet-flax-load-1440.png`. Also `load-flax-390`, `load-prod-1440`, `load-prod-390`.

| t (ms, from navigation) | What |
|---|---|
| 22 | Pure white frame (first screencast frame, before the stylesheet paints). Likely a headless capture artefact but worth guarding against: set `html` background to ink in the first bytes. |
| ~300 | Ink page painted. Hero H1 line 1 begins to rise, nav and body copy and CTA already visible at once. Key sculpture (a dithered PNG, `IMG.hero-object`) fades in at low opacity. |
| 306 to 650 | H1 lines come in one by one, about 85 ms apart, each moving up 35 px while fading. Fourth line (lime "repeat sale.") is complete near 650 to 750 ms. |
| ~830 | Hero settled. Key image still finishing a slower fade (1.3 s). |

Code (`3xiohtfs014y0.js`, motion controller): `gsap.from(".hero-line", {y:35, opacity:0, duration:.95, stagger:.085, ease:"power3.out"})`; `gsap.from(".hero-object", {y:28, opacity:0, duration:1.3, ease:"power3.out"})`, skipped when an audit transition is running; `clearProps` after. Motion code is loaded dynamically after hydration, and `data-motion` flips from none to `ready` when it finishes. Under `prefers-reduced-motion: reduce` it sets `data-motion="reduced"` and does nothing.

Note: text is in the HTML and only animated by JS after hydration, so the hero lines are visible and then reset to y:35/opacity:0 by `gsap.from`. In the frames the first paint at about 300 ms already shows the nav and body copy, then the H1 lines appear. A measurable flash risk if JS is slow.

## 2. Click transition: "Book an AI Revenue Audit" (hero button)

This is the "whole site changes appearance within 1 to 3 s" moment. Frames: `flax-audit/` (every other frame kept, with ms in the file name), sheet `sheet-flax-audit-1440.png`; mobile `flax-audit-m/`, `sheet-flax-audit-390.png`; claviq.ai `prod-audit/`, `sheet-prod-audit-1440.png`. Mutation log: `flax-audit/samples.json`.

Only the hero button does this ([data-hero-audit]). The footer "Book an Audit" and the nav links do a plain client route change (section 5). The sequence is the same on claviq.ai (button text differs) and on mobile.

### 2.1 Timeline (frames, 1440; code confirms the numbers)

| t (ms) | Act | What you see | Mechanism (code) |
|---|---|---|---|
| 0 | Click | Hero key image goes `visibility:hidden !important`. A fixed `div.hero-key-flight` is appended to `<body>` holding a WebGL canvas with a live copy of the key. `<html>` gets `overflow:hidden`, `lenis-stopped`, `data-audit-transition="running"`. Wheel, touchmove and scroll keys are `preventDefault`ed. | `beginHeroAudit()` in `11lgcn2vy9bpa.js` |
| 0 to 225 | 1. Wind-up | Key shrinks to 82 % and nudges 4 px left, 12 px up, tilts about 0.3 rad. | `t < 0.15` of a 1.5 s linear timeline |
| 225 to 1230 | 2. Flight | Key travels along a cubic Bezier from the sculpture to the keyhole icon inside the CTA button, arcing 90 px above both points, rotating in 3D (x angle 0.32 to -1.2, perspective 0 to 0.6), shrinking from 0.82 to a button-sized scale. The dither dots of the sculpture resolve to solid lime shading as it flies (frames at 51 to 392 ms: dotted to solid). | `0.15 < t < 0.82`, Bezier `Y -> $ -> K -> j` |
| 1230 to 1500 | 3. Insert | Key turns to point into the keyhole, depth uniform ramps to 3000 (it goes into the screen), fades to 0 opacity in the last 5.4 %. Button keyhole icon is now the visible hole. | `t >= 0.82`, `opening` uniform radius in the fragment shader discards pixels near the hole |
| 1281 | route | `#site-shell` is cloned into `.hero-audit-snapshot` (inert, `aria-hidden`, header pinned) and placed inside the flight layer, so the old page stays visible while Next.js starts the route change. `data-audit-transition="revealing"`. | `F()` then `d()` (router push) |
| 1419 | URL | `location.pathname` becomes `/audit` (measured by sampler), under the overlay. | |
| 1500 | | Master timeline completes, `U()` runs. | `ease:"none"`, `duration:1.5` |
| 1500 to 2150 | 4. Portal | An ink SVG keyhole shape (path `M12 3a5 5 0 0 0-2.7 9.2L7.5 21h9l-1.8-8.8A5 5 0 0 0 12 3Z`) is placed at the button's keyhole and scaled up exponentially until it covers the viewport (`scale = s0 * (d/4.5/s0)^progress`, 0.65 s, `power1.in`). The frame at 2180 ms shows the paper-coloured ring of the old page still visible round the growing hole. | `gsap.timeline().to(progress, {duration:.65, ease:"power1.in"})` |
| 2300 to 2450 | 5. Dead ink | Whole viewport is flat ink, only a few lime pixels. About 150 ms of nothing, waiting for the `/audit` route to report (`claviq:audit-route` event). | `data-audit-portal="waiting"` |
| 2450 to 3300 | 6. Dither reveal | A full-viewport 2D canvas draws an ordered-dither (8x8 Bayer) mask that clears from ink to the new page. Cell size steps 64 px, then 32, then 16 as progress passes 0.35 and 0.68. Some cells are lime (progress < 0.48, every 43rd) or surface (progress < 0.85). Progress eases with a cosine over 1000 ms. Headline text of the audit page is visible while still half-masked (frames 2635 to 2923 ms). | `ditherCanvas(t, {from:1, to:0, duration:1000})` in `35qz2_c8om7fs.js` |
| 3300 to 3400 | Done | Overlay removed, scroll unlocked, Lenis restarted, `data-audit-*` removed. | `S()` |

Total about 3.3 s from click to a usable `/audit`. Guard timers: 2.4 s watchdog during the flight, 1.2 s after the portal starts, 1.6 s after the dither starts, 10 s absolute (falls back to `location.assign`). Resize, visualViewport change, pagehide, popstate or a click elsewhere cancel it. If the key image is not loaded, the button is off-screen, or reduced motion is on, it skips to a plain navigation.

If the layout check fails (hero image less than 25 % visible, button off-screen) there is a "fallback" phase: the keyhole pulses scale 1.12 for 2 x 60 ms and the portal runs without the flight.

### 2.2 What changes on the page (the "whole site changes in 1 to 3 s" effect)

Nothing is re-themed. The perceived whole-page change is: key leaves the hero (0 to 1.5 s), the page is swallowed by an ink keyhole (1.5 to 2.3 s), and the new page is dissolved in through a dither (2.4 to 3.3 s). The backdrop that is revealed is the /audit page, which is dark at the top and paper (`#eaece3`) lower down, so the dither mask shows ink cells over paper on the way (frames 2437 and 2737 ms on mobile show the black and paper checkerboard).

### 2.3 Weaknesses of this transition

1. Long. About 3.3 s before the destination is usable. The route is already loaded at 1.4 s, so about 1.9 s is pure theatre during which scroll and keys are locked.
2. Dead ink frame of about 150 ms, plus the flat-ink portal frames, between acts 4 and 6.
3. Dither is coarse (16 to 64 px cells drawn with `fillRect` on a 2D canvas at full viewport size, up to 5,000 rects per frame) and uses a different grain than the sculpture (about 2 px). Two dither looks in one sequence.
4. The key is replaced mid-flight: the sculpture is a PNG that is hidden and swapped for a WebGL copy built at click time (shader compile on the click path). If WebGL fails there is a software canvas fallback with a different look.
5. Only one button in the product has this. The footer "Book an Audit", the nav, the cards and everything else are hard cuts (section 5).
6. Locks scrolling and keyboard for the whole duration, no way to skip other than clicking something else (which cancels and may leave the user on the old page).
7. Exit longer than entry in spirit: entry (route load) is 1.4 s, but the "out" is 1.9 s more. Contrast with their own contact dialog (820 in, 530 out).

## 3. Click transition: Contact (modal)

Frames: `flax-contact/`, sheet `sheet-flax-contact-1440.png`; claviq.ai "Talk about your business" `prod-talk/`.

| t (ms) | What (frames) |
|---|---|
| 0 | Click on `[data-open-contact]`. Hash becomes `#contact`. Native `<dialog>` opens. |
| 0 to 300 | The page behind is dithered away in large cells, with lime pixel squares (frames at 177 to 325 ms). Hero text still readable under the dots. |
| 300 to 600 | Page is half-dissolved, the key sculpture is still visible as a dither pattern (frame 480 ms). |
| 545 to 740 | "Talk about your business." and the form blocks fade in, still masked by the dither. |
| 737 to 902 | Form complete, close "x" in the corner. |

Code (`35qz2_c8om7fs.js`): the same `ditherCanvas` as the audit reveal with `duration: 820` opening and `530` closing, cosine ease, then staged content via CSS variables. Esc closes, `data-phase` goes `closed`, `opening`, `open`, `closing`. Round 2 PDF timings (content at 600 to 990 ms, open at 1,032 ms) are consistent with these frames.

Weaknesses: the start of the dither is the same coarse 64 px grid as above, the dither is full-screen regardless of where you clicked, the form is not usable until about 900 ms, and the dither canvas runs full viewport (CPU `fillRect`).

## 4. Hover, focus and in-page interaction

Measured by reading computed style before and after a real mouse hover (700 ms settle). Script: `.scratch/pw/a/hover.mjs`.

| Element | Hover effect | Timing |
|---|---|---|
| Hero CTA (lime) | background lime to paper `rgb(234,236,227)` | `transition: background .25s, color .25s`, default ease |
| "See how we work", "Explore" text links | colour paper to lime, underline border colour to lime | `transition: all`, default ease (about .15 to .2 s) |
| Nav links and Contact | colour `#c8cbc0` to lime | `color .2s`, default ease |
| Engine rows (01 Get found etc.) | arrow SVG `translate(3px,-3px)` | `transform .35s var(--ease)`; row arrows in industries use `.4s var(--ease)` |
| Industry rows, insight cards, logo | no computed change on the anchor itself (child arrow only) | |
| Footer links | colour to lime | default |
| Button arrow | `translate(3px,-3px)` | `.4s var(--ease)` |

So `--ease` is used on arrow transforms only (confirmed in compiled CSS: `transition:transform .4s var(--ease)`, `.35s`, and `opacity .25s, transform .4s var(--ease)`); everything else is the browser default ease or Tailwind's `cubic-bezier(.4,0,.2,1)`. No `@keyframes`. There is no focus-ring animation. No cursor effects, no magnetic buttons.

Other behaviours read from the code:
- Native `<details>` accordions on industry and FAQ rows: no height animation (snap).
- Sticky "engine" stage nav sets `aria-current="step"` via a scroll handler (rAF-throttled, trigger line at 55 % of the viewport height).
- Mobile menu is a `<details data-mobile-nav>` that closes on link click or Esc.
- `enhanceDiagrams(gsap)` adds GSAP behaviour to the diagram buttons on service pages (not inspected beyond existence).

## 5. Page changes between routes

Frames: `flax-nav-how/` (nav "How We Work"), sheet `sheet-flax-nav-cut-1440.png`; `flax-footer-audit/` (footer "Book an Audit", one frame).

- Nav link click: the route is replaced about 100 to 150 ms after the click with no transition at all. The new page (dark H1 "Diagnose. Build. Prove." then paper) appears fully formed in one frame (frames at -52 ms and 154 ms). There is no view transition, no fade (grep for `startViewTransition` finds it only in the React bundle, not in app code; no `@view-transition` CSS).
- Footer "Book an Audit": hard cut to `/audit` at about 30 ms (sampler: pathname `/audit` at +31 ms).
- After the cut the destination page does not run an entrance animation: `data-reveal` exists on 3 elements on the home page and on 0 elements on all 17 other routes (checked across the sitemap), and `.hero-line` only exists on the home page. Inner pages therefore appear static.

This is the single biggest UX gap: one 3.3 s cinematic for one button, hard cuts for every other navigation.

## 6. Scroll behaviour

- Lenis on `html.lenis`, created lazily after hydration with `{duration:1.08, smoothWheel:true, syncTouch:false, anchors:{offset:-108}}`, driven by `gsap.ticker.add(t => lenis.raf(t*1000))`. Stopped (`lenis-stopped`) while the contact dialog is open or an audit transition is running. No ScrollTrigger usage found in app code (ScrollTrigger exists in the GSAP chunk, not wired to the page).
- Measured: one 300 px wheel notch takes about 910 ms to settle (start at 53 ms, 99 % by about 850 ms, final value exact at 966 ms), with an exponential-out-like profile: 36 px at 53 ms, 186 at 183 ms, 252 at 316 ms, 287 at 516 ms, 299 at 850 ms. Touch scroll is native (`syncTouch:false`).
- Scroll reveals: an `IntersectionObserver` (`rootMargin: 0 0 -48px 0`, `threshold .04`) animates only `[data-reveal]` elements to `y:0, opacity:1` over 0.85 s `power3.out` (start `y:28, opacity:0`). Only 3 elements on the whole site carry the attribute. Everything else on the home page (8,087 px tall at 1440) simply scrolls past, with no entrance.
- There is no scroll progress indicator, no pinned or horizontal section, no parallax. The sticky engine nav is the only scroll-linked UI.
- Anchor links (`#main`, `#top`) go through Lenis with a -108 px offset.

## 7. Nav and layout

Header: logo (key mark + "claviq." with lime dot), Services, Industries (both with `+` dropdown), How We Work, Insights, About, Contact button. The dropdown panels contain: Overview, 01 Get Found, 02 Get Chosen, 03 Get Chosen Again, 04 Consulting & Custom AI; and Overview, 01 Healthcare, 02 Real Estate, 03 Consumer / D2C, 04 Financial Services. Mobile: "Menu" disclosure (`<details>`). Home page: hero with key sculpture, engine rows (01 to 03), industry list, insights list, closing CTA band (lime), giant wordmark footer. Page heights at 1440: home 8,087 px; 390: 9,588 px.

Route inventory of claviq-flax (18, from /sitemap): `/`, `/sitemap`, `/services`, `/services/get-found`, `/services/get-chosen`, `/services/get-chosen-again`, `/services/consulting`, `/industries`, `/industries/healthcare`, `/industries/real-estate`, `/industries/consumer-d2c`, `/industries/financial-services`, `/about`, `/how-we-work`, `/audit`, `/insights`, `/privacy`, `/terms`. Insight articles: `/insights/ai-search-dental-clinics`, `/insights/real-estate-lead-response`, `/insights/d2c-reorder-reminders`. Console errors: 0 on all 18.

## 8. Weaknesses to beat (UI/UX and motion)

Where we should clearly win. Each is something we measured, with the fix direction.

1. **One cinematic, otherwise hard cuts.** Audit button: 3.3 s. Every other navigation: instant cut, no fade, no shared element. Fix: one transition grammar for every route and every button (150/250/400 ms scale, exits about 0.6x entries), short enough that nothing blocks the user for more than about 600 ms, with the dither as the signature.
2. **Theatre is longer than the work.** Route is ready at 1.4 s, user waits until 3.3 s, scroll and keys locked. Fix: start revealing the destination as soon as it is ready; never lock longer than the animation; let Esc or any click skip.
3. **Dead frames.** About 150 ms of flat ink between portal and dither (audit); no content for about 450 to 600 ms in the contact dither. Fix: content beats start as soon as their cells are cleared.
4. **Coarse, CPU-drawn dither (16 to 64 px cells) that does not match the grain of the sculpture (shader cell = canvas size / 360, about 2 px at 653 px).** Fix: one dither cell token (2 to 3 px) via a WebGL or CSS mask, shared across the key, hover resolve and transitions; ordered 8x8 Bayer is fine, add the Surma "1 - threshold" fix for dark backgrounds.
5. **Transitions ignore where you clicked.** Contact and route dither are full-screen from nothing; the audit portal does originate at the button. Fix: origin-aware radial threshold from the clicked element for every click.
6. **Only 3 `data-reveal` elements on the whole site; 0 on 17 routes.** Inner pages arrive and sit still. Fix: scroll-driven reveals and masked line reveals on every section (CSS `animation-timeline: view()` plus GSAP fallback), with cards, rules and counters.
7. **Easing inconsistency.** `--ease` used on arrows only; colour and background transitions use the default ease at 0.2 or 0.25 s. Fix: apply `--ease` and the 150/250/400 scale everywhere.
8. **No hover affordance on rows and cards beyond the arrow.** Industry rows and insight cards show no computed change on the anchor; FAQ `<details>` snap open; the filter on /insights swaps instantly. Fix: row invert, 1 px underline draw, `grid-template-rows` accordions, view-transition for filters.
9. **No scroll feedback.** No progress line, no scroll-spy on long article pages, no reading position. Fix: 1 px lime progress hairline; section ticks.
10. **First-paint risk.** White first frame at 22 ms in the capture; hero text is server-rendered then reset by `gsap.from` after hydration (a flash risk on slow JS). claviq.ai FCP about 1.3 s versus flax 0.2 s in this capture, so the production build is heavier. Fix: CSS-only first reveal so content never flashes, ink background in the first bytes.
11. **Mobile.** The audit sequence works at 390 (the key flies, same timings), but the lock-out is the same 3.3 s on a phone, and the checkerboard dither passes over the paper section (frames at 2437 and 2737 ms). Fix: shorter mobile variant, touch-friendly skip.
12. **WebGL built on click.** Shader compile and buffer creation happen in the click handler; context-loss falls back to a software canvas with a different look. Fix: warm up the context on idle or on hover/focus of the button.
13. **Accessibility during transitions.** The overlay is `aria-hidden`, the page is inert via cloned snapshot, but there is no live announcement of the route change and focus is not moved until it ends. Fix: move focus to the new H1 as soon as the route is ready.
14. **No view transitions API** (same-document transitions are supported in current Chrome, Safari 18 and Firefox 144 per the round 2 PDF; not verified here).

What to keep or exceed (they do these well): the key sculpture as brand object, the key-to-keyhole story, staged blur-in of the contact dialog, the exit shorter than entry (530 versus 820 ms), the hero line rise with an 85 ms stagger, the Lenis duration 1.08 s feel, square corners and no shadows, the lime/ink/paper palette.

## 9. Not verified

- Real-GPU frame times (headless software rendering here); screencast sampling is irregular (16 to 60 ms), so every time carries up to about 60 ms error.
- Behaviour when a second click or Esc interrupts the audit flight beyond reading the cancel code.
- Hover on touch devices, focus-visible styling (not captured), and the diagrams (`enhanceDiagrams`).
- claviq.ai bundles were not decompiled separately; the click sequence and markup are the same by frames and by the shared class names (`data-hero-audit`, `.hero-key-flight`), the copy and stage names differ.
- Reduced motion path read from code only (skips to a plain route change; `data-motion="reduced"`).

## 10. Index of artefacts in `docs/research/claviq/`

| Path | Content |
|---|---|
| `flax-audit/` | Hero audit click, 1440, every other frame, file name carries ms from click. `samples.json` has the mutation log. |
| `flax-audit-m/` | Same, 390x844, every third frame. |
| `prod-audit/` | claviq.ai equivalent. |
| `flax-contact/`, `prod-talk/` | Contact dialog open. |
| `flax-nav-how/`, `flax-footer-audit/` | Hard-cut navigation. |
| `load-flax-1440/`, `load-flax-390/`, `load-prod-1440/`, `load-prod-390/` | Load sequences (every third frame). |
| `sheet-*.png` | Contact sheets with time labels for each of the above. |
| `flax-1440-settled.png`, `flax-390-settled.png`, `prod-1440-settled.png`, `prod-390-settled.png`, `flax-1440-full.png`, `flax-390-full.png` | Settled and full-page screenshots. |
| `pdf-round1-p*.png`, `pdf-round2-p*.png` | Rendered PDF pages 1, 4 and 7. |

Scripts used (not committed, in `/projects/sandbox/.scratch/pw/a/`): `click.mjs` (screencast + mutation recorder), `load.mjs`, `hover.mjs`, `scroll.mjs`, `pages.mjs`, `sheet.mjs`. Formatted bundles are in `/projects/sandbox/.scratch/bundles/` (`key.pretty.js` is the audit flight, `dither.pretty.js` the dither and contact code).
