import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  THEME_BOOT_SCRIPT,
  THEME_CHANGE_EVENT,
  THEME_STORAGE_KEY,
  applyTheme,
  readStoredTheme,
} from "@/lib/theme";
import { runWithViewTransition } from "@/lib/viewTransition";

function parseHslToken(block: string, varName: string): [number, number, number] {
  const match = block.match(
    new RegExp(`${varName}\\s*:\\s*(\\d+(?:\\.\\d+)?)\\s+(\\d+(?:\\.\\d+)?)%\\s+(\\d+(?:\\.\\d+)?)%`),
  );
  if (!match) {
    throw new Error(`Missing HSL token ${varName}`);
  }
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

function hslToRelativeLuminance([h, s, l]: [number, number, number]): number {
  const sat = s / 100;
  const light = l / 100;
  const a = sat * Math.min(light, 1 - light);
  const channel = (n: number) => {
    const k = (n + h / 30) % 12;
    const c = light - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(0) + 0.7152 * channel(8) + 0.0722 * channel(4);
}

function wcagContrast(
  hslA: [number, number, number],
  hslB: [number, number, number],
): number {
  const lumA = hslToRelativeLuminance(hslA);
  const lumB = hslToRelativeLuminance(hslB);
  return (Math.max(lumA, lumB) + 0.05) / (Math.min(lumA, lumB) + 0.05);
}

describe("theme utilities", () => {
  const originalStartViewTransition = document.startViewTransition;
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark");
    document.documentElement.style.colorScheme = "";
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(document, "startViewTransition", {
      configurable: true,
      writable: true,
      value: originalStartViewTransition,
    });
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: originalMatchMedia,
    });
  });

  it("defaults to dark when storage is empty or contains invalid values", () => {
    expect(readStoredTheme()).toBe("dark");
    localStorage.setItem(THEME_STORAGE_KEY, "sepia");
    expect(readStoredTheme()).toBe("dark");
    localStorage.setItem(THEME_STORAGE_KEY, "");
    expect(readStoredTheme()).toBe("dark");
  });

  it("reads light when light is persisted", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "light");
    expect(readStoredTheme()).toBe("light");
  });

  it("handles restricted localStorage SecurityError gracefully on read and write", () => {
    const getSpy = vi
      .spyOn(Storage.prototype, "getItem")
      .mockImplementation(() => {
        throw new DOMException("blocked", "SecurityError");
      });
    const setSpy = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new DOMException("blocked", "SecurityError");
      });

    expect(readStoredTheme()).toBe("dark");
    expect(() => applyTheme("light")).not.toThrow();
    expect(document.documentElement.classList.contains("dark")).toBe(false);

    getSpy.mockRestore();
    setSpy.mockRestore();
  });

  it("applies, persists, and broadcasts light and dark classes on documentElement", () => {
    const listener = vi.fn();
    window.addEventListener(THEME_CHANGE_EVENT, listener);

    applyTheme("light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
    expect(listener).toHaveBeenCalledTimes(1);
    expect((listener.mock.calls[0]?.[0] as CustomEvent).detail).toEqual({
      theme: "light",
    });

    applyTheme("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(listener).toHaveBeenCalledTimes(2);
    expect((listener.mock.calls[1]?.[0] as CustomEvent).detail).toEqual({
      theme: "dark",
    });

    window.removeEventListener(THEME_CHANGE_EVENT, listener);
  });

  it("contains safe boot script defaulting html.dark before first paint", () => {
    expect(THEME_BOOT_SCRIPT).toContain("localStorage.getItem");
    expect(THEME_BOOT_SCRIPT).toContain("dark");

    // Empty storage -> dark
    new Function(THEME_BOOT_SCRIPT)();
    expect(document.documentElement.classList.contains("dark")).toBe(true);

    // Light storage -> removes dark
    localStorage.setItem(THEME_STORAGE_KEY, "light");
    new Function(THEME_BOOT_SCRIPT)();
    expect(document.documentElement.classList.contains("dark")).toBe(false);

    // SecurityError -> falls back cleanly to dark
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("blocked", "SecurityError");
    });
    expect(() => new Function(THEME_BOOT_SCRIPT)()).not.toThrow();
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });
});

describe("runWithViewTransition", () => {
  const originalStartViewTransition = document.startViewTransition;
  const originalMatchMedia = window.matchMedia;

  afterEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(document, "startViewTransition", {
      configurable: true,
      writable: true,
      value: originalStartViewTransition,
    });
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: originalMatchMedia,
    });
  });

  it("falls back cleanly when document.startViewTransition is unavailable", () => {
    Object.defineProperty(document, "startViewTransition", {
      configurable: true,
      writable: true,
      value: undefined,
    });
    const update = vi.fn();
    runWithViewTransition(update, ["theme"]);
    expect(update).toHaveBeenCalledTimes(1);
  });

  it("passes { update, types } to document.startViewTransition when supported", () => {
    const startViewTransition = vi.fn((options) => {
      if (typeof options === "function") {
        options();
      } else {
        options?.update?.();
      }
      return {
        finished: Promise.resolve(),
        ready: Promise.resolve(),
        updateCallbackDone: Promise.resolve(),
        types: new Set(),
        skipTransition: vi.fn(),
      } as unknown as ViewTransition;
    });
    Object.defineProperty(document, "startViewTransition", {
      configurable: true,
      writable: true,
      value: startViewTransition,
    });

    const update = vi.fn();
    runWithViewTransition(update, ["theme"]);

    expect(startViewTransition).toHaveBeenCalledTimes(1);
    expect(startViewTransition).toHaveBeenCalledWith({
      update: expect.any(Function),
      types: ["theme"],
    });
    expect(update).toHaveBeenCalledTimes(1);
  });

  it("falls back to callback-only startViewTransition when options object throws TypeError", () => {
    const startViewTransition = vi.fn((arg) => {
      if (typeof arg !== "function") {
        throw new TypeError("parameter 1 is not of type Function");
      }
      arg();
      return {
        finished: Promise.resolve(),
      } as unknown as ViewTransition;
    });
    Object.defineProperty(document, "startViewTransition", {
      configurable: true,
      writable: true,
      value: startViewTransition,
    });

    const update = vi.fn();
    runWithViewTransition(update, ["theme"]);

    expect(startViewTransition).toHaveBeenCalledTimes(2);
    expect(typeof startViewTransition.mock.calls[1]?.[0]).toBe("function");
    expect(update).toHaveBeenCalledTimes(1);
  });

  it("skips startViewTransition when prefers-reduced-motion matches", () => {
    const startViewTransition = vi.fn();
    Object.defineProperty(document, "startViewTransition", {
      configurable: true,
      writable: true,
      value: startViewTransition,
    });
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query.includes("prefers-reduced-motion"),
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });

    const update = vi.fn();
    runWithViewTransition(update, ["theme"]);

    expect(startViewTransition).not.toHaveBeenCalled();
    expect(update).toHaveBeenCalledTimes(1);
  });
});

describe("WCAG AA CSS contrast contracts", () => {
  it("achieves >= 4.5:1 contrast for resting and hover primary CTA tokens in both :root and .dark and keeps .section-label opaque", () => {
    const css = fs.readFileSync(
      path.resolve(process.cwd(), "src/app/globals.css"),
      "utf8",
    );

    const rootBlock = css.match(/:root\s*\{([\s\S]*?)\n\s*\}/)?.[1] ?? "";
    const darkBlock = css.match(/\.dark\s*\{([\s\S]*?)\n\s*\}/)?.[1] ?? "";
    expect(rootBlock.length).toBeGreaterThan(0);
    expect(darkBlock.length).toBeGreaterThan(0);

    for (const [label, block] of [
      [":root", rootBlock],
      [".dark", darkBlock],
    ] as const) {
      const primary = parseHslToken(block, "--primary");
      const hoverPrimary = parseHslToken(block, "--hover-primary");
      const primaryFg = parseHslToken(block, "--primary-foreground");

      expect(
        wcagContrast(primary, primaryFg),
        `${label} resting --primary vs --primary-foreground`,
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        wcagContrast(hoverPrimary, primaryFg),
        `${label} --hover-primary vs --primary-foreground`,
      ).toBeGreaterThanOrEqual(4.5);
    }

    const sectionLabelBlock =
      css.match(/\.section-label\s*\{([\s\S]*?)\}/)?.[1] ?? "";
    expect(sectionLabelBlock).toContain("color: hsl(var(--primary));");
    expect(sectionLabelBlock).not.toContain("/ 0.75");
  });
});
