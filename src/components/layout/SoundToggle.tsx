"use client";

import { useEffect, useState } from "react";

import {
  SOUND_CHANGE_EVENT,
  SOUND_STORAGE_KEY,
  isSoundEnabled,
  playSound,
  setSoundEnabled,
} from "@/lib/audio/soundEngine";
import { cn } from "@/lib/utils";

interface SoundToggleProps {
  className?: string;
}

/**
 * Accessible Web Audio SFX mute/unmute button synced across tabs and events.
 * Uses `data-nosound="true"` so `UiSounds` skips delegated click cues and lets
 * the toggle play `"toggleOff"` just before muting or `"toggleOn"` on enable.
 */
export function SoundToggle({ className }: SoundToggleProps) {
  const [enabled, setEnabled] = useState<boolean>(true);

  useEffect(() => {
    setEnabled(isSoundEnabled());

    const handleSoundChange = (event: Event) => {
      const detail = (event as CustomEvent<{ enabled?: boolean }>).detail;
      if (typeof detail?.enabled === "boolean") {
        setEnabled(detail.enabled);
      } else {
        setEnabled(isSoundEnabled());
      }
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === SOUND_STORAGE_KEY) {
        setEnabled(isSoundEnabled());
      }
    };

    window.addEventListener(SOUND_CHANGE_EVENT, handleSoundChange);
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener(SOUND_CHANGE_EVENT, handleSoundChange);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const handleToggle = () => {
    if (enabled) {
      playSound("toggleOff");
      setSoundEnabled(false);
      setEnabled(false);
    } else {
      setSoundEnabled(true);
      setEnabled(true);
      playSound("toggleOn");
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={enabled ? "Mute sound effects" : "Unmute sound effects"}
      aria-pressed={enabled}
      title={enabled ? "Mute UI sound effects" : "Unmute UI sound effects"}
      data-nosound="true"
      data-cursor="button"
      className={cn(
        "relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-border/80 bg-card/85 text-foreground shadow-sm backdrop-blur-md transition-colors duration-200 hover:border-primary/60 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
        className,
      )}
    >
      <span className="relative h-4 w-4" aria-hidden="true">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4"
        >
          <path d="M11 5 6 9H3v6h3l5 4V5Z" />
          <path
            d="M15.5 8.5a5 5 0 0 1 0 7"
            className={cn(
              "transition-all duration-200 motion-reduce:transition-none",
              enabled ? "scale-100 opacity-100" : "scale-75 opacity-0",
            )}
          />
          <path
            d="M18.3 5.8a9 9 0 0 1 0 12.4"
            className={cn(
              "transition-all duration-200 motion-reduce:transition-none",
              enabled ? "scale-100 opacity-100" : "scale-75 opacity-0",
            )}
          />
          <path
            d="m16 9 5 6M21 9l-5 6"
            className={cn(
              "transition-all duration-200 motion-reduce:transition-none",
              enabled ? "scale-75 opacity-0" : "scale-100 opacity-100",
            )}
          />
        </svg>
      </span>
    </button>
  );
}
