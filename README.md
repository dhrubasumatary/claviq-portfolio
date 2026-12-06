# Claviq prototype showcase

A one-page, private pitch link for Claviq (claviq.ai): prototype concept cards with sample data, a method strip and a contact close. Contact is `sales@claviq.ai`.

## Stack

- Next.js (App Router, TypeScript strict), Turbopack
- Tailwind CSS 4 (tokens in `app/globals.css`, plus hand-written component classes)
- GSAP (loaded on idle or first hover, for the dither transition) and Lenis smooth scroll (fine pointers only, off under reduced motion). Scroll reveals use IntersectionObserver and CSS, not ScrollTrigger
- `next/font/google`: Instrument Sans and IBM Plex Mono, with size-adjusted fallbacks
- No environment variables, no database, no API routes

Design and motion rationale: [`PLAN.md`](PLAN.md) and [`DESIGN-RESEARCH.md`](DESIGN-RESEARCH.md).

## Run

Node 22.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm run start
npm run verify     # lint + typecheck + antislop copy/style checks
# Browser checks need Playwright (not a dependency): VERIFY_PW=/path/to/playwright/index.mjs npm run verify:browser
# Lighthouse: VERIFY_PW=/path/to/playwright/index.mjs npm run lighthouse  (also needs the lighthouse CLI beside it in node_modules/.bin)  (add LH_THROTTLING=devtools for applied throttling)
```

## Fill in a card

Everything on the page reads from one file: [`lib/prototypes.ts`](lib/prototypes.ts). Each of the five entries has:

- `url`: leave `""` until the demo is live. Set an absolute `https://` URL and the whole card becomes a link that opens in a new tab.
- `preview`: leave `""` to show the built-in sample mock. To use a screenshot, put the file in `public/previews/` (for example `public/previews/healthcare.png`), set `preview: "/previews/healthcare.png"` and set `previewSize: { width, height }` to the image's pixel size (16:10 works best).

The build fails if there are not exactly five cards, if the order changes, if a `url` is not `https://`, or if a `preview` is not under `/previews/`.

## Motion

The CTA, hero chips, header index, footer links and other route links run through a Bayer-dithered canvas transition (`lib/transition.ts`, `lib/dither.ts`). It never locks input, retargets on a second click, skips on wheel, touch or any non-modifier key press, and is replaced by an instant jump plus a short heading fade for keyboard activation and `prefers-reduced-motion`. Tokens live in `lib/motion.ts` and `app/globals.css`. The skip link is a native anchor and does not use the transition. Headless software rendering understates real GPU cost, so treat timing numbers as lab figures.

## Deploy on Vercel (GitHub integration)

1. Push this repository to GitHub.
2. In Vercel choose Add New, Project, import the repository.
3. Framework preset is detected as Next.js. Leave the root directory at the repository root and the defaults for build and output. No environment variables are needed.
4. Deploy. Every push to the production branch redeploys, and every other branch or pull request gets a preview URL.

The page sets `noindex`, which only asks search engines not to index it. There is no access control: anyone with the URL can open it.

## Research, Vercel skills and open items

Results: [`docs/VERIFICATION.md`](docs/VERIFICATION.md). Before, after and flax side by side: [`docs/COMPARISON.md`](docs/COMPARISON.md).

Research sources:

- Claviq: [claviq.ai](https://claviq.ai) and the flax concept at [claviq-flax.vercel.app](https://claviq-flax.vercel.app). Notes in `docs/research/notes-A-claviq.md`, captures in `docs/research/claviq/` and `docs/research/refs/ref-*`.
- 24 reference sites (Linear, Vercel, Stripe, Basement, Locomotive, Darkroom, Rauno Freiberg, Emil Kowalski and others), with measured transition timings: `docs/research/notes-B-references.md`, screenshots in `docs/research/refs/`.
- Motion and interface principles: `docs/research/notes-C-principles.md`.
- Vercel and Kiro: [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills), [Introducing agent plugins](https://vercel.com/blog/introducing-agent-plugins), [Kiro powers support plugins](https://kiro.dev/blog/powers-supports-plugins/).

Vercel skills applied as checklists (details in [`docs/research/vercel-skills-audit.md`](docs/research/vercel-skills-audit.md)):

- `web-design-guidelines`: `text-wrap: balance` and `pretty`, tabular numerals on index labels, `touch-action: manipulation` and a tap highlight, safe-area insets on header and footer, focus outlines, reduced motion, metadata and copy review.
- `react-best-practices`: GSAP, Lenis and the dither engine moved off the critical path (first-load JS 195.5 KB to 148.5 KB gzip in the latest `verify-results.json`), hero text rendered on the server, preloaded fonts and key image.
- `composition-patterns`: reviewed with no changes needed. No `forwardRef`, server components by default, and `PrototypeCard` picks its live or "shared on request" state from the `url` in `lib/prototypes.ts` instead of a boolean prop. One boolean prop remains (`short` on `TransitionLink`).

Open items:

- Real-device frame pacing has not been tested. All timings come from headless Chromium with software rendering.
- Dither transition paint: mean 1.7 ms passes, the worst frame (9.5 ms) is over the 6 ms gate.
- Mobile LCP is 2.5 s (latest run, `docs/lighthouse-mobile.json`) under Lighthouse's simulated throttling (gate 1.7 s) and 1.60 s with applied throttling (`docs/lighthouse-mobile-devtools.json`). The cause is explained in `docs/VERIFICATION.md`.
- Client demo URLs are pending. Cards show "Demo link shared on request" until each `url` in `lib/prototypes.ts` is filled in.
