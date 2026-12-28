/**
 * Article Page Component
 *
 * Server Component: article HTML is sanitized here on the server so
 * sanitize-html never ships to the browser. Interactive concerns
 * (sticky TOC scroll-spy, Prism highlighting, reading progress, share) remain client islands.
 */

import type { ArticlePost } from "@/features/engineering-notes/types/article";
import { ReadingProgressMenu } from "@/components/layout/ReadingProgressMenu";
import { SharePage } from "@/components/layout/SharePage";
import { SiteBackBar } from "@/components/layout/SiteBackBar";
import { ArticleHero } from "@/features/engineering-notes/components/ArticleHero";
import { ArticleToc } from "@/features/engineering-notes/components/ArticleToc";
import { PrismHighlighter } from "@/components/content/PrismHighlighter";
import { normalizeArray } from "@/lib/data-normalization";
import { sanitizeHtml } from "@/lib/sanitize";

interface ArticlePageProps {
  post: ArticlePost;
  slug: string;
}

/**
 * Article Renderer
 */
export function ArticlePage({ post, slug }: ArticlePageProps) {
  const articleHtml = typeof post.content === "string" ? post.content : "";
  // SECURITY: sanitize on the server before it reaches any client boundary
  const safeHtml = sanitizeHtml(articleHtml);

  return (
    <div className="min-h-screen bg-transparent text-foreground">
      <main>
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 -mb-16 sm:-mb-20 flex flex-wrap items-center justify-between gap-3">
          <SiteBackBar
            href="/engineering-notes"
            label="Back to Engineering Notes"
            className="pt-0 sm:pt-0"
          />
          <SharePage title={post.title} />
        </div>

        {/* Hero Section */}
        <ArticleHero post={post} />

        {/* Sticky TOC on Desktop (client island) */}
        <ArticleToc
          key={slug}
          containerSelector="#article-prose"
          headingLevels={[2, 3]}
        />

        {/* Main Content (client island handles Prism highlighting only) */}
        <PrismHighlighter slug={slug}>
          <div className="pt-8 pb-24 md:pt-10 md:pb-28">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
              {/* Main Article Content */}
              <article id="article-prose" className="article-content space-y-8">
                <div dangerouslySetInnerHTML={{ __html: safeHtml }} />
              </article>

              {/* Takeaways Section */}
              <TakeawaysSection takeaways={post.whatILearned} />

              {/* Improvements Section */}
              {Array.isArray(post.improvements) &&
                post.improvements.length > 0 && (
                  <>
                    <div className="h-14 md:h-16" />
                    <ImprovementsSection improvements={post.improvements} />
                  </>
                )}
            </div>
          </div>
        </PrismHighlighter>

        <ReadingProgressMenu
          key={slug}
          containerSelector="#article-prose"
          headingLevels={[2, 3]}
          title={post.title}
        />
      </main>
    </div>
  );
}

/**
 * Takeaways Section
 */
function TakeawaysSection({ takeaways }: { takeaways: string[] }) {
  return (
    <section className="mt-12 md:mt-16 rounded-2xl border border-border/80 bg-card/80 p-6 md:p-8 shadow-sm">
      <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-6 tracking-tight">
        Key Takeaways
      </h2>
      <div className="space-y-4">
        {takeaways.map((point, i) => (
          <div
            key={i}
            className="flex gap-4 p-4 rounded-xl border border-border/75 bg-muted/40 hover:bg-muted/65 transition-colors"
          >
            <span
              className="text-emerald-800 dark:text-emerald-400 font-bold mt-1 flex-shrink-0"
              aria-hidden="true"
            >
              •
            </span>
            <p className="text-base text-foreground/85 leading-relaxed">
              {point}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

/**
 * Improvements Section
 *
 * Safely handles improvements that may be:
 * - A proper array: string[]
 * - A JSON stringified array: string
 * - Null/undefined/empty
 */
function ImprovementsSection({
  improvements,
}: {
  improvements: string[] | string | null | undefined;
}) {
  const normalizedImprovements = normalizeArray(improvements);

  if (normalizedImprovements.length === 0) {
    return null;
  }

  return (
    <section className="rounded-2xl border border-border/80 bg-card/80 p-6 md:p-8 shadow-sm">
      <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-6 tracking-tight">
        Future Improvements
      </h2>
      <div className="space-y-4">
        {normalizedImprovements.map((point, i) => (
          <div
            key={i}
            className="flex gap-4 p-4 rounded-xl border border-border/75 bg-muted/40 hover:bg-muted/65 transition-colors"
          >
            <span
              className="text-amber-700 dark:text-amber-400 font-bold mt-1 flex-shrink-0"
              aria-hidden="true"
            >
              →
            </span>
            <p className="text-base text-foreground/85 leading-relaxed">
              {point}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
