# Kiro prompt: Claviq portfolio site

## Project

Build a one-page static portfolio site for **Claviq** (claviq.ai), the B2B AI revenue consulting company of Claviq Private Limited.

- It is a **private link** we send to prospective clients (India, US, government) during pitches. It is not a public marketing site.
- It is **not** for Namaskar AI (that is Claviq's academy, a separate brand).
- This is a job-application task judged on UI craft, due today. It must not look like generic AI output.
- Take Claviq's **colours and logo** from the live site. Do **not** copy claviq.ai's layout.

## Step 0: Research in the browser, before any code

Using your browser tools (Playwright or Chrome DevTools MCP):

1. Open https://claviq-flax.vercel.app/ (the client's colour reference) and https://claviq.ai at 1440px and 390px.
2. Read the computed styles from the live DOM and check them against the tokens below. If anything differs, trust the live DOM and tell me what differed.
3. Screenshot both sites.
4. Open claviq.ai/industries to confirm the industry names.

## Tokens (verified 4 Dec 2026)

There is **no dark green** on this site. It is olive-black ink with a lime accent. Never use emerald or forest green.

| Token | Value | Use |
|---|---|---|
| `--ink` | `#11130f` | dark section background |
| `--surface` | `#191c16` | cards |
| `--paper` | `#eaece3` | light sections |
| `--lime` | `#d0ec91` | the only saturated colour |
| `--muted` | `#a4a79d` | secondary text |
| `--rule` | `#363a30` | hairlines on dark |
| `--light-rule` | `#c9cdc1` | hairlines on paper |

Other values:

- Body text on dark: `#b8bcaf`
- Text links: `#c8cbc0`
- Mono label grey on paper: `#646c5c`
- Card hover border: `rgb(92,102,75)`
- Dark button hover: `rgb(44,50,36)`

Motion and spacing tokens:

```css
--ease: cubic-bezier(.16,1,.3,1);
--dur-1: 150ms;   /* hovers, colour changes */
--dur-2: 250ms;   /* small moves */
--dur-3: 400ms;   /* arrows, image opens */
--gutter: clamp(24px, 6vw, 32px);
--section-space: clamp(88px, 9vw, 148px);
```

- Exits take about 0.6x the entry time.
- Spacing is on a strict 4px scale.
- `border-radius: 0` everywhere. No shadows anywhere.

## Type

- **Instrument Sans** (variable, 400 to 700), self-hosted woff2, for display and body.
- **IBM Plex Mono** 400 only, for small uppercase labels.
- H1: `clamp(52px, 7.6vw, 110px)`, weight 400, letter-spacing `-0.065em`, line-height 0.99. Do **not** use tracking-tight; it isn't enough.
- Card title: 42 to 54px, weight 400, letter-spacing about `-0.045em`.
- Body: 16px / 25.6px, max-width 465px.
- Mono labels: 10px, 0.75px tracking, uppercase.
- Use typographic apostrophes and quotes (’ “ ”) in all visible text.

## Logo (inline SVG, colour via currentColor)

```html
<svg width="32" height="32" viewBox="0 0 32 32" fill="none"><path d="M8 24V8h16M8 16h8v8M16 8v8h8" stroke="currentColor" stroke-width="3"/></svg>
```

- Lockup: key mark, then lowercase "claviq" (40px desktop, 28px mobile, weight 500, letter-spacing -2.6px), then a full stop in lime in its own span.
- The lime full stop is the only lime in the header.
- Save the mark as `/public/claviq-logo.svg` and use it as the favicon.

## Page structure

Backgrounds alternate: ink, paper, ink, lime, ink.

1. **Header (ink).** Padding 34px 58px on desktop, `--gutter` on mobile. Logo on the left, one text link "sales@claviq.ai" on the right (lime on hover). A 1px lime scroll-progress line sits under the header.
2. **Hero (ink).** Mono eyebrow: "Claviq / Prepared for client review". H1 on two lines: "Working prototypes," / "built for revenue." One paragraph, max 465px: "Four prototypes from the Claviq Revenue Engine, which helps companies find customers, win the sale and keep them coming back. Each one opens as a working demo with sample data." No buttons.
3. **Showcase (paper).** This is the whole point of the site. A strict 2x2 grid on desktop, one column under 900px. Regular grid, **no bento**. Full-bleed 1px `--light-rule` hairlines.
4. **Method strip (ink).** "Diagnose. Build. Prove." as three columns with mono index labels /01 /02 /03:
   - "Find where revenue is lost."
   - "Connect the tools your team already uses."
   - "Agree the starting numbers. Measure the change."
5. **Closing band (lime).** "Prepared exclusively for client review." plus a square-cornered ink button with lime text, "Talk to Claviq", linking to `mailto:sales@claviq.ai`. Hover: background `rgb(44,50,36)`, and the arrow icon translates (3px, -3px).
6. **Footer (ink).** A giant "claviq" wordmark ending in a lime **square** dot, "Guwahati, Assam / Orlando, Florida", and "© 2026 CLAVIQ PRIVATE LIMITED" in mono.

## Showcase cards (data-driven)

Create `src/data/projects.json` with four entries, in this order. Fields: `id`, `index`, `industry`, `name`, `valueProp`, `url`, `preview`.

| # | Industry | Value prop |
|---|---|---|
| 01 | Healthcare | "Recall and enquiry follow-up for dental practices and clinics." |
| 02 | Real Estate | "Instant lead response for developers, brokerages and agents." |
| 03 | Consumer / D2C | "Reorder reminders that bring customers back." |
| 04 | Financial Services | "Enquiry follow-up for advisors, distributors and firms." |

- Do **not** invent a GovTech project. Claviq does not sell one.
- `url` is `""` for all four for now (the real prototype links come later).
- `preview` is `""` (an optional path to `/public/previews/<id>.png` for later).

**Each card:** 1px `--rule` border, `--surface` fill, radius 0, no shadow. From top to bottom: a framed preview, a mono label "01 / HEALTHCARE", the industry name at 42 to 54px, one value-prop line in `--muted`, then "Launch prototype ↗" as a text link.

- If `url` is set, the whole card is one link (`target="_blank"`, `rel="noopener"`).
- If `url` is empty, render a non-link card with a muted mono "Link coming soon" and `aria-disabled`. Never link to `#`.

**Preview.** While `preview` is empty, build a small product-window mock in pure HTML/CSS inside the frame:

- `aria-hidden`, fixed `aspect-ratio: 16/10` so layout never shifts.
- Ink background, 1px rules, mono 10px labels, lime used sparingly.
- A mono "SAMPLE DATA" tag in the corner of each.
- No metrics or result claims, because Claviq has published none.

The four mocks:

1. **Healthcare:** a "Recall due" list of 3 to 4 rows with a square status chip.
2. **Real Estate:** an incoming-enquiry panel with a "Reply sent" state.
3. **D2C:** a WhatsApp-style reorder thread, two square message bubbles.
4. **Financial Services:** an enquiry list with three status chips.

When `preview` is set, render an `<img>` with explicit width and height and the same frame.

## Motion

CSS-first. No animation library. No new smooth-scroll library.

- **Hero H1:** split into lines in the markup. Each line sits in an overflow-hidden mask (add 1px side padding so the tracking isn't clipped). The inner span rises from `translateY(105%)` to 0 over 700ms on `--ease`, with a 60ms stagger.
- **Showcase cards reveal on scroll:** opacity 0 to 1 plus a 12px rise, using `animation-timeline: view()` with `animation-range: entry 0% entry 60%`, wrapped in `@supports`. Fallback: `[data-reveal]` plus a tiny IntersectionObserver (about 0.5KB of JS).
- **Card previews** open once on reveal with `clip-path: inset(50%)` to `inset(0)` on `--ease` over about 800ms.
- **Scroll-progress line:** 1px lime, `scaleX` 0 to 1 on `animation-timeline: scroll()`, in `@supports`. Hide it where unsupported.
- **Hover** (only inside `@media (hover:hover) and (pointer:fine)`): the card border goes to `rgb(92,102,75)` over .25s, and the ↗ arrow translates (3px, -3px) over .25s. Links go lime over `--dur-1`.
- Everything is wrapped in `prefers-reduced-motion: no-preference`. Under reduce, all content is visible and static.
- **No** cursor-follow or magnetic effects, **no** glow, **no** marquee, **no** scroll-jacking, **no** canvas or WebGL, **no** parallax, **no** looping animation.

## Accessibility

- Semantic landmarks, one `h1`.
- Visible keyboard focus (2px lime outline, offset 3px).
- Text contrast checked (muted on surface).
- Meaningful alt text on any real image. Decorative mocks are `aria-hidden`.

## Stack

- Astro + Tailwind, static output.
- Tokens as CSS variables in `global.css` (paste the tokens in **first**, before any component).
- Fonts self-hosted woff2, `font-display: swap`, preload Instrument Sans, size-adjusted fallback so there is no layout shift.
- Total custom JS under 2KB.
- Files: `src/data/projects.json`, `src/components/{Header,Hero,ProjectCard,Method,CloseBand,Footer}.astro`, `public/claviq-logo.svg`, `README.md`.
- The README must explain how to add a real prototype link (edit `url` in `projects.json`) and how to swap in a real screenshot (set `preview`).

## Anti-slop rules (fail the build if broken)

No gradients, no glassmorphism, no purple or blue, no rounded corners, no drop shadows, no stock illustrations, no icon grid, no emoji, no emerald green, no cursor glow, no invented clients, testimonials or numbers.

## Performance targets

- CLS 0.
- No long tasks over 50ms.
- LCP no later than 1.7s.
- Lighthouse Performance, Accessibility and Best Practices at 95 or above.

## Build order

1. Scaffold, tokens, fonts, logo.
2. Static page with all sections and the four cards.
3. Deploy a Vercel preview now, so there is a live link early.
4. Add motion.
5. Verify in the browser.
6. Fix, redeploy, and send me the final link.

Commit after each step.

## Verify in the browser (required before you call it done)

At 1440px and 390px:

- Screenshot every section.
- Check there is no horizontal scroll and the console is clean.
- Run Lighthouse.
- Emulate `prefers-reduced-motion` and confirm everything is visible and still.
- Tab through with the keyboard.
- Hover each card with a real pointer.

Then fix whatever you find and re-check. Send me the screenshots and the final Vercel URL.
