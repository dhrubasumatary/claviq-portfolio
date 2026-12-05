# Claviq prototype showcase

A one-page, private pitch link for Claviq (claviq.ai): four working prototype cards, a method strip and a contact close. Contact is `sales@claviq.ai`.

## Stack

- Next.js (App Router, TypeScript strict), Turbopack
- Tailwind CSS 4 (tokens in `app/globals.css`, plus hand-written component classes)
- GSAP + ScrollTrigger, Lenis smooth scroll (fine pointers only, off under reduced motion)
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
```

## Fill in a card

Everything on the page reads from one file: [`lib/prototypes.ts`](lib/prototypes.ts). Each of the four entries has:

- `url`: leave `""` until the demo is live. Set an absolute `https://` URL and the whole card becomes a link that opens in a new tab.
- `preview`: leave `""` to show the built-in sample mock. To use a screenshot, put the file in `public/previews/` (for example `public/previews/healthcare.png`), set `preview: "/previews/healthcare.png"` and set `previewSize: { width, height }` to the image's pixel size (16:10 works best).

The build fails if there are not exactly four cards, if the order changes, if a `url` is not `https://`, or if a `preview` is not under `/previews/`.

## Motion

The CTA, hero chips, header index and any internal link run through a Bayer-dithered canvas transition (`lib/transition.ts`, `lib/dither.ts`). It never locks input, retargets on a second click, skips on wheel, touch or key press, and is replaced by an instant jump plus a short heading fade for keyboard activation and `prefers-reduced-motion`. Tokens live in `lib/motion.ts` and `app/globals.css`. Headless software rendering understates real GPU cost, so treat timing numbers as lab figures.

## Deploy on Vercel (GitHub integration)

1. Push this repository to GitHub.
2. In Vercel choose Add New, Project, import the repository.
3. Framework preset is detected as Next.js. Leave the root directory at the repository root and the defaults for build and output. No environment variables are needed.
4. Deploy. Every push to the production branch redeploys, and every other branch or pull request gets a preview URL.

The page sets `noindex`, so the link stays private unless shared.
