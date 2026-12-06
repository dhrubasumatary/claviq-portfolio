# Before, after and the flax reference

Screenshots are first-viewport captures from Playwright Chromium (headless, software rendering) after a 4.5 s settle, taken in one run by `scripts/capture-compare.mjs`. "Before" is commit `747cce4` (start of the polish pass, unchanged). "After" is the current `feat/claviq-nextjs` build served by `next start`. "Flax" is [claviq-flax.vercel.app](https://claviq-flax.vercel.app), captured in the same run. The 390 captures use a touch, mobile viewport at 2x scale.

## 1440 x 900

| Before | After | Flax |
| --- | --- | --- |
| ![Before at 1440](screenshots/before-1440.jpg) | ![After at 1440](screenshots/after-1440.jpg) | ![Flax at 1440](screenshots/flax-1440.jpg) |

## 390 x 844

| Before | After | Flax |
| --- | --- | --- |
| ![Before at 390](screenshots/before-390.jpg) | ![After at 390](screenshots/after-390.jpg) | ![Flax at 390](screenshots/flax-390.jpg) |

## Key, zoomed (640 x 640 px crop at 2x)

| After | Flax |
| --- | --- |
| ![After key close-up](screenshots/after-1440-close.jpg) | ![Flax key close-up](screenshots/flax-1440-close.jpg) |

The flax key is a live WebGL object that turns, so its angle differs between captures. The after crop is a static raster with idle pointer tilt.

## What changed in this pass

- Key depth. The flat banded SVG was replaced by a pre-rendered lit raster (`public/key.png`, `public/key-m.png` for phones, made by `npm run gen:key`): bevelled ring and bow, highlight edges, a cast shadow, and fine Bayer dither on the shading. It tilts slightly with the pointer on fine pointers.
- Opening sequence. A dither veil clears over the hero, then the key, words and chips come in. Measured over three runs: settled at 1233 to 1271 ms (1440) and 1231 to 1265 ms (390), veil gone at about 1066 to 1082 ms. Frame strips: `screenshots/1440-opening-strip.jpg`, `390-opening-strip.jpg`.
- Grain and marks. Film grain raised to a visible level over the hero, and small "+" registration marks in the hero corners and rules.
- Headline. Larger, tighter type so the two lines fill more of the left column.
- Tab, wheel and touch scrolling all work during the opening (see `docs/VERIFICATION.md`).

## Where the after build is stronger than flax

- Honest scope. Flax is a full agency homepage ("Book an AI Revenue Audit", Services, Industries, Insights). This page is a private pitch link for four concepts, and its copy says so: sample data, links shared on request, no invented metrics or clients.
- Mobile first viewport. At 390 the headline, lead and CTA fit above the fold in our build (`screenshots/after-390.jpg`). Compare `screenshots/flax-390.jpg` for flax.
- Opening length. Ours settles in about 1.2 s. The flax sequence is about 3.3 s (earlier observation, not re-timed in this pass).
- Key finish at close range. In the crops above, our key has a clean silhouette, dithered bevels in four palette tones and a dithered cast shadow. The flax key is coarse square cells.
- Measured lab performance. First-load JS 147.6 KB gzip, CLS 0, Lighthouse mobile Performance 99 and Accessibility 100. Lighthouse was not run on flax, so this is not a head-to-head number.
- Reduced motion and keyboard paths are verified (A10, A11, A17).

## Where flax is still stronger

- Real 3D. The flax key is a WebGL object that rotates and is dithered live, so it has true parallax and changing light. Ours is a single pre-rendered image with a small pointer tilt. It looks dimensional but it is not 3D, and it will read as a picture to anyone who moves the mouse a lot.
- Sequence. Flax runs a 3.3 s sequence with a keyhole fill. Ours is a 1.2 to 1.5 s dither veil. That is a deliberate choice for a pitch link, but it is less theatrical.
- Headline scale. Flax uses four very large lines. Ours is two lines, still with empty space below the CTA at 1440.
- Texture. Both have visible grain and "+" marks in the hero. I did not measure grain strength on flax, so I do not rank them.
- Navigation. Flax has dropdown menus and a mobile menu button. Ours is a mono index (hidden at 390) and an email link.
- Style match. Flax's coarse dither is the look the reference brief points to. Ours has finer cells and is more like a rendered object, which some viewers will prefer and others will find less on brand.

## Remaining weaknesses in the after build

- Lighthouse mobile LCP 2.11 s under simulated throttling (gate 1.7 s). With throttling applied for real (`LH_THROTTLING=devtools`) it is 1.60 s. See A15 in `docs/VERIFICATION.md`.
- Dither transition worst frame 9.7 ms against a 6 ms gate (mean 1.72 ms passes).
- SEO score 60 because the page is `noindex` on purpose.
- All timings are headless software rendering. Nothing is deployed and no real phone or laptop GPU was tested.
- Cards have no live links yet. They show "Demo link shared on request" until the client sends URLs.
