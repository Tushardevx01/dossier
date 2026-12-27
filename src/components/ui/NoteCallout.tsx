"use client";

import { useEffect, useState, type JSX } from "react";

import { quentine } from "@/config/fonts";
import { cn } from "@/lib/utils";

interface NoteCalloutProps {
  text: string;
  arrowDirection?: "top-right" | "bottom-left";
  fadeOnScroll?: boolean;
  className?: string;
}

const SCROLL_FADE_DISTANCE_PX = 240;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Handwritten `quentine` margin annotation paired with a curved SVG arrow that
 * draws in smoothly and optionally fades over the first 240px of scroll.
 */
export function NoteCallout({
  text,
  arrowDirection = "top-right",
  fadeOnScroll = true,
  className,
}: NoteCalloutProps): JSX.Element {
  const [scrollOpacity, setScrollOpacity] = useState<number>(1);
  const [drawn, setDrawn] = useState<boolean>(false);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setDrawn(true);
      return undefined;
    }
    const raf = window.requestAnimationFrame(() => setDrawn(true));
    return () => window.cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (!fadeOnScroll || typeof window === "undefined") {
      setScrollOpacity(1);
      return undefined;
    }

    const updateOpacity = () => {
      const y = Math.max(0, window.scrollY || 0);
      const next = Math.max(0, Math.min(1, 1 - y / SCROLL_FADE_DISTANCE_PX));
      setScrollOpacity(next);
    };

    updateOpacity();
    window.addEventListener("scroll", updateOpacity, { passive: true });
    return () => window.removeEventListener("scroll", updateOpacity);
  }, [fadeOnScroll]);

  const isTopRight = arrowDirection === "top-right";

  return (
    <div
      style={fadeOnScroll ? { opacity: scrollOpacity } : undefined}
      className={cn(
        "note-callout-fade pointer-events-none select-none inline-flex items-center gap-1.5 text-foreground/75 transition-opacity duration-200 motion-reduce:transition-none",
        isTopRight ? "flex-row" : "flex-row-reverse",
        className,
      )}
    >
      <span
        className={cn(
          quentine.className,
          "text-base leading-none tracking-wide text-primary/90",
        )}
      >
        {text}
      </span>
      <svg
        viewBox="0 0 42 26"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={cn(
          "h-5 w-8 shrink-0 text-primary/75",
          !isTopRight && "rotate-180",
        )}
      >
        <path
          d="M3 21C14 20 26 15 36 5"
          strokeDasharray={60}
          strokeDashoffset={drawn ? 0 : 60}
          className="transition-[stroke-dashoffset] duration-700 ease-out motion-reduce:transition-none"
        />
        <path
          d="M29 5.5 36.5 4.5 35.5 12"
          strokeDasharray={24}
          strokeDashoffset={drawn ? 0 : 24}
          className="transition-[stroke-dashoffset] delay-200 duration-500 ease-out motion-reduce:transition-none"
        />
      </svg>
    </div>
  );
}
