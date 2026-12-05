# Before, after and the flax reference

Screenshots are first-viewport captures from Playwright Chromium (headless) after a 4.5 s settle. "Before" is commit `747cce4` (start of the polish pass). "After" is the current `feat/claviq-nextjs` build served by `next start`. "Flax" is [claviq-flax.vercel.app](https://claviq-flax.vercel.app), captured in the same run. The 390 captures use a touch, mobile viewport.

## 1440 x 900

| Before | After | Flax |
| --- | --- | --- |
| ![Before at 1440](screenshots/before-1440.jpg) | ![After at 1440](screenshots/after-1440.jpg) | ![Flax at 1440](screenshots/flax-1440.jpg) |

## 390 x 844

| Before | After | Flax |
| --- | --- | --- |
| ![Before at 390](screenshots/before-390.jpg) | ![After at 390](screenshots/after-390.jpg) | ![Flax at 390](screenshots/flax-390.jpg) |

## What changed from before to after

- Copy. The headline went from "Working prototypes, built for revenue." to "Four prototypes, built for revenue.", and the lead no longer says each card "opens as a working demo". It now says the concepts are early and shown with sample data. `npm run antislop` checks for these overclaim phrases.
- Hero mark. The small boxed "FF" tile (360 px, labelled "KEY / 01") was replaced by a large Bayer-banded key that fills the right half at 1440. At 390 it sits above the headline.
- Hierarchy. The second headline line is in the lime accent, and a secondary "How we would work" link sits next to the main CTA.
- Header. The header now has its own surface tone and a bottom edge, so it reads as a bar, not floating text.
- Below the fold (not in these crops): larger section heads with rules, card hover lift and mock parallax, an intentional "Demo link shared on request" state for cards without a URL, and safe-area padding. See `docs/screenshots/1440-*.jpg` and `390-*.jpg`.

## Where the after build is stronger than flax

- Honest scope. Flax is a full agency homepage ("Book an AI Revenue Audit", Services, Industries, Insights). This page is a private pitch link for four concepts, and its copy says that: sample data, links shared on request, no invented metrics or clients.
- Mobile first viewport. At 390 the headline, lead and CTA all fit above the fold. On flax the CTA starts at the bottom edge and the headline takes four lines.
- Measured performance in the lab. First-load JS is 145.8 KB gzip, CLS 0, Lighthouse mobile Performance 98 and Accessibility 100 (`docs/lighthouse-mobile.json`). I did not run Lighthouse on flax, so this is not a head-to-head number.
- Reduced motion and keyboard paths are verified (A10, A11, A17 in `docs/VERIFICATION.md`).

## Where flax is still stronger

- The key. The flax key is a shaded, dimensional object with fine dither, so it reads as 3D. Ours is flat: a solid lime ring with coarse square cells in seven density bands. Ours is cleaner, but it looks more like an icon than an object, and the cells are big enough at 1440 to look blocky.
- Texture and atmosphere. Flax has a visible film grain over the whole hero and small "+" registration marks, which give the page depth. Our grain sits at 3.5% opacity and is barely visible in the screenshot, so our hero reads as a flat dark field.
- Headline scale and confidence. Flax runs a four-line, very large headline that fills the left column. Ours is two lines with empty space below the CTA at 1440, so the composition feels lighter.
- Navigation. Flax has a full menu with dropdowns and a mobile "Menu" button. Ours has a mono index (hidden at 390) and an email link. That fits a one-page pitch, but it looks simpler.
- Load sequence. Flax runs a 3.3 s key and keyhole sequence on load. We rejected a sequence that long for a pitch link (it delays the content), so our load is a short word rise and fade. Some viewers will find flax more memorable for it.

## Remaining weaknesses in the after build

- The hero key at 1440 is close to the right edge, and its lower teeth run past the column. It works as a crop, but it is not as resolved as the flax mark.
- At 390 the secondary link "How we would work" sits under the button on its own line and looks like loose body text.
- Lighthouse mobile LCP is 2.37 s under simulated throttling (gate 1.7 s). With throttling actually applied (`LH_THROTTLING=devtools`) it is 1.58 s. See A15 in `docs/VERIFICATION.md` for why the two differ.
- All motion timing is headless software rendering. Frame pacing on real phones and laptops has not been tested.
- Dither transition paint: the mean passes (1.7 ms), the worst frame (9.5 ms) does not.
- Cards have no live links yet. They show "Demo link shared on request" until the client sends URLs.
