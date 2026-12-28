"use client";

import { useEffect, useState } from "react";

import {
  discoverSectionHeadings,
  observeActiveSection,
  scrollToSectionById,
  type ReadingSectionItem,
} from "@/components/layout/ReadingProgressMenu";
import { cn } from "@/lib/utils";

interface ArticleTocProps {
  containerSelector?: string;
  headingLevels?: number[];
}

const DEFAULT_HEADING_LEVELS = [2, 3];

export function ArticleToc({
  containerSelector = ".article-content",
  headingLevels = DEFAULT_HEADING_LEVELS,
}: ArticleTocProps) {
  const [headings, setHeadings] = useState<ReadingSectionItem[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const levelsKey = headingLevels.join(",");

  useEffect(() => {
    const levels = levelsKey
      ? levelsKey
          .split(",")
          .map(Number)
          .filter((n) => Number.isFinite(n) && n >= 1 && n <= 6)
      : DEFAULT_HEADING_LEVELS;

    const extracted = discoverSectionHeadings(containerSelector, levels);
    setHeadings(extracted);
    setActiveId((prev) =>
      extracted.some((item) => item.id === prev)
        ? prev
        : (extracted[0]?.id ?? ""),
    );
  }, [containerSelector, levelsKey]);

  const headingIdsKey = headings.map((h) => h.id).join("|");

  useEffect(() => {
    if (!headingIdsKey) return;
    const ids = headingIdsKey.split("|").filter(Boolean);
    return observeActiveSection(ids, setActiveId);
  }, [headingIdsKey]);

  if (headings.length === 0) return null;

  const handleSelect = (id: string) => {
    setActiveId(id);
    scrollToSectionById(id, 96);
  };

  return (
    <aside className="hidden 2xl:block fixed right-8 2xl:right-16 top-32 w-56 z-20">
      <nav aria-label="Article navigation">
        <div className="space-y-0.5 rounded-2xl border border-border/80 bg-card/80 p-3 shadow-sm backdrop-blur-md">
          <p className="mb-3 px-2.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            On This Page
          </p>

          <ul className="space-y-1 max-h-[calc(100vh-14rem)] overflow-y-auto scrollbar-thin">
            {headings.map((heading) => {
              const isActive = heading.id === activeId;
              return (
                <li key={heading.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(heading.id)}
                    aria-current={isActive ? "location" : undefined}
                    data-cursor="button"
                    data-sound="tick"
                    className={cn(
                      "w-full text-left block px-2.5 py-1.5 rounded-lg text-xs transition-colors duration-150 border-l-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isActive
                        ? "border-primary bg-primary/10 text-foreground font-medium"
                        : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50",
                    )}
                    style={{
                      marginLeft: heading.level === 3 ? "0.75rem" : "0",
                      width:
                        heading.level === 3 ? "calc(100% - 0.75rem)" : "100%",
                    }}
                  >
                    <span className="line-clamp-2">
                      {heading.title.length > 34
                        ? `${heading.title.substring(0, 34)}…`
                        : heading.title}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
    </aside>
  );
}
