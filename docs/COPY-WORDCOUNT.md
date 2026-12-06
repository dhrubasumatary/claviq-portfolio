# Copy word count

Visible rendered words per section, counted by `node scripts/wordcount.mjs` (Playwright, `textContent` with `sr-only` text and `aria-hidden` nodes removed, except the `aria-hidden` `.line` spans that hold the visible heading words). Counts are identical at 1440 and 390 because no copy is breakpoint specific. The sample mocks inside the cards are listed apart and are not in the total.

Voice reference: claviq.ai pages (/, /industries) use short declarative lines with one concrete noun per sentence and no stacked adjectives.

Current counts, generated from `docs/wordcount-results.json` by `npm run gen:docs`:

<!-- gen:wordcount -->
Counts at 1440 (identical at 390):

| Section | Words |
| --- | --- |
| header | 5 |
| hero | 22 |
| prototypes | 46 |
| prototypes (card text only) | 51 |
| method | 64 |
| contact | 18 |
| footer | 13 |
| sample mocks (inside cards, not in total) | 197 |
| total | 168 |
<!-- /gen:wordcount -->

Earlier counts, typed by hand at the time and not regenerated. They were taken before `scripts/wordcount.mjs` counted heading words (it dropped the `aria-hidden` `.line` spans), so they are not comparable with the table above.

| Section | Before | After FEAT-003 | After review fixes | After final review |
|---|---|---|---|---|
| header | 9 | 9 | 9 | 9 |
| hero | 46 | 24 | 25 | 25 |
| prototypes | 73 | 60 | 36 | 36 |
| method | 56 | 33 | 33 | 58 |
| contact | 21 | 15 | 15 | 15 |
| footer | 28 | 18 | 13 | 13 |
| total | 233 | 159 | 131 | 156 |

Refresh: `node scripts/wordcount.mjs > docs/wordcount-results.json && npm run gen:docs`. Run it against a running `next start` with `VERIFY_PW` set to the Playwright module path.

## What changed

- Final review: Method grew from 33 to 58 words on purpose. Each step now ends in a Sample in / Sample out pair (for example "Is the flat still available?" then "Reply sent, viewing offered"), which replaces empty space with a concrete case. The six sample lines (three steps, each with an in and an out) are the only added copy.

- Hero: eyebrow and lead cut to one line each. The secondary "How the Revenue Engine works" link is gone, since the CTA and chips already lead on.
- Prototypes: card captions are one clause. The section note only says demo links follow.
- Method: step captions are one short sentence. The two repeat links are gone.
- Contact: one sentence plus the email button.
- Footer: second dither key removed. Tagline repeat and "Prepared for client review" dropped. The contact column is the email only.
- Review fixes: card labels show only the index (the title already names the industry), the five "Demo on request" footers are gone (the section note says it once), and the footer no longer lists the industries a third time. "Government" is now "Government Services", which adds one word to the hero chips.
- Mobile: hero headline scales so "wins and keeps" stays on one line at 360 px.
