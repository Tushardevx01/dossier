"use client";

import React, { useState, useEffect, useRef } from "react";
import { LuCopy, LuCheck, LuTerminal } from "react-icons/lu";
import { sanitizeHtml } from "@/lib/sanitize";

export interface AsciiDiagramProps {
  title?: string;
  badge?: string;
  caption?: string;
  ascii: string;
  rawHtml?: string;
  variant?: "default" | "breakout" | "compact";
  className?: string;
}

export const AsciiDiagram: React.FC<AsciiDiagramProps> = ({
  title = "SYSTEM ARCHITECTURE",
  badge,
  caption,
  ascii,
  rawHtml,
  variant = "default",
  className = "",
}) => {
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(ascii);
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  const containerClasses =
    variant === "breakout"
      ? "w-full max-w-[1200px]"
      : variant === "compact"
        ? "w-full max-w-[800px]"
        : "w-full";

  return (
    <div
      className={`surface-terminal rounded-lg border border-white/10 shadow-xl overflow-hidden font-mono ${containerClasses} ${className}`}
    >
      {/* Chrome Top Bar */}
      <div className="px-4 py-2.5 bg-black/40 border-b border-white/10 flex items-center justify-between gap-3 text-xs select-none">
        <div className="flex items-center gap-3 min-w-0">
          {/* Subtle status dots */}
          <div
            className="flex items-center gap-1.5 shrink-0"
            aria-hidden="true"
          >
            <span className="w-2 h-2 rounded-full bg-white/15" />
            <span className="w-2 h-2 rounded-full bg-white/15" />
            <span className="w-2 h-2 rounded-full bg-emerald-400/80 animate-pulse" />
          </div>

          <div className="flex items-center gap-2 pl-2 border-l border-white/15 text-slate-400 truncate">
            <LuTerminal className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="text-[11px] text-slate-100 font-semibold uppercase tracking-wider truncate">
              {title}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {badge && (
            <span className="hidden sm:inline-block text-[10px] text-emerald-300 bg-emerald-950/60 border border-emerald-700/60 px-2 py-0.5 rounded tracking-wider uppercase font-medium">
              {badge}
            </span>
          )}

          <button
            type="button"
            onClick={handleCopy}
            aria-label="Copy ASCII diagram to clipboard"
            data-cursor="button"
            data-sound="tap"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 text-[10px] sm:text-[11px] text-slate-200 hover:text-white transition-colors border border-white/15 focus-visible:ring-1 focus-visible:ring-emerald-400 focus-visible:outline-none cursor-pointer select-none"
          >
            {copied ? (
              <>
                <LuCheck className="w-3 h-3 text-emerald-400" />
                <span className="text-emerald-400 font-bold">COPIED</span>
              </>
            ) : (
              <>
                <LuCopy className="w-3 h-3 text-slate-400" />
                <span>COPY</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Diagram Canvas: white-space: pre is strictly enforced, horizontal scroll enabled */}
      <div className="p-4 sm:p-6 lg:p-7 overflow-x-auto bg-black/35 scrollbar-thin scrollbar-thumb-white/15 scrollbar-track-transparent">
        {rawHtml ? (
          <pre
            className="font-mono text-[11px] sm:text-[12px] md:text-[12.5px] lg:text-[13px] leading-[1.4] sm:leading-[1.45] whitespace-pre select-text text-[#e6ebf5] block min-w-fit"
            style={{
              fontFamily:
                'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
              letterSpacing: "0px",
            }}
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(rawHtml) }}
          />
        ) : (
          <pre
            className="font-mono text-[11px] sm:text-[12px] md:text-[12.5px] lg:text-[13px] leading-[1.4] sm:leading-[1.45] whitespace-pre select-text text-[#e6ebf5] block min-w-fit"
            style={{
              fontFamily:
                'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
              letterSpacing: "0px",
            }}
          >
            {ascii}
          </pre>
        )}
      </div>

      {/* Chrome Bottom Caption Bar */}
      <div className="px-4 py-2.5 border-t border-white/10 bg-black/40 text-[11px] text-slate-400 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <p className="font-sans text-[11px] sm:text-xs text-slate-300 max-w-2xl leading-normal">
          {caption ||
            "Authoritative system flow and architecture topology spec."}
        </p>
        <span className="text-slate-400 font-mono text-[10px] uppercase tracking-wider shrink-0 select-none">
          HORIZONTAL SCROLL ON MOBILE ↔
        </span>
      </div>
    </div>
  );
};
