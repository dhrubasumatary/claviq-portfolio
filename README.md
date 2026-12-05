# Claviq client showcase

A one-page static site that shows four Claviq prototypes to prospective clients. It is a pitch link, not a marketing page. Anyone with the URL can open it, but it sends `noindex` so search engines leave it out.

Stack: Astro + Tailwind CSS, static output, self-hosted fonts, under 1 KB of custom JS.

## Run it

```bash
npm install
npm run dev      # local dev server
npm run build    # static site in dist/
npm run preview  # serve dist/ locally
```

Deploys to Vercel as-is (`vercel.json` sets the build and cache headers).

## Add a real prototype link

Open `src/data/projects.json` and set `url` on the project:

```json
{ "id": "healthcare", "url": "https://demo.example.com/recall" }
```

With a `url`, the whole card becomes one link that opens in a new tab and shows “Launch prototype ↗”. With `url` left as `""`, the card shows “Link coming soon” and is not a link.

## Swap in a real screenshot

1. Save the image as `public/previews/<id>.png`, 1280×800 (16:10).
2. Set `preview` on the project: `"preview": "/previews/healthcare.png"`.

The frame keeps its 16:10 size, so nothing on the page moves. While `preview` is `""`, the card shows a built-in HTML mock marked “Sample data”.

## Files

- `src/styles/global.css` — design tokens (first), fonts, all styles and motion
- `src/data/projects.json` — the four cards
- `src/components/` — `Header`, `Hero`, `ProjectCard`, `Method`, `CloseBand`, `Footer`, `Logo`
- `public/claviq-logo.svg` — key mark, also the favicon

## Design rules kept

Olive-black ink `#11130f` with a lime `#d0ec91` accent. Square corners, no shadows, no gradients, no glass, no cursor effects, no looping motion. All motion is off under `prefers-reduced-motion: reduce`.
