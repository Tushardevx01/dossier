"use client";

import { useEffect, useId, useRef, useState, type JSX } from "react";

import { cn } from "@/lib/utils";

export interface ReadingSectionItem {
  id: string;
  title: string;
  level?: number;
}

export interface ReadingProgressMenuProps {
  items?: ReadingSectionItem[];
  activeId?: string;
  onSelect?: (id: string) => void;
  containerSelector?: string;
  headingLevels?: number[];
  title?: string;
}

const DEFAULT_HEADING_LEVELS = [2, 3];

function slugifyHeading(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-");
}

/**
 * Smoothly scrolls to a section heading/anchor by DOM `id`, respecting
 * `prefers-reduced-motion` and guarding `window.matchMedia` for SSR/jsdom.
 */
export function scrollToSectionById(id: string, offset = 96): void {
  if (typeof document === "undefined" || typeof window === "undefined") {
    return;
  }

  const el = document.getElementById(id);
  if (!el) return;

  const bodyRect = document.body.getBoundingClientRect().top;
  const elementRect = el.getBoundingClientRect().top;
  const offsetPosition = elementRect - bodyRect - offset;

  const prefersReducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  window.scrollTo({
    top: Math.max(0, offsetPosition),
    behavior: prefersReducedMotion ? "auto" : "smooth",
  });
}

/**
 * Extracts heading elements inside `containerSelector`, assigning deterministic
 * deduplicated DOM `id`s when missing so TOC & scroll-spy controls can target them.
 */
export function discoverSectionHeadings(
  containerSelector: string,
  headingLevels: number[] = DEFAULT_HEADING_LEVELS,
): ReadingSectionItem[] {
  if (typeof document === "undefined") {
    return [];
  }

  const container = document.querySelector(containerSelector);
  if (!container) {
    return [];
  }

  const selector = headingLevels.map((level) => `h${level}`).join(",");
  if (!selector) {
    return [];
  }

  const headingElements = Array.from(
    container.querySelectorAll(selector),
  ).filter((el): el is HTMLHeadingElement => el instanceof HTMLHeadingElement);

  const usedIds = new Map<string, number>();

  return headingElements
    .map<ReadingSectionItem | null>((el, index) => {
      const text = (el.textContent ?? "").trim();
      if (!text) return null;

      let candidate = el.id || slugifyHeading(text) || `section-${index + 1}`;
      const count = usedIds.get(candidate) ?? 0;
      usedIds.set(candidate, count + 1);
      if (count > 0 && !el.id) {
        candidate = `${candidate}-${count + 1}`;
      }
      if (!el.id) {
        el.id = candidate;
      }

      return {
        id: el.id,
        title: text,
        level: Number.parseInt(el.tagName.substring(1), 10) || 2,
      };
    })
    .filter((item): item is ReadingSectionItem => item !== null);
}

/**
 * Observes section elements via `IntersectionObserver` (guarded for SSR/jsdom)
 * and notifies `onActiveChange` with the topmost visible section id.
 */
export function observeActiveSection(
  ids: string[],
  onActiveChange: (id: string) => void,
): () => void {
  if (
    typeof document === "undefined" ||
    typeof IntersectionObserver !== "function" ||
    ids.length === 0
  ) {
    return () => {};
  }

  const elements = ids
    .map((id) => document.getElementById(id))
    .filter((el): el is HTMLElement => el !== null);

  if (elements.length === 0) {
    return () => {};
  }

  const observer = new IntersectionObserver(
    (entries) => {
      const visibleEntries = entries.filter((entry) => entry.isIntersecting);
      if (visibleEntries.length === 0) return;

      visibleEntries.sort(
        (a, b) =>
          Math.abs(a.boundingClientRect.top) -
          Math.abs(b.boundingClientRect.top),
      );
      const topId = visibleEntries[0]?.target.id;
      if (topId) {
        onActiveChange(topId);
      }
    },
    {
      rootMargin: "-15% 0px -60% 0px",
      threshold: [0, 0.2, 0.5],
    },
  );

  elements.forEach((el) => observer.observe(el));

  return () => observer.disconnect();
}

/**
 * Floating bottom-center dark obsidian reading progress indicator + expandable
 * table-of-contents drawer. Coordinates with `SpideyStatusPill` via `.reading-menu`.
 */
export function ReadingProgressMenu({
  items,
  activeId,
  onSelect,
  containerSelector = "#article-prose",
  headingLevels = DEFAULT_HEADING_LEVELS,
  title,
}: ReadingProgressMenuProps): JSX.Element | null {
  const [open, setOpen] = useState(false);
  const [discoveredItems, setDiscoveredItems] = useState<ReadingSectionItem[]>(
    [],
  );
  const [internalActiveId, setInternalActiveId] = useState<string>("");
  const [progress, setProgress] = useState<number>(0);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const drawerId = useId();
  const levelsKey = headingLevels.join(",");
  const hasExplicitItems = items !== undefined;

  useEffect(() => {
    if (hasExplicitItems) {
      return;
    }

    const levels = levelsKey
      ? levelsKey
          .split(",")
          .map(Number)
          .filter((n) => Number.isFinite(n) && n >= 1 && n <= 6)
      : DEFAULT_HEADING_LEVELS;

    const extracted = discoverSectionHeadings(containerSelector, levels);
    setDiscoveredItems(extracted);
    setInternalActiveId((prev) =>
      extracted.some((item) => item.id === prev)
        ? prev
        : (extracted[0]?.id ?? ""),
    );
  }, [hasExplicitItems, containerSelector, levelsKey]);

  const resolvedItems = items ?? discoveredItems;
  const resolvedIdsKey = resolvedItems.map((item) => item.id).join("|");
  const currentActiveId =
    activeId ?? (internalActiveId || resolvedItems[0]?.id || "");

  useEffect(() => {
    if (activeId !== undefined || !resolvedIdsKey) {
      return;
    }

    const ids = resolvedIdsKey.split("|").filter(Boolean);
    return observeActiveSection(ids, setInternalActiveId);
  }, [activeId, resolvedIdsKey]);

  useEffect(() => {
    if (typeof window === "undefined" || resolvedItems.length === 0) {
      return;
    }

    let rafId: number | null = null;

    const updateProgress = () => {
      rafId = null;
      const docEl = document.documentElement;
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const viewportH = window.innerHeight || docEl.clientHeight || 0;
      const container =
        !hasExplicitItems && containerSelector
          ? document.querySelector(containerSelector)
          : null;

      let nextProgress = 0;
      if (container instanceof HTMLElement) {
        const rect = container.getBoundingClientRect();
        const start = Math.max(0, scrollY + rect.top - 120);
        const end = Math.max(start, scrollY + rect.bottom - viewportH * 0.75);
        if (end > start) {
          nextProgress = ((scrollY - start) / (end - start)) * 100;
        } else {
          const maxScroll = Math.max(0, docEl.scrollHeight - viewportH);
          if (maxScroll > 0) {
            nextProgress = (scrollY / maxScroll) * 100;
          }
        }
      } else {
        const maxScroll = Math.max(0, docEl.scrollHeight - viewportH);
        if (maxScroll > 0) {
          nextProgress = (scrollY / maxScroll) * 100;
        }
      }

      const clamped = Number.isFinite(nextProgress)
        ? Math.min(100, Math.max(0, nextProgress))
        : 0;
      setProgress(clamped);
    };

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      if (typeof window.requestAnimationFrame === "function") {
        rafId = window.requestAnimationFrame(updateProgress);
      } else {
        updateProgress();
      }
    };

    updateProgress();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      if (rafId !== null && typeof window.cancelAnimationFrame === "function") {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [hasExplicitItems, containerSelector, resolvedItems.length]);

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

  if (resolvedItems.length === 0) {
    return null;
  }

  const activeSection =
    resolvedItems.find((item) => item.id === currentActiveId) ??
    resolvedItems[0];

  const handleSelect = (id: string) => {
    setOpen(false);
    if (activeId === undefined) {
      setInternalActiveId(id);
    }
    if (onSelect) {
      onSelect(id);
    } else {
      scrollToSectionById(id, 96);
    }
  };

  const radius = 10;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (progress / 100) * circumference;
  const roundedProgress = Math.round(progress);

  return (
    <div
      ref={containerRef}
      className="fixed bottom-4 left-1/2 z-[45] flex max-w-[calc(100vw-2rem)] -translate-x-1/2 flex-col items-center"
    >
      {open && (
        <nav
          id={drawerId}
          aria-label={title ? `${title} sections` : "Reading sections"}
          className="surface-terminal mb-2.5 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-white/15 p-2 shadow-2xl backdrop-blur-xl sm:w-80"
        >
          <div className="mb-1.5 flex items-center justify-between border-b border-white/10 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-400">
            <span>On This Page</span>
            <span className="text-slate-300">{roundedProgress}%</span>
          </div>

          <ul className="max-h-64 space-y-0.5 overflow-y-auto pr-0.5 scrollbar-thin">
            {resolvedItems.map((item) => {
              const isActive = item.id === activeSection.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    aria-current={isActive ? "location" : undefined}
                    data-cursor="button"
                    data-sound="tick"
                    style={{
                      paddingLeft: item.level === 3 ? "1.35rem" : undefined,
                    }}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isActive
                        ? "bg-primary/20 text-[hsl(var(--surface-terminal-foreground))]"
                        : "text-slate-300 hover:bg-white/5 hover:text-[hsl(var(--surface-terminal-foreground))]",
                    )}
                  >
                    <span className="truncate">{item.title}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      <div className="reading-menu surface-terminal inline-flex items-center rounded-full border border-white/15 p-1 shadow-2xl backdrop-blur-xl">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-controls={drawerId}
          data-cursor="button"
          data-sound={open ? "close" : "open"}
          className="inline-flex items-center gap-2.5 rounded-full px-3 py-1.5 font-mono text-xs text-[hsl(var(--surface-terminal-foreground))] transition-colors hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <svg
            viewBox="0 0 26 26"
            className="h-5 w-5 -rotate-90 shrink-0"
            aria-hidden="true"
          >
            <circle
              cx="13"
              cy="13"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeOpacity={0.2}
              strokeWidth={2.25}
            />
            <circle
              cx="13"
              cy="13"
              r={radius}
              fill="none"
              stroke="hsl(var(--primary))"
              strokeWidth={2.25}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
            />
          </svg>

          <span className="max-w-[10.5rem] truncate text-left font-medium text-[hsl(var(--surface-terminal-foreground))] sm:max-w-[15rem]">
            {activeSection.title}
          </span>

          <span className="border-l border-white/15 pl-2 text-[11px] tabular-nums text-slate-300">
            {roundedProgress}%
          </span>

          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={cn(
              "h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform duration-200 motion-reduce:transition-none",
              open && "rotate-180",
            )}
          >
            <path d="m4 10 4-4 4 4" />
          </svg>
        </button>
      </div>
    </div>
  );
}
