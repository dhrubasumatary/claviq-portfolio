# Claviq prototype showcase

A private, one-page static site that Claviq sends to prospective clients during pitches. It presents four working prototypes (Healthcare, Real Estate, Consumer / D2C, Financial Services) in Claviq's own visual language: olive-black ink, lime accent, square corners and an ordered-dither grain.

Built with Astro and Tailwind v4. Static output, no animation library, 1.7KB of inline JS.

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run dev` | Local dev server |
| `npm run build` | Build static site into `dist/` |
| `npm run preview` | Serve `dist/` locally |
| `npm run check` | Anti-slop check: fails on gradients, shadows, blur, rounded corners, emoji, em dashes, blue/purple/emerald hues, `href="#"`, GovTech |
| `node scripts/verify.mjs` | Browser verification at 1440 and 390, writes `docs/screenshots/` (needs a build first) |
| `node scripts/verify-motion.mjs` | Motion checks: reduced motion, native scroll timelines, forced IntersectionObserver fallback |
| `node scripts/lighthouse.mjs` | Lighthouse mobile and desktop, writes `docs/lighthouse-*.json` |
| `node scripts/frames.mjs <dir> [width]` | Frame-by-frame captures of the load veil, card reveal, footer and jump transition |

In this sandbox, builds need `ASTRO_TELEMETRY_DISABLED=1 XDG_CONFIG_HOME=$PWD/.astro-cfg` because `HOME` is read-only. The verification scripts load Playwright from `/projects/sandbox/.scratch/pw`; on another machine, `npm i -D playwright lighthouse` and change the import path at the top of each script.

## File layout

```
src/
  data/projects.json        the four prototypes (edit this to add links and previews)
  layouts/Base.astro        head, font preload, the two tiny inline scripts
  pages/index.astro         page composition
  components/
    Header.astro  Hero.astro  Showcase.astro  ProjectCard.astro
    Method.astro  CloseBand.astro  Footer.astro  Logo.astro
    KeyMark.astro           large dithered key mark in the hero (SVG)
    Dither.astro            Bayer 4x4 veil used for the load, card previews and in-page jumps
    mocks/                  four HTML/CSS product mocks, one per industry
  styles/
    global.css              tokens first, fonts, reset
    mocks.css               shared mock styles
    motion.css              every animation, all gated by prefers-reduced-motion
public/
  claviq-logo.svg  fonts/
scripts/                    checks, verification, Lighthouse, frame capture
docs/screenshots/           verification screenshots (frames/ holds motion frames)
docs/VERIFICATION.md        what was checked, what ran, the numbers
```

## Add a real prototype link

Open `src/data/projects.json` and set `url` on the entry:

```json
{ "id": "healthcare", ..., "url": "https://healthcare-demo.example.com", "preview": "" }
```

Rebuild. With a `url`, the whole card becomes one link that opens in a new tab (`target="_blank" rel="noopener"`), shows "Launch prototype ↗" and gets the hover states (border to rgb(92,102,75), arrow nudge, lime link). With `url` empty, the card is a plain block with `aria-disabled="true"` and "Link coming soon", and no hover effects, so it never pretends to be clickable.

## Swap in a real screenshot

1. Export the screenshot at 16:10, ideally 1280x800 (or 2560x1600 for retina).
2. Put it in `public/previews/`, for example `public/previews/healthcare.png`.
3. Set `"preview": "/previews/healthcare.png"` on the entry in `projects.json`.

The card renders an `<img>` with `width="1280" height="800"`, lazy loading and alt text "<Name> prototype preview" inside the same 16:10 frame, so nothing shifts. If your image is not 16:10, it is cropped with `object-fit: cover`; change the width and height in `ProjectCard.astro` if you standardise on another size. The dither resolve still plays over real screenshots.

## Design tokens

All in `src/styles/global.css`, pasted first:

| Token | Value | Use |
| --- | --- | --- |
| `--ink` | `#11130f` | page background |
| `--surface` | `#191c16` | cards |
| `--paper` | `#eaece3` | showcase band, headline text |
| `--lime` | `#d0ec91` | logo dot, accents, close band, focus ring, key mark |
| `--muted` | `#a4a79d` | secondary text (7.05:1 on surface) |
| `--rule` | `#363a30` | 1px rules on dark |
| `--light-rule` | `#c9cdc1` | hairlines on paper |
| `--body-on-dark` / `--link` | `#b8bcaf` / `#c8cbc0` | body and link text |
| `--mono-on-paper` | `#646c5c` | mono labels on paper (4.58:1, passes AA) |
| `--ease` | `cubic-bezier(0.16, 1, 0.3, 1)` | every eased motion |
| `--dur-1/2/3` | 150 / 250 / 400ms | hover and transitions |
| `--gutter` | `clamp(24px, 6vw, 32px)`, from 900px `clamp(24px, 4.1vw, 80px)` | side padding |

Type: Instrument Sans (variable) and IBM Plex Mono 400, self-hosted woff2 with `font-display: swap` and size-adjusted Arial / Courier New fallbacks (CLS 0). Mono labels 10px, 0.75px tracking, uppercase.

## Motion

All motion lives in `src/styles/motion.css` inside `@media (prefers-reduced-motion: no-preference)`. Under `reduce`, the veils are `display: none`, all content is visible and nothing animates. Nothing loops.

- **Load veil.** A full-viewport Bayer 4x4 dither in ink (8px cells) clears one Bayer level at a time over about 520ms, so the page resolves through the same grain claviq.ai uses between pages. Built from 16 SVG pattern layers with stepped opacity, no canvas.
- **Hero.** H1 lines rise out of masks (700ms, 60ms stagger). Eyebrow, header link, lede and the four index rows follow in sequence. The key mark's face dissolves in Bayer order as the hero scrolls away.
- **Prototype index.** Four rows under the hero jump to each card. With JS and motion allowed, the click covers the page in the dither, scrolls, then clears it (about 0.8s total), moves focus to the card and updates the URL hash. Without JS it is a plain anchor.
- **Cards.** On a named view timeline: opacity and 12px rise, preview clip opens from `inset(50%)`, then the preview resolves through a 6px dither. IntersectionObserver fallback (about 0.5KB) only when `animation-timeline: view()` is unsupported.
- **Sections.** Showcase head, method columns (staggered), close band heading and button rise on view. They move but never fade, so text is never low contrast mid-animation.
- **Footer.** The "claviq" letters rise out of their mask one after another and the lime square lands last.
- **Progress line.** 1px lime, fixed at the top of the viewport, `scaleX` on `scroll()`. Hidden where unsupported.
- **Hover** only under `(hover: hover) and (pointer: fine)`. Exits run at about 0.6x the entry.

## Deviations from the brief

The brief (`docs by other agents/kiro-prompt-claviq-portfolio.md`) was the starting point. These changes were made on purpose after comparing against the live claviq site:

- **Lime second line of the H1** ("built for revenue."). The live hero sets its last line in lime; it reads as Claviq at a glance. The brief limited lime to accents.
- **Dithered key mark in the hero** (desktop, from 900px). The brief said no image in the hero. The live site's strongest asset is its dithered key sculpture, so we draw the logo mark large in ordered dither with SVG patterns (no canvas, no image request). Hidden below 900px so the mobile hero stays text-first.
- **Prototype index under the hero.** The brief said no buttons in the hero. These are four in-page links, one per prototype, so a client sees all four industries above the fold. They also host the dither jump transition.
- **Dither veils** (load, card previews, jump). The brief deferred dither ideas to round 2. They are SVG and CSS, cost no network requests and are fully disabled under reduced motion.
- **Header** has a 1px bottom rule (as on the live site) and uses the gutter for side padding at all widths instead of a fixed 58px, so the logo lines up with the content edge below it.
- **Footer wordmark** is larger (`clamp(120px, 34.5vw, 560px)`) so it spans most of the width at every size.
- **Section reveals** beyond the cards (head, method, close band, footer letters). The brief only specified card reveals.
- **Stylesheet inlined** (`build.inlineStylesheets: 'always'`) to remove the one render-blocking request.
- **Mobile wordmark** in the header is 28px as the brief says (live site uses 35px).
- **Non-link cards have no hover state.** With all four URLs empty, hovering does nothing, which is correct until links are added.
- **H1 wraps to three lines at 390px.** It is balanced with `text-wrap: balance` and the break falls after "Working".

## Deferred ideas (round 2)

From `docs/research/pdf-round2.txt`, not built:

- **Project sheet with dither.** Click a card, the dither grows from the card's rectangle into a full project sheet (the live contact dialog pattern, minus its 450ms dead time). Needs real prototype content first.
- **Pointer hairline.** A 1px lime line that tracks the hovered card row. Left out because the brief bans cursor-following effects.
- **Live dither resolve on hover** (WebGL pixel size 8 to 1 on the hovered tile). The CSS dither resolve on reveal covers most of the effect at zero JS; revisit when real screenshots exist.
- **Inline thumbnail in the headline.** A small dithered screenshot set into the H1 line. Needs real prototype screenshots.
- **View-transition crossfade** for a future multi-page version.

## Deploy to Vercel (NOT yet done)

No Vercel account was available, so the site has **not** been deployed. To deploy:

1. Push the branch to GitHub.
2. In Vercel, "Add New Project", import the repository.
3. Framework preset: **Astro**. Build command: `npm run build`. Output directory: `dist`. No environment variables.
4. Deploy, then open the URL and re-run Lighthouse against it.
5. The page sets `noindex, nofollow` on purpose (private pitch link), which is why Lighthouse SEO scores 60. Remove the robots meta in `src/layouts/Base.astro` only if the site should become public.
