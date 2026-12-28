# Spider-Man UI, WebGL & Animation Overhaul Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild `dossier`'s visual, animation, WebGL2, Web Audio, SVG filter, navigation, and reading experience around a dual Spider-Man theme (**Spider-Verse Noir** dark default + **Daily Bugle Comic Paper** light toggle) while preserving all existing backend routes, database schemas, security boundaries, and domain content.

**Architecture:** Extract persistent global chrome (`SvgFilters`, `SpiderCursor`, `UiSounds`, `IntroSplash`, `SkyBackdrop`, centered pill `Navbar`, fixed `UtilityControls`, `Footer` with `SpiderWebCanvas`, and `SpideyStatusPill`) into a single `SiteShell` mounted once by `RootLayout` so WebGL2 contexts survive route View Transitions cleanly. Implement theme tokens, CSS `:has(.reading-menu)` collision avoidance, scroll-driven `.rise` choreography, and dark obsidian technical islands (`DevOps` panels, `CodeBlock`, `AsciiDiagram`, `TechnicalMatrix`, `ReadingProgressMenu`, and markdown `<pre><code>` blocks) across all routes with zero new npm dependencies.

**Tech Stack:** Next.js `~16.3.8`, React `^19.2.8` (`ViewTransition`, `next/link` `transitionTypes`), TypeScript 5, Tailwind CSS `^3.4.17` (`darkMode: ["class"]`), Motion `^13.2.0` (`motion/react`), browser WebGL2 (`GLSL 300 es`), Web Audio API, SVG Filters, Vitest + Testing Library (`jsdom`).

**Spec:** [`docs/superpowers/specs/2026-12-27-spiderman-ui-overhaul-design.md`](../specs/2026-12-27-spiderman-ui-overhaul-design.md)

---

## Global Constraints

- **Runtime & libraries:** Next.js `~16.3.8`, React `^19.2.8` (`React.ViewTransition` + `next/link` `transitionTypes`), TypeScript 5 strict mode, Tailwind CSS `^3.4.17` (`darkMode: ["class"]`), Motion `^13.2.0` (`motion/react`).
- **Zero new dependencies:** Add no npm packages; shaders, procedural SFX, SVG filters, cursive SVG signatures, and View Transition animations use built-in platform APIs and existing packages.
- **CSP compliance (`next.config.ts`):** Operate strictly under `'self'` without external script/font CDNs; WebGL shaders and Web Audio synthesize assets in-memory (`data:` / `blob:` only where already allowed).
- **Server/Client boundaries:** Keep `server-only` files under `src/server/*`; push `"use client"` strictly to interactive leaves; keep `RootLayout` (`src/app/layout.tsx`) and route `page.tsx` files as Server Components; never alter DB schemas, `/api/*` contracts, `src/proxy.ts`, or remove `CommandPalette`.
- **Dual theme & contrast contract:** Default to `"dark"` (Spider-Verse Noir: `--background: 240 20% 4%` / `#08080c`, `--foreground: 220 20% 94%`, `--primary: 348 83% 56%`, `--secondary: 214 90% 56%`, `--accent: 190 95% 55%`); support `"light"` (Daily Bugle Comic Paper: `--background: 34 38% 96%` / `#faf6f2`, `--foreground: 240 16% 10%` / `#16161d`, `--primary: 348 82% 46%`, `--secondary: 220 82% 48%`, `--accent: 348 82% 46%`); persist in `localStorage["theme"]` without FOUC; keep **DevOps Control Center**, **`CodeBlock`**, **`AsciiDiagram`**, **`TechnicalMatrix`**, **`ReadingProgressMenu`**, and fenced `<pre><code>` blocks in `src/lib/markdown.ts` as dark obsidian panels in both themes while maintaining >= 4.5:1 text contrast everywhere.
- **Performance & accessibility:** Pause WebGL2 loops on `IntersectionObserver` off-screen, `document.hidden`, and `prefers-reduced-motion: reduce`; disable `SpiderCursor` on coarse/touch pointers, reduced motion, and open `<dialog>`/modals; always guard `window.matchMedia`, `AudioContext`, and `IntersectionObserver` with `typeof` checks before calling them so SSR/jsdom/restricted runtimes never throw; keep `[data-nosound]` opt-out honored cleanly.
- **Verification & Git note:** Every task passes its targeted Vitest suite cleanly; final sign-off requires `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` all passing. If sandbox blocks `.git/index.lock` on `git commit`, run only the commit command with `BypassSandbox: true`.

## Review Focus

1. **Corrupt or restricted `localStorage` & SSR guards:** Reading or writing `"theme"`, `"sound"`, `"projects-view"`, or `"notes-view"` when `localStorage` throws `SecurityError` or holds invalid values (`"sepia"`, `""`) must silently fall back to spec defaults (`"dark"`, sound `true`, `"grid"` / `"list"`) — verified in Tasks 1, 2, and 8.
2. **Unavailable browser graphics/audio/observer APIs:** Calling theme switches, sound playback, WebGL2 backdrops, or avatar morphs when `WebGL2RenderingContext`, `AudioContext`, `IntersectionObserver`, or `document.startViewTransition` is missing or returns `null` must degrade gracefully without throwing or leaking listeners/RAF loops — verified in Tasks 1, 2, 4, and 7.
3. **Same-origin & input validation on viewer/query inputs:** `AgentPlainTextModal` must fetch only same-origin `/agent.md` and render safely without `dangerouslySetInnerHTML`, and `SkyBackdrop` must validate `?sky=` against `"storm" | "rain" | "clear" | "partly" | "sunset"` ignoring unknown query strings — verified in Tasks 4 and 5.
4. **Reduced motion, touch input & open modal isolation:** `SpiderCursor` must hide and suspend RAF when `prefers-reduced-motion: reduce`, coarse/touch input, or an open `<dialog>` / `[role="dialog"]` is present; `UiSounds` must ignore `[data-nosound]` targets; WebGL canvases must freeze animation updates under reduced motion — verified in Tasks 2, 4, and 5.
5. **Floating chrome overlap & keyboard dismissal:** CSS `:has(.reading-menu)` coordinates `SpideyStatusPill` so it never collides with bottom-center `ReadingProgressMenu`, while `AgentPlainTextModal`, `ReadingProgressMenu`, `SpideyStatusPill`, and mobile `Navbar` close cleanly on `Escape` and outside click — verified in Tasks 5, 6, and 9.

---

## File Structure Overview

- **Theme, View Transitions & Boot (Task 1):**
  - `src/app/globals.css`, `src/lib/viewTransition.ts`, `src/lib/theme.ts`, `src/components/layout/ThemeToggle.tsx`, `src/app/layout.tsx` (`<head>` anti-FOUC script + base `<body className="min-h-screen bg-background text-foreground antialiased">`)
- **Procedural Audio & Interaction Sounds (Task 2):**
  - `src/lib/audio/soundEngine.ts`, `src/components/layout/UiSounds.tsx`, `src/components/layout/SoundToggle.tsx`
- **SVG Filters, Animated Glyphs, Callout & Non-Blocking Intro (Task 3):**
  - `src/components/layout/SvgFilters.tsx`, `src/components/ui/AnimatedGlyph.tsx`, `src/components/ui/NoteCallout.tsx`, `src/components/ui/GooeyTooltip.tsx`, `src/components/layout/IntroSplash.tsx`
- **WebGL2 Sky Backdrop, Footer Web-Canvas & Animated Signature (Task 4):**
  - `src/features/portfolio/gl/skyShader.ts`, `src/features/portfolio/gl/SkyBackdrop.tsx`, `src/features/portfolio/gl/webShader.ts`, `src/features/portfolio/gl/SpiderWebCanvas.tsx`, `src/components/layout/Signature.tsx`
- **Refractive Cursor & Agent Plain-Text Viewer (Task 5):**
  - `src/components/layout/SpiderCursor.tsx`, `src/components/layout/AgentPlainTextModal.tsx`
- **Global Navigation, Utility Chrome, Status Pill, Footer & SiteShell (Task 6):**
  - `src/components/layout/Navbar.tsx`, `src/components/layout/UtilityControls.tsx`, `src/components/layout/SiteBackBar.tsx`, `src/components/layout/SpideyStatusPill.tsx`, `src/components/layout/Footer.tsx`, `src/components/layout/SiteShell.tsx`, `src/app/global-not-found.tsx`, `src/app/error.tsx`, and chrome deduplication across `src/app/layout.tsx`, `src/features/portfolio/components/HomePageShell.tsx`, `src/app/engineering-notes/layout.tsx`, `src/app/engineering-notes/page.tsx`, `src/app/credentials/page.tsx`, `src/app/credentials/[slug]/page.tsx`, `src/app/credentials/[slug]/loading.tsx`, `src/app/credentials/[slug]/not-found.tsx`, `src/features/resume/components/ResumePage.tsx`
- **Avatar Morph Shader, Gooey LinkPreview, Hero & About (Task 7):**
  - `src/features/portfolio/gl/avatarShader.ts`, `src/features/portfolio/components/AvatarMorph.tsx`, `src/components/ui/LinkPreview.tsx`, `src/features/portfolio/components/sections/Hero.tsx`, `src/features/portfolio/components/sections/About.tsx`, `src/components/ui/button.tsx`
- **Home Interactive Sections & List/Grid Toggles (Task 8):**
  - `src/components/ui/ViewModeToggle.tsx`, `src/features/case-studies/components/Projects.tsx`, `src/features/case-studies/components/ProjectCard.tsx`, `src/features/portfolio/components/sections/Skills.tsx`, `src/components/technology/TechBadge.tsx`, `src/features/portfolio/components/ExperienceCard.tsx`, `src/features/portfolio/components/sections/Experience.tsx`, `src/features/portfolio/components/sections/DevOps.tsx`, `src/features/contact/components/Contact.tsx`, `src/features/contact/components/ContactSocials.tsx`
- **Detail Reading Polish & Full Sub-Page Theme Parity (Task 9):**
  - `src/components/layout/ReadingProgressMenu.tsx`, `src/components/layout/SharePage.tsx`, `src/features/engineering-notes/components/ArticleToc.tsx`, `src/features/engineering-notes/components/ArticleHero.tsx`, `src/features/engineering-notes/components/ArticlePage.tsx`, `src/features/engineering-notes/components/NotesListClient.tsx`, `src/features/engineering-notes/components/NotesBackHandler.tsx`, `src/features/engineering-notes/components/TagBadge.tsx`, `src/lib/markdown.ts`, `src/features/case-studies/components/CaseStudyShell.tsx`, `src/features/case-studies/components/CaseStudyHeader.tsx`, `src/features/case-studies/components/CaseStudyIndex.tsx`, `src/features/case-studies/components/CaseStudySection.tsx`, `src/features/case-studies/components/CaseStudyRenderer.tsx`, `src/features/case-studies/components/SectionHeading.tsx`, `src/features/case-studies/components/DecisionRecord.tsx`, `src/features/case-studies/components/ChallengeRecord.tsx`, `src/features/case-studies/components/RelatedProjects.tsx`, `src/app/work/[slug]/page.tsx`, `src/app/engineering-notes/[slug]/page.tsx`, `src/features/credentials/components/CredentialsRegistry.tsx`, `src/features/credentials/components/CredentialRecordCard.tsx`
- **Full-Repo Quality & Production Build Verification (Task 10)**

---

### Task 1: Dual Spider-Man Theme System, ViewTransition Helper & Motion Styles

**Files:**

- Create: `src/lib/theme.ts`
- Create: `src/lib/viewTransition.ts`
- Create: `src/components/layout/ThemeToggle.tsx`
- Modify: `src/app/globals.css`
- Modify: `src/app/layout.tsx`
- Test: `src/lib/theme.test.ts`
- Test: `src/components/layout/ThemeToggle.test.tsx`

**Interfaces:**

- Consumes: `cn` from `@/lib/utils`; React `useEffect` / `useState`
- Produces:
  - `export type ThemeMode = "dark" | "light"`
  - `export const THEME_STORAGE_KEY = "theme"`
  - `export const THEME_BOOT_SCRIPT: string` (inline `<head>` script setting `html.dark` from `localStorage["theme"]`, defaulting `"dark"`, falling back cleanly on `SecurityError`)
  - `export function readStoredTheme(): ThemeMode`
  - `export function applyTheme(theme: ThemeMode): void`
  - `export function runWithViewTransition(update: () => void, types?: string[]): void` (uses `document.startViewTransition({ update, types })` when supported, else callback-only `startViewTransition(update)` or direct `update()`)
  - `export function ThemeToggle({ className }: { className?: string }): JSX.Element` (accessible `aria-label` + `aria-pressed`, `data-sound="toggleOn" | "toggleOff"`, `data-cursor="button"`, `data-nosound` if delegating custom sound)
  - CSS utility contracts in `src/app/globals.css`: light `:root` + `.dark` custom properties (`--background`, `--foreground`, `--primary`, `--secondary`, `--accent`, `--card`, `--border`, `--surface-terminal`), `:active-view-transition-type(theme)` 400ms 8px blur crossfade + `nav-forward`/`nav-back` rules, `.rise` reveal rules, `.word-rise` blur-rise rule, `:has(.reading-menu)` status pill offset rule, and `.surface-terminal` always-dark obsidian styling.

- [ ] **Step 1: Write the failing tests for theme storage, ViewTransition helper, and `ThemeToggle`**

```tsx
// src/lib/theme.test.ts
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readStoredTheme, applyTheme, THEME_BOOT_SCRIPT } from "@/lib/theme";
import { runWithViewTransition } from "@/lib/viewTransition";

describe("theme utilities", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark");
  });

  it("defaults to dark when storage is empty or contains invalid values", () => {
    expect(readStoredTheme()).toBe("dark");
    localStorage.setItem("theme", "sepia");
    expect(readStoredTheme()).toBe("dark");
  });

  it("handles restricted localStorage SecurityError gracefully", () => {
    const spy = vi
      .spyOn(Storage.prototype, "getItem")
      .mockImplementation(() => {
        throw new DOMException("blocked", "SecurityError");
      });
    expect(readStoredTheme()).toBe("dark");
    spy.mockRestore();
  });

  it("applies and persists light and dark classes on documentElement", () => {
    applyTheme("light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(localStorage.getItem("theme")).toBe("light");

    applyTheme("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem("theme")).toBe("dark");
  });

  it("contains safe boot script defaulting html.dark before first paint", () => {
    expect(THEME_BOOT_SCRIPT).toContain("localStorage.getItem");
    expect(THEME_BOOT_SCRIPT).toContain("dark");
  });

  it("falls back cleanly when document.startViewTransition is unavailable", () => {
    const update = vi.fn();
    runWithViewTransition(update, ["theme"]);
    expect(update).toHaveBeenCalledTimes(1);
  });
});
```

```tsx
// src/components/layout/ThemeToggle.test.tsx
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, beforeEach } from "vitest";
import { ThemeToggle } from "./ThemeToggle";

describe("ThemeToggle", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.add("dark");
  });

  it("toggles between Spider-Verse Noir (dark) and Daily Bugle Paper (light)", () => {
    render(<ThemeToggle />);
    const btn = screen.getByRole("button", { name: /switch to light theme/i });
    fireEvent.click(btn);
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(localStorage.getItem("theme")).toBe("light");

    fireEvent.click(
      screen.getByRole("button", { name: /switch to dark theme/i }),
    );
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem("theme")).toBe("dark");
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/lib/theme.test.ts src/components/layout/ThemeToggle.test.tsx`
Expected: FAIL with missing modules `@/lib/theme`, `@/lib/viewTransition`, `./ThemeToggle`.

- [ ] **Step 3: Implement theme helpers, `viewTransition.ts`, `ThemeToggle.tsx`, `globals.css` dual tokens/keyframes, and `<head>` boot script in `src/app/layout.tsx`**

Implement:

- `src/lib/theme.ts`: `readStoredTheme()`, `applyTheme(theme)`, `THEME_BOOT_SCRIPT` (wrapped in `try { ... } catch {}` so private-browsing/blocked storage never throws). Dispatch a `CustomEvent("theme-change", { detail: { theme } })` on `window` inside `applyTheme` so `SkyBackdrop`/`SpiderWebCanvas`/`NoteCallout` stay in sync without polling.
- `src/lib/viewTransition.ts`: `runWithViewTransition(update: () => void, types: string[] = []): void` with strict TS typing around `{ update, types }` and plain-function fallback; wrap `update` with CSS compatibility guard when `matchMedia("(prefers-reduced-motion: reduce)")` matches by calling `update()` directly.
- `src/components/layout/ThemeToggle.tsx`: Client button rendering crisp animated Sun/Spider-Mask-Moon SVG icons, reading initial theme on mount, setting `aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}` and `aria-pressed={theme === "light"}`, calling `runWithViewTransition(() => applyTheme(next), ["theme"])`, and triggering `"toggleOn"`/`"toggleOff"` via `data-cursor="button"`.
- `src/app/globals.css`: Update `:root` to Daily Bugle Comic Paper (`--background: 34 38% 96%`, `--foreground: 240 16% 10%`, `--card: 34 32% 93%`, `--card-foreground: 240 16% 10%`, `--primary: 348 82% 46%`, `--secondary: 220 82% 48%`, `--accent: 348 82% 46%`, `--border: 30 16% 84%`, `--muted-foreground: 240 10% 38%`) and `.dark` to Spider-Verse Noir (`--background: 240 20% 4%`, `--foreground: 220 20% 94%`, `--card: 240 18% 7%`, `--card-foreground: 220 20% 94%`, `--primary: 348 83% 56%`, `--secondary: 214 90% 56%`, `--accent: 190 95% 55%`, `--border: 240 14% 16%`, `--muted-foreground: 220 12% 66%`). Add `.surface-terminal` dark obsidian styling (`background-color: #0b0d12; color: #e6ebf5; border-color: rgba(255,255,255,0.1)`), View Transition rules (`theme` 400ms 8px blur crossfade, `nav-forward`/`nav-back` directional slide+fade), `.rise` / `html.intro-go .home-enter`, `.word-rise`, sibling blur hover list rules (`.hover-dim-list:has(>li:hover) > li:not(:hover)`), and `body:has(.reading-menu) .spidey-status-pill` offset rule on `<md` viewports. Respect `@media (prefers-reduced-motion: reduce)` across all animations.
- `src/app/layout.tsx`: Keep Server Component, mount `<head><script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} /></head>`, add `suppressHydrationWarning` on `<html>`, and update `<body>` classes from hardcoded `bg-black text-white` to `min-h-screen bg-background text-foreground antialiased`.

- [ ] **Step 4: Run tests and typecheck to verify they pass**

Run: `npx vitest run src/lib/theme.test.ts src/components/layout/ThemeToggle.test.tsx && npm run typecheck`
Expected: PASS (all tests green, 0 TS errors).

- [ ] **Step 5: Commit**

```bash
git add -- src/lib/theme.ts src/lib/viewTransition.ts src/components/layout/ThemeToggle.tsx src/app/globals.css src/app/layout.tsx src/lib/theme.test.ts src/components/layout/ThemeToggle.test.tsx
git commit -m "feat: add dual Spider-Man theme tokens, anti-FOUC boot script, and ViewTransition ThemeToggle"
```

---

### Task 2: Procedural Web Audio Sound Engine, `UiSounds` Coordinator & `SoundToggle`

**Files:**

- Create: `src/lib/audio/soundEngine.ts`
- Create: `src/components/layout/UiSounds.tsx`
- Create: `src/components/layout/SoundToggle.tsx`
- Test: `src/lib/audio/soundEngine.test.ts`
- Test: `src/components/layout/SoundToggle.test.tsx`

**Interfaces:**

- Consumes: `cn` from `@/lib/utils`
- Produces:
  - `export type SoundCue = "tap" | "toggleOn" | "toggleOff" | "open" | "close" | "tick" | "thwip"`
  - `export const SOUND_STORAGE_KEY = "sound"`
  - `export function isSoundEnabled(): boolean` (reads `localStorage["sound"]`, defaults to `true`, swallows `SecurityError`)
  - `export function setSoundEnabled(enabled: boolean): void`
  - `export function playSound(cue: SoundCue): void` (lazily creates `AudioContext` master bus: `BiquadFilterNode` lowpass `3200Hz` + `0.5s` procedural `ConvolverNode` reverb + `DynamicsCompressorNode`; safely returns early when `AudioContext` is absent, disabled, or `reduced-motion`? Note: play on user-triggered sound when enabled; no-op cleanly if muted or `AudioContext` unavailable)
  - `export function UiSounds(): null` (delegated click listener firing `"tap"` or element `[data-sound]` cue unless inside `[data-nosound]`; `IntersectionObserver` wiring `.rise` elements to `.is-in` + subtle staggered `"tick"`/`"open"` once per session when supported)
  - `export function SoundToggle({ className }: { className?: string }): JSX.Element` (renders mute/unmute icon with `data-nosound="true"`, `aria-pressed`, `aria-label`, plays `"toggleOn"` when enabling and `"toggleOff"` just before muting)

- [ ] **Step 1: Write the failing tests for `soundEngine`, `UiSounds`, and `SoundToggle`**

```tsx
// src/lib/audio/soundEngine.test.ts
import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, fireEvent } from "@testing-library/react";
import { isSoundEnabled, setSoundEnabled, playSound } from "./soundEngine";
import { UiSounds } from "@/components/layout/UiSounds";

describe("soundEngine & UiSounds", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("defaults sound to enabled and degrades cleanly when AudioContext is absent", () => {
    expect(isSoundEnabled()).toBe(true);
    expect(() => playSound("thwip")).not.toThrow();
    setSoundEnabled(false);
    expect(isSoundEnabled()).toBe(false);
  });

  it("skips delegated click audio on elements inside [data-nosound] and plays custom cue on [data-sound]", () => {
    const spy = vi.fn();
    const { container } = render(
      <>
        <UiSounds onCue={spy} />
        <button data-sound="thwip">Shoot</button>
        <div data-nosound="true">
          <button>Muted Action</button>
        </div>
      </>,
    );

    fireEvent.click(container.querySelector("[data-sound='thwip']")!);
    expect(spy).toHaveBeenCalledWith("thwip");

    spy.mockClear();
    fireEvent.click(container.querySelector("[data-nosound] button")!);
    expect(spy).not.toHaveBeenCalled();
  });
});
```

```tsx
// src/components/layout/SoundToggle.test.tsx
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, beforeEach } from "vitest";
import { SoundToggle } from "./SoundToggle";
import { isSoundEnabled } from "@/lib/audio/soundEngine";

describe("SoundToggle", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("toggles sound preference and exposes accessible state with data-nosound", () => {
    render(<SoundToggle />);
    const btn = screen.getByRole("button", { name: /mute sound effects/i });
    expect(btn).toHaveAttribute("data-nosound", "true");
    expect(btn).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(btn);
    expect(isSoundEnabled()).toBe(false);
    expect(btn).toHaveAttribute("aria-pressed", "false");
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/lib/audio/soundEngine.test.ts src/components/layout/SoundToggle.test.tsx`
Expected: FAIL with missing modules `@/lib/audio/soundEngine`, `./UiSounds`, `./SoundToggle`.

- [ ] **Step 3: Implement `soundEngine.ts`, `UiSounds.tsx`, and `SoundToggle.tsx`**

Implement:

- `src/lib/audio/soundEngine.ts`: Singleton lazy Web Audio graph (`AudioContext` + `BiquadFilterNode` lowpass `3200Hz` + procedural `0.5s` noise impulse `ConvolverNode` + `DynamicsCompressorNode`), synthesizing crisp tactile envelopes for `"tap"`, `"toggleOn"`, `"toggleOff"`, `"open"`, `"close"`, `"tick"`, and Spider-Man `"thwip"` (short filtered noise burst + fast downward frequency sweep). Guard every storage read/write and `AudioContext` access in `try/catch`.
- `src/components/layout/UiSounds.tsx`: Support optional prop `{ onCue?: (cue: SoundCue) => void }` defaulting to `playSound` for clean unit testing; attach document click delegation matching `a, button, [role='button'], [data-sound]` (excluding `[data-nosound]` ancestors); observe `.rise:not(.is-in)` with `IntersectionObserver` when defined and immediately mark `.is-in` if `IntersectionObserver` is missing or `prefers-reduced-motion` matches.
- `src/components/layout/SoundToggle.tsx`: Render SVG speaker waves that animate/strikethrough on mute, set `aria-label={enabled ? "Mute sound effects" : "Unmute sound effects"}`, `data-nosound="true"`, `data-cursor="button"`, `aria-pressed={enabled}`, and trigger `"toggleOff"`/`"toggleOn"` directly when toggling.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/lib/audio/soundEngine.test.ts src/components/layout/SoundToggle.test.tsx && npm run typecheck`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -- src/lib/audio/soundEngine.ts src/components/layout/UiSounds.tsx src/components/layout/SoundToggle.tsx src/lib/audio/soundEngine.test.ts src/components/layout/SoundToggle.test.tsx
git commit -m "feat: add procedural Web Audio soundEngine, UiSounds coordinator, and SoundToggle"
```

---

### Task 3: SVG Filters, Animated Glyphs, NoteCallout, GooeyTooltip & Non-Blocking `IntroSplash`

**Files:**

- Create: `src/components/layout/SvgFilters.tsx`
- Create: `src/components/ui/AnimatedGlyph.tsx`
- Create: `src/components/ui/NoteCallout.tsx`
- Create: `src/components/ui/GooeyTooltip.tsx`
- Create: `src/components/layout/IntroSplash.tsx`
- Test: `src/components/layout/SvgFiltersAndIntro.test.tsx`

**Interfaces:**

- Consumes: `quentine` from `@/config/fonts`, `cn` from `@/lib/utils`
- Produces:
  - `export function SvgFilters(): JSX.Element` (renders hidden `<svg aria-hidden="true">` with `<defs>` IDs `#social-gooey`, `#tip-goo`, `#icon-grain`, `#site-cursor-lens`)
  - `export type GlyphName = "home" | "work" | "credentials" | "notes" | "search" | "arrow" | "arrow-up-right" | "copy" | "check" | "share" | "spider" | "x" | "linkedin" | "github" | "instagram"`
  - `export function AnimatedGlyph({ name, className }: { name: GlyphName; className?: string }): JSX.Element` (applies `glyph` class + `url(#icon-grain)` option for crisp stroke draw-in / hover micro-motion)
  - `export function NoteCallout({ text, arrowDirection = "top-right", fadeOnScroll = true, className }: { text: string; arrowDirection?: "top-right" | "bottom-left"; fadeOnScroll?: boolean; className?: string }): JSX.Element`
  - `export function GooeyTooltip({ label, children, side = "top" }: { label: string; children: React.ReactNode; side?: "top" | "bottom" }): JSX.Element` (wraps trigger + `#tip-goo` SVG filter container for hover/focus reveal)
  - `export function IntroSplash({ durationMs = 720, triggerAtMs = 420 }: { durationMs?: number; triggerAtMs?: number }): JSX.Element | null` (non-blocking `z-[60]` fixed overlay `TusharDev / X01`, adds `html.intro-go` at `420ms` and unmounts at `720ms`, skips straight to `html.intro-go` when `prefers-reduced-motion: reduce`)

- [ ] **Step 1: Write the failing test**

```tsx
// src/components/layout/SvgFiltersAndIntro.test.tsx
import { render, screen, act } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { SvgFilters } from "./SvgFilters";
import { IntroSplash } from "./IntroSplash";
import { NoteCallout } from "@/components/ui/NoteCallout";

describe("SvgFilters, IntroSplash & NoteCallout", () => {
  beforeEach(() => {
    document.documentElement.classList.remove("intro-go");
    vi.useFakeTimers();
  });

  it("registers all required SVG filter IDs", () => {
    const { container } = render(<SvgFilters />);
    expect(container.querySelector("#social-gooey")).toBeInTheDocument();
    expect(container.querySelector("#tip-goo")).toBeInTheDocument();
    expect(container.querySelector("#icon-grain")).toBeInTheDocument();
    expect(container.querySelector("#site-cursor-lens")).toBeInTheDocument();
  });

  it("marks html.intro-go at triggerAtMs and unmounts non-blockingly at durationMs", () => {
    const { container } = render(<IntroSplash />);
    expect(screen.getByText(/TusharDev/i)).toBeInTheDocument();
    expect(document.documentElement.classList.contains("intro-go")).toBe(false);

    act(() => {
      vi.advanceTimersByTime(420);
    });
    expect(document.documentElement.classList.contains("intro-go")).toBe(true);

    act(() => {
      vi.advanceTimersByTime(320);
    });
    expect(container.firstChild).toBeNull();
  });

  it("renders handwritten quentine callout copy with curved SVG arrow", () => {
    const { container } = render(
      <NoteCallout text="psst. try the paper side" />,
    );
    expect(screen.getByText("psst. try the paper side")).toBeInTheDocument();
    expect(container.querySelector("svg path")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/layout/SvgFiltersAndIntro.test.tsx`
Expected: FAIL with missing modules `./SvgFilters`, `./IntroSplash`, `@/components/ui/NoteCallout`.

- [ ] **Step 3: Implement `SvgFilters.tsx`, `AnimatedGlyph.tsx`, `NoteCallout.tsx`, `GooeyTooltip.tsx`, and `IntroSplash.tsx`**

Implement:

- `src/components/layout/SvgFilters.tsx`: Include exact spec parameters (`#social-gooey`: `feGaussianBlur stdDeviation="8"` + `feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -8"`; `#tip-goo`: `feGaussianBlur stdDeviation="2.2"` + `20 -7`; `#icon-grain`: `feTurbulence` fractal noise composite; `#site-cursor-lens`: `feImage` radial gradient displacement + RGB `feDisplacementMap` offsets blended with `screen` — zero external URLs!).
- `src/components/ui/AnimatedGlyph.tsx`: Clean stroke-based SVG icon set for all `GlyphName` values (`strokeWidth={1.75}`, crisp viewBox `0 0 24 24`) with CSS `.glyph` class so parent hover/active states animate strokes subtly.
- `src/components/ui/NoteCallout.tsx`: Apply `quentine.className`, render cursive margin text and SVG curved arrow with animated stroke reveal, and wire `.note-callout-fade` scroll fade over the first `240px` (CSS scroll-driven `animation-timeline: scroll()` where supported, plus lightweight passive scroll fallback opacity).
- `src/components/ui/GooeyTooltip.tsx`: Wrap tooltip bubble inside a `filter: url(#tip-goo)` layer appearing cleanly on hover and `focus-within`.
- `src/components/layout/IntroSplash.tsx`: Non-blocking `pointer-events-none fixed inset-0 z-[60]` Spider-Crosshair + `TusharDev / X01` mark; schedule `420ms` (`html.intro-go`) and `720ms` unmount timers and clean up timeouts on unmount. Also immediately add `intro-go` when `prefers-reduced-motion` matches.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/components/layout/SvgFiltersAndIntro.test.tsx && npm run typecheck`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -- src/components/layout/SvgFilters.tsx src/components/ui/AnimatedGlyph.tsx src/components/ui/NoteCallout.tsx src/components/ui/GooeyTooltip.tsx src/components/layout/IntroSplash.tsx src/components/layout/SvgFiltersAndIntro.test.tsx
git commit -m "feat: add SvgFilters, AnimatedGlyph, NoteCallout, GooeyTooltip, and non-blocking IntroSplash"
```

---

### Task 4: WebGL2 `SkyBackdrop`, Rooftop `SpiderWebCanvas` & Animated `Signature`

**Files:**

- Create: `src/features/portfolio/gl/skyShader.ts`
- Create: `src/features/portfolio/gl/SkyBackdrop.tsx`
- Create: `src/features/portfolio/gl/webShader.ts`
- Create: `src/features/portfolio/gl/SpiderWebCanvas.tsx`
- Create: `src/components/layout/Signature.tsx`
- Test: `src/features/portfolio/gl/WebGlCanvases.test.tsx`

**Interfaces:**

- Consumes: `readStoredTheme` from `@/lib/theme`; `cn` from `@/lib/utils`
- Produces:
  - `export type SkyPreset = "storm" | "rain" | "clear" | "partly" | "sunset"`
  - `export function parseSkyPreset(raw: string | null | undefined, fallback: SkyPreset = "rain"): SkyPreset` (validates against strict union; ignores unknown inputs)
  - `export function SkyBackdrop({ className }: { className?: string }): JSX.Element` (renders `h-[22rem]` WebGL2 canvas + CSS Spider-Verse skyline fallback gradient when WebGL2 returns `null`; reacts to `theme-change` events and `?sky=` query param; pauses RAF on `IntersectionObserver` off-screen, `document.hidden`, and `prefers-reduced-motion`)
  - `export function SpiderWebCanvas({ className }: { className?: string }): JSX.Element` (renders full-bleed `h-[260px] sm:h-[360px]` WebGL2 rooftop web-strand + ember/rain canvas + pointer proximity tension + click shockwave ripples, falling back cleanly when WebGL2 is `null`)
  - `export function Signature({ className }: { className?: string }): JSX.Element` (SVG stroke-draw `"Tushar Kanti Dey"` signature)

- [ ] **Step 1: Write the failing test for shader preset validation, null WebGL2 fallback, reduced-motion guard, and `Signature`**

```tsx
// src/features/portfolio/gl/WebGlCanvases.test.tsx
import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { parseSkyPreset } from "./skyShader";
import { SkyBackdrop } from "./SkyBackdrop";
import { SpiderWebCanvas } from "./SpiderWebCanvas";
import { Signature } from "@/components/layout/Signature";

describe("WebGL2 Canvases & Signature", () => {
  it("validates ?sky= query presets safely and rejects arbitrary values", () => {
    expect(parseSkyPreset("storm")).toBe("storm");
    expect(parseSkyPreset("sunset")).toBe("sunset");
    expect(parseSkyPreset("<script>alert(1)</script>")).toBe("rain");
    expect(parseSkyPreset(null)).toBe("rain");
  });

  it("renders SkyBackdrop and SpiderWebCanvas without crashing when WebGL2 getContext returns null", () => {
    const ctxSpy = vi
      .spyOn(HTMLCanvasElement.prototype, "getContext")
      .mockReturnValue(null);

    const { container } = render(
      <>
        <SkyBackdrop />
        <SpiderWebCanvas />
      </>,
    );

    expect(container.querySelectorAll("canvas")).toHaveLength(2);
    ctxSpy.mockRestore();
  });

  it("renders Signature SVG with accessible label", () => {
    render(<Signature />);
    expect(screen.getByLabelText(/Tushar Kanti Dey/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/features/portfolio/gl/WebGlCanvases.test.tsx`
Expected: FAIL with missing shader/component modules.

- [ ] **Step 3: Implement `skyShader.ts`, `SkyBackdrop.tsx`, `webShader.ts`, `SpiderWebCanvas.tsx`, and `Signature.tsx`**

Implement:

- `src/features/portfolio/gl/skyShader.ts`: Export `SkyPreset`, `parseSkyPreset(...)`, vertex shader (`#version 300 es` full-screen quad), and fragment shader (`#version 300 es` rendering procedural NYC skyline silhouettes, volumetric FBM clouds, moon/sun disc, twinkling stars + periodic shooting star, 3-layer angled neon-lit rain streaks, lightning flash cloud lighting, subtle upper-corner comic halftone dot screen, ordered 8-bit dither, and premultiplied alpha fade toward `--background`, driven by uniforms `u_time`, `u_resolution`, `u_light`, `u_rain`, `u_cloudCover`, `u_storm`, `u_sunset`).
- `src/features/portfolio/gl/SkyBackdrop.tsx`: Mount `<canvas>` inside `pointer-events-none fixed inset-x-0 top-0 h-[22rem] -z-10` with subtle CSS Spider-Verse gradient fallback; compile program cleanly if `gl` exists, update theme light/dark on `html.dark` / `"theme-change"`, parse `?sky=` via `parseSkyPreset`, throttle/pause via `IntersectionObserver`, `document.visibilityState === "hidden"`, and `matchMedia("(prefers-reduced-motion: reduce)")`, and delete buffers/program cleanly on unmount.
- `src/features/portfolio/gl/webShader.ts` & `SpiderWebCanvas.tsx`: GLSL 300 es procedural radial + spiral web strands anchored across corners, drifting rooftop rain/embers (subtle glowing particles in dark mode), `u_pointer` displacement/tension, and `u_ripple` ring buffer (last 4 clicks) expanding along strands; mount cleanly in footer background with resize/visibility/reduced-motion lifecycle cleanup.
- `src/components/layout/Signature.tsx`: Crisp stylized SVG stroke-draw signature paths spelling `"Tushar Kanti Dey"` with `aria-label="Tushar Kanti Dey signature"`, animating `stroke-dashoffset` when revealed via `.rise` / `is-in`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/features/portfolio/gl/WebGlCanvases.test.tsx && npm run typecheck`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -- src/features/portfolio/gl/skyShader.ts src/features/portfolio/gl/SkyBackdrop.tsx src/features/portfolio/gl/webShader.ts src/features/portfolio/gl/SpiderWebCanvas.tsx src/components/layout/Signature.tsx src/features/portfolio/gl/WebGlCanvases.test.tsx
git commit -m "feat: add WebGL2 SkyBackdrop, interactive SpiderWebCanvas, and animated Signature"
```

---

### Task 5: Refractive WebGL+SVG `SpiderCursor` & `AgentPlainTextModal` (`/agent.md` + `/llms.txt`)

**Files:**

- Create: `src/components/layout/SpiderCursor.tsx`
- Create: `src/components/layout/AgentPlainTextModal.tsx`
- Test: `src/components/layout/CursorAndAgentModal.test.tsx`

**Interfaces:**

- Consumes: `AnimatedGlyph` from `@/components/ui/AnimatedGlyph`; `cn` from `@/lib/utils`
- Produces:
  - `export type CursorVariant = "dot" | "button" | "link" | "external" | "zoom" | "close" | "text"`
  - `export function SpiderCursor(): JSX.Element | null` (desktop `(hover: hover) and (pointer: fine)` only; tracks pointer velocity squash-and-stretch, morphs to `[data-cursor]` targets with exact spec dimensions `dot` 22px, `button` 40px, `link` 48px, `external` 48px, `zoom` 52px, `close` 52px, `text` 2.5px caret, overlays SVG `#site-cursor-lens` + WebGL specular highlight; hides and suspends RAF on touch events, `prefers-reduced-motion: reduce`, or open `<dialog>` / `[role="dialog"][aria-modal="true"]`)
  - `export function AgentPlainTextModal({ open, onClose }: { open: boolean; onClose: () => void }): JSX.Element | null` (portal modal to `document.body`, `role="dialog"`, `aria-modal="true"`, fetches same-origin `/agent.md` via `fetch("/agent.md")` rendering plain text inside `<pre>`, provides Copy button with feedback state + links to `/agent.md` and `/llms.txt`, progressive top/bottom blur masks, closes on `Escape` and backdrop click)

- [ ] **Step 1: Write the failing tests for cursor gating and `AgentPlainTextModal`**

```tsx
// src/components/layout/CursorAndAgentModal.test.tsx
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { SpiderCursor } from "./SpiderCursor";
import { AgentPlainTextModal } from "./AgentPlainTextModal";

describe("SpiderCursor & AgentPlainTextModal", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("hides SpiderCursor under prefers-reduced-motion or coarse pointers", () => {
    vi.spyOn(window, "matchMedia").mockImplementation((query) => ({
      matches: query.includes("reduced-motion") ? true : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    const { container } = render(<SpiderCursor />);
    expect(container.querySelector("[data-spider-cursor]")).toBeNull();
  });

  it("suspends SpiderCursor when an open dialog modal is present on fine pointer desktops", () => {
    vi.spyOn(window, "matchMedia").mockImplementation((query) => ({
      matches: query.includes("hover: hover"),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    render(
      <>
        <div role="dialog" aria-modal="true" />
        <SpiderCursor />
      </>,
    );
    expect(document.querySelector("[data-spider-cursor]")).toBeNull();
  });

  it("fetches /agent.md safely without dangerouslySetInnerHTML, copies text, and closes on Escape", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(
        new Response("# Agent Manifest\nTushar Kanti Dey", { status: 200 }),
      );
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    const onClose = vi.fn();

    render(<AgentPlainTextModal open={true} onClose={onClose} />);

    await waitFor(() =>
      expect(screen.getByText(/# Agent Manifest/)).toBeInTheDocument(),
    );
    expect(fetchSpy).toHaveBeenCalledWith("/agent.md", expect.any(Object));
    expect(screen.getByRole("link", { name: /llms\.txt/i })).toHaveAttribute(
      "href",
      "/llms.txt",
    );

    fireEvent.click(screen.getByRole("button", { name: /copy/i }));
    await waitFor(() =>
      expect(writeText).toHaveBeenCalledWith(
        "# Agent Manifest\nTushar Kanti Dey",
      ),
    );

    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/layout/CursorAndAgentModal.test.tsx`
Expected: FAIL with missing modules `./SpiderCursor`, `./AgentPlainTextModal`.

- [ ] **Step 3: Implement `SpiderCursor.tsx` and `AgentPlainTextModal.tsx`**

Implement:

- `src/components/layout/SpiderCursor.tsx`: Check `matchMedia("(hover: hover) and (pointer: fine)")` and `!matchMedia("(prefers-reduced-motion: reduce)")` cleanly inside effect + state; watch active modal dialogs via `MutationObserver` on `document.body` (`dialog[open], [role="dialog"][aria-modal="true"]`) and switch cursor visibility off + suspend RAF loop immediately when a modal is open or `touchstart` fires; resolve `[data-cursor]` from hovered element (`dot` `22px`, `button` `40px`, `link` `48px` arrow glyph, `external` `48px` diag arrow, `zoom` `52px` reticle, `close` `52px` X, `text` `2.5px` x `22px` caret); combine CSS `backdrop-filter` + SVG `url(#site-cursor-lens)` layer and optional tiny WebGL rim canvas when supported.
- `src/components/layout/AgentPlainTextModal.tsx`: Portal into `document.body` when `open`, render `role="dialog" aria-modal="true" aria-label="Agent Plain-Text Profile"`, fetch `"/agent.md"` with `AbortController` + safe fallback message if fetch fails, render text purely as React text node inside `<pre className="font-mono ...">` (strictly zero `dangerouslySetInnerHTML`), add top/bottom progressive CSS gradient/blur fade masks over the scroll viewport, header Copy button (`navigator.clipboard.writeText`), links to `/agent.md` & `/llms.txt`, Close button (`[data-cursor="close"]`), and `Escape` / backdrop click dismissal.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/components/layout/CursorAndAgentModal.test.tsx && npm run typecheck`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -- src/components/layout/SpiderCursor.tsx src/components/layout/AgentPlainTextModal.tsx src/components/layout/CursorAndAgentModal.test.tsx
git commit -m "feat: add desktop SpiderCursor reticle and accessible AgentPlainTextModal"
```

---

### Task 6: Centered Floating `Navbar`, `UtilityControls`, `SiteBackBar`, `SpideyStatusPill`, Rebuilt `Footer`, Global `SiteShell` & Spider-Verse `global-not-found`

**Files:**

- Create: `src/components/layout/UtilityControls.tsx`
- Create: `src/components/layout/SiteBackBar.tsx`
- Create: `src/components/layout/SpideyStatusPill.tsx`
- Create: `src/components/layout/SiteShell.tsx`
- Modify: `src/components/layout/Navbar.tsx`
- Modify: `src/components/layout/Footer.tsx`
- Modify: `src/app/layout.tsx`
- Modify: `src/app/global-not-found.tsx`
- Modify: `src/app/error.tsx`
- Modify: `src/features/portfolio/components/HomePageShell.tsx`
- Modify: `src/app/engineering-notes/layout.tsx`
- Modify: `src/app/engineering-notes/page.tsx`
- Modify: `src/app/credentials/page.tsx`
- Modify: `src/app/credentials/[slug]/page.tsx`
- Modify: `src/app/credentials/[slug]/loading.tsx`
- Modify: `src/app/credentials/[slug]/not-found.tsx`
- Modify: `src/features/resume/components/ResumePage.tsx`
- Modify: `src/features/engineering-notes/components/ArticlePage.tsx` (replace `ArticleFooter` with global `Footer` + add `SiteBackBar`)
- Test: `src/components/layout/SiteShell.test.tsx`

**Interfaces:**

- Consumes: `SvgFilters`, `IntroSplash`, `UiSounds`, `SpiderCursor`, `SkyBackdrop`, `SpiderWebCanvas`, `Signature`, `ThemeToggle`, `SoundToggle`, `AgentPlainTextModal`, `NoteCallout`, `GooeyTooltip`, `AnimatedGlyph`, `CommandPalette`, `useSystemStatus`
- Produces:
  - `export function Navbar(): JSX.Element` (compact centered floating pill on `md+` with Logo `Home`, `Work` `/#selected-work`, `Credentials` `/credentials`, `Notes` `/engineering-notes`, `CommandPalette` trigger, Motion `layoutId="nav-pill"`, `transitionTypes`, `AnimatedGlyph`; `<md` renders compact left-aligned pill + mobile drawer + `CommandPalette` so top-right viewport stays free)
  - `export function UtilityControls(): JSX.Element` (`fixed top-4 right-4 z-50` bar with Plain-Text Agent modal button, `SoundToggle`, `ThemeToggle`, and dynamic `NoteCallout` reading theme to alternate `"psst. try the paper side"` vs `"back to symbiote mode?"`)
  - `export function SiteBackBar({ href, label }: { href: string; label: string }): JSX.Element` (`<Link href={href} transitionTypes={["nav-back"]}>` bar with `pt-24 sm:pt-28` clearance under floating `Navbar` & `SkyBackdrop`)
  - `export function SpideyStatusPill(): JSX.Element` (compact `spidey-status-pill` floating bottom-right pill wired with `useSystemStatus()` telemetry, expanding on click to show live simulated cluster state + link `/#devops` + quick sound/theme toggles; closes cleanly on `Escape` and outside click; zero fake external API calls)
  - `export function Footer(): JSX.Element` (mounts `SpiderWebCanvas` backdrop behind animated `Signature`, interactive `GooeyTooltip` footer links: Copy Email w/ `check` morph, X, LinkedIn, GitHub, Instagram + `SpideyStatusPill`)
  - `export function SiteShell({ children }: { children: React.ReactNode }): JSX.Element` (single persistent chrome wrapper in `src/app/layout.tsx`)

- [ ] **Step 1: Write the failing test for `Navbar`, `UtilityControls`, `SpideyStatusPill`, and `SiteShell`**

```tsx
// src/components/layout/SiteShell.test.tsx
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, beforeEach } from "vitest";
import { Navbar } from "./Navbar";
import { UtilityControls } from "./UtilityControls";
import { SpideyStatusPill } from "./SpideyStatusPill";
import { Footer } from "./Footer";

describe("Global Spider-Man Navigation & Chrome", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.add("dark");
  });

  it("renders centered pill links and CommandPalette inside Navbar", () => {
    render(<Navbar />);
    expect(screen.getByRole("link", { name: /home/i })).toHaveAttribute(
      "href",
      "/",
    );
    expect(screen.getByRole("link", { name: /work/i })).toHaveAttribute(
      "href",
      "/#selected-work",
    );
    expect(screen.getByRole("link", { name: /credentials/i })).toHaveAttribute(
      "href",
      "/credentials",
    );
    expect(screen.getByRole("link", { name: /notes/i })).toHaveAttribute(
      "href",
      "/engineering-notes",
    );
  });

  it("shows theme-aware NoteCallout in UtilityControls and opens AgentPlainTextModal", () => {
    render(<UtilityControls />);
    expect(screen.getByText(/psst\. try the paper side/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /plain-text agent/i }),
    ).toBeInTheDocument();
  });

  it("expands SpideyStatusPill on click, links to /#devops, and closes on Escape", () => {
    const { container } = render(<SpideyStatusPill />);
    expect(container.querySelector(".spidey-status-pill")).toBeInTheDocument();
    const toggle = screen.getByRole("button", {
      name: /spidey-sense system status/i,
    });
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: /devops/i })).toHaveAttribute(
      "href",
      "/#devops",
    );

    fireEvent.keyDown(document, { key: "Escape" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  it("renders Footer signature, web canvas, and social tooltips", () => {
    render(<Footer />);
    expect(screen.getByLabelText(/Tushar Kanti Dey/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /copy email/i }),
    ).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/layout/SiteShell.test.tsx`
Expected: FAIL with missing `UtilityControls`, `SpideyStatusPill`, updated `Navbar` links.

- [ ] **Step 3: Implement chrome components, mount `SiteShell` globally, style `global-not-found.tsx` / `error.tsx`, and remove duplicate per-route chrome**

Implement:

- `src/components/layout/Navbar.tsx`: Rebuild into compact centered floating pill (`md:fixed md:top-4 md:left-1/2 md:-translate-x-1/2 md:z-40`) with `layoutId="nav-pill"`, active route detection (`usePathname()`), `<Link transitionTypes={[...]} />`, `AnimatedGlyph`, and `<md` responsive mobile toggle drawer + left-aligned brand pill so top-right viewport stays free for `UtilityControls`. Note: mock/safe fallback if `usePathname()` returns `""` or `null` in unit tests.
- `src/components/layout/UtilityControls.tsx`: Fixed top-right bar hosting Agent plain-text modal button (`aria-label="Plain-text agent profile"`, `setOpen(true)`), `SoundToggle`, `ThemeToggle`, `NoteCallout` (listens for `"theme-change"` to show `"psst. try the paper side"` in dark mode vs `"back to symbiote mode?"` in light mode), and `<AgentPlainTextModal open={open} onClose={...} />`.
- `src/components/layout/SiteBackBar.tsx` & `SpideyStatusPill.tsx`: Build `SiteBackBar` with `AnimatedGlyph name="arrow"` and `SpideyStatusPill` using `useSystemStatus()` (`telemetry` + `logs` + quick sound/theme buttons + `<Link href="/#devops">Open DevOps Telemetry</Link>` + `aria-label="Spidey-Sense system status"` trigger + Escape/outside-click close + `.spidey-status-pill` class).
- `src/components/layout/Footer.tsx`: Integrate `<SpiderWebCanvas />` inside semantic `<footer>`, `<Signature />`, social row wrapping links in `<GooeyTooltip>` (Copy Email toggling `"check"` glyph, X, LinkedIn, GitHub, Instagram from `@/config/profile`), and `<SpideyStatusPill />`.
- `src/components/layout/SiteShell.tsx` & `src/app/layout.tsx`: Wrap `{children}` in `SiteShell` (mounting `SvgFilters`, `UiSounds`, `SpiderCursor`, `IntroSplash`, `SkyBackdrop`, `Navbar`, `UtilityControls`, `<div className="relative z-10">{children}</div>`, `Footer`).
- `src/app/global-not-found.tsx` & `src/app/error.tsx`: Style `global-not-found.tsx` inline with Spider-Verse Noir (`#08080c`, `#ec1d43`, `"Wrong Universe · 404"`) and migrate `error.tsx` to semantic theme tokens (`bg-background text-foreground`, crimson accent button).
- Remove duplicate `<Background />`, `<Navbar />`, `<Footer />`, and blocking `if (loading) return <PreLoader />` across `HomePageShell.tsx`, `src/app/engineering-notes/layout.tsx`, `src/app/engineering-notes/page.tsx`, `src/app/credentials/page.tsx`, `src/app/credentials/[slug]/page.tsx`, `src/app/credentials/[slug]/loading.tsx`, `src/app/credentials/[slug]/not-found.tsx`, `ResumePage.tsx`, and replace `ArticleFooter` in `ArticlePage.tsx` (adding `<SiteBackBar href="/engineering-notes" label="Back to Engineering Notes" />` and `<SiteBackBar href="/credentials" label="Back to Credentials" />` on credential details; adjusting top padding to `pt-24 sm:pt-28` so headings clear `Navbar`). Update `HomePageShell.tsx` wrapper classes from hardcoded `bg-black text-white` to `text-foreground` (or `bg-transparent`) so global `SkyBackdrop` shines through!

- [ ] **Step 4: Run test and verify `Navbar` / `Footer` / layout updates compile cleanly**

Run: `npx vitest run src/components/layout/SiteShell.test.tsx && npm run typecheck`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -- src/components/layout/ src/app/ src/features/portfolio/components/HomePageShell.tsx src/features/resume/components/ResumePage.tsx src/features/engineering-notes/components/ArticlePage.tsx
git commit -m "feat: wire global SiteShell, floating pill Navbar, UtilityControls, Footer, and route chrome deduplication"
```

---

### Task 7: WebGL2 `AvatarMorph` Shader Portrait, Gooey `LinkPreview` & `Hero` / `About` Upgrades

**Files:**

- Create: `src/features/portfolio/gl/avatarShader.ts`
- Create: `src/features/portfolio/components/AvatarMorph.tsx`
- Create: `src/components/ui/LinkPreview.tsx`
- Modify: `src/features/portfolio/components/sections/Hero.tsx`
- Modify: `src/features/portfolio/components/sections/About.tsx`
- Modify: `src/components/ui/button.tsx`
- Test: `src/features/portfolio/components/HeroAboutMorph.test.tsx`

**Interfaces:**

- Consumes: `AnimatedGlyph` from `@/components/ui/AnimatedGlyph`, `NoteCallout` from `@/components/ui/NoteCallout`, `nasalization` / `mono` from `@/config/fonts`, `cn` from `@/lib/utils`
- Produces:
  - `export function AvatarMorph({ src, alt, width, height, className }: { src: string; alt: string; width: number; height: number; className?: string }): JSX.Element` (renders crisp `<Image>` fallback underneath `<canvas>` shader; toggles symbiote-halftone-chromatic morph via hover/click button `aria-label="Morph portrait"` and `[data-cursor="zoom"]`; respects `prefers-reduced-motion`)
  - `export function LinkPreview({ href, children, title, subtitle, meta, external = true, className }: { href: string; children: React.ReactNode; title: string; subtitle?: string; meta?: string; external?: boolean; className?: string }): JSX.Element` (renders link + `#social-gooey` SVG-filtered floating card on hover/focus with `[data-cursor="external" | "link"]`)

- [ ] **Step 1: Write the failing test for `AvatarMorph`, `LinkPreview`, `Hero`, and `About`**

```tsx
// src/features/portfolio/components/HeroAboutMorph.test.tsx
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, beforeAll, vi } from "vitest";
import { AvatarMorph } from "./AvatarMorph";
import { LinkPreview } from "@/components/ui/LinkPreview";
import { Hero } from "./sections/Hero";
import { About } from "./sections/About";

describe("AvatarMorph, LinkPreview, Hero & About", () => {
  beforeAll(() => {
    if (typeof globalThis.IntersectionObserver === "undefined") {
      globalThis.IntersectionObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
        takeRecords() {
          return [];
        }
        root = null;
        rootMargin = "";
        thresholds = [];
      };
    }
  });
  it("renders AvatarMorph fallback image cleanly when WebGL2 is unavailable and toggles pressed state", () => {
    const spy = vi
      .spyOn(HTMLCanvasElement.prototype, "getContext")
      .mockReturnValue(null);

    render(
      <AvatarMorph
        src="/images/me.png"
        alt="Tushar portrait"
        width={160}
        height={160}
      />,
    );
    const btn = screen.getByRole("button", { name: /morph portrait/i });
    expect(screen.getByAltText("Tushar portrait")).toBeInTheDocument();
    expect(btn).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(btn);
    expect(btn).toHaveAttribute("aria-pressed", "true");
    spy.mockRestore();
  });

  it("renders LinkPreview gooey card details and external cursor hint", () => {
    render(
      <LinkPreview
        href="https://example.com"
        title="AZMTH"
        subtitle="Full Stack Engineer"
        meta="2024–2026"
      >
        AZMTH
      </LinkPreview>,
    );
    const link = screen.getByRole("link", { name: /AZMTH/i });
    expect(link).toHaveAttribute("data-cursor", "external");
    expect(screen.getByText("Full Stack Engineer")).toBeInTheDocument();
  });

  it("renders Hero staggered word-blur elements and About callout", () => {
    const { container } = render(
      <>
        <Hero />
        <About />
      </>,
    );
    expect(container.querySelectorAll(".word-rise").length).toBeGreaterThan(2);
    expect(
      screen.getByText(/friendly neighborhood systems engineer/i),
    ).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/features/portfolio/components/HeroAboutMorph.test.tsx`
Expected: FAIL with missing `AvatarMorph`, `LinkPreview`, `.word-rise`, or callout text.

- [ ] **Step 3: Implement `avatarShader.ts`, `AvatarMorph.tsx`, `LinkPreview.tsx`, `button.tsx` sheen, `Hero.tsx`, and `About.tsx`**

Implement:

- `src/features/portfolio/gl/avatarShader.ts` & `AvatarMorph.tsx`: GLSL 300 es fragment shader computing radial FBM burn progress `u_morph` (`0 -> 1` smoothstep) between sampled `/images/me.png` (`u_tex`, `UNPACK_FLIP_Y_WEBGL = true`) and a stylized Spider-Verse comic halftone shader (Ben-Day dot screening + `#ec1d43` crimson / `#297ef5` cobalt chromatic channel split + deep ink shadow quantization); render `<Image src={src} alt={alt} width={width} height={height} priority />` directly underneath so LCP stays immediate even without WebGL2, wrapped inside `<button type="button" aria-label="Morph portrait" aria-pressed={morphed} data-cursor="zoom" data-sound="thwip">`.
- `src/components/ui/LinkPreview.tsx`: Floating gooey card layered under `#social-gooey` displaying `title`, `subtitle`, and `meta` cleanly on hover/focus without blocking layout flow (`pointer-events-none`), attaching `data-cursor={external ? "external" : "link"}`.
- `src/components/ui/button.tsx` & `src/features/portfolio/components/sections/Hero.tsx`: Upgrade `btn-primary` / `btn-outline-hero` with Spider-Crimson sheen and semantic contrast; replace hardcoded dark colors in `Hero.tsx` with `text-foreground`/`text-muted-foreground`/`border-border`; split main headline & tagline words into staggered `.word-rise` spans (`style={{ "--word-delay": "${i * 16}ms" }}`); add crimson/cobalt Spider-Verse system badge (`data-cursor="button"` on primary actions).
- `src/features/portfolio/components/sections/About.tsx`: Integrate `<AvatarMorph />` (`me.png`), `<NoteCallout text="friendly neighborhood systems engineer" />`, interactive `<LinkPreview>` links for location / organization / contact, and `.rise` reveals using semantic theme surfaces.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/features/portfolio/components/HeroAboutMorph.test.tsx && npm run typecheck`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -- src/features/portfolio/gl/avatarShader.ts src/features/portfolio/components/AvatarMorph.tsx src/components/ui/LinkPreview.tsx src/components/ui/button.tsx src/features/portfolio/components/sections/Hero.tsx src/features/portfolio/components/sections/About.tsx src/features/portfolio/components/HeroAboutMorph.test.tsx
git commit -m "feat: add WebGL2 AvatarMorph portrait shader, LinkPreview gooey cards, Hero & About upgrades"
```

---

### Task 8: Interactive `ViewModeToggle`, `Projects` / `ProjectCard`, `Skills` / `TechBadge`, `Experience`, `DevOps` & `Contact`

**Files:**

- Create: `src/components/ui/ViewModeToggle.tsx`
- Modify: `src/features/case-studies/components/Projects.tsx`
- Modify: `src/features/case-studies/components/ProjectCard.tsx`
- Modify: `src/features/portfolio/components/sections/Skills.tsx`
- Modify: `src/components/technology/TechBadge.tsx`
- Modify: `src/features/portfolio/components/ExperienceCard.tsx`
- Modify: `src/features/portfolio/components/sections/Experience.tsx`
- Modify: `src/features/portfolio/components/sections/DevOps.tsx`
- Modify: `src/features/contact/components/Contact.tsx`
- Modify: `src/features/contact/components/ContactSocials.tsx`
- Test: `src/features/portfolio/components/HomeSections.test.tsx`

**Interfaces:**

- Consumes: `LinkPreview`, `GooeyTooltip`, `AnimatedGlyph`, `resolveTechStackItem`, `projectsData`, `experienceData`, `useSystemStatus`
- Produces:
  - `export type ViewMode = "grid" | "list"`
  - `export function ViewModeToggle({ storageKey, defaultMode = "grid", value, onChange }: { storageKey: string; defaultMode?: ViewMode; value?: ViewMode; onChange?: (mode: ViewMode) => void }): JSX.Element` (reads/persists `localStorage[storageKey]`, validates `"grid" | "list"`, swallows `SecurityError`, uses `data-sound="tick"`)
  - Updated `Projects`, `ProjectCard`, `Skills`, `TechBadge`, `Experience`, `ExperienceCard`, `DevOps`, `Contact`, `ContactSocials`

- [ ] **Step 1: Write the failing test for `ViewModeToggle`, `Projects` list/grid views, `ExperienceCard`, and `DevOps` dark terminal island preservation**

```tsx
// src/features/portfolio/components/HomeSections.test.tsx
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, beforeAll, beforeEach } from "vitest";
import { ViewModeToggle } from "@/components/ui/ViewModeToggle";
import { Projects } from "@/features/case-studies/components/Projects";
import { ExperienceCard } from "./ExperienceCard";
import { DevOps } from "./sections/DevOps";

describe("ViewModeToggle & Home Sections", () => {
  beforeAll(() => {
    if (typeof globalThis.IntersectionObserver === "undefined") {
      globalThis.IntersectionObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
        takeRecords() {
          return [];
        }
        root = null;
        rootMargin = "";
        thresholds = [];
      };
    }
  });

  beforeEach(() => {
    localStorage.clear();
  });

  it("persists projects-view in localStorage and falls back on corrupt storage values", () => {
    localStorage.setItem("projects-view", "invalid-mode");
    render(<ViewModeToggle storageKey="projects-view" defaultMode="grid" />);
    const gridBtn = screen.getByRole("button", { name: /grid view/i });
    const listBtn = screen.getByRole("button", { name: /list view/i });
    expect(gridBtn).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(listBtn);
    expect(localStorage.getItem("projects-view")).toBe("list");
    expect(listBtn).toHaveAttribute("aria-pressed", "true");
  });

  it("switches Projects between grid cards and hover-dim list rows", () => {
    const { container } = render(<Projects />);
    fireEvent.click(screen.getByRole("button", { name: /list view/i }));
    expect(container.querySelector("ul.hover-dim-list")).toBeInTheDocument();
  });

  it("renders ExperienceCard with LinkPreview URL and keeps DevOps inner telemetry dark obsidian", () => {
    const { container } = render(
      <>
        <ExperienceCard
          role="Full Stack Engineer"
          year="June 2024 - Present"
          company="AZMTH"
          url="https://azmth.in/"
          impactSummary="Owned delivery"
          description={["Built pipelines", "Shipped apps"]}
          technologies={["Next.js", "TypeScript"]}
        />
        <DevOps />
      </>,
    );
    expect(screen.getByRole("link", { name: /AZMTH/i })).toHaveAttribute(
      "href",
      "https://azmth.in/",
    );
    expect(container.querySelector(".surface-terminal")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/features/portfolio/components/HomeSections.test.tsx`
Expected: FAIL with missing `ViewModeToggle`, list view markup, and `.surface-terminal` on `DevOps`.

- [ ] **Step 3: Implement `ViewModeToggle.tsx` and update `Projects`, `ProjectCard`, `Skills`, `TechBadge`, `Experience`, `ExperienceCard`, `DevOps`, `Contact`, and `ContactSocials`**

Implement:

- `src/components/ui/ViewModeToggle.tsx`: Compact segmented toggle pill (`Grid` `aria-label="Grid view"` / `List` `aria-label="List view"` buttons with `aria-pressed`, `localStorage[storageKey]` persistence guarded against invalid strings & `SecurityError`, `ViewTransition` helper call when toggling).
- `Projects.tsx` & `ProjectCard.tsx`: Embed `<ViewModeToggle storageKey="projects-view" defaultMode="grid" />`; in `list` mode render `<ul className="hover-dim-list ...">` rows with project year/category, gooey `LinkPreview`, tech chips, and `transitionTypes={["nav-forward"]}` case-study links; in `grid` mode replace hardcoded `bg-black`/`text-white` with `bg-card`/`text-card-foreground`/`border-border` and Spider-Verse subtle corner halftone overlay on hover.
- `Skills.tsx`, `SkillTierBlock.tsx` / `SkillCategoryCard.tsx`, & `TechBadge.tsx`: Replace hardcoded dark classes with semantic theme tokens (`bg-card`, `text-foreground`, `border-border`) and add `#tip-goo` / `GooeyTooltip` preview descriptions (`resolveTechStackItem`) on `TechBadge`.
- `Experience.tsx` & `ExperienceCard.tsx`: Migrate to semantic surfaces + Crimson/Cobalt timeline markers; wrap `company` header link with `<LinkPreview href={url} title={company} subtitle={role} meta={year} />`; add expandable details toggle for long bullet lists (`aria-expanded`).
- `DevOps.tsx`: Migrate outer section heading, badges, and description to semantic `text-foreground` / `text-muted-foreground` while tagging `DevopsMetrics` / `DevopsRuntimePanel` wrapper container cleanly with `.surface-terminal` dark obsidian styling so telemetry panels stay crisp in Daily Bugle Paper light mode. (`DevopsMetrics.tsx` & `DevopsRuntimePanel.tsx` itself need no theme inversion — only accent/border polish if needed).
- `Contact.tsx` & `ContactSocials.tsx`: Migrate outer contact card & headings to semantic theme surfaces (`bg-card`, `border-border`, `text-foreground`) and wrap `ContactSocials` icons cleanly with `LinkPreview` / `GooeyTooltip` + `transitionTypes` / `[data-cursor="external"]`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/features/portfolio/components/HomeSections.test.tsx && npm run typecheck`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -- src/components/ui/ViewModeToggle.tsx src/features/case-studies/components/Projects.tsx src/features/case-studies/components/ProjectCard.tsx src/features/portfolio/components/sections/Skills.tsx src/features/portfolio/components/sections/skills/ src/components/technology/TechBadge.tsx src/features/portfolio/components/ExperienceCard.tsx src/features/portfolio/components/sections/Experience.tsx src/features/portfolio/components/sections/DevOps.tsx src/features/contact/components/ src/features/portfolio/components/HomeSections.test.tsx
git commit -m "feat: add list/grid toggles, hover blur rows, gooey badges, and semantic theme surfaces across home sections"
```

---

### Task 9: `ReadingProgressMenu`, `SharePage`, Interactive `ArticleToc`, Sub-Page Theme Parity & Detail Obsidian Islands

**Files:**

- Create: `src/components/layout/ReadingProgressMenu.tsx`
- Create: `src/components/layout/SharePage.tsx`
- Modify: `src/features/engineering-notes/components/ArticleToc.tsx`
- Modify: `src/features/engineering-notes/components/ArticleHero.tsx`
- Modify: `src/features/engineering-notes/components/ArticlePage.tsx`
- Modify: `src/features/engineering-notes/components/NotesListClient.tsx`
- Modify: `src/features/engineering-notes/components/NotesBackHandler.tsx`
- Modify: `src/features/engineering-notes/components/TagBadge.tsx`
- Modify: `src/app/engineering-notes/page.tsx`
- Modify: `src/app/engineering-notes/[slug]/page.tsx`
- Modify: `src/lib/markdown.ts` (keep fenced `<pre><code>` `.surface-terminal` dark obsidian while styling headings/prose/links/inline code via theme variables!)
- Modify: `src/features/case-studies/components/CaseStudyShell.tsx`
- Modify: `src/features/case-studies/components/CaseStudyHeader.tsx`
- Modify: `src/features/case-studies/components/CaseStudyIndex.tsx`
- Modify: `src/features/case-studies/components/CaseStudySection.tsx`
- Modify: `src/features/case-studies/components/CaseStudyRenderer.tsx`
- Modify: `src/features/case-studies/components/SectionHeading.tsx`
- Modify: `src/features/case-studies/components/DecisionRecord.tsx`
- Modify: `src/features/case-studies/components/ChallengeRecord.tsx`
- Modify: `src/features/case-studies/components/RelatedProjects.tsx`
- Modify: `src/features/case-studies/components/CodeBlock.tsx`
- Modify: `src/features/case-studies/components/AsciiDiagram.tsx`
- Modify: `src/features/case-studies/components/TechnicalMatrix.tsx`
- Modify: `src/features/case-studies/components/MetricGrid.tsx`
- Modify: `src/app/work/[slug]/page.tsx`
- Modify: `src/features/credentials/components/CredentialsRegistry.tsx`
- Modify: `src/features/credentials/components/CredentialRecordCard.tsx`
- Modify: `src/features/credentials/components/CertificatePreview.tsx`
- Modify: `src/app/credentials/page.tsx`
- Modify: `src/app/credentials/[slug]/page.tsx`
- Modify: `src/features/resume/components/ResumePage.tsx`
- Test: `src/components/layout/ReadingAndSubpages.test.tsx`

**Interfaces:**

- Consumes: `ViewModeToggle`, `SiteBackBar`, `AnimatedGlyph`, `LinkPreview`, `transitionTypes`
- Produces:
  - `export interface ReadingSectionItem { id: string; title: string; level?: number }`
  - `export function ReadingProgressMenu({ items, activeId, onSelect, containerSelector, headingLevels, title }: { items?: ReadingSectionItem[]; activeId?: string; onSelect?: (id: string) => void; containerSelector?: string; headingLevels?: number[]; title?: string }): JSX.Element | null` (renders `.reading-menu surface-terminal` floating bottom-center obsidian pill with active section title, circular SVG `<circle>` progress ring (`strokeDashoffset`), expandable TOC drawer opening on click, smooth scroll/callback on selection, closing on `Escape` and outside click)
  - `export function SharePage({ title, url, className }: { title: string; url?: string; className?: string }): JSX.Element` (uses `navigator.share` when present, else copies `url ?? window.location.href` via `navigator.clipboard.writeText` with `"Copied link"` feedback)

- [ ] **Step 1: Write the failing tests for `ReadingProgressMenu`, `SharePage`, `NotesListClient`, and light-mode technical island contrast**

````tsx
// src/components/layout/ReadingAndSubpages.test.tsx
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { ReadingProgressMenu } from "./ReadingProgressMenu";
import { SharePage } from "./SharePage";
import { NotesListClient } from "@/features/engineering-notes/components/NotesListClient";
import { renderMarkdownToHtml } from "@/lib/markdown";

describe("ReadingProgressMenu, SharePage & Subpage Parity", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("opens ReadingProgressMenu TOC drawer, selects section, and closes on Escape", () => {
    const onSelect = vi.fn();
    const { container } = render(
      <ReadingProgressMenu
        items={[
          { id: "overview", title: "Overview" },
          { id: "architecture", title: "Architecture" },
        ]}
        activeId="overview"
        onSelect={onSelect}
      />,
    );

    const menuRoot = container.querySelector(".reading-menu");
    expect(menuRoot).toBeInTheDocument();

    const trigger = screen.getByRole("button", { name: /overview/i });
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    fireEvent.click(screen.getByRole("button", { name: "Architecture" }));
    expect(onSelect).toHaveBeenCalledWith("architecture");

    fireEvent.keyDown(document, { key: "Escape" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("falls back to clipboard copy in SharePage when navigator.share is absent", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { share: undefined, clipboard: { writeText } });

    render(
      <SharePage
        title="Kafka Scale"
        url="https://www.tushardevx01.tech/work/kafka"
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /share/i }));
    await waitFor(() =>
      expect(writeText).toHaveBeenCalledWith(
        "https://www.tushardevx01.tech/work/kafka",
      ),
    );
  });

  it("supports ViewModeToggle in NotesListClient and keeps markdown code fences dark obsidian", () => {
    const html = renderMarkdownToHtml("```ts\nconst x = 1;\n```");
    expect(html).toContain("surface-terminal");

    const { container } = render(
      <NotesListClient
        categories={["All"]}
        posts={[
          {
            id: "note-1",
            slug: "test-note",
            title: "Test Note",
            subtitle: "Deep dive",
            date: "2026-01-01",
            readTime: 4,
            category: "Systems",
            difficulty: "Intermediate",
            description: "Summary",
          },
        ]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /list view/i }));
    expect(localStorage.getItem("notes-view")).toBe("list");
    expect(container.querySelector("ul.hover-dim-list")).toBeInTheDocument();
  });
});
````

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/layout/ReadingAndSubpages.test.tsx`
Expected: FAIL with missing `ReadingProgressMenu`, `SharePage`, `NotesListClient` list toggle, and `.surface-terminal` on markdown code blocks.

- [ ] **Step 3: Implement `ReadingProgressMenu`, `SharePage`, `ArticleToc` interactivity, `NotesListClient` List/Grid toggle, semantic theme parity & dark obsidian islands across detail/sub-pages**

Implement:

- `src/components/layout/ReadingProgressMenu.tsx`: Support either explicit `items`/`activeId`/`onSelect` (used by `CaseStudyShell`) or DOM heading discovery (`containerSelector`, `headingLevels` — used by `ArticlePage`). Compute document/container scroll percentage (`0..100`) mapped to SVG `<circle strokeDasharray strokeDashoffset>`, toggle TOC drawer with `Escape` and `pointerdown` outside-click close handlers, use `.reading-menu surface-terminal` classes for dark obsidian contrast in both themes and CSS `:has(.reading-menu)` pill coordination.
- `src/components/layout/SharePage.tsx`: Render accessible button (`aria-label="Share page"`) invoking `navigator.share({ title, url: resolvedUrl })` when defined (ignoring `AbortError`), otherwise writing to `navigator.clipboard.writeText(resolvedUrl)` with `check` glyph feedback.
- `CaseStudyShell.tsx`, `CaseStudyHeader.tsx`, `CaseStudyIndex.tsx`, `CaseStudySection.tsx`, `CaseStudyRenderer.tsx`, `SectionHeading.tsx`, `DecisionRecord.tsx`, `ChallengeRecord.tsx`, `RelatedProjects.tsx`, `MetricGrid.tsx`, `src/app/work/[slug]/page.tsx`: Replace hardcoded `bg-black` / `bg-[#07070a]` / `text-white` on outer shells, headings, prose, metadata, and standard cards with semantic theme tokens (`bg-background`, `bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`); wire `<SiteBackBar href="/#selected-work" label="Back to Selected Work" />` and `<SharePage />` + `<ReadingProgressMenu />`; remove `CaseStudyIndex`'s redundant mobile sticky top bar (`lg:hidden`) while keeping `lg:block` desktop left sidebar; mark `CodeBlock.tsx`, `AsciiDiagram.tsx`, and `TechnicalMatrix.tsx` with `.surface-terminal` dark obsidian styling.
- `ArticlePage.tsx`, `ArticleHero.tsx`, `ArticleToc.tsx`, `NotesListClient.tsx`, `NotesBackHandler.tsx`, `TagBadge.tsx`, `src/app/engineering-notes/page.tsx`, `src/app/engineering-notes/[slug]/page.tsx`, `src/lib/markdown.ts`: Upgrade `ArticleToc` (`xl:block`) with active section scroll-spy + smooth scroll click handlers; wire `<SharePage />` + `<ReadingProgressMenu containerSelector="#article-prose" />`; add `<ViewModeToggle storageKey="notes-view" defaultMode="list" />` and `.hover-dim-list` list/grid views to `NotesListClient`; wire `transitionTypes={["nav-forward"]}` / `["nav-back"]`; migrate outer prose/headers/tags to semantic tokens while preserving `surface-terminal` class on fenced `<pre><code>` blocks in `src/lib/markdown.ts` (keep existing `<h3>`/`<pre>`/`<code>`/sanitize structure intact so existing `credentials-and-storage.test.ts` assertions continue passing verbatim!).
- `CredentialsRegistry.tsx`, `CredentialRecordCard.tsx`, `CertificatePreview.tsx`, `src/app/credentials/page.tsx`, `src/app/credentials/[slug]/page.tsx`, `ResumePage.tsx`: Migrate hardcoded `bg-black` / `bg-[#0c0c0c]` / `text-white` containers and cards to semantic theme variables (`bg-background`, `bg-card`, `text-foreground`, `border-border`), add `transitionTypes={["nav-forward"]}` / `["nav-back"]`, and ensure `ResumePage` renders cleanly in both light and dark modes.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/components/layout/ReadingAndSubpages.test.tsx src/tests/integration/credentials-and-storage.test.ts && npm run typecheck`
Expected: PASS across both test files and `tsc --noEmit`.

- [ ] **Step 5: Commit**

```bash
git add -- src/components/layout/ReadingProgressMenu.tsx src/components/layout/SharePage.tsx src/features/engineering-notes/ src/features/case-studies/ src/features/credentials/ src/features/resume/ src/app/work/ src/app/engineering-notes/ src/app/credentials/ src/lib/markdown.ts src/components/layout/ReadingAndSubpages.test.tsx
git commit -m "feat: add ReadingProgressMenu, SharePage, interactive ArticleToc, and full sub-page dual-theme parity"
```

---

### Task 10: Full-Repo Formatting, Lint, Typecheck, Test Suite & Production Build Verification

**Files:**

- Modify (if needed by format/lint fixes): affected UI files from Tasks 1–9
- Test: entire repository test suite (`npm test`)

**Interfaces:**

- Consumes: project npm scripts (`format:check`, `lint`, `typecheck`, `test`, `build`)
- Produces: Verified green check across formatting, linting, TypeScript, Vitest suite, and Next.js production build.

- [ ] **Step 1: Run formatting check (and auto-format if needed)**

Run: `npm run format:check`
If prettier flags unformatted files, run `npm run format` and re-verify `npm run format:check` passes.

- [ ] **Step 2: Run full static analysis (`lint` and `typecheck`)**

Run: `npm run lint && npm run typecheck`
Fix any ESLint warnings/errors or strict TypeScript errors across any modified/created files until zero errors remain.

- [ ] **Step 3: Run complete Vitest suite**

Run: `npm test`
Expected: Every test file (both pre-existing tests and all newly added Tasks 1–9 test files) passes cleanly (`0` failures; no unexpected skips).

- [ ] **Step 4: Run production Next.js build**

Run: `npm run build`
Expected: Next.js production build compiles cleanly across all routes (`/`, `/credentials`, `/credentials/[slug]`, `/engineering-notes`, `/engineering-notes/[slug]`, `/work/[slug]`, `/resume`, `global-not-found`) with zero server/client boundary errors.

- [ ] **Step 5: Commit any final lint/format/build polish**

```bash
git status -s
git add -- src/
git commit -m "chore: verify formatting, lint, types, tests, and production build"
```

(Skip commit if working tree is already clean from Task 9.)
