# ELEVATE: what it takes to beat claviq-flax

Every later feature in task-claviq-visual-redo must read this file and check its work with `npm run compare` (side-by-side JPEGs in `docs/screenshots/compare-<area>-<width>.jpg`, ours left, flax right).

The bar is not "match flax". Flax is the floor. Where we only match, we lose, because flax is the client's own reference and has more content. We win only where our section is visibly more crafted at the same glance.

## How the numbers were taken

- Flax: `https://claviq-flax.vercel.app/`, Playwright Chromium, 1440x900 and 390x844, `getComputedStyle` after 2.5 s settle. Probe scripts: `.scratch/h.mjs`, `.scratch/m.mjs` (outside the repo).
- Ours: `next start -p 3000` on commit c069693.
- Reference images: `docs/research/flax-ref/` (scroll positions `flax-900..6300.png`, `flax-footer-full.png`, `flax-390-hero.png`, `flax-390-cards.png`, `flax-390-footer.png`, `flax-audit-hover.png`, `flax-industry-hover.png`, `live-hero.png`, `live-foot.png`).
- "Before" compare set: `.scratch/before/compare-*.jpg` (untracked).

## Measured side by side

| Token | Flax 1440 | Ours 1440 | Flax 390 | Ours 390 |
|---|---|---|---|---|
| Header height | 89px, bg #11130f, 1px rule | 89px | 77px | 69px |
| Header wordmark | Instrument 40px / 500 / ls -2.6px | logo svg, 44px tall | 35px / ls -2.275px | 44px tall |
| Container side padding | 59.04px | 59px | 24px | 24px |
| h1 | 110.88px / 400 / ls -7.2072px (-0.065em) / lh 0.99 | 120.96px / ls -7.86px | 55px / ls -3.3px | 54px / ls -3.51px |
| h1 lines | 4 lines, last line lime | 2 lines, second lime | 4 | 4 |
| Hero body | 16px / lh 1.6 / #b8bcaf / width 465px | 16px | 15px / lh 1.65 | 16px |
| Primary button | 14px / 500 / pad 16px 22px / 56px tall / keyhole glyph | 16px / pad 0 24px / 56px | 12px / 54px tall | 16px / 56px |
| Primary button hover | bg lime to paper #eaece3, 0.25s | lime variant | same | same |
| Text link | 13px, 1px #363a30 underline, hover color lime | 15px underline | 13px | 15px |
| h2 | 110.88px / ls -7.2072px (same as h1) | 92.16px / ls -5.53px | 58px / ls -3.77px | 44px / ls -2.64px |
| h3 row titles (industries) | 57.6px / ls -2.592px (-0.045em) | card title ~48px | n/a | n/a |
| h3 method items | 33px / ls -1.155px | 64px lime "/01" numerals | n/a | n/a |
| Mono labels | IBM Plex Mono 9px / ls 0.675px (0.075em) / uppercase / #9faa90 or #a4a79d | 10px / ls 0.75px | 9px | 10px |
| Section padding | 100.8px (0.07 x 1440); first paper section 129.6px | 129.6px | 56px | 88px |
| Close band | bg #d0ec91, pad 86.4px, 506px tall, 2 columns (h2 left, copy + button right) | pad 115.2px, 598px, one column | pad 45px 0 60px | pad 72px |
| Footer | 940px: directory row + back to top + giant wordmark + legal row | 511px: giant wordmark + meta row only | 957px | 305px |
| Footer giant wordmark | DIV 377.28px / 500 / ls -33.2px / lh 0.96 | 316.8px / ls -20.6px | scaled | 88px |
| Grain | `/images/grain.png` on `::after`, opacity 0.045 screen on dark, 0.032 multiply on paper, on every section and the footer | hero only (globals.css line 470) | same | same |
| Hero key | one PNG 1080x1080, ordered dither, `image-rendering: pixelated`, rendered 653x653 at x 713 | 3D-shaded key PNG 605x605 with soft glow, overlaps the h1 | 327x262, below h1 | 328x328, above h1 |

## What the before captures show (read the JPEGs)

1. Hero 1440: our key is a glossy, airbrushed 3D object with a blur glow. It overlaps the comma of the h1 and reads as clip art. Flax's key is chunky ordered-dither dots, flat lime, no glow, and sits in its own column. This is the "big ass key" complaint. The fix is art direction, not size alone.
2. Hero 390: our key sits ABOVE the eyebrow and h1, so the first thing on a phone is an object, not a sentence. Flax leads with the h1 and puts the key below it.
3. Cards 1440: our four cards are 649x667 dark tiles with dot-grid backgrounds and generic placeholder lists ("Contact 01 / Due this week / SENT", "Enquiry 01 / NEW"). They do not say what is specific to dental recall, property enquiry, D2C reorder or financial pipelines. Flax's industries list is four 108px rows, 57.6px titles, mono sub-labels, arrow, lime-on-hover. Flax looks calmer and more expensive with less.
4. Method 1440: our "/01" numerals at 64px lime shout louder than the h2. Flax uses 9px mono "/01", a 1px top rule per column, a 33px h3 word and a 16px muted line.
5. Close 1440: flax uses a top rule, mono eyebrow, a 3-line h2 left and a copy + button column right. Ours is a one-column h2 and button with an empty right half.
6. Footer 1440: ours is only the giant word plus three mono items, and the email sits on a different baseline (y 409 vs 399). Flax has a full directory row above the word.
7. Sticky header covered the cards capture before the compare script hid it; the "Skip to prototypes" link was visible in the cards area. Both are capture artefacts now handled in `scripts/compare.mjs`, but check the skip link is truly hidden until focus.

## Ranked recommendations

Ranked by visual impact on the first glance a client gives the link. Each item names the file it implies.

### 1. Hero key art direction (highest impact)

- Replace the shaded 3D key with a flat ordered-dither raster. Generate in `scripts/gen-key-3d.mjs` (or a new `scripts/gen-key-dither.mjs` wired into `npm run gen:key`): render the key silhouette at 1080x1080, then quantise with a 4x4 or 8x8 Bayer matrix to TWO colours only (lime #d0ec91 and transparent). No grey ramp, no glow, no blur, no drop shadow. Cell size at display: 6 to 8 css px at 1440 so dots read as print, matching flax's visible dot size.
- Beat flax: our KeyMark path (`M8 24V8h16M8 16h8v8M16 8v8h8`) is the brand mark. Build the hero object from that mark extruded into a key bow, so the hero art IS the logo. Flax uses a generic key. This is a real point of difference.
- `components/HeroMark.tsx` + `app/globals.css`: `image-rendering: pixelated`, width `min(653px, 45vw)` at 1440, its own grid column (columns 8 to 12), never overlapping the h1 glyphs. Remove the CSS glow/shadow on `.key-img`.
- 390: key goes BELOW the h1, width 327px max height 262px (flax values), centred.
- Motion: keep the dither veil reveal (`lib/heroVeil.ts`) but drive it as dots switching on in Bayer order over 900ms, not a fade. Reduced motion shows the final frame.
- Avoid: 3D shading, specular highlights, chromatic glow, any rotation tilt over 6deg.

### 2. Hero type, copy and rhythm

- `app/globals.css` `.h1`: 110.88px (clamp to 55px at 390), ls -0.065em, lh 0.99. Our 120.96px is larger than flax and crowds the key.
- `components/Hero.tsx`: copy currently "Four prototypes, built for revenue." Keep the pitch framing but write it in the client's voice, for example a 3 to 4 line h1 with the last line lime. Source phrases from context key_patterns ("Get found. Get chosen. Get chosen again.").
- Replace the four mono category labels at the hero bottom with a 3 column row like flax (01 / Get found. arrow) or, better, four rows that are the actual links to the four prototype cards with their category names at 20px Instrument, mono index, arrow, 1px rules between columns. These must link to `#prototypes` anchors.
- Primary button: 14px / 500 / pad 16px 22px, hover bg #eaece3 over 0.25s, trailing glyph. Use our KeyMark as the glyph instead of flax's keyhole, so it beats rather than copies.

### 3. Prototype cards (the content the pitch exists for)

- `components/mocks/*Mock.tsx`: each mock must show the one moment specific to its category, with sample data that is obviously illustrative but category-true. Examples: Healthcare (RecallMock): a recall list with "6-month hygiene recall", appointment slot chips, "Reminder sent / Booked" states. Real Estate (EnquiryMock): a property enquiry thread with a listing thumbnail block, "Replied in 40s" style timer shown as sample, viewing slot. Consumer / D2C (ReorderMock): an order timeline with a reorder nudge at day 28 and a basket line. Financial Services (PipelineMock): a pipeline board with stages Enquiry, Fact-find, Proposal, Signed. No real client names, no invented results; label "Sample data".
- Remove the dot-grid tile background behind every mock. It repeats four times and reads as filler. Use a flat #191c16 surface with one 1px #363a30 frame and the grain overlay.
- Card typography: index "01 / HEALTHCARE" mono 9px ls 0.075em; title 57.6px ls -0.045em (flax h3); one muted 16px line; footer "Demo link shared on request" mono 9px.
- Hover (pointer only): title to lime, arrow translates 4px up-right, mock lifts 1 state (for example a row toggles to "Booked"), 0.25s. Flax only recolours the title; animating the mock state is how we beat it.
- Order and data stay as `lib/prototypes.ts` defines: Healthcare, Real Estate, Consumer / D2C, Financial Services, url and preview empty.

### 4. Footer (the "logo at the bottom" complaint)

- `components/Footer.tsx`: add the flax directory row above the giant word: lockup (KeyMark lime + wordmark 40px/500/ls -2.6px with lime text dot), one line "AI for revenue growth." at 20px, a mono tagline, then columns (Sections: Intro, Prototypes, Method, Contact; Contact: sales@claviq.ai, Guwahati, Assam / Orlando, Florida). Then "Back to top" mono with an up arrow, right aligned.
- Giant word: 377.28px / 500 / ls -0.088em (-33.2px) / lh 0.96, lime TEXT dot (a "." glyph coloured lime), not a square span. Our current square `.footer-dot` is what looks wrong next to flax. On 390 scale with `font-size: 26.2vw` so it spans the width.
- Legal row: three mono 9px items on ONE baseline (`align-items: baseline`), 1px rule above.

### 5. Header

- `components/Header.tsx` + `components/Logo.tsx`: render the wordmark as live text (Instrument 40px / 500 / ls -2.6px, lime "."), KeyMark svg in lime. 390: 35px, header 77px.
- Nav: mono 10px uppercase index items are fine and differ from flax deliberately; keep, but add the lime active underline that tracks the section (already in `components/motion/HeaderIndex.tsx`), and make sure it never sits over the cards in a way that hides card tops on load.

### 6. Section rhythm and colour alternation

- `app/globals.css`: section padding 100.8px at 1440 (7vw), 56px at 390. Ours is 129.6px / 88px, which makes the page feel empty rather than spacious.
- Alternate ink and paper like flax: hero ink, prototypes paper (keep), method PAPER is flax's choice; ours is ink. Keep method ink only if prototypes stay paper; otherwise the page reads ink, paper, ink, lime, ink which is fine. Do not have two ink sections touch without a 1px rule.
- Every section head: 1px top rule, mono eyebrow left ("02 / Prototypes"), mono right tag ("Claviq / Revenue by design" style), h2 at 110.88px for the section title. Our h2 at 92px is smaller than flax.

### 7. Method

- `components/Method.tsx`: three columns each with a 1px top rule, mono "/01", 33px h3 word ("Diagnose.", "Build.", "Prove."), 16px muted line. Drop the 64px lime numerals. Add a single text link under the columns.

### 8. Close band

- `components/CloseBand.tsx`: top rule, mono eyebrow, h2 on columns 1 to 7 at 110.88px over 3 lines, right column with a 24px Instrument sentence and the ink button (14px / pad 16px 22px, label "Email sales@claviq.ai", arrow). Band padding 86.4px. Mobile 45px top 60px bottom.

### 9. Grain and texture

- Add `public/images/grain.png` (a 256x256 tileable noise generated with node, not downloaded from flax) and a `.grain::after` rule: `background-image: url(/images/grain.png); opacity: .045; mix-blend-mode: screen` on ink, `.032` multiply on paper and lime. Apply to every section and the footer, `pointer-events: none`, no animation.

### 10. Micro-interactions that beat flax

Flax has colour-only hovers. Add these, all disabled under `prefers-reduced-motion`:
- Buttons: bg swap 0.25s plus the trailing glyph moves 3px.
- Text links: underline draws left to right with `background-size` 0 to 100% over 0.3s.
- Section h2: line-by-line mask reveal (already `data-reveal="words"`), 60ms stagger, ease `cubic-bezier(.2,.7,0,1)`.
- Footer word: mask rise on enter (already present), keep.

## What to avoid

- Glow, blur, soft shadows, gradients on the key or cards.
- Generic placeholder rows ("Contact 01", "Enquiry 01") that do not name the category's real workflow.
- Large decorative numerals competing with headings.
- Copying flax copy word for word in headings; use the claviq.ai voice phrases from context key_patterns.
- Em dashes, invented metrics, client names or testimonials.

## External craft references (walked with Playwright, 1440x900)

Probe: `.scratch/refs.mjs`. Screenshots: `docs/research/flax-ref/ref-<site>-hero.jpg` and `ref-<site>-1800.jpg`.

| Site | h1 | h2 | Body | Section padding | Notes |
|---|---|---|---|---|---|
| [Linear](https://linear.app/) | Inter 64px / 510 / ls -1.408px (-0.022em) / lh 1.0 | 48px / ls -1.056px, colour #8a8f98 | 15px / lh 24px / #8a8f98 | 128px top and bottom | 94 elements with 1px borders on first screen. Three-column feature row: mono "FIG 0.1" label top left, line-drawn isometric figure, 15px title, 15px muted body, 1px vertical rules between columns. |
| [Vercel](https://vercel.com/) | Geist 64px / 400 / ls -3.84px (-0.06em) | 56px / 450 / ls -3.36px | Geist Mono 16px for supporting lines | grid driven, not padded | Tight negative tracking at every heading size, mono for secondary copy. |
| [Basement Studio](https://basement.studio/) | Geist 87px / 600 / ls -3.48px / lh 0.9 | 24px muted | 12px UI | full-bleed | Lowercase wordmark "basement." with a period, same device as ours. Hero is a full 3D room; the craft is in one dense, specific scene, not a floating object. |
| [Lusion](https://lusion.co/) | Aeonik 36px / lh 1.1 | 21.6px / lh 1.4 | 14px / 500 | n/a | Small type, the 3D work carries the page. Not our model: our story is type-led. |
| [Rauno Freiberg](https://rauno.me/) | 32px / 500 | n/a | n/a | n/a | Contact email set at 85px as the main object. Proves a single oversized mailto can be the close. |

What this adds to the recommendations above:
- Linear's "FIG 0.1" device is the cleanest way to make our four mocks read as deliberate artefacts. In `components/PrototypeCard.tsx` label each mock "FIG 01 / Recall" etc. in 9px mono at the top left of the mock frame, separate the frames with 1px #363a30 vertical rules, and draw the mocks in hairline strokes plus one lime state, not filled grey rows.
- Vercel and flax agree on tracking: -0.06em to -0.065em on display sizes. Apply one token, `--track-display: -0.065em`, to h1, h2 and the footer word in `app/globals.css`, and -0.045em at h3 size.
- Rauno: in `components/CloseBand.tsx` the email link itself can be the 2nd largest type on the page (for example 64px Instrument, underline draws on hover), which beats flax's small dark button for a pitch whose only call to action is an email.
- Basement and Lusion both show that a 3D hero only works when the scene is rich and specific. We are not building that, so the hero key must commit fully to flat print dither (recommendation 1) instead of sitting halfway between 3D and print.
