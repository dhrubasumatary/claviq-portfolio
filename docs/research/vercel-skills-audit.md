# Vercel skills audit

Baseline audit of the Claviq portfolio against public Vercel agent skills, run before the polish pass. Findings feed later features. No code was changed for them in this step.

## Sources

| Source | Status | Used for |
| --- | --- | --- |
| github.com/vercel-labs/agent-skills (cloned, main) | Reachable | `web-design-guidelines`, `react-best-practices` (72 rules), `composition-patterns` (8 rules) |
| web-design-guidelines `references/command.md` (pinned upstream commit 434b7f9) | Reachable | Main UI checklist |
| vercel.com/blog/introducing-agent-plugins | Reachable | Plugin standard: `plugin.json`, `skills/<name>/SKILL.md`, `mcp.json` |
| kiro.dev/blog/powers-supports-plugins/ | Reachable | Kiro powers load Agent Plugins 1.0.0 as powers |
| agent-plugins.org spec and schema | Linked, not fetched | Schema URL `https://agent-plugins.org/schemas/1.0.0/plugin.schema.json` taken from the Vercel post |
| claviq-flax.vercel.app, claviq.ai | Reachable | Reference screenshots `docs/research/refs/ref-*-{1440,390}.jpg` |

Other skills in the repo (`react-view-transitions`, `deploy-to-vercel`, `vercel-optimize`, `writing-guidelines`) exist and are candidates for later passes. `react-native-skills` does not apply.

## Plugin standard, in short

- A plugin is a directory with `plugin.json` (`$schema` and `name` are the only required fields).
- Skills live in `skills/<name>/SKILL.md`, with optional `scripts/` and `references/`.
- MCP servers are configured in `mcp.json`. Client-specific files go under a namespaced directory.
- Kiro installs such a plugin as a power. Powers built the old way (`POWER.md`) keep working.

This site does not ship a plugin. The standard is relevant if the audit checklist is later packaged as a skill.

## web-design-guidelines checklist

Result per category. "Pass" was checked in code, not assumed.

| Category | Result | Notes |
| --- | --- | --- |
| Accessibility | Pass | Skip link to `#prototypes`, one `h1`, decorative SVG and arrows `aria-hidden`, card link has `aria-label` with new-tab note, preview `alt=""` is decorative. `scroll-margin-top` set (globals.css:612). |
| Focus states | Pass | Global `:focus-visible` lime outline (globals.css:104). Only `outline: none` is on `[tabindex="-1"]:focus` for programmatic focus targets. |
| Forms | N/A | No form controls. Contact is a mailto link. |
| Animation | Mostly pass | `prefers-reduced-motion` handled (globals.css:1294). No `transition: all`. Transitions list properties. Not verified: every animated property is transform or opacity (some use `clip-path`). |
| Typography | Gap | No `text-wrap: balance` or `pretty` on headings or lead copy. No `font-variant-numeric: tabular-nums` on the `01 to 04` indices and mono labels. Check for non-breaking spaces in brand name. |
| Content handling | Pass | Cards render from fixed data. Empty `url` shows "Link coming soon", empty `preview` falls back to the mock. |
| Images | Pass | `next/image` with explicit width and height when `preview` is set. No raster images otherwise. |
| Performance | Pass | Fonts via `next/font` with `display: swap`. Static route. `getBoundingClientRect` is only used inside click handlers, not render. |
| Navigation and state | Pass | Links use `next/link`. `TransitionLink` leaves modified clicks to the browser. |
| Touch and interaction | Gap | No `touch-action: manipulation`, no intentional `-webkit-tap-highlight-color`. No `overscroll-behavior` rule. Drag and swipe gestures: none. |
| Safe areas | Gap | Header and footer do not use `env(safe-area-inset-*)`. |
| Dark mode | Pass | `color-scheme: dark` in CSS and viewport, `themeColor` `#11130f` matches page. |
| Locale | Low | No dates or numbers formatted. Consider `translate="no"` on the brand name. |
| Hydration | Pass | `suppressHydrationWarning` on `html` only, for the `js` class set by the inline script. |
| Hover states | Pass | Links, buttons and cards have hover styles. |
| Content and copy | Gap | Copy uses sentence case for buttons and headings, while the guide prefers Title Case for headings and buttons. This is a style choice, to be decided with the softer wording work. Button labels are specific ("See the prototypes"). |

## react-best-practices

| Rule group | Result | Notes |
| --- | --- | --- |
| async, server | N/A | No data fetching. Single static page. |
| bundle-dynamic-imports, bundle-conditional | Check | GSAP and Lenis load through `MotionProvider` and `TransitionProvider`. Confirm they are not on the critical path, and consider dynamic import of the dither engine (`lib/transition.ts`) until first transition. |
| bundle-barrel-imports | Pass | Direct imports, no barrel files. |
| bundle-preload | Pass | `TransitionLink` warms the engine on hover and focus. |
| rendering | Pass | Server components by default. `"use client"` only on 5 motion files. |
| rerender | Check | Confirm scroll progress and header index use refs and not state per scroll event. |

## composition-patterns

| Rule | Result | Notes |
| --- | --- | --- |
| architecture-avoid-boolean-props | Minor | `TransitionLink` has a `short` boolean. Acceptable for one flag. |
| patterns-explicit-variants | Pass | `PrototypeCard` branches on `live` internally. Could split into two variants if more modes appear. |
| react19-no-forwardref | Pass | No `forwardRef`. |
| Compound components, context interface | N/A | Two small providers, no shared component library. |

## Follow-up list

1. Add `text-wrap: balance` to headings and `pretty` to lead copy.
2. Add `font-variant-numeric: tabular-nums` to mono index labels.
3. Add `touch-action: manipulation` and an intentional tap highlight color on interactive elements.
4. Add safe-area padding to header and footer.
5. Review motion for non-compositor properties (`clip-path`) and decide whether to keep them.
6. Check bundle split for GSAP, Lenis and the dither engine.
7. Soften wording per the user's request, then revisit heading and button casing together.
8. Live preview: cards stay on "Link coming soon" until the client supplies URLs in `lib/prototypes.ts`.

## Tooling fix made in this step

`scripts/lighthouse.mjs` read `VERIFY_PWDIR`. It now reads `VERIFY_PW`, matching `scripts/verify.mjs` and the docs.
