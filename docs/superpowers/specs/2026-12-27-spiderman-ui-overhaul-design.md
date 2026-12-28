# Spider-Man UI, WebGL & Animation Overhaul — Design Spec

**Date:** 2026-12-27
**Project:** `dossier` (Tushar Kanti Dey — Engineering Portfolio & Technical Archive)
**Status:** Approved (builder check resolved & user confirmed)

---

## 1. Intent & Why

Bring the tactile micro-interactions, real-time WebGL2 atmosphere, procedural Web Audio feedback, SVG gooey/grain craftsmanship, View Transitions, and playful polish observed on `subham12r.dev` into `dossier`, reimagined around a **Spider-Man (Spider-Verse Noir + Daily Bugle Comic Light)** aesthetic.

Unlike a greenfield portfolio rewrite, `dossier` already has a production-hardened backend (Neon PostgreSQL + Drizzle ORM, Cloudflare R2 storage, Upstash Redis rate limiting, Nodemailer contact pipeline, Vitest integration tests, and SEO/JSON-LD routes). The goal is to transform the entire front-end visual and motion layer without disrupting any backend contracts, security boundaries, or existing domain content.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals

- **Dual Spider-Man Theme System:** Default to **Spider-Verse Noir** (deep obsidian `#0b0b0f`, Spider-Crimson `#e11d48`, electric web-cyan/cobalt accents) with an instant **Daily Bugle / Comic Paper** light mode (`#faf6f2` warm off-white, deep ink `#151418`, crimson/cobalt accents), toggled via a View Transitions blur crossfade and persisted in `localStorage["theme"]` without FOUC.
- **Non-Blocking Intro & Live WebGL2 Atmosphere:** Replace the 1.5s blocking `PreLoader` with a non-blocking 720ms `IntroSplash` overlay so SSR content renders immediately underneath, backed by a live **WebGL2 Rainy NYC Sky** top backdrop (`SkyBackdrop`) and an interactive **WebGL2 Rooftop Web-Strand & Embers** footer (`SpiderWebCanvas`).
- **Tactile Micro-Interactions & Custom Hardware-Accelerated Effects:**
  - WebGL2 `AvatarMorph` on `/images/me.png` (FBM symbiote/ember burn transition between the clean portrait and a procedural Spider-Verse comic halftone + chromatic split shader pass on hover/click).
  - WebGL + SVG refractive reticle cursor (`SpiderCursor`) on fine pointers (`hover: hover` and `pointer: fine`) with velocity squash-and-stretch and `[data-cursor]` context morphing.
  - Procedural Web Audio SFX (`tap`, `toggleOn`, `toggleOff`, `open`, `close`, `tick`, `thwip`) with zero audio files, global interactive delegation, `[data-nosound]` opt-out, and mute toggle (`localStorage["sound"]`).
  - SVG filters (`#social-gooey`, `#tip-goo`, `#icon-grain`, `#site-cursor-lens`) driving gooey preview cards (`LinkPreview`), gooey tooltips (`GooeyTooltip`), textured micro-animated icons, and handwritten margin callouts (`NoteCallout` with CSS scroll-driven fade).
- **Navigation & Reading Craft:** Spring-animated navigation pill indicator, `next/link` `transitionTypes` (`nav-forward` / `nav-back`), list/grid toggles on Projects (`projects-view`) and Engineering Notes (`notes-view`) with `:has(>li:hover)` sibling blur dimming, and a floating bottom-center `ReadingProgressMenu` + `SharePage` on case studies and articles.
- **Agent Plain-Text Modal:** Top-right utility button opening a full-screen monospace reader backed by `/agent.md` and `/llms.txt` with progressive edge blur and copy-to-clipboard.
- **Full Sub-Page Theme Parity:** Migrate hardcoded `bg-black` / `text-white` sub-pages (`/credentials`, `/engineering-notes`, `/engineering-notes/[slug]`, `/work/[slug]`, `/resume`, `global-not-found`) to semantic theme tokens so both Spider-Verse Noir and Comic Paper Light render with WCAG AA contrast.

### Non-Goals

- Do **not** alter database schemas (`src/server/db/schema.ts`), repositories, API route contracts (`/api/send`, `/api/credentials`, `/api/health`, `/api/version`), security middleware (`src/proxy.ts`), or CSP nonces beyond keeping existing `next.config.ts` CSP directives valid.
- Do **not** replace `dossier`'s existing portfolio sections (`Hero`, `About`, `Selected Work`, `Production Control Center`, `Technology Matrix`, `Experience`, `Open Channel`) or remove `CommandPalette`.
- Do **not** add external third-party Spotify OAuth, Cal.com scripts, or external analytics SaaS trackers that violate `next.config.ts` CSP or require new runtime secrets.

### Anti-Goals

- Blocking initial page paint or hurting SEO/SSR readability with a JavaScript-gated preloader.
- Shipping heavy unoptimized runtime dependencies (keep new npm packages at zero; build shaders, audio synthesis, SVG filters, and typography animations natively with React 19, Motion 13, Tailwind 3.4, and browser WebGL2/Web Audio APIs).
- Breaking reduced-motion accessibility (`prefers-reduced-motion: reduce`), keyboard focus visibility, or existing Vitest unit/integration tests.

---

## 3. Constraints

- **Framework & Runtime:** Next.js `~16.3.8` (App Router), React `^19.2.8` (runtime `19.3.0`, `React.ViewTransition` + `next/link` `transitionTypes` supported), TypeScript 5 strict mode, Tailwind CSS `^3.4.17` (`darkMode: ["class"]`), Motion `^13.2.0`.
- **CSP Compatibility (`next.config.ts`):** All scripts, styles, audio, fonts, and textures must operate under `'self'` without external script/font CDNs (`blob:`/`data:` for `img-src` / `worker-src` already allowed; WebGL shaders and Web Audio run purely in-memory without external requests).
- **Server/Client Boundary:** Keep `server-only` code under `src/server/*`. Push `"use client"` strictly to interactive leaves; keep `(main)/page.tsx` and sub-page routes Server Components.
- **Performance & Accessibility:** Pause WebGL loops when off-screen (`IntersectionObserver`), hidden (`visibilitychange`), or when `prefers-reduced-motion: reduce` is active. Disable custom cursor on touch/coarse pointers and inside `<dialog>` / full-screen modals. Maintain >= 4.5:1 text contrast in both themes.
- **Verification Gate:** `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm test`, and `npm run build` must all pass.

---

## 4. Approaches Considered

### Approach A — Full Layout Clone of `subham12r.dev`

Rewrite `dossier` into a compact single-column `max-w-2xl` personal feed matching `subham12r.dev`'s exact section order and removing `Production Control Center`, `CommandPalette`, and the full-width grid layout.

- _Trade-off:_ Loses `dossier`'s strongest DevOps identity (`DevOps` live telemetry panel, `Technology Matrix`, `CommandPalette`, two-column editorial case studies).

### Approach B — Pure CSS & Motion Re-Skin

Change color variables in `globals.css` to red/blue/black and add Framer Motion hover animations to existing cards without WebGL2 shaders, Web Audio SFX, refractive cursor, or SVG gooey filters.

- _Trade-off:_ Delivers a superficial color swap rather than the signature interactive craft requested ("this type ui/animation").

### Approach C — Preserve Dossier Architecture + Rebuild Visual/Motion/WebGL2 Layer in Spider-Man Theme _(Selected)_

Keep `dossier`'s full-stack architecture, routes, backend, and core sections intact while rebuilding the global shell, theme system, SVG filter pipeline, WebGL2 sky/rooftop/avatar shaders, WebGL reticle cursor, procedural Web Audio SFX, floating reading controls, and micro-interactions in a Spider-Verse Noir + Comic Paper dual theme.

- _Why selected:_ Delivers 100% of the visual and interactive depth of `subham12r.dev` tailored to Spider-Man while preserving all existing DevOps telemetry, DB-backed notes/credentials, and case study infrastructure.

---

## 5. Architecture & User-Facing Design

### 5.1 Dual Theme System & Anti-FOUC Boot

- **Themes:**
  - `dark` (**Spider-Verse Noir**, default when no preference is stored): `--background: 240 20% 4%` (`#08080c`), `--foreground: 220 20% 94%`, `--primary: 348 83% 56%` (Spider-Crimson `#ec1d43`), `--secondary: 214 90% 56%` (Electric Web-Cobalt `#297ef5`), `--accent: 190 95% 55%` (Spider-Verse Glitch Cyan).
  - `light` (**Daily Bugle Comic Paper**): `--background: 34 38% 96%` (`#faf6f2`), `--foreground: 240 16% 10%` (`#16161d`), `--primary: 348 82% 46%`, `--secondary: 220 82% 48%`, `--accent: 348 82% 46%`.
- **Anti-FOUC & Sync:** Inline `<script>` in `RootLayout` `<head>` reads `localStorage.getItem("theme")` (defaulting to `"dark"` unless `"light"` is saved or system light is explicitly stored) and toggles `html.dark` before paint.
- **View Transition Switch:** `ThemeToggle` updates `html.dark` + `localStorage["theme"]` inside `document.startViewTransition({ update, types: ["theme"] })` (falling back cleanly where unsupported), triggering a 400ms `8px` blur crossfade (`:active-view-transition-type(theme)`).

### 5.2 Global Chrome, SVG Filters & Non-Blocking Intro (Global Across All Routes)

- **Root Layout Ownership (`RootLayout` -> `SiteShell`):** `SvgFilters`, `SpiderCursor`, `UiSounds`, `IntroSplash`, `SkyBackdrop`, `Navbar`, `UtilityControls`, and `Footer` (with `SpiderWebCanvas` + `SpideyStatusPill`) all live inside a client `SiteShell` mounted once by `src/app/layout.tsx` (`RootLayout` stays a Server Component). WebGL2 contexts persist across `nav-forward` / `nav-back` View Transitions with zero teardown flicker.
  - Remove redundant per-page `<Background />`, `<Navbar />`, and `<Footer />` mounts from `HomePageShell`, `src/app/engineering-notes/layout.tsx`, `src/app/credentials/page.tsx`, `src/app/credentials/[slug]/page.tsx`, and `src/features/resume/components/ResumePage.tsx`, and replace `ArticleFooter` in `ArticlePage.tsx` with the global `Footer`.
  - Add a clean `SiteBackBar` (`Back to Selected Work` / `Back to Engineering Notes` with `transitionTypes={["nav-back"]}`) on `/work/[slug]` and `/engineering-notes/[slug]` above detail headers, with top padding tuned (`pt-24 sm:pt-28`) to clear the centered `Navbar` and `SkyBackdrop` fade smoothly.
  - Style `src/app/global-not-found.tsx` inline with Spider-Verse Noir tokens (`#08080c`, `#ec1d43`, `"Wrong Universe · 404"`) since Next.js renders it outside `RootLayout`.
- **`IntroSplash` (`src/components/layout/IntroSplash.tsx`):** Replaces blocking `if (loading) return <PreLoader />` in `HomePageShell` and lives once per browser session / initial mount in `SiteShell`. Renders a non-blocking fixed overlay (`z-[60]`) for `720ms` showing a crisp web-crosshair & signature reveal (`TusharDev / X01`), adding `html.intro-go` at `420ms` to trigger staggered `.home-enter` and word-blur hero animations while keeping SSR HTML immediately present.
- **SVG Filter Registry (`src/components/layout/SvgFilters.tsx`):** Renders zero-size hidden `<defs>` containing:
  - `#social-gooey`: `feGaussianBlur (stdDeviation=8)` + alpha threshold matrix (`18 -8`) for morphing gooey preview cards.
  - `#tip-goo`: tight gooey blur (`stdDeviation=2.2`, `20 -7`) for footer tooltips.
  - `#icon-grain`: `feTurbulence` fractal noise texture applied to animated `.glyph` SVG icons.
  - `#site-cursor-lens`: `feImage` + 3 RGB-offset `feDisplacementMap` nodes blended via `screen` for subtle chromatic glass refraction.
- **Centered Pill `Navbar` & Dedicated Top-Right `UtilityControls`:**
  - `Navbar.tsx` becomes a **compact centered floating pill** on desktop (`md+`) containing Logo (`Home` link), `Work` (`/#selected-work`), `Credentials` (`/credentials`), `Notes` (`/engineering-notes`), and the `CommandPalette` (`⌘K` / `Ctrl+K`) trigger, with Motion `layoutId="nav-pill"` active indicator and animated SVG glyphs (`transitionTypes={["nav-forward" | "nav-back"]}`). On `<md`, links collapse into a sleek left-aligned Logo + mobile menu drawer/popover + `⌘K` trigger so the top-right viewport corner stays uncluttered.
  - Fixed top-right `UtilityControls` (`fixed top-4 right-4 z-50`) renders three compact glass icon buttons with a handwritten `NoteCallout` (`"psst. try the paper side"` / `"back to symbiote mode?"` fading over the first `240px` of scroll):
    1. **Plain-text Agent Viewer** (opens accessible portal modal fetching `/agent.md`, progressive top/bottom blur masks, `Copy` + `/agent.md` + `/llms.txt` links).
    2. **Sound Toggle** (mute/unmute Web Audio SFX with `data-nosound` and custom `toggleOn`/`toggleOff` cues).
    3. **Theme Toggle** (Spider-Verse Noir <-> Daily Bugle Paper).

### 5.3 Live WebGL2 Canvases (`src/features/portfolio/gl/`)

- **`SkyBackdrop.tsx` (`WebGL2`):**
  - Full-width `h-[22rem]` top atmospheric canvas fading smoothly into `--background`.
  - GLSL 300 es shader rendering a dark rainy Spider-Verse NYC skyline silhouette + moody volumetric FBM clouds, directional moonlight/sun arc, twinkling stars + periodic shooting star, 3-layer angled neon-lit rain, occasional lightning bolts with internal cloud illumination, subtle comic Ben-Day halftone vignette near the upper corners, and 8-bit ordered dithering in premultiplied alpha.
  - Adapts seamlessly between `dark` (stormy neon Noir night) and `light` (crisp comic morning/overcast skyline) and supports `?sky=storm|rain|clear|partly|sunset` query preview.
- **`SpiderWebCanvas.tsx` (`WebGL2`):**
  - Replaces static footer dots with a `h-[260px] sm:h-[360px]` full-bleed interactive WebGL2 canvas positioned behind/below the footer content (`Footer.tsx`).
  - Renders layered procedural radial + spiral web filaments anchored across rooftop/corner struts, drifting city embers/rain droplets (and subtle glowing spores/sparks in dark mode), **cursor-proximity web tension & displacement**, and **click/tap spidey-sense shockwave ripples** propagating along the web strands.
  - Controlled via `IntersectionObserver`, `document.hidden`, and `prefers-reduced-motion`.

### 5.4 Avatar Morph, Custom Cursor, Sound Engine & Gooey Previews

- **`AvatarMorph.tsx`:** Replaces the static `<img>` in `About.tsx`. Loads `/images/me.png` into a WebGL2 canvas (matching the rounded portrait frame while keeping `<Image>` as instant fallback/LCP base). On pointer hover or click toggle, runs an FBM radial **symbiote / molten crimson burn** fragment shader transitioning smoothly between the natural portrait and an in-shader Spider-Verse comic look (halftone dot screening + crimson/cyan chromatic edge split + high-contrast ink shadows), with keyboard button accessibility (`aria-label="Morph portrait"`).
- **`SpiderCursor.tsx`:** Desktop-only (`(hover: hover) and (pointer: fine)`). Tracks pointer with velocity-based squash-and-stretch, renders the WebGL velocity specular rim highlight + Chromium SVG `#site-cursor-lens` displacement refraction, and morphs across `[data-cursor]` targets (`dot` 22px, `button` 40px, `link` 48px arrow, `external` 48px diagonal arrow, `zoom` 52px search/web reticle, `close` 52px X, `text` 2.5px caret). Automatically hides over touch input, `prefers-reduced-motion`, and open `<dialog>` / full-screen overlays.
- **`soundEngine.ts` + `UiSounds.tsx`:** Pure Web Audio synthesizer (`tap`, `toggleOn`, `toggleOff`, `open`, `close`, `tick`, `thwip`) routed through a master lowpass `BiquadFilter` (`3200Hz`), 0.5s procedural `ConvolverNode` reverb, and `DynamicsCompressorNode`. Delegated click listener triggers `tap` (or `data-sound` cue) on interactive controls unless `[data-nosound]`.
- **`LinkPreview.tsx` & `GooeyTooltip.tsx`:** Morphing `#social-gooey` cards popping out of tech badges, project links, and footer social pills (`ContactSocials` + `Footer`), plus `#tip-goo` tooltips on footer items and `NoteCallout` handwritten `quentine` annotations with SVG `pathLength` draw-in arrows.

### 5.5 Homepage, List Views & Reading Experience

- **Hero & Sections:**
  - `Hero.tsx`: Word-by-word masked blur-rise headline animation (`--words-start`, staggered `16ms` per word), crimson/cobalt Spider-Verse accent badge, and subtle radial web-grid ambient highlight (`btn-primary` + `btn-outline-hero` with Spider-Crimson sheen).
  - `About.tsx`: Integrates `AvatarMorph`, `NoteCallout` (`"friendly neighborhood systems engineer"`), and interactive `IconLink` / `LinkPreview` location & contact links.
  - `Projects.tsx` & `ProjectCard.tsx`: Adds a persisted **Grid / List ViewToggle** (`localStorage["projects-view"]`). List mode features compact interactive rows with `#social-gooey` preview pop-outs and `:has(>li:hover)` sibling blur dimming (`opacity-40 blur-[1px]`); Grid mode upgrades `ProjectCard` with Spider-Verse halftone corner hover sheen and theme-aware surfaces.
  - `DevOps.tsx`, `Skills.tsx`, `Experience.tsx`, `Contact.tsx`: Update outer section containers, headings, prose, and standard cards (`ExperienceCard`, `SkillTierBlock`, `SkillCategoryCard`) to semantic theme surfaces (`bg-card`, `border-border`, `text-foreground`) and Spider-Crimson/Cobalt highlights. Keep **DevOps Control Center (`DevopsMetrics.tsx`, `DevopsRuntimePanel.tsx`)** as dark obsidian terminal panels (`#0b0d12` / `#10131a`) in both Spider-Verse Noir dark and Daily Bugle Paper light modes for crisp telemetry contrast. `ExperienceCard` adds company `LinkPreview` & expandable bullets; `Skills` badges get gooey description/tech previews.
- **Footer (`Footer.tsx`):** Animated SVG `Signature` (`Tushar Kanti Dey` stroke-draw reveal), `FooterLinks` with `#tip-goo` tooltips (Copy Email with animated checkmark, X, LinkedIn, GitHub, Instagram), interactive `SpiderWebCanvas`, and compact **Spidey-Sense / System Status** bottom-right floating pill (`SpideyStatusPill`, links to `/#devops` telemetry, expands with a gooey card showing live simulated cluster state & quick sound/theme actions — zero fake external API calls).
- **Sub-Pages, Technical Islands & Reading Polish:**
  - `/work/[slug]` (`CaseStudyShell.tsx`, `CaseStudyHeader.tsx`, `CaseStudyIndex.tsx`, `CodeBlock.tsx`, `AsciiDiagram.tsx`, `TechnicalMatrix.tsx`, `RelatedProjects.tsx`) and `/engineering-notes/[slug]` (`ArticlePage.tsx`, `ArticleHero.tsx`, `ArticleToc.tsx`, `src/lib/markdown.ts`):
    - Invert outer page shells, headings, metadata, prose, and standard cards to semantic theme tokens in Daily Bugle Paper light mode, while keeping **`CodeBlock`, `AsciiDiagram`, `TechnicalMatrix`, and fenced `<pre><code>` blocks** in `src/lib/markdown.ts` as dark obsidian terminal panels in both modes.
    - Keep `CaseStudyIndex`'s desktop left `SYSTEM SPEC` sidebar (`lg:block`) and upgrade `ArticleToc` (`xl:block`) with interactive scroll-to-heading + active scroll-spy; remove `CaseStudyIndex`'s redundant sticky mobile top bar (`lg:hidden`) so mobile/tablet and focused reading use a floating bottom-center **`ReadingProgressMenu`** pill (`reading-menu` class: dark obsidian contrast pill with active section title switcher, circular SVG reading progress ring, expandable TOC drawer, `Escape` / outside-click close) paired with a **`SharePage`** button (native Web Share API with clipboard fallback).
    - Coordinate `ReadingProgressMenu` (`reading-menu`) and `SpideyStatusPill` via CSS `:has(.reading-menu)` so the status pill shifts or tucks cleanly on smaller viewports without overlapping the reading pill.
  - `/engineering-notes` (`NotesListClient.tsx`), `/credentials` (`CredentialsRegistry.tsx`, `CredentialRecordCard.tsx`), and `/resume` (`ResumePage.tsx`): Add List/Grid toggle to Engineering Notes (`localStorage["notes-view"]`), replace hardcoded `bg-black` / `bg-[#0c0c0c]` / `text-white` with semantic theme tokens, and wire `transitionTypes={["nav-forward"]}` / `["nav-back"]` on route links.

---

## 6. What Is Left to the Builder

- Tuning exact GLSL noise octaves, rain/cloud density, and web-filament vertex coordinates for optimal 60fps performance on mid-tier laptops.
- Crafting exact SVG `<path>` vectors for animated `Navbar`/social/signature glyphs.
- Keeping test mocks clean in Vitest jsdom (`matchMedia`, `IntersectionObserver`, `ResizeObserver`, `AudioContext`, `WebGL2RenderingContext` null-context graceful fallback).
