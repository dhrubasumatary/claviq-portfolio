# PLAN: Claviq prototype showcase (Next.js)

> Frozen planning record. The shipped code is the source of truth where they differ: data lives in `lib/prototypes.ts` (with `previewSize`), copy is in the components and `lib/prototypes.ts`, and timings are in `lib/motion.ts`. Section-level drift (copy tables, reduced-motion wording, load timeline, ScrollProgress, arrow timing) is listed in `docs/REVIEW-RESPONSES.md`.

Evidence for every choice is in [`DESIGN-RESEARCH.md`](DESIGN-RESEARCH.md) (cited as DR n) and the notes under `docs/research/`. This plan is the contract for the build. The two agent briefs in `docs by other agents/` were a starting point; DR 4.2 lists every place this plan departs from them and why.

Scope: a private, one-page pitch link for Claviq (B2B AI revenue consulting, claviq.ai). Four prototype cards, a method strip, a contact close. Judged on UI craft and motion. It must clearly beat claviq-flax.vercel.app and claviq.ai on the two things we measured: how fast and how purposeful interaction is (DR 1).

## 1. Design direction and rationale

**Direction: a specimen sheet, not a landing page.** The product is four working prototypes, so the page behaves like a catalogue of exhibits: hairline frames, mono index labels, one large headline, then the exhibits. Ink and paper alternate like pages in a folder. Lime appears only where something is live or actionable.

Why this and not a copy of the client's layout:

1. The client's home is a services site (engine rows, insights, dropdown nav) and is 8,087 px tall. Ours has one job: get a prospect to a prototype in one click. Shorter and more focused wins on purpose.
2. The client's identity is carried by one asset (the key sculpture) and one effect (the 3.3 s flight). We carry identity with the key mark drawn at large size, one dither grain, hairlines and mono labels, so every surface looks like the same system (weakness 4 in DR 1.2).
3. Restraint is the premium signal in the closest references (Linear, Vercel, Rauno, Ramp; DR 2). We spend motion on three things only: the hero entrance, the CTA transition, and the card reveals. Everything else is a state change under 300 ms.

**What "better" means here, measurably.** The client's one big interaction costs 3.3 s with input locked. Ours is at most 800 ms, never locks input, starts reacting inside 100 ms, and the same engine serves every internal navigation instead of one button (DR 1.1). Acceptance criteria are in section 12.

Hard constraints (from the task): no green, no gradients, no shadows, radius 0, no glassmorphism, no cursor glow, no marquee, no looping animation, no invented clients, testimonials or numbers, contact `sales@claviq.ai`, four cards only (no GovTech).

## 2. Stack

Next.js (latest stable that installs; App Router, Turbopack), React, TypeScript strict, Tailwind CSS, GSAP (core + ScrollTrigger), Lenis, `next/font/google` (Instrument Sans variable, IBM Plex Mono 400 and 500). App at repo root, no env vars. ESLint with `next/core-web-vitals`. Pin versions in `package.json`; commit `package-lock.json`. Rationale: DR 5.

## 3. Design tokens

Define in `app/globals.css` first, as CSS variables, then expose to Tailwind in `tailwind.config.ts` (or `@theme` for Tailwind 4) so classes and variables cannot drift.

### 3.1 Colour

| Token | Value | Use |
|---|---|---|
| `--ink` | `#11130f` | Dark sections, `<html>` background |
| `--surface` | `#191c16` | Cards |
| `--paper` | `#eaece3` | Light sections |
| `--lime` | `#d0ec91` | The only saturated colour |
| `--muted` | `#a4a79d` | Secondary text on dark |
| `--body-dark` | `#b8bcaf` | Body on dark |
| `--link` | `#c8cbc0` | Text links on dark |
| `--rule` | `#363a30` | Hairlines on dark |
| `--light-rule` | `#c9cdc1` | Hairlines on paper |
| `--mono-paper` | `#646c5c` | Mono labels on paper |
| `--card-hover` | `rgb(92,102,75)` | Card border on hover |
| `--btn-hover` | `rgb(44,50,36)` | Dark button hover |

Rules: `html` background is `--ink` in the first CSS bytes (inline in the root layout `<style>` is acceptable) so no white frame can appear (DR 1.2, item 10). `color-scheme: dark`. No other colours. Lime on paper is not used for text (contrast).

### 3.2 Type scale (Instrument Sans display and body, IBM Plex Mono labels)

| Role | Size | Weight | Tracking | Line height |
|---|---|---|---|---|
| H1 | `clamp(52px, 7.6vw, 110px)` | 400 | `-0.065em` | 0.99 |
| H2 (section) | `clamp(36px, 4.4vw, 64px)` | 400 | `-0.05em` | 1.02 |
| Card title | `clamp(42px, 3.8vw, 54px)` | 400 | `-0.045em` | 1.0 |
| Lead | 16px (mobile 16) | 400 | 0 | 25.6px, max 465px |
| Method line | `clamp(22px, 2vw, 28px)` | 400 | `-0.02em` | 1.25 |
| Wordmark (header) | 40px desktop, 28px mobile | 500 | `-2.6px` desktop, `-1.8px` mobile | 1 |
| Wordmark (footer) | `clamp(88px, 22vw, 320px)` | 500 | `-0.065em` | 0.85 |
| Mono label | 10px | 400 | `0.75px`, uppercase | 1.4 |
| Mono interactive label | 12px | 400 | `0.75px`, uppercase | 1.4 |

Rules: typographic quotes and apostrophes (’ “ ”) in all visible copy. Mono at 10 px is for non-interactive labels only; anything clickable or needed to understand state is 12 px minimum. `font-display: swap`, `adjustFontFallback` on (size-adjusted fallback, no layout shift), preload Instrument Sans only. Reuse the fallback metrics recorded in `git show feat/claviq-portfolio-site:RESEARCH.md` if `next/font` does not produce them.

### 3.3 Spacing and layout

Strict 4 px scale. `--gutter: clamp(24px, 6vw, 32px)` below 900 px; `clamp(22px, 4.1vw, 80px)` from 900 px (live desktop value, DR 4.1). `--section-space: clamp(88px, 9vw, 148px)`. Header padding 34 px 58 px desktop, `--gutter` mobile. Max content width 1440 px, centred, with full-bleed hairlines.

Grid: 12 columns from 1100 px, 8 from 900 to 1099, 4 below, column gap 24 px. Showcase is a strict 2x2 at 900 px and up (cards span 6 of 12), single column below. Regular grid, no bento. Hairlines are 1 px, full-bleed, `--light-rule` on paper and `--rule` on dark.

### 3.4 Shape and depth

`border-radius: 0` everywhere (enforced by a Tailwind plugin that zeroes `rounded-*` or by never using them; the anti-slop script greps for it). No `box-shadow`, no `filter: drop-shadow`, no gradients, no `backdrop-filter`.

### 3.5 Dither cell

One grain for the whole site: `--cell: 4px`. Used by (a) the hero key mark fill, (b) the card mock previews' dotted backgrounds, (c) the transition canvas. This is the fix for DR 1.2 item 4. A single constant `DITHER_CELL = 4` in `lib/motion.ts` is the source; CSS reads `--cell` from the same number.

## 4. Information architecture and routes

One page, `/`, plus `not-found`. No invented routes: a case-study page would need content we do not have (DR 4.2). The transition engine still wraps every internal link (`TransitionLink`), so routes added later inherit it with no change, and the 404 page exercises the route path in tests.

Sections and backgrounds, top to bottom: Header (ink, sticky), Hero (ink), Showcase (paper), Method (ink), Close band (lime), Footer (ink). Backgrounds alternate: ink, paper, ink, lime, ink.

## 5. Section-by-section design

### 5.1 Header

Sticky, ink, 1 px `--rule` bottom border that becomes transparent at scroll 0. Left: logo lockup (key mark SVG, "claviq", lime full-stop `<span>`). Centre (desktop only): scroll-spy index in mono 12 px, "01 INTRO", "02 PROTOTYPES", "03 METHOD", "04 CONTACT"; the current item is paper, others `--muted`; each is an anchor routed through the transition engine (short variant, 6.3). Right: `sales@claviq.ai` text link, lime on hover. Under the header, a 1 px lime progress line (`scaleX` from scroll progress, origin left). Mobile: logo and email only, no index.

Logo SVG (inline, `currentColor`, also saved to `public/claviq-logo.svg` and `app/icon.svg`):
`<svg width="32" height="32" viewBox="0 0 32 32" fill="none"><path d="M8 24V8h16M8 16h8v8M16 8v8h8" stroke="currentColor" stroke-width="3"/></svg>`

### 5.2 Hero (ink, min-height `100svh` minus header, content aligned to the bottom)

Left column (cols 1 to 8): mono eyebrow "Claviq / Prepared for client review"; H1 "Working prototypes," then "built for revenue."; lead paragraph (max 465 px): "Four prototypes from the Claviq Revenue Engine, which helps companies find customers, win the sale and keep them coming back. Each one opens as a working demo with sample data."; primary CTA, a square lime button, label "See the prototypes" with a down arrow, 56 px high, label in Instrument Sans 16 px weight 500.

Right column (cols 9 to 12, desktop only): a 1 px `--rule` frame holding the key mark at about 320 px, drawn large as a stroke. On load the path draws with `stroke-dashoffset` over 900 ms; then a static 4 px Bayer pattern fills the shapes in lime at 100 percent on the stroke and a lower density in the interior (SVG `<pattern>`, no canvas). Above the frame: mono "KEY / 01". It is decorative, `aria-hidden`. On mobile the frame moves above the H1 at 40 percent of the width. No loop.

Below the fold line of the hero: a hairline row of four mono index chips "01 HEALTHCARE", "02 REAL ESTATE", "03 CONSUMER / D2C", "04 FINANCIAL SERVICES", each an anchor to its card, so a prospect can jump straight to the vertical they care about. This is the purposeful use of the hero's empty width and answers "show the work first".

### 5.3 Showcase (paper)

H2 "Four prototypes." with mono label "02 / PROTOTYPES" and the one-line caption "Sample data only. Links open when each prototype goes live." (honest, and explains the disabled state without inventing). Strict 2x2 grid, 1 px `--light-rule` gutters drawn as borders, no radius.

Card (`PrototypeCard`), top to bottom, on `--surface` with a 1 px `--rule` border:
1. Preview frame, `aspect-ratio: 16/10`, ink, 1 px `--rule` inner border, mono "SAMPLE DATA" tag at top right (10 px, `--muted`). Contains a pure HTML/CSS product-window mock (5.3.1) while `preview` is empty, or an `<img>` with explicit `width` and `height` once set.
2. Mono label "01 / HEALTHCARE" (10 px, `--muted`).
3. Industry name at card-title size.
4. Value prop in `--muted`, 16/25.6.
5. Action row: if `url` is set, "Launch prototype ↗" as a text link and the whole card is one `<a target="_blank" rel="noopener noreferrer">`. If empty, a non-link `<article>` with mono 12 px "Link coming soon" and `aria-disabled="true"`. Never `href="#"`.

#### 5.3.1 The four mocks (decorative, `aria-hidden`, no metrics)

All use placeholders, never realistic names or figures: "Contact 01", dates only as "Due this week", times omitted.
1. Healthcare: "Recall due" list, four rows, each row a square status chip. Rows animate once on reveal: chip text "DUE" becomes "SENT", staggered 120 ms, 400 ms per swap.
2. Real Estate: an incoming-enquiry panel (one line of generic placeholder text, "Enquiry received") and a "Reply sent" state that appears after 500 ms.
3. Consumer / D2C: a two-bubble thread, square bubbles, a reminder message then a reply placeholder.
4. Financial Services: an enquiry list with three chips "NEW", "FOLLOWED UP", "BOOKED" shown as states, not counts.

The swaps replay only on the first reveal (`once`). Under reduced motion the final state is shown statically. These mocks are the "show the product" idea (DR 2, Linear and Stripe) without claiming results.

### 5.4 Method (ink)

H2 "Diagnose. Build. Prove." Three columns with mono indexes /01 /02 /03 and: "Find where revenue is lost.", "Connect the tools your team already uses.", "Agree the starting numbers. Measure the change." Column dividers are 1 px `--rule`. Each divider draws (`scaleX` or `scaleY`) once on reveal, 800 ms.

### 5.5 Close band (lime)

H2 in ink: "Prepared exclusively for client review." A square ink button with lime text, "Talk to Claviq", `href="mailto:sales@claviq.ai"`. Hover: background `--btn-hover`, arrow translates (3px, -3px) over 400 ms on `--ease`. The band enters with a `clip-path: inset(100% 0 0 0)` to `inset(0)` over 800 ms the first time it is in view.

### 5.6 Footer (ink)

Giant "claviq" wordmark ending in a lime square (not round) full-stop. Beneath it, in mono: "Guwahati, Assam / Orlando, Florida" and "© 2026 CLAVIQ PRIVATE LIMITED". The wordmark rises once in a mask on reveal. The email is repeated as a text link.

## 6. Motion

### 6.1 Tokens (`lib/motion.ts` and CSS variables, one source)

| Token | Value | Use |
|---|---|---|
| `--ease` | `cubic-bezier(.16,1,.3,1)` | Entrances, reveals, arrows. This is the client's own token, kept for mergeability. |
| `--ease-ctl` | `cubic-bezier(.25,1,.5,1)` | Hover, press, colour (ease-out quart; DR 1.4) |
| `--ease-io` | `cubic-bezier(.65,0,.35,1)` | On-screen morphs only |
| `--dur-1` | 150 ms | Colour, border, underline, press |
| `--dur-2` | 250 ms | Small moves |
| `--dur-3` | 400 ms | Arrows, status swaps |
| `--dur-reveal` | 700 ms | Line reveals, card entrances |
| `--dur-hero` | 900 ms | Key mark draw |
| `--stagger-word` | 45 ms | Words within a headline |
| `--stagger-card` | 90 ms | Cards in the 2x2 |
| exit rule | 0.6x the entry | All exits |
| press | `scale(.97)` over 150 ms | Buttons and cards on `:active` |

GSAP equivalents: `--ease` is `expo.out` (close) for tweens, `--ease-ctl` is `power3.out`. Only `transform`, `opacity` and `clip-path` are animated. Never `width`, `height`, `top`, `left`, `margin` or `box-shadow`. `will-change` is set only during a tween and removed after.

Budget rules: one large-area motion at a time; no motion runs longer than 5 s without a stop control (there is none, so nothing runs that long); no looping motion anywhere.

### 6.2 Load sequence

Goal: text is visible on the first paint and the motion adds, never delays. Mechanism: server-rendered markup plus CSS `@keyframes` (not JS), so it runs before hydration and cannot flash (DR 1.2 item 10).

| t (ms) | Event |
|---|---|
| 0 | HTML paints on ink. Header, eyebrow and lead are visible (opacity 1). |
| 0 to 700 | H1 words rise from `translateY(105%)` to 0 inside `overflow:hidden` masks, delay `calc(var(--i) * 45ms)`, 700 ms `--ease`. Masks have `padding: 0 1px .08em` and `margin-bottom: -.08em` to avoid clipping tracking and descenders. |
| 120 | Eyebrow and lead fade in (`opacity`, 400 ms `--ease-ctl`). |
| 240 | CTA rises 12 px and fades, 500 ms. |
| 300 | Key mark path draws, 900 ms `--ease`; the pattern fill fades in from 700 ms over 300 ms. |
| 600 | Index chips fade in, 60 ms stagger, 300 ms each. |
| 900 | Settled. No element is still moving. |

The LCP element is the H1 text, present in the HTML with no `opacity: 0` start state (only transform). `html[data-motion]` is set by JS to `ready` once the motion module mounts, to `reduced` under `prefers-reduced-motion: reduce`. Under reduce the keyframes are `animation: none`.

### 6.3 CTA transition (the page-state change)

**What the CTA does.** "See the prototypes" moves the page from the intro state to the showcase state. The transition is the navigation: a dither cover starts at the button, the page jumps while covered, the showcase builds itself as the cover clears. The same engine runs for index-chip clicks, header anchors, and any `TransitionLink` route change.

**Timeline (desktop, total 720 ms; mobile 600 ms).**

| t (ms) | What | Notes |
|---|---|---|
| 0 | `click` (or Enter). The button presses (`scale(.97)`, 150 ms), canvas is shown, tween starts. | No input locked. |
| 0 to 100 | First dithered cells visible, around the button. | Threshold uses `power2.out`, so the cover moves fastest first. The first non-ink pixel lands in frame 1 to 3. |
| 0 to 320 | Cover, `p` 0 to 1, `power2.out`. | Mobile: 260 ms. |
| 320 | Fully covered. Swap: `lenis.scrollTo(target, {immediate:true})`, move focus to the destination heading, update `data-view`. Cover colour is the destination background (paper for the showcase), so there is no dead frame. | Hold time 0 ms. |
| 320 to 720 | Reveal, `p` 1 to 0, `power2.inOut`. The destination's reveals (`data-in`) start at 380 ms, so the first card rises while the cover is half cleared. | Mobile: 340 ms. |
| 720 | Canvas hidden (`display:none`), `data-transition` removed. | |

For comparison, claviq-flax: 3,300 ms, input locked for the full duration, first feedback at the click, 150 ms of flat ink (DR 1.1). Ours is 4.6x shorter, with no lock and no flat frame.

**Dither maths.** Offscreen-sized canvas of `ceil(vw / 4) x ceil(vh / 4)` pixels (`DITHER_CELL = 4`), scaled to the viewport with CSS `image-rendering: pixelated`, `position: fixed; inset: 0; pointer-events: none; z-index: 60`. Each frame writes one `ImageData` with `putImageData`; no per-cell `fillRect`. Per pixel: `g = 0.5 * bayer8[(y&7)*8 + (x&7)] + 0.5 * dist(x, y, origin) / maxDist`. A pixel is covered when `g < p`. `origin` is the centre of the clicked element in canvas coordinates (so the cover grows from where the user acted, DR 1.2 item 5). One pixel in 24 is lime during the cover only, to echo the accent; it clears first. Use Surma's inverted threshold for dark-to-light covers so the density does not read inverted. Bayer table is precomputed once into a `Uint8Array(64)`.

**Interruptibility.**
- A second click retargets: kill the tween, keep current `p`, start toward the new target (no queue).
- Wheel, touch move, Esc or any key press during the cover skips to the reveal immediately.
- Never `preventDefault` on wheel or keys. Never set `overflow: hidden` on `<html>`.
- If the canvas is covered and a route push has not completed by 1,200 ms, force the reveal and let the page settle (watchdog).

**Keyboard.** Keyboard activation (`event.detail === 0`) skips the canvas: instant jump, 150 ms opacity fade-in of the destination heading, focus moves to it. Reason: keyboard actions should not be animated (DR 1.4, Kowalski), and it is the faster path for users who rely on it.

**Fallbacks.**
- No `CanvasRenderingContext2D`: 150 ms opacity flash with the destination colour, then jump.
- `prefers-reduced-motion: reduce`: no canvas. Instant jump, destination heading fades 0 to 1 over 150 ms, focus moves to it.
- Route push (TransitionLink): cover, `router.push` inside `startTransition`, reveal when `usePathname()` changes and the new tree has painted, watchdog at 1,200 ms.

**Loading.** `lib/dither.ts` is imported with `import()` on `requestIdleCallback` (timeout 2 s) and on the CTA's `pointerenter` and `focus`, so the module is ready before the click and the click path has no compile step (DR 1.2 item 12). No WebGL.

### 6.4 Route transitions

Same engine as 6.3, with the origin set to the clicked link, 600 ms total (240 cover, 360 reveal). All internal navigation goes through `TransitionLink`. Only `/` and `not-found` exist now. On route change: `lenis.scrollTo(0, {immediate:true})`, `ScrollTrigger.refresh()` after `document.fonts.ready`, and a one-time `aria-live="polite"` announcement of the new page title.

### 6.5 Scroll

- Lenis: `duration: 0.9`, `easing: t => min(1, 1.001 - 2^(-10t))`, `smoothWheel: true`, `syncTouch: false`, `anchors: false` (anchors go through the transition engine), `autoRaf: false`; driven by `gsap.ticker`, `lenis.on('scroll', ScrollTrigger.update)`, `gsap.ticker.lagSmoothing(0)`. Only mounted under `(prefers-reduced-motion: no-preference)` and `(hover: hover)`. Native scroll on touch.
- Reveals: `ScrollTrigger.batch('[data-reveal]', { start: 'top 85%', once: true, onEnter })` sets `data-in="true"`; CSS owns the motion. Default reveal: `translateY(12px)` and `opacity 0` to rest over 700 ms `--ease`. Headings: per-word mask rise, 45 ms stagger. Cards: 90 ms stagger. Preview frames: `clip-path: inset(50%)` to `inset(0)`, 800 ms `--ease`.
- Progress line: 1 px lime, `scaleX` driven by the Lenis scroll value through one `gsap.quickSetter`, no scrub tween.
- Scroll-spy: four triggers set `aria-current="true"` on the header index; the 55 percent viewport line as in the client's sticky nav.
- No parallax, no pinning, no horizontal scroll sections, no scroll hijack.

### 6.6 Hover, focus, press (only inside `@media (hover:hover) and (pointer:fine)`)

| Element | Effect | Timing |
|---|---|---|
| Primary CTA | background lime to paper | 150 ms `--ease-ctl` |
| Text links | colour to lime, 1 px underline draws from the left (`scaleX`) | 150 ms and 250 ms |
| Card | border to `--card-hover`; ↗ translates (3px,-3px); mock rows lift 1 px and chips brighten; no scale on the card | 250 ms, arrow 400 ms `--ease` |
| Index chips (hero) | text to paper, 1 px bottom rule to lime | 150 ms |
| Close band button | bg `--btn-hover`, arrow (3px,-3px) | 150 ms, 400 ms |
| `:active` | `scale(.97)` | 150 ms |
| `:focus-visible` | 2 px lime outline, 3 px offset, no animation | 0 ms |

On touch, only `:active` press runs. No hover state is required to understand or use any control.

## 7. Accessibility and reduced motion

7.1 Semantics: landmarks `header`, `main`, `footer`; one `h1`; cards are `article`; the showcase list is a `ul`. Decorative mocks, key mark and the transition canvas are `aria-hidden`; the canvas also has `inert`. Skip link "Skip to prototypes" first in tab order. The `lang` is `en`.

7.2 Disabled cards: `aria-disabled="true"`, not focusable, text "Link coming soon". When `url` is set the whole card is a link whose accessible name is "Launch {industry} prototype, opens in a new tab".

7.3 Contrast (checked by script, A12): paper on ink, lime on ink, ink on lime, `--muted` on `--surface` (about 7:1), `--mono-paper` on paper (about 4.6:1) must all reach 4.5:1 for text under 24 px.

7.4 Focus and Lenis: Lenis is stopped when focus moves by keyboard to an off-screen element so native scroll-into-view works; `scroll-padding-top: 88px` on `html`. The transition engine moves focus (`tabindex="-1"`, `focus({preventScroll:true})`) to the destination heading at the cover midpoint, which also announces the change.

7.5 Reduced motion, replace not remove: with `prefers-reduced-motion: reduce` there is no canvas, no Lenis, no key-mark draw, no stagger, no clip-path or translate reveals. Entrances become a 200 ms opacity fade; the CTA jump is instant with a 150 ms heading fade; mocks show their final state. Implemented with `gsap.matchMedia()` so toggling the OS setting while the page is open reverts cleanly, and with CSS `@media (prefers-reduced-motion: reduce)` for the keyframes. Everything is visible with JavaScript disabled (start states are set by the CSS keyframes only after `html.js`, which is added by an inline script in the layout head).

7.6 Targets: all hit areas at least 44x44 CSS px on touch; zoom to 200 percent causes no horizontal scroll; the page works at 320 px width.

## 8. Data model

`data/prototypes.json` (edited by a non-developer) and `lib/prototypes.ts` (types and loader).

```ts
export type PrototypeId = "healthcare" | "real-estate" | "consumer-d2c" | "financial-services";
export type MockKind = "recall" | "enquiry" | "reorder" | "pipeline";

export interface Prototype {
  id: PrototypeId;
  index: "01" | "02" | "03" | "04";
  industry: string;   // "Healthcare"
  name: string;       // short label from the value prop, e.g. "Recall and enquiry follow-up"
  valueProp: string;
  url: string;        // "" until live; then an absolute https URL
  preview: string;    // "" or "/previews/<id>.png"
  mock: MockKind;     // which CSS mock renders while preview is ""
}
```

Entries, in this order:

| index | id | industry | valueProp | mock |
|---|---|---|---|---|
| 01 | healthcare | Healthcare | Recall and enquiry follow-up for dental practices and clinics. | recall |
| 02 | real-estate | Real Estate | Instant lead response for developers, brokerages and agents. | enquiry |
| 03 | consumer-d2c | Consumer / D2C | Reorder reminders that bring customers back. | reorder |
| 04 | financial-services | Financial Services | Enquiry follow-up for advisors, distributors and firms. | pipeline |

`url` and `preview` are `""` for all four. `lib/prototypes.ts` validates at build time: exactly four entries, unique ids, `url` empty or `https://`, `preview` empty or starting with `/previews/`; a failure throws and fails `next build`. README explains how to set `url` (card becomes a link) and `preview` (the mock is replaced by the image), and that a pre-dithered image can fade in on hover (future).

## 9. Performance budget

| Metric | Target | How measured |
|---|---|---|
| Lighthouse Performance, Accessibility, Best Practices, SEO | at least 95, desktop and mobile | `scripts/lighthouse.mjs` on the production build |
| LCP | 1.7 s or less (lab, mobile preset) | Lighthouse |
| CLS | 0 | Lighthouse and a Playwright observer |
| TBT | 100 ms or less | Lighthouse |
| INP on CTA click | 200 ms or less (lab) | Playwright `PerformanceObserver` on `event` entries |
| First JS (home route, gzipped) | 160 KB or less total, of which animation code (GSAP core + ScrollTrigger + Lenis + our code) at most 55 KB | `next build` output and bundle read |
| Transition canvas | mean paint at most 2 ms and max at most 6 ms per frame at 1440x900 with 4x CPU throttle | `scripts/verify.mjs` timing |
| Long tasks during the transition | none above 50 ms | `PerformanceObserver('longtask')` |
| Fonts | 2 families, 3 files, no layout shift | Lighthouse |
| Images | none required; any `preview` has explicit `width` and `height` | review |

Mitigations if a target fails: raise `DITHER_CELL` to 6 (documented fallback, DR 1.3); dynamic-import ScrollTrigger and Lenis after first paint; drop `IBM Plex Mono` weight 500.

## 10. File and component architecture

The next coder can follow this without redoing research. Server components unless marked `"use client"`.

```
app/
  layout.tsx            fonts (next/font), <html class="js"> script, Providers, metadata, ink bg
  page.tsx              composes sections, reads data/prototypes.json
  not-found.tsx         minimal 404 using the same header/footer
  globals.css           tokens FIRST, then base, then component classes, keyframes
  icon.svg              key mark favicon
components/
  Header.tsx            logo, index (client child: ScrollSpy), email, progress line
  Logo.tsx              inline key mark + lockup (lime full-stop span)
  Hero.tsx              H1 via SplitWords, lead, CTA, chips
  HeroMark.tsx          large key mark, SVG path draw, <pattern> fill
  Showcase.tsx          H2, caption, grid
  PrototypeCard.tsx     link or disabled variant, preview slot
  mocks/{RecallMock,EnquiryMock,ReorderMock,PipelineMock}.tsx   CSS/HTML mocks
  Method.tsx
  CloseBand.tsx
  Footer.tsx
  SplitWords.tsx        server: splits a string into mask spans with --i, aria-label on parent
  motion/
    MotionProvider.tsx  "use client". registers GSAP/ScrollTrigger, Lenis, matchMedia, data-motion
    Reveal.tsx          "use client". ScrollTrigger.batch -> data-in
    ScrollProgress.tsx  "use client". quickSetter for the 1 px line
    ScrollSpy.tsx       "use client". aria-current for the header index
    TransitionProvider.tsx  "use client". context + canvas element + engine lifecycle
    TransitionLink.tsx  "use client". wraps next/link, calls engine.go(href|target, origin)
    TransitionCta.tsx   "use client". the hero CTA (button/anchor), warms the engine on hover/focus
lib/
  motion.ts             tokens (ms, eases, DITHER_CELL, breakpoints), single source
  gsap.ts               registerPlugin once, exports gsap and ScrollTrigger
  dither.ts             bayer table, paint(p, origin, colour), canvas sizing, lime sprinkle
  transition.ts         engine: go(), skip(), retarget(), watchdog, focus move, reduced and keyboard paths
  prototypes.ts         types, loader, build-time validation
  use-reduced-motion.ts
data/prototypes.json
public/claviq-logo.svg
scripts/
  verify.mjs            Playwright: screenshots, console errors, scroll width, a11y, reduced motion, tab order, transition timing
  lighthouse.mjs        desktop and mobile runs, writes docs/lighthouse/*.json
  antislop.mjs          greps for radius, shadow, gradient, backdrop-filter, green, emoji, em dashes, "#" hrefs, invented numbers
docs/screenshots/       committed output of verify.mjs
README.md               run, build, fill url/preview, tokens, motion spec pointer, limits
package.json            scripts: dev, build, start, lint, typecheck, verify, lighthouse, antislop
```

`scripts/verify.mjs` and `scripts/antislop.mjs` can be seeded from the previous run (`git show feat/claviq-portfolio-site:scripts/verify.mjs`, same for the others) and adjusted. Nothing under `.scratch/`, `node_modules/`, `.next/` or `.agents/` is committed.

Component rules: no GSAP or Lenis call outside `components/motion/` and `lib/`. Every GSAP call is inside `useGSAP` (Strict-Mode safe) or `contextSafe`. No animation code at module scope. One `MotionProvider` in `layout.tsx`.

## 11. Build order (one feature each, commit after each)

1. Scaffold: Next, TS, Tailwind, `globals.css` tokens, fonts, logo, favicon, ESLint, scripts skeleton. Build passes.
2. Static page: all sections, four cards, mocks, data file and validation, README. No motion. Screenshots at 1440 and 390.
3. Motion: `lib/motion.ts`, CSS keyframes (hero, reveals), MotionProvider, Reveal, progress, spy, hover and press.
4. Transition engine: `dither.ts`, `transition.ts`, provider, CTA, chips, header anchors, reduced and keyboard paths. Measure paint cost first at 4 px and decide the cell.
5. Verify and fix: `verify.mjs`, Lighthouse, antislop, reduced motion, tab order. Commit screenshots and Lighthouse JSON.

## 12. Acceptance criteria

Each is a pass or fail check, run on `npm run build && npm run start`, Chromium headless, 1440x900 and 390x844, unless stated.

| # | Criterion | Check |
|---|---|---|
| A1 | `npm run lint`, `npm run typecheck`, `npm run build` all exit 0 | commands |
| A2 | 0 console errors and 0 failed requests on `/` and the 404 page | Playwright listeners |
| A3 | No horizontal scroll: `scrollWidth <= innerWidth` at 1440, 390 and 320 | Playwright |
| A4 | CTA first paint of the transition: first canvas frame with a non-transparent pixel within 100 ms of the click | `performance.now()` in a `requestAnimationFrame` probe |
| A5 | CTA transition total (click to canvas hidden) is 800 ms or less at 1440 and 650 ms or less at 390 | probe on `data-transition` attribute |
| A6 | Input is never locked: a wheel event dispatched at 150 ms changes `scrollY` or skips the transition within 100 ms; `html` never gets `overflow:hidden` | Playwright |
| A7 | Destination reachable at once: after the transition, `#prototypes` top is within 8 px of its scroll-padding position and focus is on its heading | Playwright |
| A8 | A second CTA click during the transition does not queue: the transition count completed equals 1 and total time from the first click is 800 ms or less | Playwright |
| A9 | Dither paint cost at 4x CPU throttle, 1440x900: mean at most 2 ms, max at most 6 ms over 40 frames (else drop to `DITHER_CELL = 6` and re-measure) | CDP `Emulation.setCPUThrottlingRate` and `performance.now()` |
| A10 | Keyboard activation (Enter on CTA) completes with no canvas shown and focus on the destination heading in 200 ms or less | Playwright |
| A11 | Reduced motion: no canvas element is ever visible, no transform animations running (`document.getAnimations()` is empty after 500 ms), all text visible, CTA still lands on the showcase | Playwright `reducedMotion: 'reduce'` |
| A12 | Contrast: every text/background pair in the tokens table reaches 4.5:1 (text under 24 px) | script computes WCAG ratios |
| A13 | Load: H1 text present in server HTML; `opacity` of the H1 words never below 1 at any frame; hero settled by 1,000 ms | HTML fetch, screencast frames |
| A14 | Lighthouse Performance, Accessibility, Best Practices, SEO each at least 95, desktop and mobile | `scripts/lighthouse.mjs` |
| A15 | CLS equal to 0 and LCP at most 1.7 s (mobile preset, lab) | Lighthouse |
| A16 | First-load JS for `/` at most 160 KB gzipped; animation code at most 55 KB | build output |
| A17 | Tab order: skip link, logo, email, CTA, four chips, cards (only if linked), close CTA, footer email; every stop shows a 2 px lime outline | Playwright |
| A18 | Data: four cards in the stated order; no GovTech; `url` and `preview` empty; setting `url` in a test makes the card an `<a target="_blank" rel="noopener noreferrer">`; no `href="#"` | Playwright and `antislop.mjs` |
| A19 | `antislop.mjs` passes: no `border-radius`, `box-shadow`, gradient, `backdrop-filter`, green hue, emoji, em dash, or digit sequences in visible copy other than "01" to "04", "2026" and the copyright | script |
| A20 | Hover (real pointer at 1440): card border computed colour equals `rgb(92,102,75)` within 250 ms; arrow transform equals translate(3px,-3px) within 400 ms | Playwright `page.mouse` |
| A21 | Screenshots of every section at 1440 and 390, a settled frame strip of the CTA transition (at 0, 100, 200, 320, 450, 600, 720 ms) and the reduced-motion page are committed in `docs/screenshots/` | `verify.mjs` |
| A22 | No invented content: no client names, testimonials, metrics or logos anywhere; every number in copy is traceable to the briefs | review against section 5 copy |

## 13. Risks

| Risk | Mitigation |
|---|---|
| 4 px cell too slow on a weak device | A9 gate, fallback to 6 px, then 8 px (8 px was measured at 0.23 ms mean in DR 1.3) |
| Scroll jump under the cover lands at the wrong place after fonts load | `scrollTo` computed at swap time from the live element rect; `ScrollTrigger.refresh()` on `fonts.ready` |
| Lenis and focus scroll disagree | Lenis stops on keyboard focus movement (7.4); anchors do not use Lenis |
| React Strict Mode double effects leak triggers | All GSAP inside `useGSAP` with a scope; engine has idempotent `mount`/`destroy` |
| Headless software rendering understates GPU cost | State the limit in the README; thresholds in A9 are set against throttled CPU, not trusted as device numbers |
| The kiro brief's "no canvas, no library" is read as binding by the reviewer | DR 4.2 records the departure: the task state supersedes it, the canvas is single-purpose and off under reduced motion |

## 14. Where this plan departs from the briefs, in one place

1. Next, GSAP, Lenis and a 2D canvas, where the kiro prompt said Astro, CSS-only, no canvas. (DR 4.2, DR 5)
2. One primary hero CTA, where the prompt said no buttons. (DR 4.2)
3. A transition that is shorter (at most 800 ms), non-blocking, origin-aware, interruptible and shared by all internal navigation, where the client's is 3.3 s, locking, and for one button. (DR 1.1)
4. A single 4 px dither grain across hero, mocks and transition. (DR 1.2)
5. Server-rendered per-word masks and CSS keyframes for the hero, instead of hard-coded line masks and `gsap.from` after hydration. (DR 4.2)
6. Hero index chips and header scroll-spy, to route a prospect straight to the vertical they care about. (Section 5.2)
7. Animated mock states ("DUE" to "SENT") that demonstrate the product idea with no figures. (Section 5.3.1)
8. Not built, on purpose: magnetic button, cursor hairline, tile-opens-sheet, serif accent, View Transitions, marquee. Reasons in DR 4.2.
