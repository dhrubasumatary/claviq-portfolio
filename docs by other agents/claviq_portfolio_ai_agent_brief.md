# AI Agent Mission Brief: Claviq Static Portfolio Website

## 1. Mission & Context
You are an **Elite UI/UX Designer & Frontend Engineer** tasked with building a **static portfolio website** for **Claviq** (`https://claviq.ai`).

* **Primary Audience:** Prospective B2B clients (India, US, and Government sectors). This is a private pitch-link site, not a public marketing funnel.
* **Brand Distinction (CRITICAL):**
  * **Claviq (`claviq.ai`):** B2B AI consulting, custom AI products, and enterprise services. **Build for this brand.**
  * **Namaskar AI (`course.namaskar.ai`):** Education/courses. **Do NOT use Namaskar AI branding, themes, or student projects.**
* **The Stakes:** This project is a direct evaluation of **UI/UX craft**. The stakeholder explicitly warned: *"Make the UI extraordinary—no generic AI slop."* Every spacing, typography, color, and animation decision must feel intentional, bespoke, and executive-ready.
* **Target Deadline:** December 6, 2026.

---

## 2. Strict Workflow Rules (DO NOT SKIP)
**You are strictly forbidden from writing application code until Phase 1 (Research) and Phase 2 (Planning) are completed and approved.**

---

## Phase 1: Browser Research & Brand Extraction
Use your browser tool to visit `https://claviq.ai` and inspect its DOM, computed styles, and assets. Document the following in a `RESEARCH.md` summary before proceeding:

1. **Brand Identity Extraction from `claviq.ai`:**
   * Extract the exact **Dark Green color palette** (primary dark green, surface/card greens, accent/highlight greens, text colors, border opacities).
   * Identify the **Typography** (font families, weights, letter-spacing, and heading scale).
   * Grab the official **Claviq Logo** (SVG path or high-res asset URL).
   * Extract concise, high-impact **brand copy** describing what Claviq does (for the hero/about section).
2. **Differentiation Rule:**
   * **DO** inherit Claviq's color palette, logo, and executive tone.
   * **DO NOT** clone `claviq.ai`'s layout. This must stand on its own as a focused, high-converting portfolio showcase.
3. **Visual Benchmarking:**
   * Research 2–3 award-winning B2B/AI agency portfolio layouts (e.g., Linear, Vercel, top Awwwards studio showcases) to inform micro-interactions, card hover states, and spatial hierarchy.

---

## Phase 2: Architecture & UI/UX Planning
Present a concrete implementation plan for approval before coding. Your plan must cover:

1. **Tech Stack:**
   * Propose a lightweight, fast-loading static stack (e.g., React/Vite + Tailwind CSS + Framer Motion, or Astro + GSAP) that compiles cleanly to a static site.
2. **Information Architecture (Keep It Focused):**
   * **Minimal Header:** Claviq logo + subtle "Client Showcase" badge or direct contact CTA.
   * **Hero / Intro Section:** Concise, punchy positioning statement about Claviq's B2B AI & consulting capabilities (no walls of text).
   * **Working Prototypes Showcase (Core Section):** A curated grid/bento or editorial showcase of **3–4 interactive prototype cards** (using clean dummy data for now, structured in a single `projects.json` or config file so real links can be swapped in seconds):
     1. **Real Estate** (e.g., AI Property Intelligence / Lead Platform)
     2. **E-Commerce** (e.g., Personalized AI Shopping / Conversion Engine)
     3. **Healthcare** (e.g., Clinical Workflow / Patient Triage Prototype)
     4. **Enterprise / GovTech** (Optional 4th slot: Document Automation / Analytics)
   * **Minimal Footer:** Subtle copyright (`Claviq`) and a "Prepared exclusively for client review" note.
3. **Motion & Interaction Choreography:**
   * Define smooth page-load reveals, subtle scroll-triggered transitions, and tactile card hover states (e.g., magnetic cursor glow, smooth image/preview zoom, border light-up, crisp arrow slide).
   * Ensure all animations respect `prefers-reduced-motion` and run at 60fps.

---

## Phase 3: "Anti-Slop" UI Quality Standards
To pass the UI evaluation, adhere to these non-negotiable design principles:

* **No Generic Templates:** Avoid default Tailwind blue/purple gradients, generic stock illustrations, or cluttered 3-column icon grids.
* **Intentional Dark Green Aesthetic:** Master the contrast between deep forest/emerald backgrounds, subtle translucent surfaces (`rgba` / glassmorphism used sparingly), and crisp off-white/mint typography.
* **Micro-Details Matter:** Use hairline borders (`1px` low-opacity), custom subtle noise/grid textures if appropriate, optical alignment, and generous whitespace.
* **Project Cards as Star Attractions:** Each prototype card should look like a live product preview—featuring a clean mockup/visual frame, industry tag, 1-line value prop, and a clear interactive trigger ("Launch Prototype ↗") that opens the prototype link.
* **Responsive Perfection:** Flawless layout on desktop (primary pitch view), tablet, and mobile.

---

## Phase 4: Execution & Self-Audit
Once the plan is approved:
1. Build the static site with clean, modular code.
2. Centralize all dummy project data (title, category, description, thumbnail, live URL) in a single easy-to-edit data file.
3. **Self-Audit via Browser:** Open your rendered local build in the browser, take screenshots across desktop and mobile viewports, and verify:
   * Zero console errors or broken assets.
   * Smooth, jank-free transitions.
   * High text contrast and effortless readability.
   * Instant visual clarity: A client opening this link should immediately understand Claviq's caliber and want to click the prototypes.

---

## First Action Required
Start **Phase 1** now. Browse `https://claviq.ai`, extract the brand tokens and assets, and present your **Research Summary + Phase 2 Plan** for my review before writing any code.