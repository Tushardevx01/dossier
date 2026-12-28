"use client";

import React, { useState, useEffect, useRef } from "react";
import { LuCopy, LuCheck, LuCode } from "react-icons/lu";

export interface CodeBlockProps {
  code: string;
  language?: string;
  filename?: string;
  className?: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  code,
  language = "go",
  filename,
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
      await navigator.clipboard.writeText(code);
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  return (
    <div
      className={`surface-terminal rounded-lg border border-white/10 shadow-lg overflow-hidden font-mono text-xs ${className}`}
    >
      <div className="px-4 py-2 bg-black/40 border-b border-white/10 flex items-center justify-between gap-3 text-xs select-none">
        <div className="flex items-center gap-2 text-slate-400">
          <LuCode className="w-3.5 h-3.5 text-emerald-400" />
          <span className="text-[11px] text-slate-200 font-semibold uppercase tracking-wider">
            {filename || language}
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy code"
          data-cursor="button"
          data-sound="tap"
          className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-[10px] text-slate-200 hover:text-white transition-colors border border-white/15 cursor-pointer"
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

      <div className="p-4 overflow-x-auto bg-black/30">
        <pre
          className="font-mono text-xs leading-relaxed text-[#e6ebf5] whitespace-pre"
          style={{
            fontFamily:
              'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
          }}
        >
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
};
