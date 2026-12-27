"use client";

import { useEffect, useId, useRef, useState, type JSX } from "react";
import Link from "next/link";

import { SoundToggle } from "@/components/layout/SoundToggle";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { AnimatedGlyph } from "@/components/ui/AnimatedGlyph";
import { levelClasses } from "@/features/portfolio/data/system";
import { useSystemStatus } from "@/features/portfolio/hooks/useSystemStatus";
import { cn } from "@/lib/utils";

/**
 * Floating bottom-right Spidey-Sense status pill driven by `useSystemStatus()`
 * simulated cluster telemetry. Coordinates with `ReadingProgressMenu` on
 * narrow viewports via `.spidey-status-pill` + `body:has(.reading-menu)`.
 */
export function SpideyStatusPill(): JSX.Element {
  const [open, setOpen] = useState(false);
  const { telemetry, logs } = useSystemStatus();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [open]);

  const latestLog = logs[logs.length - 1];

  return (
    <div
      ref={containerRef}
      className="spidey-status-pill fixed bottom-4 right-4 z-40 flex flex-col items-end"
    >
      {open && (
        <div
          id={panelId}
          role="region"
          aria-label="Live cluster telemetry"
          className="absolute right-0 bottom-full mb-2.5 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-white/15 bg-[hsl(var(--surface-terminal))] p-4 text-[hsl(var(--surface-terminal-foreground))] shadow-2xl backdrop-blur-xl"
        >
          <div className="mb-3 flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]"
              />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-white">
                Spidey-Sense
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <SoundToggle className="h-7 w-7 border-white/15 bg-white/5 text-white hover:border-primary/60" />
              <ThemeToggle className="h-7 w-7 border-white/15 bg-white/5 text-white hover:border-primary/60" />
            </div>
          </div>

          <div className="mb-3 grid grid-cols-2 gap-2 font-mono text-xs">
            <div className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-2">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">
                Uptime
              </div>
              <div className="mt-0.5 font-semibold text-emerald-300">
                {telemetry.uptime.toFixed(2)}%
              </div>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-2">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">
                Throughput
              </div>
              <div className="mt-0.5 font-semibold text-sky-300">
                {telemetry.rps} rps
              </div>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-2">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">
                P95 Latency
              </div>
              <div className="mt-0.5 font-semibold text-white">
                {telemetry.latency} ms
              </div>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-2">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">
                Error Rate
              </div>
              <div className="mt-0.5 font-semibold text-amber-300">
                {telemetry.errorRate}%
              </div>
            </div>
          </div>

          {latestLog && (
            <div className="mb-3 rounded-lg border border-white/10 bg-black/40 p-2.5 font-mono text-[11px]">
              <div className="mb-1 flex items-center justify-between gap-2">
                <span
                  className={cn(
                    "rounded border px-1.5 py-0.5 text-[10px] font-semibold",
                    levelClasses[latestLog.level],
                  )}
                >
                  {latestLog.level}
                </span>
                <span className="text-[10px] text-slate-400">
                  {latestLog.time}
                </span>
              </div>
              <p className="line-clamp-2 text-slate-300">{latestLog.msg}</p>
            </div>
          )}

          <Link
            href="/#devops"
            transitionTypes={["nav-back"]}
            onClick={() => setOpen(false)}
            data-cursor="link"
            data-sound="tap"
            className="group flex w-full items-center justify-between rounded-xl border border-primary/40 bg-primary/15 px-3 py-2 font-mono text-xs font-medium text-white transition-colors hover:border-primary/70 hover:bg-primary/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span>Open DevOps Telemetry</span>
            <AnimatedGlyph
              name="arrow-up-right"
              className="h-3.5 w-3.5 text-primary"
            />
          </Link>
        </div>
      )}

      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Spidey-Sense system status"
        aria-expanded={open}
        aria-controls={panelId}
        data-cursor="button"
        data-sound={open ? "close" : "open"}
        className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-[hsl(var(--surface-terminal))] px-3.5 py-2 font-mono text-xs text-[hsl(var(--surface-terminal-foreground))] shadow-lg backdrop-blur-xl transition-colors duration-200 hover:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
      >
        <span className="relative flex h-2 w-2" aria-hidden="true">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:animate-none" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
        </span>
        <span className="font-medium tracking-wide">Spidey-Sense</span>
        <span className="hidden border-l border-white/15 pl-2 text-[11px] text-slate-300 sm:inline">
          {telemetry.latency}ms
        </span>
      </button>
    </div>
  );
}
