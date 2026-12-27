import "@testing-library/jest-dom/vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { THEME_STORAGE_KEY, applyTheme } from "@/lib/theme";
import { ThemeToggle } from "./ThemeToggle";

describe("ThemeToggle", () => {
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.add("dark");
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: originalMatchMedia,
    });
  });

  it("toggles between Spider-Verse Noir (dark) and Daily Bugle Paper (light)", () => {
    render(<ThemeToggle />);
    const btn = screen.getByRole("button", { name: /switch to light theme/i });
    expect(btn).toHaveAttribute("aria-pressed", "false");
    expect(btn).toHaveAttribute("data-cursor", "button");
    expect(btn).toHaveAttribute("data-sound", "toggleOn");

    fireEvent.click(btn);
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");

    const lightBtn = screen.getByRole("button", {
      name: /switch to dark theme/i,
    });
    expect(lightBtn).toHaveAttribute("aria-pressed", "true");
    expect(lightBtn).toHaveAttribute("data-sound", "toggleOff");

    fireEvent.click(lightBtn);
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
  });

  it("hydrates from stored light preference and syncs with external theme changes", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "light");
    render(<ThemeToggle />);

    expect(
      screen.getByRole("button", { name: /switch to dark theme/i }),
    ).toHaveAttribute("aria-pressed", "true");

    act(() => {
      applyTheme("dark");
    });

    expect(
      screen.getByRole("button", { name: /switch to light theme/i }),
    ).toHaveAttribute("aria-pressed", "false");
  });

  it("guards missing window.matchMedia in jsdom cleanly", () => {
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: undefined,
    });

    expect(() =>
      render(<ThemeToggle className="custom-toggle" />),
    ).not.toThrow();
    const btn = screen.getByRole("button", { name: /switch to light theme/i });
    expect(btn.className).toContain("custom-toggle");
    fireEvent.click(btn);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
  });

  it("removes window listeners on unmount", () => {
    const removeSpy = vi.spyOn(window, "removeEventListener");
    const { unmount } = render(<ThemeToggle />);
    unmount();

    const removedEvents = removeSpy.mock.calls.map(([eventName]) => eventName);
    expect(removedEvents).toContain("theme-change");
    expect(removedEvents).toContain("storage");
  });
});
