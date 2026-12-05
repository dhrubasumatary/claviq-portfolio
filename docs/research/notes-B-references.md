# RESEARCH-B: award-level references

Method: Playwright chromium, 1440x900, 4.5 s settle, then three wheel scrolls of 700 px. Per site I read computed `transition-duration` and `transition-timing-function` across `a, button, li, div, span, img, svg, h1, h2, p`, checked `window` globals and script URLs for gsap, lenis, three, and counted canvas and video elements. Raw output: `refs/measured-all.json`. Screenshots: `refs/<site>-1440.jpg` and `refs/<site>-scroll1..3.jpg`. Frame strip: `refs/strip-darkroom-0..5.jpg`. Script: `/projects/sandbox/.scratch/pw/refsB.mjs`.

Limits to keep in mind:
- Bundled libraries (gsap, lenis, motion inside a Next chunk) do not appear on `window`. "Not detected" means not detectable, not absent. Only Lenis on Locomotive and Studio Freight, three on Resn, and Framer's `motion.*.mjs` chunk were positively identified.
- "Top transitions" are the most common computed transitions in the DOM. They describe the hover and state layer, not scroll-driven or JS-driven animation (those are not in computed CSS).
- Activetheory.net returned "browser not supported" to headless chromium, and Resn rendered a canvas-only page with no DOM text. Both are listed with that caveat and no invented detail. I did not see Awwwards or Godly "current SOTD" lists beyond their own site UI; I make no claim about which sites are winning now.

## References

### 1. Linear: https://linear.app
- Distinct: dark, near-black page, product UI shown as real, dense interface (sidebar, issue, agent panel) instead of illustration. H1 64px, weight 510, letter-spacing -1.408px (-0.022em), line-height 1.0.
- Motion (measured): 232 elements at `0.1s cubic-bezier(0.25, 0.46, 0.45, 0.94)`, 65 at 0.16s same curve, plus 0.4s ease-out for reveals. Next.js.
- Transfer: very short (100 to 160 ms) hover/state transitions on a single ease-out-quad-like curve. Tight negative tracking on headings. High.
- Shot: `refs/linear-1440.jpg`

### 2. Vercel: https://vercel.com
- Distinct: Geist, H1 64px weight 400, letter-spacing -3.84px (-0.06em). One WebGL canvas in the hero. Restraint.
- Motion (measured): 0.1s and 0.15s `cubic-bezier(0.4, 0, 0.2, 1)` (the Tailwind default curve), 0.2s and 0.5s `cubic-bezier(0, 0, 0.2, 1)` for entrances.
- Transfer: Tailwind default curves are enough for the UI layer. Light-weight display type with very tight tracking reads premium. High.
- Shot: `refs/vercel-1440.jpg`

### 3. Stripe: https://stripe.com
- Distinct: sohne-var at weight 300, H1 48px, tracking -0.96px (-0.02em), line-height 1.15. Gradient-filled product cards with a real form inside (card-number fields with a focused state), a dotted globe canvas.
- Motion (measured): 267 elements at `0.3s cubic-bezier(0.25, 1, 0.5, 1)` (easeOutQuart), 52 at 0.8s `cubic-bezier(0.165, 0.84, 0.44, 1)` (easeOutQuart variant) for larger moves, 0.4s `cubic-bezier(0.3, 0, 0.2, 1)`.
- Transfer: two-tier timing, 300 ms for controls, 800 ms for large surfaces, both quart ease-out. Interactive mini-UI inside cards. High.
- Shot: `refs/stripe-scroll2.jpg`

### 4. Basement Studio: https://basement.studio
- Distinct: Geist, H1 87px weight 600, tracking -3.48px (-0.04em), line-height 0.9. Two canvases (WebGL). Playful copy.
- Motion (measured): 0.3s `cubic-bezier(0.4, 0, 0.2, 1)`, 0.06s linear (very fast cursor/hover feedback), 0.2s.
- Transfer: line-height 0.9 for big display lines is cheap and effective. WebGL itself is not needed for a B2B pitch. Medium.
- Shot: `refs/basement-1440.jpg`

### 5. Locomotive: https://locomotive.ca
- Distinct: Helvetica Now Display plus a custom face, H1 70px with line-height 77px, emoji in the title, video and two canvases. Lenis detected (`.lenis` class on html). Custom `vendors.js` and `app.js` bundles, not Next.
- Motion (measured): small DOM transition set: 0.2s `cubic-bezier(0.23, 1, 0.32, 1)` (easeOutQuint), 0.25 to 0.3s `cubic-bezier(0.215, 0.61, 0.355, 1)` (easeOutCubic). In the scroll test a wheel of 600 px had scrollY 580 at 717 ms and 600 at 2172 ms: scroll is smoothed with a long tail.
- Transfer: Lenis smoothing is the standard for this class of site. Keep tail short (see Darkroom) and disable for reduced motion. Medium.
- Shot: `refs/locomotive-1440.jpg`

### 6. Resn: https://resn.co.nz
- Distinct: three.js detected on window, page height equals viewport (900), no h1 in the DOM. The whole site is a canvas experience. Font Fort-Medium.
- Motion: not measurable from DOM. No claim made.
- Transfer: Low. Canvas-only navigation is poor for accessibility and for a pitch that must be skimmed. Useful only as a reminder of the ceiling.
- Shot: `refs/resn-1440.jpg`

### 7. Active Theory: https://activetheory.net
- Result: "Your browser is not supported" for headless chromium (no WebGL gate passed). Nothing was measured. Included as a reference to revisit in a headed GPU browser; no takeaway claimed.
- Shot: `refs/activetheory-1440.jpg`

### 8. Lusion: https://lusion.co
- Distinct: Aeonik, H1 36px (small for an agency), three canvases, page height equals viewport (fixed stage, scroll handled in JS). Quiet type over heavy 3D.
- Motion (measured): 0.4s ease, 0.3s `cubic-bezier(0.4, 0, 0.1, 1)`, 0.4s `cubic-bezier(0.35, 0, 0, 1)` (an expo-like in-out).
- Transfer: Small headline over large imagery shows confidence. 3D itself is out of scope. Low to medium.
- Shot: `refs/lusion-1440.jpg`

### 9. Darkroom Engineering: https://darkroom.engineering
- Distinct: monochrome red on black, mono face (Replica Mono), H1 200px, weight 700, tracking -10px, line-height 160px (0.8). HUD frame: hairline rules, tiny labelled chips at the corners. Seven video elements. The same team as Studio Freight/Lenis.
- Motion (measured): 72 elements at `0.15s cubic-bezier(0.23, 1, 0.32, 1)` (easeOutQuint). Scroll frame strip after a 600 px wheel: scrollY 330 at 131 ms, 546 at 349 ms, 596 at 647 ms, 600 at 962 ms. So roughly 0.9 s total, most of the distance in the first 350 ms (lerp-style decay).
- Transfer: one constant color pair, a hairline frame, and monospace micro-labels give identity with no extra assets. The scroll smoothing curve is the one to copy (settle under 1 s). High.
- Shots: `refs/darkroom-1440.jpg`, `refs/strip-darkroom-0..5.jpg`

### 10. Studio Freight: https://studiofreight.com
- Distinct: serif plus mono, H1 42px. Lenis detected. Page height equals viewport. Computed transitions: none.
- Transfer: Lenis authors use it with almost no CSS transition layer. Medium. Their current brand home may be darkroom.engineering.
- Shot: `refs/studiofreight-1440.jpg`

### 11. Rauno Freiberg: https://rauno.me
- Distinct: custom font, H1 32px weight 500, copy as a short list of facts. Next.js, no canvas.
- Motion (measured): 0.15s and 0.2s `ease-in-out` on about 24 elements. Nothing else on the DOM.
- Transfer: details over spectacle. Tiny, consistent timings, lots of whitespace. High (tone).
- Shot: `refs/rauno-1440.jpg`

### 12. Emil Kowalski: https://emilkowal.ski
- Distinct: single column text, page 1849 px tall. No computed transitions on the sampled elements; his motion lives in components (his writing on animations favors short ease-out, under 300 ms for UI; stated in his posts, not measured here).
- Transfer: reinforces the timing budget. Medium.
- Shot: `refs/emil-1440.jpg`

### 13. Paco Coursey: https://paco.me
- Distinct: Inter and Sohne, 16px H1 at weight 500, line-height 28px. The page is a list.
- Motion (measured): 0.24s ease on 13 elements.
- Transfer: proof that typographic hierarchy alone can carry a page. Low as a layout, high as a type-scale tool.
- Shot: `refs/paco-1440.jpg`

### 14. GSAP Showcase: https://gsap.com/showcase/
- Distinct: card grid of sites, six videos, Mori font, 9713 px page.
- Motion (measured): 234 elements at `0.2s cubic-bezier(0.08, 0.52, 0.52, 1)`, 52 at 0.3s `cubic-bezier(0.645, 0.045, 0.355, 1)` (easeInOutCubic), 0.3s `cubic-bezier(0.86, 0, 0.07, 1)`, 0.7s `cubic-bezier(0.23, 1, 0.32, 1)`.
- Transfer: video thumbnails that play on hover are cheap and persuasive for a prototype grid. Medium to high.
- Shot: `refs/gsap-1440.jpg`

### 15. Awwwards Sites of the Day: https://www.awwwards.com/websites/sites_of_the_day/
- Distinct: dense grid, Inter Tight, 572 elements at `0.3s ease`. Plain.
- Transfer: none for the look. Use as an index only.
- Shot: `refs/awwwards-1440.jpg`

### 16. Godly: https://godly.website
- Distinct: 20 videos on the first screen, Inter. Hover/state at 0.12s and 0.18s `cubic-bezier(0.2, 0, 0, 1)`.
- Transfer: the 0.2,0,0,1 curve is a clean decisive ease-out for UI. Medium.
- Shot: `refs/godly-1440.jpg`

### 17. Ramp: https://ramp.com
- Distinct: B2B finance, Lausanne, H1 64px weight 400, tracking about 0. Nine canvases and three videos. Next.js.
- Motion (measured): 43 at 0.3s `cubic-bezier(0.4, 0, 0.2, 1)`, 0.24s `cubic-bezier(0.45, 0.05, 0.55, 0.95)`, 0.25s `cubic-bezier(0.6, 0, 0.2, 0.5)`.
- Transfer: closest category match to Claviq: plain headline "Time is money. Save both.", product shown by animated canvases. High (tone).
- Shot: `refs/ramp-1440.jpg`

### 18. Resend: https://resend.com
- Distinct: dark, H1 96px weight 400, line-height 1.0, a serif (domaine) accent mixed with sans and mono. Video and one canvas.
- Motion (measured): 0.2s and 0.15s `cubic-bezier(0.4, 0, 0.2, 1)`, 0.5s `cubic-bezier(0.4, 0, 0.2, 1)`.
- Transfer: one serif accent word in a sans headline gives a brand voice cheaply. High.
- Shot: `refs/resend-1440.jpg`

### 19. Raycast: https://www.raycast.com
- Distinct: Inter plus Geist Mono, H1 64px weight 600, tracking -1.28px. 16075 px page.
- Motion (measured): 177 at 0.3s ease, 159 at 0.4s `cubic-bezier(0.23, 1, 0.32, 1)`. In the scroll test, Playwright screenshots took seconds each on this page (heavy page, timings not meaningful).
- Transfer: weight and mono accents. Page weight is a warning for Lighthouse targets. Medium.
- Shot: `refs/raycast-1440.jpg`

### 20. Cursor: https://cursor.com
- Distinct: custom CursorGothic, product demos as short videos, light on motion code.
- Motion (measured): 0.14s `cubic-bezier(0.25, 1, 0.5, 1)`, 0.15s `cubic-bezier(0.4, 0, 0.2, 1)`.
- Transfer: video-in-frame product proof, lean CSS. Medium.
- Shot: `refs/cursor-1440.jpg`

### 21. Anthropic: https://www.anthropic.com
- Distinct: warm paper background, pill nav, a serif and sans mixed inside one headline (bold sans first sentence, serif remainder), large photographic crop. About 41px, tracking -0.01em. Closest in palette feel to paper and ink.
- Motion (measured): 0.1 to 0.25s ease, ease-out, ease-in-out. Minimal.
- Transfer: mixed sans/serif lead paragraph and calm imagery signal seriousness. High.
- Shot: `refs/anthropic-1440.jpg`

### 22. Framer: https://www.framer.com
- Distinct: loads `motion.*.mjs` (Framer Motion) and React chunks. H1 54px weight 500, tracking -2.16px (-0.04em).
- Motion: mostly JS; DOM transitions only 0.3s ease.
- Transfer: confirms spring or JS motion is where hero choreography lives. Medium.
- Shot: `refs/framer-1440.jpg`

### 23. Clerk: https://clerk.com
- Distinct: Geist, H1 56px weight 700, tracking -1.96px. One canvas.
- Motion (measured): 0.15s and 0.5s `cubic-bezier(0.4, 0, 0.2, 1)`, 0.3s `cubic-bezier(0.4, 0.36, 0, 1)`.
- Transfer: standard SaaS reference. Low novelty.
- Shot: `refs/clerk-1440.jpg`

### 24. Family: https://family.co
- Distinct: H1 68px weight 500, many video loops, Next.js.
- Motion (measured): 0.2s ease-out (120 elements), 1s and 0.22s `cubic-bezier(0.19, 1, 0.22, 1)` (easeOutExpo).
- Transfer: a 1 s expo-out for large element entrances while hovers stay near 0.2 s. Medium to high.
- Shot: `refs/family-1440.jpg`

## Patterns across the measured set
- Hover and state transitions cluster at 100 to 300 ms. Linear 100 ms, Vercel 100 to 150 ms, Stripe 300 ms, Darkroom 150 ms, Rauno 150 to 200 ms.
- Curves cluster on three families: Tailwind default `(0.4, 0, 0.2, 1)` (Vercel, Resend, Clerk, Ramp, Basement), ease-out quart/quint/expo `(0.25, 1, 0.5, 1)`, `(0.23, 1, 0.32, 1)`, `(0.19, 1, 0.22, 1)` (Stripe, Darkroom, Locomotive, Raycast, Family, Cursor), and ease-out-quad (Linear).
- Large display headings use negative tracking between -0.02em and -0.06em and line-height 0.8 to 1.15.
- Lenis was positively seen on Locomotive and Studio Freight; Darkroom's scroll behaves the same way (about 0.9 s settle) though I could not detect the library.

## Ranked transferable ideas (restrained B2B)
1. **Two-tier timing with ease-out quart.** 150 to 300 ms `cubic-bezier(0.25, 1, 0.5, 1)` for controls, 700 to 900 ms for large reveals (Stripe, Family). Trade-off: needs discipline; one token file for durations/eases.
2. **Tight display type.** Tracking -0.02 to -0.04em, line-height 0.95 to 1.1, weight 300 to 500 (Linear, Stripe, Vercel). Trade-off: needs a good variable font, check legibility at 390 px.
3. **Lenis with a short tail.** Target about 0.9 s settle (Darkroom measure). Trade-off: breaks anchor/focus scrolling unless handled; off for `prefers-reduced-motion`.
4. **Hairline frame and mono micro-labels** (Darkroom). Cheap identity, fits ink/rule palette. Trade-off: can look sci-fi; keep to 11 to 12 px labels and a single accent.
5. **One serif or italic accent word in a sans headline** (Resend, Anthropic). Trade-off: extra font file; budget for CLS and weight.
6. **Show the real UI as proof** (Linear, Stripe card with live form). For Claviq: prototype cards that look like the product. Trade-off: costs design time; must not imply real clients or metrics.
7. **Hover-play video or animated preview on cards** (GSAP showcase, Godly). Trade-off: weight on mobile; poster plus `preload="none"`, no autoplay on touch.
8. **Scroll-linked reveals with GSAP ScrollTrigger, translate and opacity only**, 0.8 s ease-out, once. Trade-off: motion fatigue; limit to hero, section heads and cards.
9. **Near-zero chrome elsewhere** (Rauno, Paco). Let whitespace and type scale carry the page. Trade-off: less "wow", so use sparingly in the hero.
10. **Skip WebGL and canvas-only navigation** (Resn, Lusion, Active Theory). Trade-off: gives up award-bait, but keeps Lighthouse, accessibility and a skimmable pitch.
