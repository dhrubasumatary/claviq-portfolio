# Research notes

Date of research run: sandbox session for this build. Method: Playwright (Chromium headless) against the live sites at 1440x900 and 390x844, plus a full read of both PDFs and both markdown briefs in `docs by other agents/`. Raw output: `docs/research/computed.json`, screenshots `docs/research/*.png`, PDF text `docs/research/pdf-round{1,2}.txt`.

## Sources read
- `kiro-prompt-claviq-portfolio.md` (authoritative build spec)
- `claviq_portfolio_ai_agent_brief.md` (first brief)
- PDF round 1: deep UI research and build plan (8 pages)
- PDF round 2: interaction and motion spec (20 pages)

## Verified against the live DOM (claviq-flax.vercel.app and claviq.ai)
| Item | Brief says | Live DOM | Result |
|---|---|---|---|
| --ink, --surface, --paper, --lime, --muted, --rule, --light-rule | as tokens table | identical | match |
| --ease | cubic-bezier(.16,1,.3,1) | same | match |
| --section-space | clamp(88px,9vw,148px) | same | match |
| --gutter | clamp(24px,6vw,32px) | 390px: clamp(24px,6vw,32px). 1440px: clamp(22px,4.1vw,80px) | DIFFERS on desktop. Live desktop gutter is about 59px at 1440, consistent with the 58px header padding. We use the live values: mobile token below 900px, desktop token from 900px. |
| H1 | 109.7px, -0.065em, lh 0.99, weight 400 | 110.88px, -7.2072px (-0.065em), lh 109.77px, wt 400 | match (fluid, clamp top) |
| H1 mobile | 55px, -3.3px | 55px, -3.3px | match |
| Body | 16/25.6, #b8bcaf | 16/25.6, rgb(184,188,175) | match. Mobile body is 15/24.75 on the live site. |
| Wordmark | 40px, 500, -2.6px | 40px, 500, -2.6px. Mobile 35px, -2.275px | Brief says 28px mobile. We follow the brief (28px). Live mobile is 35px. |
| Mono label | 10px, .75px, uppercase | 10px, 0.75px, colour rgb(164,167,157) on dark | match |
| Fonts | Instrument Sans var 400-700, Plex Mono 400, woff2, swap | same, with size-adjusted Arial fallbacks (Instrument: size-adjust 103.22%, ascent 93.97%, descent 24.22%, gap 0. Plex: size-adjust 131.49%, ascent 77.95%, descent 20.91%, gap 0) | match. Fallback metrics reused. |
| Logo | key path | identical SVG, inline, aria-hidden, plus `<span class="wordmark-dot">.</span>` | match |
| Industry names | Healthcare, Real Estate, Consumer / D2C, Financial Services | /industries shows the same four | match |
| GovTech | not sold | appears nowhere | match |

Differences between live site and our page, by design: the live hero has a pixelated key image, a grain overlay, a lime last line in the H1 and a nav with dropdowns. Our spec keeps lime for the logo dot, scroll line, accents and the closing band, has no grain and no image in the hero.

Not verified: claviq.ai/industries sub-pages beyond the index, hover colours (taken from the brief: rgb(92,102,75), rgb(44,50,36)), and the contact dialog timing (taken from PDF round 2, not re-measured).

## Brief conflicts and how they were resolved
| Topic | First brief | Second brief and PDFs | Decision |
|---|---|---|---|
| Colour | dark forest/emerald | olive-black ink #11130f plus lime #d0ec91, no green (PDF round 1 section 1 confirms, live DOM confirms) | ink and lime |
| Cards | 3-4, optional Enterprise/GovTech | exactly 4: Healthcare, Real Estate, Consumer / D2C, Financial Services. GovTech does not exist on claviq.ai | the four |
| Stack | React/Vite/Framer or Astro/GSAP | Astro + Tailwind, CSS-first, no animation library | Astro + Tailwind |
| Cursor glow, glassmorphism | wanted | banned (PDF 1: reference site has no cursor effects) | not built |
| Approval gate | plan before code | user explicitly authorised read, plan, goal, build in one go | plan written in PLAN.md, then build |
| Round 2 PDF, 3 tiles | three projects | kiro prompt, four | four |
| Round 2 direction A (dither canvas project sheet) | n/a | kiro prompt says no canvas or WebGL, and urls are empty so there is nothing to open | not built. Listed as future work in README. |
| Round 2 direction C (pointer hairline, inline thumbnail, dither resolve) | n/a | needs real previews, adds JS | not built. Future work. |
| Round 2 direction B (scroll-driven reveal, masked H1, clip-path open, progress line) | n/a | same as kiro Motion section | built |
| Round 2 "marquee once" | n/a | kiro prompt bans marquee and looping animation | not built |
| Round 2 "3 prototype links" | n/a | links are empty for now | `url` is "" |

## Benchmarks (from PDF round 1 and 2, not re-fetched)
Linear (framed product window, flat hover wash), Vercel (strict 4px scale, 400 weight tight H1), basement.studio (square borderless cards), Darkroom (scroll-driven reveal), Rauno (masked line reveal), Obys (clip-path open). Taken as read from the PDFs.

## Deployment
Vercel deployment needs the user's Vercel account and was not attempted from the sandbox. `npm run build` produces a static `dist/`.
