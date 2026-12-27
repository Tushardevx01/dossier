"use client";

import { useEffect, useRef, useState, type JSX } from "react";
import { createPortal } from "react-dom";

import { AnimatedGlyph } from "@/components/ui/AnimatedGlyph";
import { cn } from "@/lib/utils";

interface AgentPlainTextModalProps {
  open: boolean;
  onClose: () => void;
}

type LoadState =
  | { status: "idle"; content: string; error: null }
  | { status: "loading"; content: string; error: null }
  | { status: "ready"; content: string; error: null }
  | { status: "error"; content: string; error: string };

const AGENT_MANIFEST_PATH = "/agent.md";
const LLMS_INDEX_PATH = "/llms.txt";
const FALLBACK_ERROR_MESSAGE =
  "Unable to load /agent.md right now. You can open /agent.md or /llms.txt directly.";

/**
 * Accessible portal viewer fetching same-origin `/agent.md`, rendering plain
 * text strictly inside `<pre>` without `dangerouslySetInnerHTML`, with Copy
 * action, `/agent.md` + `/llms.txt` links, progressive top/bottom blur masks,
 * and `Escape` / backdrop / button dismissal.
 */
export function AgentPlainTextModal({
  open,
  onClose,
}: AgentPlainTextModalProps): JSX.Element | null {
  const [state, setState] = useState<LoadState>({
    status: "idle",
    content: "",
    error: null,
  });
  const [copied, setCopied] = useState<boolean>(false);
  const [retryNonce, setRetryNonce] = useState<number>(0);

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  // Fetch same-origin /agent.md with AbortController when modal opens.
  useEffect(() => {
    if (!open) {
      setCopied(false);
      return undefined;
    }

    const controller = new AbortController();
    setState((prev) => ({
      status: "loading",
      content: prev.content,
      error: null,
    }));

    fetch(AGENT_MANIFEST_PATH, {
      signal: controller.signal,
      headers: {
        Accept: "text/markdown, text/plain;q=0.9, */*;q=0.8",
      },
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const text = await response.text();
        if (!controller.signal.aborted) {
          setState({ status: "ready", content: text, error: null });
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setState({
            status: "error",
            content: "",
            error: FALLBACK_ERROR_MESSAGE,
          });
        }
      });

    return () => {
      controller.abort();
    };
  }, [open, retryNonce]);

  // Manage body scroll lock, Escape dismissal, and focus restoration.
  useEffect(() => {
    if (!open || typeof document === "undefined") {
      return undefined;
    }

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    closeButtonRef.current?.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const activeEl = document.activeElement;

        if (
          event.shiftKey &&
          (activeEl === first || !dialogRef.current.contains(activeEl))
        ) {
          event.preventDefault();
          last.focus();
        } else if (
          !event.shiftKey &&
          (activeEl === last || !dialogRef.current.contains(activeEl))
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
      if (copyTimerRef.current !== null && typeof window !== "undefined") {
        window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
      if (
        previousFocusRef.current &&
        previousFocusRef.current.isConnected !== false &&
        typeof previousFocusRef.current.focus === "function"
      ) {
        previousFocusRef.current.focus({ preventScroll: true });
      }
    };
  }, [open]);

  if (!open || typeof document === "undefined") {
    return null;
  }

  const handleCopy = async () => {
    if (!state.content) {
      return;
    }
    try {
      if (
        typeof navigator !== "undefined" &&
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === "function"
      ) {
        await navigator.clipboard.writeText(state.content);
        setCopied(true);
        if (copyTimerRef.current !== null && typeof window !== "undefined") {
          window.clearTimeout(copyTimerRef.current);
        }
        if (typeof window !== "undefined") {
          copyTimerRef.current = window.setTimeout(() => {
            setCopied(false);
            copyTimerRef.current = null;
          }, 1800);
        }
      }
    } catch {
      // Clipboard write may be denied in restricted browser contexts.
    }
  };

  return createPortal(
    <div
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-background/75 p-4 backdrop-blur-md sm:p-6"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Agent Plain-Text Profile"
        className="relative flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-border/80 bg-background/95 text-foreground shadow-2xl backdrop-blur-xl"
      >
        <div
          aria-hidden="true"
          className="h-px w-full bg-gradient-to-r from-transparent via-primary/70 to-transparent"
        />

        {/* Modal Header */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border/80 bg-card/75 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-primary/35 bg-primary/10 text-primary">
              <AnimatedGlyph name="spider" className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-foreground">
                Agent Plain-Text Profile
              </h2>
              <p className="font-mono text-[11px] text-muted-foreground">
                Machine-readable portfolio dossier
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              disabled={!state.content}
              data-cursor="button"
              data-sound="tap"
              aria-label={copied ? "Copied plain text" : "Copy plain text"}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
                copied
                  ? "border-primary/60 bg-primary/15 text-primary"
                  : "border-border/80 bg-card text-foreground hover:border-primary/60 hover:text-primary",
              )}
            >
              <AnimatedGlyph
                name={copied ? "check" : "copy"}
                className="h-3.5 w-3.5"
              />
              <span>{copied ? "Copied" : "Copy"}</span>
            </button>

            <a
              href={AGENT_MANIFEST_PATH}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="external"
              className="inline-flex items-center gap-1 rounded-full border border-border/80 bg-card px-3 py-1.5 font-mono text-xs text-foreground transition-colors hover:border-primary/60 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span>/agent.md</span>
              <AnimatedGlyph name="arrow-up-right" className="h-3 w-3" />
            </a>

            <a
              href={LLMS_INDEX_PATH}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="external"
              className="inline-flex items-center gap-1 rounded-full border border-border/80 bg-card px-3 py-1.5 font-mono text-xs text-foreground transition-colors hover:border-secondary/60 hover:text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span>/llms.txt</span>
              <AnimatedGlyph name="arrow-up-right" className="h-3 w-3" />
            </a>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              data-cursor="close"
              data-sound="close"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border/80 bg-card text-foreground transition-colors hover:border-primary/60 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <AnimatedGlyph name="x" className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Scrollable Plain-Text Viewport with Progressive Top/Bottom Masks */}
        <div className="relative min-h-0 flex-1 overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-10 bg-gradient-to-b from-background via-background/80 to-transparent backdrop-blur-[2px] [mask-image:linear-gradient(to_bottom,black_25%,transparent)]"
          />

          <div className="scrollbar-thin h-full max-h-[calc(88vh-7.5rem)] overflow-y-auto px-5 py-7 sm:px-8 sm:py-9">
            {state.status === "loading" && !state.content && (
              <p
                role="status"
                className="font-mono text-xs text-muted-foreground"
              >
                Loading /agent.md...
              </p>
            )}

            {state.status === "error" && (
              <div
                role="alert"
                className="flex flex-col items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-4 font-mono text-xs text-foreground"
              >
                <p>{state.error}</p>
                <button
                  type="button"
                  onClick={() => setRetryNonce((n) => n + 1)}
                  data-cursor="button"
                  className="rounded-full border border-border bg-card px-3 py-1 text-xs text-foreground transition-colors hover:border-primary/60 hover:text-primary"
                >
                  Retry
                </button>
              </div>
            )}

            {(state.status === "ready" || Boolean(state.content)) && (
              <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-foreground/90 sm:text-[13px]">
                {state.content}
              </pre>
            )}
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-12 bg-gradient-to-t from-background via-background/85 to-transparent backdrop-blur-[2px] [mask-image:linear-gradient(to_top,black_25%,transparent)]"
          />
        </div>

        {/* Footer Hints */}
        <footer className="flex items-center justify-between border-t border-border/80 bg-card/60 px-4 py-2 font-mono text-[11px] text-muted-foreground sm:px-6">
          <span>Source: same-origin /agent.md</span>
          <span>ESC or click outside to close</span>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
