"use client";

import { useEffect, useRef } from "react";

import {
  type SoundCue,
  VALID_SOUND_CUES,
  playSound,
} from "@/lib/audio/soundEngine";

interface UiSoundsProps {
  onCue?: (cue: SoundCue) => void;
}

const CLICK_TRIGGER_SELECTOR = "a, button, [role='button'], [data-sound]";
const RISE_SELECTOR = ".rise:not(.is-in)";
const MAX_CUES_PER_BATCH = 3;
const STAGGER_MS = 45;

function resolveCue(raw: string | null): SoundCue {
  if (raw && VALID_SOUND_CUES.has(raw)) {
    return raw as SoundCue;
  }
  return "tap";
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Global non-visual coordinator that delegates tactile click cues (skipping
 * `[data-nosound]` subtrees) and wires `.rise` scroll-reveal elements to `.is-in`.
 */
export function UiSounds({ onCue }: UiSoundsProps): null {
  const cueRef = useRef<(cue: SoundCue) => void>(onCue ?? playSound);
  cueRef.current = onCue ?? playSound;

  const hasPlayedRevealRef = useRef(false);
  const hasUserGestureRef = useRef(false);

  useEffect(() => {
    const markUserGesture = () => {
      hasUserGestureRef.current = true;
    };

    const handleClick = (event: MouseEvent) => {
      hasUserGestureRef.current = true;
      const target = event.target;
      if (!target || typeof (target as Element).closest !== "function") {
        return;
      }

      const element = target as Element;
      if (element.closest("[data-nosound]")) {
        return;
      }

      const trigger = element.closest(CLICK_TRIGGER_SELECTOR);
      if (!trigger) {
        return;
      }

      const cue = resolveCue(trigger.getAttribute("data-sound"));
      cueRef.current(cue);
    };

    document.addEventListener("pointerdown", markUserGesture, { passive: true });
    document.addEventListener("keydown", markUserGesture, { passive: true });
    document.addEventListener("click", handleClick);

    const pendingTimers = new Set<ReturnType<typeof setTimeout>>();
    const revealedSet = new WeakSet<Element>();
    const reducedMotion = prefersReducedMotion();

    const markAllVisible = () => {
      document.querySelectorAll(RISE_SELECTOR).forEach((el) => {
        el.classList.add("is-in");
      });
    };

    if (reducedMotion || typeof IntersectionObserver !== "function") {
      markAllVisible();
      return () => {
        document.removeEventListener("pointerdown", markUserGesture);
        document.removeEventListener("keydown", markUserGesture);
        document.removeEventListener("click", handleClick);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        let batchCueIndex = 0;

        for (const entry of entries) {
          if (!entry.isIntersecting) {
            continue;
          }

          const el = entry.target;
          el.classList.add("is-in");
          observer.unobserve(el);

          if (revealedSet.has(el)) {
            continue;
          }
          revealedSet.add(el);

          if (
            !hasUserGestureRef.current ||
            batchCueIndex >= MAX_CUES_PER_BATCH
          ) {
            continue;
          }

          const cue: SoundCue = hasPlayedRevealRef.current ? "tick" : "open";
          hasPlayedRevealRef.current = true;

          if (batchCueIndex === 0) {
            cueRef.current(cue);
          } else {
            const delay = batchCueIndex * STAGGER_MS;
            const timer = setTimeout(() => {
              pendingTimers.delete(timer);
              cueRef.current("tick");
            }, delay);
            pendingTimers.add(timer);
          }

          batchCueIndex++;
        }
      },
      { threshold: 0.08 },
    );

    const observeRiseElements = () => {
      document.querySelectorAll(RISE_SELECTOR).forEach((el) => {
        if (!revealedSet.has(el)) {
          observer.observe(el);
        }
      });
    };

    observeRiseElements();

    let mutationObserver: MutationObserver | null = null;
    if (typeof MutationObserver === "function" && document.body) {
      mutationObserver = new MutationObserver(() => {
        observeRiseElements();
      });
      mutationObserver.observe(document.body, {
        childList: true,
        subtree: true,
      });
    }

    return () => {
      document.removeEventListener("pointerdown", markUserGesture);
      document.removeEventListener("keydown", markUserGesture);
      document.removeEventListener("click", handleClick);
      observer.disconnect();
      mutationObserver?.disconnect();
      pendingTimers.forEach((timer) => clearTimeout(timer));
      pendingTimers.clear();
    };
  }, []);

  return null;
}
