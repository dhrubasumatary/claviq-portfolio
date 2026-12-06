# claviq prototype showcase

a one-page site that shows five prototype ideas for claviq (claviq.ai), an ai revenue consultancy. each card is a small product mock with sample data: healthcare recall reminders, real estate enquiry replies, consumer reorders, financial services follow-ups and a government service desk.

it is a private pitch link for the claviq team. it is not a product and has no backend. contact is `sales@claviq.ai`, a plain mailto link.

## stack

- next.js 16 (app router, typescript, turbopack) on vercel
- tailwind css 4, with tokens and hand-written component classes in `app/globals.css`
- gsap and lenis, for the page transition and smooth scroll
- instrument sans and ibm plex mono through `next/font/google`
- no database, no api routes. the app needs no environment variables. only `npm run verify:browser` reads `VERIFY_PW` (required) and `VERIFY_PORT` (optional, default 3100)

this is the same stack claviq.ai runs. it was found by looking at their live site: next.js app router output, tailwind's default easing in the compiled css, lenis on `html.lenis` driven by the gsap ticker, and next/font files for the same two fonts. using the same stack means any component here can be moved into their codebase without a rewrite.

## run it

you need node 22 or newer.

```bash
npm install
npm run dev                      # http://localhost:3000
npm run build && npm run start   # production build
npm run verify                   # lint, typecheck, copy and style rules, text contrast
```

`npm run verify:browser` runs 58 browser checks (layout at seven viewport sizes, transitions, reduced motion, demos, tab order, first-load js). it needs playwright, which is not a dependency of this repo. install it somewhere and point to it:

```bash
VERIFY_PW=/path/to/node_modules/playwright/index.mjs npm run verify:browser
```

the script does not build. run `npm run build` first. it starts `next start` on port 3100 itself (set `VERIFY_PORT` to change it) and writes screenshots and `verify-results.json` to `.verify/`, which is git-ignored.

other scripts: `npm run gen:key` regenerates the hero key images, `npm run gen:grain` regenerates the grain texture.

## deploy

1. push the repo to github.
2. in vercel choose add new project and import it. the next.js preset is detected, so leave the defaults.
3. deploy. every push to the production branch redeploys, and every other branch or pull request gets a preview url.

the page sets `noindex`, which only asks search engines to skip it. there is no access control, so anyone with the link can open it.

## project structure

```
app/            layout, the single page, 404, global css and tokens
components/     page sections (Hero, Showcase, Method, CloseBand, Header, Footer)
  mocks/        the five css product mocks and their window frame
  motion/       client code: scroll reveals, page transition, key tilt, demo player
lib/            data and engines: prototypes.ts, motion.ts (timings), dither.ts, transition.ts, heroVeil.ts, key.ts
public/         the key images, grain texture, logo
scripts/        dev tooling: verify, antislop, contrast, gen-key, gen-grain
docs/           design.md and decisions.md
```

## how it works

**the dither key.** the key in the hero is a png, not a live 3d scene. `scripts/gen-key-3d.mjs` reads the shape from `lib/key.ts`, lights it as a height map, then reduces the tone with a 4x4 bayer matrix so it looks printed. the file holds only lime, a dark line colour and transparent. `npm run gen:key` writes the desktop and phone versions.

**css product mocks.** each mock in `components/mocks/` is plain html and css that looks like an app window. nothing is an image, so they stay sharp and light. every mock is labelled "sample data" and is hidden from screen readers.

**scroll-triggered demos.** when a mock is half visible, `components/motion/useDemo.ts` plays a short sequence once: a message types, a chip changes state. the server renders the finished state. the demo only hides parts and replays them, and hidden parts keep their space, so the page never jumps.

**fallbacks.** with javascript off, or with `prefers-reduced-motion` set, you get the finished page: no hidden elements, no demos, no canvas transition, no smooth scroll. keyboard activation of links also skips the canvas and jumps straight to the target.

**lazy loading.** gsap and the dither engine are imported when the browser is idle (`TransitionProvider`, `lib/transition.ts`). lenis is imported after idle and only on devices with a mouse. none of them are in the first bundle.

**page transition.** internal links draw a bayer-dithered cover on a 2d canvas, swap the page under it and clear it. it takes under 800 ms, never locks scrolling, and any wheel, touch or key press skips it. timings are in `lib/motion.ts`.

## add a real demo link or preview image

everything on the page reads from `lib/prototypes.ts`. each of the five entries has:

- `url`: leave `""` until the demo is live. set an `https://` address and the whole card becomes a link that opens in a new tab with an "Open the prototype" label.
- `preview`: leave `""` to show the built-in mock. to use a screenshot, put the file in `public/previews/`, set `preview: "/previews/healthcare.png"` and set `previewSize: { width, height }` to its pixel size. 16:10 works best.

the build fails if there are not exactly five cards, if the order changes, if a `url` is not `https://`, or if a `preview` is not under `/previews/`.

## problems solved along the way

short version, full notes in [`docs/decisions.md`](docs/decisions.md):

- the first build was in astro. it moved to next.js once it was clear claviq uses next.js.
- a glossy 3d key was replaced by the dither key, which matches the flat look of the page.
- generic grey placeholder mocks were replaced with industry-specific ones, then given short demos.
- the hero broke at tall phone viewports in "desktop site" mode. it now composes as one unit, and the checks cover seven viewport sizes.
- decorative numbering and template-sounding copy were removed. `npm run antislop` blocks emoji, gradients, shadows and overused words.
- an automated pull request review found real bugs: verify runs that left a server on port 3100, a check that crashed on empty data, a check that could hang, and status chips that stacked in one mock. they were fixed and the checks made stricter.
- government services was added as a fifth card after the call with claviq.
- first-load js went from 195.5 KB to about 150 KB gzip by loading gsap, the dither engine and lenis after idle. hero text is rendered on the server and demos reserve their space, so layout shift stays low.

## design

[`docs/design.md`](docs/design.md) covers the look, tokens, motion and accessibility. [`docs/decisions.md`](docs/decisions.md) covers the research, the stack choice, where we departed from the briefs and the problems above in more detail.

## known limits

- demo links are pending. cards have no link until `url` is filled in.
- tested in headless chromium only. safari, firefox and real phones have not been tried, and frame pacing on a real gpu is unmeasured.
- one browser check, the dither paint time (a9 in `scripts/verify.mjs`), is flaky. the average frame passes, but the single slowest frame sometimes goes over its 6 ms limit.
- mobile largest contentful paint was 2.5 s under lighthouse's simulated throttling in the last recorded run.
