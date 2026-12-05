# Verification report

Run locally in the sandbox on Playwright's Chromium (build 1255) against the built `dist/`, served by a small in-process static server inside each script (the sandbox blocks long-lived dev servers, so `npm run preview` itself was not used). Nothing here was run against a deployed URL; the site is not deployed.

Reproduce: `npm run build && npm run check && node scripts/verify.mjs && node scripts/verify-motion.mjs && node scripts/lighthouse.mjs`.

## Results

| Check | Ran | Result |
| --- | --- | --- |
| `npm run build` | yes | passes, one static page |
| `npm run check` (anti-slop) | yes | passes, 23 files scanned |
| Screenshots of every section at 1440x900 and 390x844 | yes | `docs/screenshots/{1440,390}-{hero,header-hero-fold,card-1..4,showcase,method,close,footer,full,focus}.png` |
| No horizontal scroll | yes | scrollWidth 1440 at 1440, 390 at 390. Also checked 900, 1100 and 1920 (`scripts/shots-bp.mjs`) |
| Console errors | yes | 0 at both widths, 0 failed requests |
| One h1, no `href="#"` | yes | pass |
| Reduced motion (`prefers-reduced-motion: reduce`) | yes | 0 elements at opacity 0 in main, 0 running animations, progress line hidden, veils not rendered. Screenshots `{1440,390}-reduced-motion-full.png` |
| Keyboard Tab traversal | yes | 7 stops: home logo, sales@claviq.ai, four prototype index rows, Talk to Claviq. All 2px solid, offset 3px; lime on ink, ink on the lime band. Non-link cards are correctly not focusable. Screenshot `{1440,390}-focus.png` |
| Hover each card with a real pointer | yes | all four cards have empty `url`, so they are non-links and the border stays rgb(54,58,48) by design. Header link rgb(200,203,192) to lime; close-band button rgb(17,19,15) to rgb(44,50,36). Live-card hover is covered by the check branch but was not exercised because no URLs exist yet |
| Motion: native scroll timelines | yes | H1 rises then settles, cards end at opacity 1, previews open to inset(0), progress scales with scroll, console clean |
| Motion: forced IntersectionObserver fallback | yes | `html.io` set, cards and previews end revealed, progress hidden, console clean |
| Frame-by-frame motion capture | yes | `docs/screenshots/frames/` (load veil, card reveal, footer letters, jump transition) |
| Lighthouse mobile | yes | Performance 100, Accessibility 100, Best Practices 100, SEO 60 |
| Lighthouse desktop | yes | Performance 100, Accessibility 100, Best Practices 100, SEO 60 |
| Vercel deploy | no | not done, no account. Steps in README |

## Numbers

Lighthouse 12.8.2 (`docs/lighthouse-mobile.json`, `docs/lighthouse-desktop.json`), local server without compression:

| Metric | Mobile (simulated throttling) | Desktop |
| --- | --- | --- |
| FCP | 1.1 s | 0.3 s |
| LCP | 1.4 s | 0.3 s |
| CLS | 0 | 0 |
| TBT | 0 ms | 0 ms |
| Speed Index | 1.1 s | 0.3 s |

SEO 60 comes from `is-crawlable`: the page sets `noindex, nofollow` on purpose because it is a private pitch link. The remaining flagged audits are "enable text compression" (the local test server does not gzip; Vercel does) and two informational insights.

Playwright PerformanceObserver, unthrottled local load: CLS 0.0000 at both widths; LCP 120 ms at 1440 and 56 ms at 390; no long tasks (none over 50 ms recorded).

Custom JS: two inline scripts, 840 + 869 = 1,709 bytes. No external scripts.

## Fixes made during verification

- First Lighthouse desktop run scored Accessibility 95: the showcase heading was captured mid fade-in (contrast 1.03). Section reveals now rise without fading, so text is always full contrast. Rerun: 100.
- First mobile run flagged one render-blocking stylesheet (153 ms). CSS is now inlined. Rerun: no render-blocking requests.
- LCP read too late in the first verify run (8.8 s, because the scripted scroll is not user input so LCP kept updating). The script now reads LCP before scrolling.
- Index rows broke onto two lines at 900px ("Consumer / D2C"). Index is now one column below 600px, 2x2 from 600px, four across from 1200px.
- Header side padding was fixed at 58px while content used the gutter, so the logo sat off the content edge. Header now uses the gutter.
- Footer wordmark at 390px filled about two thirds of the width. Enlarged to `clamp(120px, 34.5vw, 560px)`.
- The motion fallback test rewrote only external CSS; after inlining it rewrites the HTML too.

## Review follow-up

- Removed the invented "Auto, 4 sec" figure from the Real Estate mock; it now reads "Automatic reply".
- Showcase screenshots now hide the fixed progress hairline, so the line across the Healthcare card is gone.
- Method step titles are no longer `aria-hidden`; the sr-only h2 is now "How it works".
- Removed `aria-disabled` from the non-link card div. The "Link coming soon" text states the status.
- A second click on a hero index link during a jump is ignored until the veil clears.
- Not changed: the veil's 16 layers. They are static SVG patterns toggled by CSS steps, there is no JS in the animation, and the veil is off under reduced motion. Throttled Lighthouse on the deployed URL and a real Firefox smoke test cannot be done from this sandbox, so they stay listed below.

## Not verified

- Real devices, Safari and Firefox. Firefox has no `animation-timeline` support today, so it takes the IntersectionObserver fallback path, which was tested by forcing it in Chromium.
- Live-card hover and "Launch prototype" behaviour with a real URL (no URLs yet).
- Screen reader pass (landmarks, labels and `aria-hidden` on decorative SVG were checked in markup only).
