# Plan: Claviq portfolio site

## Goal
Ship a one-page static Astro + Tailwind portfolio for Claviq that follows `docs by other agents/kiro-prompt-claviq-portfolio.md`, and is visibly stronger in craft than claviq.ai: tighter type, regular grid, real framed product previews, every motion gated and CSS-only. Targets: CLS 0, no long task over 50ms, LCP at or under 1.7s, Lighthouse Performance, Accessibility, Best Practices at or above 95, custom JS under 2KB.

## Source of truth
The kiro prompt wins on conflicts. See RESEARCH.md for the conflict table.

## Acceptance checklist
- [x] `npm run build` outputs static `dist/` with no errors
- [x] Tokens pasted first in `src/styles/global.css`; radius 0 and no shadow, gradient, blur, emoji anywhere (checked by a script)
- [x] Sections in order and colour: header ink, hero ink, showcase paper, method ink, close band lime, footer ink
- [x] Four cards from `src/data/projects.json`; empty `url` renders non-link card with "Link coming soon" and `aria-disabled`; set `url` renders one `<a target=_blank rel=noopener>`
- [x] Four CSS product mocks, `aria-hidden`, 16/10, "SAMPLE DATA" tag, no metrics
- [x] Motion per spec, all gated by reduced-motion and hover/pointer queries; JS under 2KB
- [x] 1440px and 390px: no horizontal scroll, clean console, screenshots of every section in `docs/screenshots/`
- [x] Reduced motion emulation: all content visible and static
- [x] Keyboard tab-through shows 2px lime outline, offset 3px
- [x] Lighthouse run, scores recorded
- [x] README explains adding a link and swapping a preview
- [x] Vercel deploy reported as pending (needs user account)
