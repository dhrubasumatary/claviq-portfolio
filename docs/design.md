# design

what the page looks like, how it moves, and why. the code is the source of truth for exact values: tokens in `app/globals.css`, motion numbers in `lib/motion.ts`, content in `lib/prototypes.ts`.

## direction

the page is a specimen sheet, not a landing page. there are five prototypes, so the page behaves like a catalogue: hairline frames, mono labels, one large headline, then the exhibits. ink (dark) and paper (light) sections alternate. lime shows up only where something is actionable or live.

the aim is one job: get a prospect to a prototype in one click. the page has a hero, a prototypes section, a method strip ("From first search to second order.") and a contact band, and nothing else.

hard constraints from the brief, all still true in the code:

- no green, no gradients, no shadows, square corners
- no glassmorphism, cursor glow, marquee or looping animation
- no invented clients, testimonials or result numbers
- contact is `sales@claviq.ai`, a plain `mailto:` link
- an `antislop` script (`npm run antislop`) fails `npm run verify` (not `npm run build`) on emoji, gradients, shadows and a list of banned words in `app/`, `components/`, `lib/` and `public/`

## tokens

defined once in `:root` in `app/globals.css`, exposed to tailwind through `@theme inline`.

| token | value | use |
|---|---|---|
| `--ink` | `#11130f` | dark sections and the `<html>` background |
| `--surface` | `#191c16` | cards and mock windows |
| `--paper` | `#eaece3` | light sections |
| `--lime` | `#d0ec91` | the only saturated colour |
| `--muted`, `--body-dark` | `#a4a79d`, `#b8bcaf` | secondary and body text on dark |
| `--mono-paper` | `#646c5c` | mono labels on paper |
| `--rule`, `--light-rule` | `#363a30`, `#c9cdc1` | hairlines on dark and on paper |

fonts are Instrument Sans (display and body) and IBM Plex Mono (labels), loaded with `next/font/google`. `scripts/contrast.mjs` checks the text and background pairs against WCAG AA (4.5:1) and is part of `npm run verify`.

the dither cell is 6 px (`--cell`, `DITHER_CELL` in `lib/motion.ts`). it is used by the hero veil and the route transition so both dithers share one grain size. 4 px was the first plan, but it failed the paint-time check under 4x CPU throttle, so 6 px is the fallback. the paint-time check (A9 in `scripts/verify.mjs`) is still flaky on some runs, see the known limits in [`decisions.md`](decisions.md).

## sections

- **header**: logo, three anchor links, the `sales@claviq.ai` link. on phones it collapses to a menu. a one pixel lime line at the top shows scroll progress.
- **hero**: one headline, a short lead, a primary link to the prototypes, and five industry chips (healthcare, real estate, consumer / d2c, financial services, government services). the dither key sits beside the text. at tall phone viewports the layout composes the key and text as one unit instead of pinning them to fixed positions.
- **prototypes** (paper): the heading "See it in your industry." and five cards. each card holds a css-built product mock labelled "Sample data", the industry name and a one-sentence moment that shows what claviq would do. a live card ends with "Open the prototype". on phones the cards sit in a horizontal swipe row; on desktop they are a grid with the fifth card centred and wide.
- **method** (ink): three steps (find, win, keep), each with "The moment" and "What Claviq does" lines that show a concrete sample input and output.
- **close** (lime): the contact band.
- **footer**: wordmark, mailto link, back to top.

## the key

the hero key is a pre-rendered png (`public/key.png`, `public/key-m.png` for phones), not a runtime canvas or webgl scene. `npm run gen:key` writes both. `lib/key.ts` holds the geometry, `scripts/gen-key-3d.mjs` lights it as a heightfield and reduces tone with a 4x4 Bayer matrix. the file contains only three values: lime, the rule colour and transparent, so it reads as printed, not rendered. the claviq mark is engraved into the bow. a pointer tilt (`components/motion/KeyTilt.tsx`) is loaded after idle on hover-capable pointers only.

## motion

principle: motion costs time, so spend it in three places only: the hero entrance, route and cta transitions, and one reveal per section. everything else is a state change under 300 ms.

tokens are in `lib/motion.ts` and mirrored in css:

- curves: `--ease` (expo out) for entrances, `--ease-ctl` (quart out) for controls, `--ease-io` for the transition
- durations: 150 ms press, 250 ms small state change, 700 ms reveal, 900 ms hero
- hero timeline (ms from first paint): words 120, key 150, cta 700, chips 850, settled 1200

**hero entrance.** the headline is split into words on the server, so it is in the first html and needs no javascript. the entrance is css keyframes. a dithered veil covers the key and resolves in cells.

**scroll reveals.** `MotionProvider` watches elements with `data-reveal` through an `IntersectionObserver` and sets `data-in` once. css does the movement. there is no ScrollTrigger. elements already scrolled past are revealed at once. an element only takes its hidden start state once the visitor scrolls towards it, so anything never scrolled to (a full-page capture, print, a link preview) stays visible.

**page transition.** internal links (`TransitionLink`) run a Bayer-dithered canvas cover, then reveal the destination. covers last 240 to 320 ms and reveals 340 to 400 ms (`TRANSITION` in `lib/motion.ts`), so a full transition stays under 800 ms. the `short` timing (240 ms cover, 360 ms reveal) is used for links to nearby anchors on the same page, such as the header index and chips. it never locks input. a second click retargets, and a wheel, touch or key press skips it. a watchdog (1.2 s) and a hard stop (2.6 s) end it if something goes wrong. the cover grows from the click position. keyboard activation and reduced motion skip the canvas and jump straight to the target with a short heading fade. the canvas is 2d, not webgl, so there is no shader compile on the click path.

**live demos in the mocks.** each mock plays a short scripted sequence once, when it is half visible: a message types, a chip changes state, a row appears. `components/motion/useDemo.ts` drives it. the server renders the final state, so with no javascript, with reduced motion, or after the demo has run, the mock shows the same finished frame. hidden parts keep their space, so playing a demo never changes the page height.

**smooth scroll.** Lenis loads after idle, only on hover-capable pointers (`(hover: hover)`), and not under reduced motion. it uses a 0.9 s ease-out settle and steps aside while tab moves focus.

## accessibility

- one `h1`, a skip link that is a plain anchor, visible 2 px focus outlines, real `<a>` and `<button>` elements
- the mocks are `aria-hidden`: they are decoration with sample data, not content to announce
- `prefers-reduced-motion`: no entrance animation, no veil, no tilt, no Lenis, no demos, no canvas transition
- focus moves to the destination heading after a transition
- the whole page works with javascript off: the server html is the final state, and a small inline script adds a `js` class that only turns on the animation start states
- text wraps with `text-wrap: balance` and `pretty`, touch targets are sized for thumbs, safe-area insets apply to header and footer

## performance

- gsap and the dither engine are imported when the browser is idle (`lib/transition.ts`), and Lenis after idle, so neither is in the critical path. moving them out took first-load js for `/` from 195.5 KB to about 150 KB gzip.
- the hero text is server-rendered, the key png is preloaded, fonts use `next/font` with size-adjusted fallbacks, and mock demos reserve their space, so layout shift stays near zero.
- the last recorded Lighthouse run (software rendering, simulated throttling): desktop 100 / 100 / 100 and mobile 98 / 100 / 100 for performance, accessibility and best practices. seo scores 60 on purpose, because the page sets `noindex`.
- known miss: mobile largest contentful paint was 2.5 s under simulated throttling, against the 1.7 s gate. see the known limits in [`decisions.md`](decisions.md).
