"use client";

import { useEffect, useRef, useState } from "react";
import { LuCopy, LuCheck } from "react-icons/lu";

interface CredentialIdCopyProps {
  credentialId: string;
  inline?: boolean;
}

export function CredentialIdCopy({
  credentialId,
  inline = false,
}: CredentialIdCopyProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(credentialId);
      setCopied(true);
      if (timerRef.current !== null) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = credentialId;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
        setCopied(true);
        if (timerRef.current !== null) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => setCopied(false), 2000);
      } catch {
        // Silently handle error
      }
    }
  }

  if (inline) {
    return (
      <div className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground bg-muted/70 border border-border/80 px-2.5 py-1 rounded-md">
        <span className="text-muted-foreground uppercase tracking-wider text-[11px]">
          Credential ID
        </span>
        <span className="text-foreground select-all font-medium">
          {credentialId}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? "Copied" : "Copy Credential ID"}
          title={copied ? "Copied" : "Copy to clipboard"}
          data-cursor="button"
          data-sound="tap"
          className="text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ml-0.5"
        >
          {copied ? (
            <span className="text-[10px] text-emerald-700 dark:text-emerald-400 tracking-wider font-semibold">
              COPIED
            </span>
          ) : (
            <LuCopy className="w-3.5 h-3.5 opacity-75 hover:opacity-100" />
          )}
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-muted-foreground mb-1.5">
        <span>CREDENTIAL ID</span>
        {copied && (
          <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-mono tracking-widest uppercase transition-opacity">
            COPIED
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <span className="text-sm font-mono text-foreground font-medium select-all truncate">
          {credentialId}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? "Copied" : "Copy Credential ID"}
          title={copied ? "Copied" : "Copy to clipboard"}
          data-cursor="button"
          data-sound="tap"
          className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {copied ? (
            <LuCheck className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
          ) : (
            <LuCopy className="w-3.5 h-3.5 opacity-75 hover:opacity-100 transition-opacity" />
          )}
        </button>
      </div>
    </div>
  );
}
