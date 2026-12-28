"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { AnimatedGlyph } from "@/components/ui/AnimatedGlyph";
import { LinkPreview } from "@/components/ui/LinkPreview";
import { ViewModeToggle, type ViewMode } from "@/components/ui/ViewModeToggle";
import { TagBadge } from "@/features/engineering-notes/components/TagBadge";
import { cn } from "@/lib/utils";
import type {
  CategoryFilter,
  ArticleMetadata,
} from "@/server/repositories/articles";

interface NotesListClientProps {
  posts: ArticleMetadata[];
  categories: CategoryFilter[];
}

export function NotesListClient({ posts, categories }: NotesListClientProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>("All");
  const [viewMode, setViewMode] = useState<ViewMode>("list");

  const filteredPosts = useMemo(() => {
    if (selectedCategory === "All") {
      return posts;
    }
    return posts.filter((post) => post.category === selectedCategory);
  }, [posts, selectedCategory]);

  return (
    <>
      <section className="max-w-4xl mx-auto px-4 sm:px-6 mb-10 sm:mb-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div
            role="group"
            aria-label="Filter articles by category"
            className="flex flex-wrap gap-2"
          >
            {categories.map((item) => {
              const isSelected = selectedCategory === item;

              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedCategory(item)}
                  data-cursor="button"
                  data-sound="tick"
                  className={cn(
                    "px-3.5 sm:px-4 py-2 rounded-full border font-mono text-xs sm:text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isSelected
                      ? "border-primary/45 bg-primary/15 text-foreground shadow-sm"
                      : "border-border/80 bg-card/75 text-muted-foreground hover:border-primary/45 hover:text-foreground",
                  )}
                >
                  {item}
                </button>
              );
            })}
          </div>

          <ViewModeToggle
            storageKey="notes-view"
            defaultMode="list"
            value={viewMode}
            onChange={setViewMode}
          />
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-20 sm:pb-28">
        {filteredPosts.length > 0 ? (
          viewMode === "list" ? (
            <ul className="hover-dim-list divide-y divide-border/75 rounded-2xl border border-border/80 bg-card/85 shadow-sm backdrop-blur-md">
              {filteredPosts.map((post) => (
                <li
                  key={post.slug}
                  className="group relative flex flex-col gap-4 px-5 py-6 transition-colors duration-200 first:rounded-t-2xl last:rounded-b-2xl hover:bg-muted/35 sm:px-7"
                >
                  <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs text-muted-foreground">
                    <time
                      dateTime={post.date}
                      className="uppercase tracking-wider"
                    >
                      {post.date}
                    </time>
                    <span aria-hidden="true" className="text-primary">
                      •
                    </span>
                    <span className="uppercase tracking-wider">
                      {post.readTime} min read
                    </span>
                    <TagBadge type="level" label={post.difficulty} />
                    <TagBadge type="category" label={post.category} />
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div className="min-w-0 flex-1 space-y-2">
                      <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground leading-snug">
                        <LinkPreview
                          href={`/engineering-notes/${post.slug}`}
                          external={false}
                          transitionTypes={["nav-forward"]}
                          title={post.title}
                          subtitle={post.subtitle || post.description}
                          meta={`${post.readTime}m`}
                          className="font-semibold text-foreground no-underline hover:text-primary"
                        >
                          {post.title}
                        </LinkPreview>
                      </h2>
                      <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-2xl line-clamp-2">
                        {post.description}
                      </p>
                    </div>

                    <Link
                      href={`/engineering-notes/${post.slug}`}
                      transitionTypes={["nav-forward"]}
                      aria-label={`Read ${post.title}`}
                      data-cursor="link"
                      data-sound="tap"
                      className="inline-flex shrink-0 items-center gap-1.5 self-start sm:self-end rounded-lg border border-border/80 bg-muted/70 px-3.5 py-2 font-mono text-xs font-medium text-foreground transition-colors duration-200 hover:border-primary/55 hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span>Read</span>
                      <AnimatedGlyph
                        name="arrow"
                        className="h-3.5 w-3.5 text-primary"
                      />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredPosts.map((post) => (
                <article
                  key={post.slug}
                  className="group flex flex-col justify-between rounded-2xl border border-border/80 bg-card/85 p-6 sm:p-7 text-card-foreground shadow-sm backdrop-blur-md transition-colors duration-200 hover:border-primary/45 hover:shadow-md"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-muted-foreground">
                      <time
                        dateTime={post.date}
                        className="uppercase tracking-wider"
                      >
                        {post.date}
                      </time>
                      <span aria-hidden="true" className="text-primary">
                        •
                      </span>
                      <span className="uppercase tracking-wider">
                        {post.readTime} min read
                      </span>
                    </div>

                    <h2 className="text-xl sm:text-2xl font-semibold text-card-foreground leading-tight">
                      <Link
                        href={`/engineering-notes/${post.slug}`}
                        transitionTypes={["nav-forward"]}
                        data-cursor="link"
                        data-sound="tap"
                        className="transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                      >
                        {post.title}
                      </Link>
                    </h2>

                    <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
                      {post.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 mt-6 pt-5 border-t border-border/80">
                    <div className="flex flex-wrap items-center gap-2">
                      <TagBadge type="level" label={post.difficulty} />
                      <TagBadge type="category" label={post.category} />
                    </div>

                    <Link
                      href={`/engineering-notes/${post.slug}`}
                      transitionTypes={["nav-forward"]}
                      aria-label={`Read ${post.title}`}
                      data-cursor="link"
                      data-sound="tap"
                      className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span>Read</span>
                      <AnimatedGlyph
                        name="arrow"
                        className="h-3.5 w-3.5 text-primary"
                      />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )
        ) : (
          <div className="py-20 text-center rounded-2xl border border-border/80 bg-card/60">
            <p className="text-muted-foreground text-base font-mono">
              No articles found in this category.
            </p>
          </div>
        )}
      </section>
    </>
  );
}
