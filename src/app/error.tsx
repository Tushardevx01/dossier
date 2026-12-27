"use client";

/**
 * Error Boundary
 *
 * Catches unhandled errors in route segments.
 * Displays user-friendly error UI with retry option.
 */

import { useEffect } from "react";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

// Client-side error reporting (console only — no PII/stack traces are sent anywhere)
function reportError(error: Error & { digest?: string }) {
  // In production Next.js scrubs `error.message` (digest remains for correlation),
  // so this never leaks internals in prod; in dev it aids local debugging.
  console.error("[Error Boundary]", {
    digest: error.digest,
    path: typeof window !== "undefined" ? window.location.pathname : "unknown",
  });
}

export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    reportError(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-4 pt-20">
      <div className="max-w-md w-full rounded-2xl border border-border/80 bg-card/85 p-8 text-center shadow-xl backdrop-blur-xl">
        {/* Error Icon */}
        <div className="mb-6">
          <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center">
            <svg
              className="w-8 h-8 text-primary"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
        </div>

        {/* Error Message */}
        <h1 className="text-2xl font-semibold text-foreground mb-2">
          Something went wrong
        </h1>
        <p className="text-muted-foreground mb-6">
          An unexpected error occurred. Please try again.
        </p>

        {/* Error correlation ID (safe to display; no internals) */}
        {error.digest && (
          <p className="mb-6 text-xs text-muted-foreground font-mono">
            Error ID: {error.digest}
          </p>
        )}

        {/* Actions */}
        <div className="flex gap-3 justify-center">
          <button
            type="button"
            onClick={reset}
            data-cursor="button"
            data-sound="tap"
            className="px-5 py-2.5 bg-primary text-primary-foreground rounded-full font-medium text-sm hover:bg-primary/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Try Again
          </button>
          <a
            href="/"
            data-cursor="link"
            data-sound="tap"
            className="px-5 py-2.5 rounded-full border border-border bg-card text-foreground font-medium text-sm hover:border-primary/60 hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Go Home
          </a>
        </div>
      </div>
    </div>
  );
}
