# Design research

Synthesis of three research notes and the agent-written briefs. Read this before `PLAN.md`; the plan cites section numbers here.

Source notes (all committed, all measured or cited, none invented):

| File | What it holds |
|---|---|
| [`docs/research/notes-A-claviq.md`](docs/research/notes-A-claviq.md) | Frame-by-frame capture of claviq-flax.vercel.app and claviq.ai (load, audit CTA, contact dialog, hard-cut routes, hover, scroll), code read from the production bundles, 14 weaknesses |
| [`docs/research/notes-B-references.md`](docs/research/notes-B-references.md) | 24 reference sites, computed transition values, 10 ranked ideas |
| [`docs/research/notes-C-principles.md`](docs/research/notes-C-principles.md) | 22 sources, motion token table, techniques with code, performance budget, two measured prototypes |
| [`docs/research/pdf-round1.txt`](docs/research/pdf-round1.txt), [`pdf-round2.txt`](docs/research/pdf-round2.txt) | Full text of the two PDF briefs |

Capture conditions: headless Chromium, software rendering, 1440x900 and 390x844. Screencast sampling is 16 to 60 ms, so every time carries up to about 60 ms of error. Compare ratios, not absolute values.

## 1. Key findings

### 1.1 The competitor is one cinematic and many hard cuts

claviq-flax (and claviq.ai, same code) has one expensive moment: the hero "Book an AI Revenue Audit" click. It takes **3.3 s** from click to a usable page (notes A section 2).

| t from click | What happens |
|---|---|
| 0 to 225 ms | Wind-up. A live WebGL key shrinks to 82 percent. Scroll and keys are locked. |
| 225 to 1230 ms | The key flies on a Bezier arc into the keyhole icon in the button. |
| 1230 to 1500 ms | The key turns and enters the hole. |
| 1419 ms | The `/audit` route is already loaded under the overlay. |
| 1500 to 2150 ms | An ink keyhole shape scales up until it covers the viewport. |
| 2300 to 2450 ms | About 150 ms of flat ink, waiting for a route event. |
| 2450 to 3300 ms | A coarse 8x8 Bayer dither (16 to 64 px cells, CPU `fillRect`) clears to the new page. |

Everything else is a hard cut. Nav links change the route 100 to 150 ms after the click with no fade. The footer "Book an Audit" cuts at about 30 ms. Seventeen of 18 routes have zero reveal elements; the home page has three `[data-reveal]` nodes in 8,087 px of content (notes A sections 5 and 6).

What they do well and we keep: the key mark as the brand object, the key-and-keyhole story, an 85 ms line stagger on the H1, a roughly 0.9 s Lenis settle, exits shorter than entries (530 ms against 820 ms on the contact dialog), square corners, no shadows.

### 1.2 Fourteen weaknesses, grouped by what we do about them

The full list is in notes A section 8. The ones that shape the plan:

| Weakness (notes A item) | Measured fact | Our answer (PLAN section) |
|---|---|---|
| 1, 2: theatre longer than the work | Route ready at 1.4 s, user waits to 3.3 s with scroll and keys locked | One transition engine, at most 800 ms, input never locked, any key or wheel skips (PLAN 6.3) |
| 3: dead frames | About 150 ms flat ink, plus 450 ms of dither with no content in the contact dialog | No hold frame. Content starts rising as soon as its cells clear (PLAN 6.3) |
| 4: two dither grains | Sculpture grain about 2 px, transition cells 16 to 64 px | One cell token, `--cell: 4px`, used by the hero mark, the mock previews and the transition (PLAN 3.5) |
| 5: ignores where you clicked | Contact and route dither are full-screen from nothing | Threshold is a function of distance from the clicked element (PLAN 6.3) |
| 6, 8: static pages, no hover affordance | 0 reveals on 17 routes; rows show no computed change on hover | Every section reveals once; rows and cards have a hover state (PLAN 6.5, 6.6) |
| 7: easing inconsistency | `--ease` on arrows only; everything else browser default at 0.2 to 0.25 s | Two curves, three durations, in one token file (PLAN 6.1) |
| 9: no scroll feedback | No progress, no position | 1 px lime progress line, scroll-spy index in the header (PLAN 6.5) |
| 10: first paint | White first frame at 22 ms in capture; hero text reset by `gsap.from` after hydration | Hero reveal is CSS keyframes in server markup, no JS dependency, ink `<html>` background in the first bytes (PLAN 6.2) |
| 12: WebGL built on click | Shader compile in the click handler | No WebGL. Canvas 2D at low resolution, module preloaded on idle (PLAN 6.3, 9) |
| 13: accessibility during the sequence | No announcement, focus moves only at the end | Focus moves to the destination heading at the cover midpoint (PLAN 7) |

### 1.3 The measured case for a 2D canvas dither instead of WebGL

Notes C section 5, prototype `docs/research/proto/dither-resolve.html`, run by `docs/research/proto/run.mjs`:

| Measure | Result |
|---|---|
| Full sequence | 780 ms planned, 808 ms wall |
| Paint per frame, 1440x900, 8 px cell | mean 0.23 ms, max 2.2 ms |
| Paint per frame, 390x844 | mean 0.13 ms, max 1.4 ms |
| Paint per frame, 4x CPU throttle | mean 1.27 ms, max 3 ms |
| Console errors | 0 |

Frames: [`proto/frames/dither-strip-sheet.png`](docs/research/proto/frames/dither-strip-sheet.png), [`dither-00.png`](docs/research/proto/frames/dither-00.png) to `dither-19.png`.

Limit: the prototype used an 8 px cell. The plan moves to 4 px so the grain matches the hero mark. That is four times the pixels (about 81k at 1440x900), so the first build task re-measures it and falls back to 6 px if the throttled mean exceeds 4 ms (PLAN 6.3, acceptance A9).

### 1.4 Timing and easing evidence

Across 24 sites (notes B, `docs/research/refs/measured-all.json`): state transitions sit at 100 to 300 ms (Linear 100 ms, Vercel 100 to 150, Darkroom 150, Rauno 150 to 200, Stripe 300). Curves cluster in three families: Tailwind default `(.4,0,.2,1)`, ease-out quart to expo `(.25,1,.5,1)`, `(.23,1,.32,1)`, `(.19,1,.22,1)`, and ease-out quad. Large entrances run 700 to 1000 ms (Stripe 800, Family 1000). Darkroom's scroll settles in about 0.9 s with most distance in the first 350 ms. Kowalski: UI motion under 300 ms, ease-out for entering things and user-initiated actions, no animation on high-frequency or keyboard-initiated actions. NN/g: 0.1 s feels instant, 1.0 s keeps the flow of thought.

## 2. References (with what each is used for)

Screenshots are in [`docs/research/refs/`](docs/research/refs/) as `<site>-1440.jpg` and `<site>-scroll1..3.jpg`. Ranked ideas are in notes B.

| Reference | URL | Used for |
|---|---|---|
| Linear | https://linear.app | 100 to 160 ms state transitions, tight negative tracking |
| Vercel | https://vercel.com | Restraint, Tailwind-default curves for the UI layer |
| Stripe | https://stripe.com | Two-tier timing, 300 ms controls and 800 ms surfaces, quart ease-out |
| Darkroom Engineering | https://darkroom.engineering | Hairline frame, mono micro-labels, sub-second scroll settle |
| Rauno Freiberg | https://rauno.me | Detail over spectacle, interruptible interaction |
| Emil Kowalski | https://emilkowal.ski | Duration ceiling, frequency rule, press scale 0.97 |
| Ramp | https://ramp.com | Closest category match: plain headline, product shown by motion |
| Resend | https://resend.com | Dark base, tight display type (serif accent considered, rejected, see section 4) |
| Anthropic | https://www.anthropic.com | Paper tone and calm seriousness |
| Family | https://family.co | 1 s expo-out for large entrances, 0.2 s for hovers |
| GSAP Showcase | https://gsap.com/showcase/ | Preview behaviour on card hover |
| Resn, Lusion, Active Theory | https://resn.co.nz, https://lusion.co, https://activetheory.net | Ceiling reminders. Canvas-only navigation rejected (poor for a skimmed pitch and for accessibility) |
| Locomotive, Studio Freight | https://locomotive.ca, https://studiofreight.com | Lenis in the wild (positively detected on both) |
| Basement, Cursor, Raycast, Clerk, Paco, Godly, Awwwards | see notes B | Type-scale and timing cross-checks. No layout borrowed. |

Technique sources (notes C section 1, all fetched): [Kowalski, You Don't Need Animations](https://emilkowal.ski/ui/you-dont-need-animations), [7 Practical Animation Tips](https://emilkowal.ski/ui/7-practical-animation-tips), [animations.dev easing blueprint](https://animations.dev/learn/animation-theory/the-easing-blueprint), [Rauno, interaction design](https://rauno.me/craft/interaction-design), [NN/g response times](https://www.nngroup.com/articles/response-times-3-important-limits/), [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/), [GSAP React guide](https://gsap.com/resources/React/), [gsap.matchMedia](https://gsap.com/docs/v3/GSAP/gsap.matchMedia()/), [SplitText](https://gsap.com/docs/v3/Plugins/SplitText/), [Lenis](https://github.com/darkroomengineering/lenis), [View Transitions, same-document](https://developer.chrome.com/docs/web-platform/view-transitions/same-document), [Next.js View Transitions](https://nextjs.org/docs/app/guides/view-transitions), [MDN clip-path](https://developer.mozilla.org/en-US/docs/Web/CSS/clip-path), [Ordered dithering](https://en.wikipedia.org/wiki/Ordered_dithering), [MDN prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion), [WCAG 2.3.3](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html), [WCAG 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html), [INP](https://web.dev/articles/inp), [CLS](https://web.dev/articles/cls), [LCP](https://web.dev/articles/lcp), [next/font](https://nextjs.org/docs/app/api-reference/components/font). The PDF round 2 also cites Surma's [Ditherpunk](https://surma.dev/things/ditherpunk/) for the dark-background threshold fix.

## 3. Screenshots and frame sheets

| What | File |
|---|---|
| claviq-flax home, settled 1440 and 390 | [`flax-1440-settled.png`](docs/research/claviq/flax-1440-settled.png), [`flax-390-settled.png`](docs/research/claviq/flax-390-settled.png) |
| claviq.ai home, settled | [`prod-1440-settled.png`](docs/research/claviq/prod-1440-settled.png), [`prod-390-settled.png`](docs/research/claviq/prod-390-settled.png) |
| Full-page captures | [`flax-1440-full.png`](docs/research/claviq/flax-1440-full.png), [`flax-390-full.png`](docs/research/claviq/flax-390-full.png) |
| Audit click, 3.3 s sequence, 1440 | [`sheet-flax-audit-1440.png`](docs/research/claviq/sheet-flax-audit-1440.png) (frames in `flax-audit/`) |
| Audit click, 390 | [`sheet-flax-audit-390.png`](docs/research/claviq/sheet-flax-audit-390.png) |
| Audit click on claviq.ai | [`sheet-prod-audit-1440.png`](docs/research/claviq/sheet-prod-audit-1440.png) |
| Contact dialog open | [`sheet-flax-contact-1440.png`](docs/research/claviq/sheet-flax-contact-1440.png) |
| Hard-cut nav | [`sheet-flax-nav-cut-1440.png`](docs/research/claviq/sheet-flax-nav-cut-1440.png) |
| Load sequence | [`sheet-flax-load-1440.png`](docs/research/claviq/sheet-flax-load-1440.png) |
| Our dither prototype | [`dither-strip-sheet.png`](docs/research/proto/frames/dither-strip-sheet.png) |
| Our line-reveal prototype | [`lines-0.png`](docs/research/proto/frames/lines-0.png) and following |

## 4. Brief conflicts and how they are resolved

Two layers of conflict exist. The first table is the previous run's (reproduced from `git show feat/claviq-portfolio-site:RESEARCH.md`, where the rows are verified against the live DOM). The second table is new: where this run departs from the kiro prompt because the task state changed or because the research says the brief is wrong.

### 4.1 Carried over from the previous run

| Topic | First brief | Second brief and PDFs | Decision |
|---|---|---|---|
| Colour | Dark forest or emerald | Olive-black ink `#11130f` plus lime `#d0ec91`, no green (PDF round 1, live DOM) | Ink and lime |
| Cards | 3 to 4, optional Enterprise or GovTech | Exactly 4: Healthcare, Real Estate, Consumer / D2C, Financial Services. GovTech does not exist on claviq.ai | The four |
| Cursor glow, glassmorphism | Wanted | Banned (PDF round 1: reference site has no cursor effects) | Not built |
| Approval gate | Plan before code | User authorised read, plan and build in one go | Plan in `PLAN.md`, then build |
| Round 2 PDF, 3 tiles | Three projects | Kiro prompt says four | Four |
| Round 2 marquee | n/a | Kiro prompt bans marquee and looping animation | Not built |
| Round 2 "3 prototype links" | n/a | Links are empty for now | `url` is `""` |
| `--gutter` | Mobile token `clamp(24px,6vw,32px)` | Live desktop is `clamp(22px,4.1vw,80px)`, about 59 px at 1440 | Mobile token below 900 px, desktop token from 900 px |
| Mobile wordmark | 28 px | Live site 35 px | Follow the brief, 28 px |
| Mobile body | 16 px | Live site 15/24.75 px | 16 px (readability) |

### 4.2 New in this run

| Topic | Brief says | Research says | Decision and why |
|---|---|---|---|
| Stack | Kiro: Astro + Tailwind, static, "no animation library, no new smooth-scroll library". Task now: match the client's stack | Both client sites run Next.js App Router, Tailwind, GSAP, Lenis, next/font (notes A section 0) | Next + TS + Tailwind + GSAP + Lenis + next/font. The client can merge components without a port. The kiro rule was written for the Astro build and is superseded. |
| Canvas and WebGL | Kiro: none. Round 2 direction A: dither canvas | The client's best moment is a canvas transition. A 2D canvas dither costs 0.23 ms per frame (notes C) | One 2D canvas (not WebGL), mounted once, used for navigation transitions only. No decorative or looping canvas. Keeps the "off under reduced motion" rule. |
| Hero buttons | Kiro: "No buttons" | A page-state transition needs a trigger, and a prospect needs one obvious next action | One primary CTA in the hero, "See the prototypes". Contact stays a `mailto:` in the header and closing band. |
| Round 2 direction A (tile opens a project sheet) | Pick A for the click | Needs content: every `url` and `preview` is empty, so a sheet would hold invented copy | Not built. The engine is origin-aware, so a sheet can be added when real previews exist (README future work). |
| Round 2 direction C (cursor hairline, hover dither resolve) | Take parts | Resolve needs real images; cursor hairline is a loop-free but constant motion on a 2x2 grid | Not built now. A pre-dithered `preview` hover is a documented hook (PLAN 8.4). |
| Magnetic button, cursor-follow | Notes C offers magnetic on the primary CTA; kiro bans cursor effects | Linear, Vercel, Rauno, Stripe have no magnet. Frequency principle: one CTA, seen once | Not built. Press scale 0.97 plus the transition itself is the feedback. |
| Serif or italic accent word | Notes B idea 5 (Resend, Anthropic) | The client's fonts are fixed: Instrument Sans and IBM Plex Mono. Adding a serif adds a file and a brand departure | Not built. Hierarchy comes from scale, tracking and mono. |
| View Transitions API | Notes C: optional | Needs React `<ViewTransition>` or Chromium-only calls; the CTA effect must work everywhere | Not used. Our canvas covers the swap, so one code path serves all browsers. |
| Hero H1 line breaks | Kiro: two hard lines, mask per line | At 390 px a 52 px H1 wraps to 4 or 5 lines; a hard-coded two-line mask clips or overflows | Server-rendered per-word masks, stagger by word index. No client measurement, so no hydration flash and no re-split on font load. |
| Reveal driver | Kiro: CSS `animation-timeline: view()` with an IntersectionObserver fallback | `view()` is not in Firefox or Safari 18; we already ship ScrollTrigger | CSS keyframes own the motion; ScrollTrigger only toggles `data-in` once. One path for all browsers. |
| Lenis settle | Flax: `duration 1.08` | Darkroom settles in about 0.9 s, flax measured about 0.91 s per 300 px notch (frames) | `duration: 0.9` with an ease-out expo curve. Off under reduced motion. |
| "4 sec"-style claims | n/a | A prior reviewer caught an invented metric | No numbers about results anywhere. Mock previews show only placeholders and the label SAMPLE DATA. |

## 5. Why Next.js, Tailwind, GSAP and Lenis

The user's goal is a build the client can merge. Notes A section 0 shows both live sites ship: Next.js App Router built with Turbopack, Tailwind (compiled CSS contains Tailwind's `cubic-bezier(.4,0,.2,1)`), GSAP (hero, scroll reveals, audit timeline), Lenis on `html.lenis` driven by the GSAP ticker, `next/font` with size-adjusted fallbacks for Instrument Sans and IBM Plex Mono, and a `data-motion` attribute on `<html>`.

| Choice | Reason | Cost we accept |
|---|---|---|
| Next.js App Router, TypeScript | Same framework as the client. Vercel detects it from the repo root with no config. Server components render the hero with no JS. | Framework JS that Astro would not ship (about 70 KB gzipped, an estimate to be measured). Budgeted in PLAN 9. |
| Tailwind | Same utility layer as the client. Tokens map to CSS variables, so a merge is a variable-file diff. | Class noise. Mitigated by a small set of component classes and tokens in `globals.css`. |
| GSAP (core, ScrollTrigger) | Client uses it. One ticker drives the dither tween, scroll triggers and Lenis, so there is a single frame loop. | Core plus ScrollTrigger is roughly 40 KB gzipped (estimate, measured at build). SplitText is not needed (words are split on the server). |
| Lenis | Client uses it. Sub-second settle is a measured feel target. | Interferes with native anchor and focus scrolling unless handled (PLAN 7.4). Off under reduced motion and for touch. |
| `next/font` | Self-hosted, size-adjusted fallback, no layout shift. Same families as the client. | None. |

Rejected: Framer Motion (a second animation runtime beside GSAP, and the client does not use it), Astro (not mergeable), WebGL (shader compile on the click path was weakness 12), View Transitions as the primary mechanism (browser support uneven).

## 6. What we do not know (carry into verification)

- Real-GPU frame times. Everything above is headless software rendering. The build verifies on the same rig and reports that limit.
- Whether a 4 px cell stays under budget at 4x throttle. Prototype was 8 px. Acceptance A9 covers it.
- claviq.ai bundles were not decompiled separately. The sequence was confirmed by frames and shared class names.
- Focus-visible styling and hover on touch devices on the client sites were not captured.
- The kiro prompt dates (December 2026) and the "verified 4 Dec" token table were re-read against the live DOM by the previous run; this run re-confirmed the hover colours and `--ease` only (notes A section 0).
