import "server-only";

/**
 * Article Data Layer (Updated for Neon PostgreSQL)
 *
 * Now fetches from Neon PostgreSQL instead of hardcoded files.
 * Maintains backward compatibility with existing route handlers.
 *
 * IMPORTANT: All functions are now ASYNC and must be called with await.
 */

import { cache } from "react";

import {
  getAllNotes,
  getNoteBySlug,
  getCategories,
  getAllNoteSlugs,
} from "@/server/repositories/engineering-notes";
import type {
  ArticleMetadata,
  ArticlePost,
  CategoryFilter,
} from "@/features/engineering-notes/types/article";

// Re-export types so consumers import from one place
export type { ArticleMetadata, ArticlePost, CategoryFilter };

// ─── Public API (All ASYNC) ──────────────────────────────────────────────────

/**
 * Get all published articles sorted by date (newest first)
 *
 * ASYNC - Must be called with await
 * @example const posts = await getAllArticles();
 */
export const getAllArticles = cache(async (): Promise<ArticleMetadata[]> => {
  return getAllNotes();
});

/**
 * Get a single article by slug with full content
 *
 * ASYNC - Must be called with await
 * @example const post = await getArticle('my-article-slug');
 */
export const getArticle = cache(
  async (slug: string): Promise<ArticlePost | null> => {
    return getNoteBySlug(slug);
  },
);

/**
 * Get all available categories
 *
 * ASYNC - Must be called with await
 * @example const categories = await getArticleCategories();
 */
export async function getArticleCategories(): Promise<CategoryFilter[]> {
  const categories = await getCategories();
  return ["All", ...categories];
}

/**
 * Generate static params for Next.js SSG
 *
 * ASYNC - Must be called with await
 * @example export const generateStaticParams = generateArticleStaticParams;
 */
export async function generateArticleStaticParams(): Promise<
  { slug: string }[]
> {
  return getAllNoteSlugs();
}
