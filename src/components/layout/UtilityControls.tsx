"use client";

import { useEffect, useState, type JSX } from "react";

import { AgentPlainTextModal } from "@/components/layout/AgentPlainTextModal";
import { SoundToggle } from "@/components/layout/SoundToggle";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { AnimatedGlyph } from "@/components/ui/AnimatedGlyph";
import { NoteCallout } from "@/components/ui/NoteCallout";
import {
  THEME_CHANGE_EVENT,
  THEME_STORAGE_KEY,
  type ThemeMode,
  readStoredTheme,
} from "@/lib/theme";

/**
 * Fixed top-right utility pill bar hosting the Plain-Text Agent profile modal
 * trigger, Web Audio SoundToggle, Dual ThemeToggle, and theme-aware NoteCallout.
 */
export function UtilityControls(): JSX.Element {
  const [agentOpen, setAgentOpen] = useState(false);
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

  const calloutCopy =
    theme === "light" ? "back to symbiote mode?" : "psst. try the paper side";

  return (
    <>
      <div className="fixed top-4 right-4 z-50 flex flex-col items-end gap-2">
        <div className="flex items-center gap-1.5 rounded-full border border-border/80 bg-card/85 p-1 shadow-lg backdrop-blur-xl">
          <button
            type="button"
            onClick={() => setAgentOpen(true)}
            aria-label="Open plain-text agent profile"
            aria-haspopup="dialog"
            aria-expanded={agentOpen}
            title="Plain-Text Agent Profile (/agent.md)"
            data-cursor="button"
            data-sound="open"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border/80 bg-card/85 text-foreground shadow-sm backdrop-blur-md transition-colors duration-200 hover:border-primary/60 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
          >
            <AnimatedGlyph name="notes" className="h-4 w-4" />
          </button>

          <SoundToggle />
          <ThemeToggle />
        </div>

        <NoteCallout
          text={calloutCopy}
          arrowDirection="top-right"
          fadeOnScroll
          className="mr-2 hidden sm:inline-flex"
        />
      </div>

      <AgentPlainTextModal
        open={agentOpen}
        onClose={() => setAgentOpen(false)}
      />
    </>
  );
}
