import "@testing-library/jest-dom/vitest";
import { render, screen, act, fireEvent } from "@testing-library/react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("next/font/local", () => ({
  default: () => ({
    className: "mock-font",
    variable: "--mock-font",
  }),
}));

import { SvgFilters } from "./SvgFilters";
import { IntroSplash } from "./IntroSplash";
import { NoteCallout } from "@/components/ui/NoteCallout";
import { AnimatedGlyph, type GlyphName } from "@/components/ui/AnimatedGlyph";
import { GooeyTooltip } from "@/components/ui/GooeyTooltip";

const ALL_GLYPHS: GlyphName[] = [
  "home",
  "work",
  "credentials",
  "notes",
  "search",
  "arrow",
  "arrow-up-right",
  "copy",
  "check",
  "share",
  "spider",
  "x",
  "linkedin",
  "github",
  "instagram",
];

describe("SvgFilters, IntroSplash, NoteCallout, AnimatedGlyph & GooeyTooltip", () => {
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => {
    document.documentElement.classList.remove("intro-go", "intro-pending");
    Object.defineProperty(window, "scrollY", {
      configurable: true,
      writable: true,
      value: 0,
    });
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: originalMatchMedia,
    });
  });

  it("registers all required SVG filter IDs without external URLs", () => {
    const { container } = render(<SvgFilters />);
    expect(container.querySelector("#social-gooey")).toBeInTheDocument();
    expect(container.querySelector("#tip-goo")).toBeInTheDocument();
    expect(container.querySelector("#icon-grain")).toBeInTheDocument();
    const lensFilter = container.querySelector("#site-cursor-lens");
    expect(lensFilter).toBeInTheDocument();

    const feImage = lensFilter?.querySelector("feImage");
    expect(feImage).toBeInTheDocument();
    const href = feImage?.getAttribute("href") ?? "";
    expect(href.startsWith("data:image/svg+xml")).toBe(true);
    expect(href).not.toMatch(/https?:\/\//i);
  });

  it("marks html.intro-go at triggerAtMs and unmounts non-blockingly at durationMs", () => {
    const { container } = render(<IntroSplash />);
    expect(screen.getByText(/TusharDev/i)).toBeInTheDocument();
    expect(container.firstChild).toHaveClass("pointer-events-none");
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

  it("skips straight to html.intro-go when prefers-reduced-motion matches and guards missing matchMedia", () => {
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query.includes("prefers-reduced-motion"),
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    });

    const { container } = render(<IntroSplash />);
    expect(document.documentElement.classList.contains("intro-go")).toBe(true);
    expect(container.firstChild).toBeNull();

    document.documentElement.classList.remove("intro-go");
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: undefined,
    });

    expect(() => render(<IntroSplash />)).not.toThrow();
  });

  it("clears IntroSplash timers on unmount", () => {
    const clearTimeoutSpy = vi.spyOn(window, "clearTimeout");
    const { unmount } = render(<IntroSplash />);
    unmount();
    expect(clearTimeoutSpy).toHaveBeenCalled();
  });

  it("renders handwritten quentine callout copy with curved SVG arrow and scroll fade", () => {
    const removeSpy = vi.spyOn(window, "removeEventListener");
    const { container, unmount } = render(
      <NoteCallout text="psst. try the paper side" />,
    );
    expect(screen.getByText("psst. try the paper side")).toBeInTheDocument();
    expect(container.querySelector("svg path")).toBeInTheDocument();

    const root = container.firstChild as HTMLElement;
    expect(root.style.opacity).toBe("1");

    act(() => {
      Object.defineProperty(window, "scrollY", {
        configurable: true,
        writable: true,
        value: 120,
      });
      fireEvent.scroll(window);
    });
    expect(Number(root.style.opacity)).toBeCloseTo(0.5, 2);

    act(() => {
      Object.defineProperty(window, "scrollY", {
        configurable: true,
        writable: true,
        value: 300,
      });
      fireEvent.scroll(window);
    });
    expect(root.style.opacity).toBe("0");

    unmount();
    expect(removeSpy.mock.calls.map(([e]) => e)).toContain("scroll");
  });

  it("supports bottom-left arrowDirection and missing matchMedia in NoteCallout", () => {
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: undefined,
    });

    const { container } = render(
      <NoteCallout
        text="friendly neighborhood systems engineer"
        arrowDirection="bottom-left"
        fadeOnScroll={false}
      />,
    );
    expect(
      screen.getByText("friendly neighborhood systems engineer"),
    ).toBeInTheDocument();
    expect(container.querySelector("svg path")).toBeInTheDocument();
  });

  it("renders all 15 AnimatedGlyph variants with .glyph class and optional grain", () => {
    for (const name of ALL_GLYPHS) {
      const { container, unmount } = render(
        <AnimatedGlyph name={name} className="h-5 w-5" grain />,
      );
      const svg = container.querySelector("svg");
      expect(svg).toBeInTheDocument();
      expect(svg).toHaveClass("glyph");
      expect(svg).toHaveAttribute("filter", "url(#icon-grain)");
      unmount();
    }
  });

  it("renders GooeyTooltip with #tip-goo filter container and accessible tooltip role", () => {
    const { container, rerender } = render(
      <GooeyTooltip label="Copy email" side="bottom">
        <button type="button">Email</button>
      </GooeyTooltip>,
    );
    expect(screen.getByRole("button", { name: "Email" })).toBeInTheDocument();
    const tooltip = screen.getByRole("tooltip");
    expect(tooltip).toHaveTextContent("Copy email");
    expect(tooltip.className).toContain("top-full");

    const gooLayer = container.querySelector('[style*="tip-goo"]');
    expect(gooLayer).toBeInTheDocument();
    expect(gooLayer?.getAttribute("style")).toContain("#tip-goo");

    rerender(
      <GooeyTooltip label="GitHub" side="top">
        <button type="button">GitHub</button>
      </GooeyTooltip>,
    );
    expect(screen.getByRole("tooltip").className).toContain("bottom-full");
  });
});
