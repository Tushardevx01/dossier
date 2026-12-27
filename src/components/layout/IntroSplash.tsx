"use client";

import { useEffect, useState, type JSX } from "react";

import { nasalization } from "@/config/fonts";
import { cn } from "@/lib/utils";

interface IntroSplashProps {
  durationMs?: number;
  triggerAtMs?: number;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function markIntroGo(): void {
  if (typeof document === "undefined") return;
  document.documentElement.classList.remove("intro-pending");
  document.documentElement.classList.add("intro-go");
}

/**
 * Non-blocking 720ms Spider-Verse reticle splash overlay. Adds `html.intro-go`
 * at `triggerAtMs` (420ms) to fire hero choreography while SSR HTML remains
 * immediately rendered beneath, and unmounts cleanly at `durationMs` (720ms).
 */
export function IntroSplash({
  durationMs = 720,
  triggerAtMs = 420,
}: IntroSplashProps): JSX.Element | null {
  const [visible, setVisible] = useState<boolean>(true);
  const [exiting, setExiting] = useState<boolean>(false);

  useEffect(() => {
    if (prefersReducedMotion()) {
      markIntroGo();
      setVisible(false);
      return undefined;
    }

    const safeTriggerMs = Math.max(0, triggerAtMs);
    const safeDurationMs = Math.max(safeTriggerMs, durationMs);

    const triggerTimer = window.setTimeout(() => {
      markIntroGo();
      setExiting(true);
    }, safeTriggerMs);

    const unmountTimer = window.setTimeout(() => {
      markIntroGo();
      setVisible(false);
    }, safeDurationMs);

    return () => {
      window.clearTimeout(triggerTimer);
      window.clearTimeout(unmountTimer);
    };
  }, [durationMs, triggerAtMs]);

  if (!visible) {
    return null;
  }

  return (
    <div
      role="status"
      aria-label="Entering portfolio"
      className={cn(
        "pointer-events-none fixed inset-0 z-[60] flex items-center justify-center bg-background/95 backdrop-blur-sm transition-all duration-300 ease-out motion-reduce:transition-none",
        exiting ? "scale-105 opacity-0" : "scale-100 opacity-100",
      )}
    >
      <div className="relative flex flex-col items-center gap-3">
        <svg
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="h-12 w-12 text-primary"
        >
          <circle cx="32" cy="32" r="24" className="opacity-30" />
          <circle cx="32" cy="32" r="14" className="opacity-55" />
          <path d="M32 4v10M32 50v10M4 32h10M50 32h10" />
          <path d="m14 14 7 7M43 43l7 7M50 14l-7 7M21 43l-7 7" />
          <path d="m32 24 3 8-3 8-3-8 3-8Z" className="fill-primary/25" />
        </svg>

        <div
          className={cn(
            nasalization.className,
            "flex items-center gap-2 text-2xl tracking-[0.2em] text-foreground sm:text-3xl",
          )}
        >
          <span>TusharDev</span>
          <span aria-hidden="true" className="text-primary">
            /
          </span>
          <span className="text-secondary">X01</span>
        </div>
      </div>
    </div>
  );
}
