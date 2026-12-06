# Comparison with claviq-flax.vercel.app

Each image pair shows our build on the left and flax on the right, captured in one run by `npm run compare` (`scripts/compare.mjs`, Playwright Chromium, headless, software rendering). Widths are 1440 and 390. Flax is [claviq-flax.vercel.app](https://claviq-flax.vercel.app). The older before/after capture is kept at the end.

## Scores

| Area | Independent review v2 (1440 / 390) | After fixes in FEAT-007 (1440 / 390) | After final-push review (1440 / 390) |
| --- | --- | --- | --- |
| Hero | BETTER / BETTER | BETTER / BETTER | BETTER / BETTER |
| Cards and mocks | BETTER / BETTER | BETTER / BETTER | BETTER / BETTER (swipe row, 1069px at 390 against flax's 802px) |
| Method | EQUAL / EQUAL | EQUAL / EQUAL | BETTER / BETTER |
| Close | BETTER / EQUAL | BETTER / EQUAL | BETTER / EQUAL |
| Footer | EQUAL / EQUAL | BETTER / EQUAL | BETTER / EQUAL |
| Header | EQUAL / EQUAL | EQUAL / EQUAL | EQUAL / EQUAL |
| Copy | EQUAL | EQUAL | EQUAL (shorter than before, no repeats; see the Copy section) |

The last column is our own read after fixing `.agents/tasks/task-claviq-final-push/2026-12-06-040000-review.md`, not yet seen by a reviewer. Changes: card labels show only the index, the five "Demo on request" lines are gone, the wide Government Services card centres its copy beside the mock, phone wells are capped at 260px, phone hero chips are a two-column grid, the footer wordmark fills the container with Back to top on the meta row, the footer industry list is gone, and Method was reworked into Sample in / Sample out pairs (651px at 1440, taller than flax). Demos disarm when an anchor jump skips them and play when the well (not the cropped mock) is 55% visible.

The v2 column is from `.agents/tasks/task-claviq-visual-redo/2026-12-06-022556-review.md` (verdict APPROVED, no area WORSE). The right column is our own read after the FEAT-007 changes, which no independent reviewer has seen yet. Treat footer BETTER at 1440 as unconfirmed.

Changes after the v2 review: Method action row and tighter mobile steps, Close h2 at 52px and full-width button at 390, a Menu toggle in the header below 900px, `tabindex="-1"` on `#prototypes` so the skip link moves focus there, and the dither key beside the footer wordmark at 900px and wider.

## Hero

**1440**

![Hero at 1440, ours then flax](screenshots/compare-hero-1440.jpg)

**390**

![Hero at 390, ours then flax](screenshots/compare-hero-390.jpg)

**Verdict: BETTER at 1440, BETTER at 390.** Our key is 560px at 1440 (256px at 390) with the Claviq mark cut into the bow, inside the size cap. The h1 is three lines against flax's four, so the hero is about 77px shorter and the button sits higher at 390. Weak spot: a grey checkerboard fringe on the key's lower-left head.

## Cards and mocks

**1440**

![Cards and mocks at 1440, ours then flax](screenshots/compare-cards-1440.jpg)

**390**

![Cards and mocks at 390, ours then flax](screenshots/compare-cards-390.jpg)

**Verdict: BETTER at 1440, BETTER at 390.** Each of the five industries gets a product screen that matches its category, in 500px wells with titles aligned across rows, and each plays a 4 to 5.5 s live demo on first scroll-in from its own sample data (recall sent, patient replies, slot booked; enquiry, typed reply, viewing requested; WhatsApp reorder; card moves to Meeting set; request answered, documents checked, routed). Flax shows text rows in that slot. The demo plays once, ends in the exact static markup (checked at 1440, 390 and 360), keeps its height while playing, and is skipped under reduced motion and without JS. A six-frame sequence is in `screenshots/1440-demo-enquiry-strip.jpg` and `screenshots/390-demo-enquiry-strip.jpg`.

**Where we are not better than flax.** Final-push review fixes: the cards section is now a swipe row below 900px (scroll-snap, the next card peeks, native scrollbar as the cue), 1069px tall at 390 and 360 (was 2462px and 2572px) against flax's 802px. Mocks are no longer cropped: Pipeline drops its first column and Government drops its header on phones, so every mock ends on a whole row inside one 454px well. Flax's text list is still shorter and faster to scan, and four of five cards need a swipe. On phones the scroller is one tab stop; on desktop the cards are in a grid and add none. The Government card is now the same size as the others and centred in the last row. Hero chip 05 no longer wraps (all chips 57px at 1440). The Government mock ends on "Awaiting receipt". Method (651px at 1440) now ends each step in a Sample in / Sample out pair, which flax does not have; it is taller than flax's Method and adds 25 words. No demo URLs exist yet. House rule: the antislop ban on gradients and shadows is kept, the swipe row needs neither.

## Method

**1440**

![Method at 1440, ours then flax](screenshots/compare-method-1440.jpg)

**390**

![Method at 390, ours then flax](screenshots/compare-method-390.jpg)

**Verdict: BETTER at 1440, BETTER at 390.** Same three-column structure and hairlines as flax, but each step now ends in a Sample in / Sample out pair in a bordered panel ("Dentist open Saturday?" then "Your clinic is the answer"), so no column is a bare caption. 651px at 1440 and 904px at 390 (was 507 and 658), taller than flax because of the samples. The empty right third of the heading row remains; the samples carry the section instead.

## Close

**1440**

![Close at 1440, ours then flax](screenshots/compare-close-1440.jpg)

**390**

![Close at 390, ours then flax](screenshots/compare-close-390.jpg)

**Verdict: BETTER at 1440, EQUAL at 390.** 1440: BETTER. The h2 is 92px on two lines, the band is 444px against 506px, and the lede and button sit in their own columns. 390: EQUAL. The h2 is now 52px (flax 52px) and the button is full width. Flax's copy is longer; ours is shorter and stays in Claviq's voice.

## Footer

**1440**

![Footer at 1440, ours then flax](screenshots/compare-footer-1440.jpg)

**390**

![Footer at 390, ours then flax](screenshots/compare-footer-390.jpg)

**Verdict: BETTER at 1440, EQUAL at 390.** 1440: BETTER, by our own read. The wordmark now spans the full container (about 1300 of 1322px, sized with container query units), lined up with the lockup and the rule, and Back to top sits on the meta row opposite the copyright. The directory is three columns (brand, offices, contact) because the industries already appear in the hero and the cards. 390: EQUAL. Flax has Privacy, Terms and Sitemap links that we omit because those pages do not exist.

## Header

**1440**

![Header at 1440, ours then flax](screenshots/compare-header-1440.jpg)

**390**

![Header at 390, ours then flax](screenshots/compare-header-390.jpg)

**Verdict: EQUAL at 1440, EQUAL at 390.** 1440: EQUAL (89px both, section labels and email against flax's six nav items). 390: EQUAL. After review v2 the header has a Menu toggle that opens the four section links and the email, closes on Escape and returns focus to the button. It has a text label only; flax adds a hamburger icon.

## Copy

No image pair. `npm run antislop` passes, there are no em or en dashes in `app`, `components` or `lib`, and the page has no invented metrics, clients or testimonials. The copy uses Claviq's own lines: "Find. Win. Keep.", "A better conversation", "Talk about your business". Flax has far more narrative (page height 8087px against 4991px at 1440). We chose not to add a problem narrative with claims we cannot back. Verdict: EQUAL on voice and honesty, shorter on depth. Current word counts per section are in `docs/COPY-WORDCOUNT.md`.

**Open items.** Method is taller than flax because of its samples, the five cards have no demo link yet, and the footer has no legal links.

## Lighthouse

`npm run lighthouse` (Lighthouse 12.8.2, simulated throttling), compared with the earlier committed `docs/lighthouse-*.json`.

| Preset | Performance | Accessibility | Best practices | SEO | LCP (simulated) |
| --- | --- | --- | --- | --- | --- |
| Mobile before | 99 | 100 | 100 | 60 | 2.1 s |
| Mobile now | 97 | 100 | 100 | 60 | 2.5 s |
| Desktop before | 100 | 100 | 100 | 60 | 0.5 s |
| Desktop now | 100 | 100 | 100 | 60 | 0.5 s |

Mobile performance dropped two points and simulated LCP rose 0.4 s. Observed LCP is 95 ms, and TBT is 30 ms (was 20 ms). Lighthouse now also lists "modern-image-formats" and "image-delivery-insight", probably from the new footer key PNG (`public/key-m.png`, below the fold). We did not investigate further. SEO stays at 60 on purpose: the page is `noindex` for a private client link. CLS is 0.

## Earlier capture (polish pass)

The Before images come from an earlier run on the pre-polish build. `scripts/capture-compare.mjs` only shoots the After and Flax columns.

| Before | After | Flax |
| --- | --- | --- |
| ![Before at 1440](screenshots/before-1440.jpg) | ![After at 1440](screenshots/after-1440.jpg) | ![Flax at 1440](screenshots/flax-1440.jpg) |
| ![Before at 390](screenshots/before-390.jpg) | ![After at 390](screenshots/after-390.jpg) | ![Flax at 390](screenshots/flax-390.jpg) |

These are from commit `747cce4` and the polish pass, and predate the visual redo. The current site is the left side of the compare images above.
