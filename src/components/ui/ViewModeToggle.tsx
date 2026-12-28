"use client";

import { useEffect, useRef, useState, type JSX } from "react";

import { cn } from "@/lib/utils";
import { runWithViewTransition } from "@/lib/viewTransition";

export type ViewMode = "grid" | "list";

const VIEW_MODE_CHANGE_EVENT = "view-mode-change";

interface ViewModeToggleProps {
  storageKey: string;
  defaultMode?: ViewMode;
  value?: ViewMode;
  onChange?: (mode: ViewMode) => void;
  className?: string;
}

function isValidViewMode(raw: string | null): raw is ViewMode {
  return raw === "grid" || raw === "list";
}

/**
 * Reads a persisted `"grid" | "list"` view mode safely from `localStorage`,
 * falling back to `defaultMode` when running on the server, when storage throws
 * `SecurityError`, or when the stored value is invalid.
 */
export function readStoredViewMode(
  storageKey: string,
  defaultMode: ViewMode = "grid",
): ViewMode {
  if (typeof window === "undefined") {
    return defaultMode;
  }

  try {
    const stored = window.localStorage.getItem(storageKey);
    return isValidViewMode(stored) ? stored : defaultMode;
  } catch {
    return defaultMode;
  }
}

function writeStoredViewMode(storageKey: string, mode: ViewMode): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(storageKey, mode);
  } catch {
    // Ignore SecurityError / QuotaExceededError in restricted browser contexts.
  }

  if (typeof window.dispatchEvent === "function") {
    window.dispatchEvent(
      new CustomEvent<{ storageKey: string; mode: ViewMode }>(
        VIEW_MODE_CHANGE_EVENT,
        { detail: { storageKey, mode } },
      ),
    );
  }
}

/**
 * Accessible segmented Grid / List view switcher backed by `localStorage` and
 * smooth browser View Transitions when supported.
 */
export function ViewModeToggle({
  storageKey,
  defaultMode = "grid",
  value,
  onChange,
  className,
}: ViewModeToggleProps): JSX.Element {
  const [internalMode, setInternalMode] = useState<ViewMode>(defaultMode);
  const activeMode = value ?? internalMode;

  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const activeModeRef = useRef(activeMode);
  activeModeRef.current = activeMode;

  useEffect(() => {
    const syncStoredMode = (nextMode: ViewMode) => {
      setInternalMode(nextMode);
      if (nextMode !== activeModeRef.current) {
        onChangeRef.current?.(nextMode);
      }
    };

    syncStoredMode(readStoredViewMode(storageKey, defaultMode));

    const handleCustomChange = (event: Event) => {
      const detail = (
        event as CustomEvent<{ storageKey?: string; mode?: ViewMode }>
      ).detail;
      if (
        detail?.storageKey === storageKey &&
        isValidViewMode(detail.mode ?? null)
      ) {
        syncStoredMode(detail.mode as ViewMode);
      }
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === storageKey) {
        syncStoredMode(readStoredViewMode(storageKey, defaultMode));
      }
    };

    window.addEventListener(VIEW_MODE_CHANGE_EVENT, handleCustomChange);
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener(VIEW_MODE_CHANGE_EVENT, handleCustomChange);
      window.removeEventListener("storage", handleStorage);
    };
  }, [storageKey, defaultMode]);

  const handleSelect = (nextMode: ViewMode) => {
    if (nextMode === activeMode) {
      writeStoredViewMode(storageKey, nextMode);
      return;
    }

    runWithViewTransition(() => {
      activeModeRef.current = nextMode;
      writeStoredViewMode(storageKey, nextMode);
      setInternalMode(nextMode);
      onChangeRef.current?.(nextMode);
    });
  };

  return (
    <div
      role="group"
      aria-label="View mode"
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-border/80 bg-card/85 p-1 shadow-sm backdrop-blur-md",
        className,
      )}
    >
      <button
        type="button"
        onClick={() => handleSelect("grid")}
        aria-label="Grid view"
        aria-pressed={activeMode === "grid"}
        data-sound="tick"
        data-cursor="button"
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-xs font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
          activeMode === "grid"
            ? "border-primary/45 bg-primary/15 text-foreground shadow-sm"
            : "border-transparent text-muted-foreground hover:text-foreground",
        )}
      >
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={cn(
            "h-3.5 w-3.5 shrink-0",
            activeMode === "grid" ? "text-primary" : "text-current",
          )}
        >
          <rect x="2" y="2" width="4.75" height="4.75" rx="1" />
          <rect x="9.25" y="2" width="4.75" height="4.75" rx="1" />
          <rect x="2" y="9.25" width="4.75" height="4.75" rx="1" />
          <rect x="9.25" y="9.25" width="4.75" height="4.75" rx="1" />
        </svg>
        <span>Grid</span>
      </button>

      <button
        type="button"
        onClick={() => handleSelect("list")}
        aria-label="List view"
        aria-pressed={activeMode === "list"}
        data-sound="tick"
        data-cursor="button"
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-xs font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
          activeMode === "list"
            ? "border-primary/45 bg-primary/15 text-foreground shadow-sm"
            : "border-transparent text-muted-foreground hover:text-foreground",
        )}
      >
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={cn(
            "h-3.5 w-3.5 shrink-0",
            activeMode === "list" ? "text-primary" : "text-current",
          )}
        >
          <path d="M5.5 3.5h8.5M5.5 8h8.5M5.5 12.5h8.5" />
          <circle cx="2.5" cy="3.5" r="0.75" fill="currentColor" />
          <circle cx="2.5" cy="8" r="0.75" fill="currentColor" />
          <circle cx="2.5" cy="12.5" r="0.75" fill="currentColor" />
        </svg>
        <span>List</span>
      </button>
    </div>
  );
}
