"use client";

import { useEffect, useRef, useState, type JSX } from "react";

import { AnimatedGlyph } from "@/components/ui/AnimatedGlyph";
import { cn } from "@/lib/utils";

interface SharePageProps {
  title: string;
  url?: string;
  className?: string;
}

/**
 * Accessible Share button invoking `navigator.share` when supported (ignoring
 * user cancellation `AbortError`) and falling back to `navigator.clipboard.writeText`
 * with `"Copied link"` feedback.
 */
export function SharePage({
  title,
  url,
  className,
}: SharePageProps): JSX.Element {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleShare = async () => {
    const resolvedUrl =
      url ?? (typeof window !== "undefined" ? window.location.href : "");

    if (
      typeof navigator !== "undefined" &&
      typeof navigator.share === "function"
    ) {
      try {
        await navigator.share({ title, url: resolvedUrl });
        return;
      } catch (error) {
        if (
          error &&
          typeof error === "object" &&
          "name" in error &&
          (error as { name?: string }).name === "AbortError"
        ) {
          return;
        }
      }
    }

    if (
      typeof navigator !== "undefined" &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === "function"
    ) {
      try {
        await navigator.clipboard.writeText(resolvedUrl);
        setCopied(true);
        if (timerRef.current !== null) {
          clearTimeout(timerRef.current);
        }
        timerRef.current = setTimeout(() => {
          setCopied(false);
          timerRef.current = null;
        }, 2000);
      } catch {
        // Ignore restricted clipboard failures cleanly.
      }
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      aria-label="Share page"
      data-cursor="button"
      data-sound="tap"
      className={cn(
        "group inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-card/75 px-3 py-1.5 font-mono text-xs uppercase tracking-wider text-muted-foreground shadow-sm backdrop-blur-md transition-colors duration-200 hover:border-primary/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
        copied &&
          "border-emerald-600/45 text-emerald-800 dark:border-emerald-500/45 dark:text-emerald-300",
        className,
      )}
    >
      <AnimatedGlyph
        name={copied ? "check" : "share"}
        className={cn(
          "h-3.5 w-3.5",
          copied ? "text-emerald-700 dark:text-emerald-400" : "text-current",
        )}
      />
      <span aria-live="polite">{copied ? "Copied link" : "Share"}</span>
    </button>
  );
}
