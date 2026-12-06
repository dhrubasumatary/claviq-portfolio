# Copy word count

Visible rendered words per section, counted by `node scripts/wordcount.mjs` (Playwright, `textContent` with screen-reader-only and decorative `aria-hidden` nodes removed). Counts are identical at 1440 and 390 because no copy is breakpoint specific. The sample mocks inside the cards hold 186 words of sample data and are not in the totals.

Voice reference: claviq.ai pages (/, /industries) use short declarative lines with one concrete noun per sentence and no stacked adjectives.

| Section | Before | After |
|---|---|---|
| header | 9 | 9 |
| hero | 46 | 24 |
| prototypes | 73 | 60 |
| method | 56 | 33 |
| contact | 21 | 15 |
| footer | 28 | 18 |
| total | 233 | 159 |

Run it against a running `next start` with `VERIFY_PW` set to the Playwright module path.

## What changed

- Hero: eyebrow and lead cut to one line each. The secondary "How the Revenue Engine works" link is gone, since the CTA and chips already lead on.
- Prototypes: card captions are one clause. The section note only says demo links follow.
- Method: step captions are one short sentence. The two repeat links are gone.
- Contact: one sentence plus the email button.
- Footer: second dither key removed. Tagline repeat and "Prepared for client review" dropped. The contact column is the email only.
- Mobile: hero headline scales so "wins and keeps" stays on one line at 360 px.
