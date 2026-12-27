"use client";

import { useEffect, useState } from "react";

import {
  THEME_CHANGE_EVENT,
  THEME_STORAGE_KEY,
  type ThemeMode,
  applyTheme,
  readStoredTheme,
} from "@/lib/theme";
import { cn } from "@/lib/utils";
import { runWithViewTransition } from "@/lib/viewTransition";

interface ThemeToggleProps {
  className?: string;
}

/**
 * Accessible dual-theme switcher between Spider-Verse Noir (dark) and Daily
 * Bugle Comic Paper (light), animated via View Transitions when supported.
 */
export function ThemeToggle({ className }: ThemeToggleProps) {
  const [theme, setTheme] = useState<ThemeMode>("dark");

  useEffect(() => {
    setTheme(readStoredTheme());

    const handleThemeChange = (event: Event) => {
      const detail = (event as CustomEvent<{ theme?: ThemeMode }>).detail;
      if (detail?.theme === "light" || detail?.theme === "dark") {
        setTheme(detail.theme);
      } else {
        setTheme(readStoredTheme());
      }
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === THEME_STORAGE_KEY) {
        setTheme(readStoredTheme());
      }
    };

    window.addEventListener(THEME_CHANGE_EVENT, handleThemeChange);
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener(THEME_CHANGE_EVENT, handleThemeChange);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const isLight = theme === "light";

  const handleToggle = () => {
    const next: ThemeMode = isLight ? "dark" : "light";
    runWithViewTransition(() => {
      applyTheme(next);
      setTheme(next);
    }, ["theme"]);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isLight ? "Switch to dark theme" : "Switch to light theme"}
      aria-pressed={isLight}
      title={
        isLight
          ? "Switch to Spider-Verse Noir (Dark)"
          : "Switch to Daily Bugle Paper (Light)"
      }
      data-sound={isLight ? "toggleOff" : "toggleOn"}
      data-cursor="button"
      className={cn(
        "relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-border/80 bg-card/85 text-foreground shadow-sm backdrop-blur-md transition-colors duration-200 hover:border-primary/60 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
        className,
      )}
    >
      <span className="relative h-4 w-4" aria-hidden="true">
        {/* Daily Bugle Comic Sun icon */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cn(
            "absolute inset-0 h-4 w-4 transition-all duration-300 motion-reduce:transition-none",
            isLight
              ? "rotate-0 scale-100 opacity-100"
              : "-rotate-90 scale-50 opacity-0",
          )}
        >
          <circle cx="12" cy="12" r="4.25" />
          <path d="M12 2.5v2.2M12 19.3v2.2M4.93 4.93l1.56 1.56M17.51 17.51l1.56 1.56M2.5 12h2.2M19.3 12h2.2M4.93 19.07l1.56-1.56M17.51 6.49l1.56-1.56" />
        </svg>

        {/* Spider-Verse Noir Moon + web-facet glint icon */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cn(
            "absolute inset-0 h-4 w-4 transition-all duration-300 motion-reduce:transition-none",
            isLight
              ? "rotate-90 scale-50 opacity-0"
              : "rotate-0 scale-100 opacity-100",
          )}
        >
          <path d="M20.2 14.3A8.2 8.2 0 0 1 9.7 3.8a8.5 8.5 0 1 0 10.5 10.5Z" />
          <path d="m16.5 5.5 1 2 2 1-2 1-1 2-1-2-2-1 2-1Z" />
        </svg>
      </span>
    </button>
  );
}
