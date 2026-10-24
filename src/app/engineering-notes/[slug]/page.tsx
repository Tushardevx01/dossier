import { Metadata } from "next";
import { notFound } from "next/navigation";

import { ArticlePage } from "@/features/engineering-notes/components/ArticlePage";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  generateArticleStaticParams,
  getArticle,
} from "@/server/repositories/articles";
import { buildPageMetadata, absoluteUrl } from "@/lib/seo/metadata";
import {
  generateArticleStructuredData,
  generateBreadcrumbListStructuredData,
} from "@/lib/seo/structured-data";
import "prismjs/themes/prism-tomorrow.css";

export const revalidate = 60;

interface GenerateMetadataParams {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: GenerateMetadataParams): Promise<Metadata> {
  try {
    const { slug } = await params;
    const normalizedSlug = slug.trim().toLowerCase();

    const article = await getArticle(normalizedSlug);

    if (!article) {
      return {
        title: "Article Not Found",
        robots: { index: false, follow: false },
      };
    }

    return buildPageMetadata({
      title: `${article.title} | Tushar Kanti Dey`,
      description: article.description,
      path: `/engineering-notes/${normalizedSlug}`,
      type: "article",
      keywords: [
        article.category,
        "engineering",
        "software development",
        "Tushar Kanti Dey",
      ],
      image: absoluteUrl(
        `/engineering-notes/${normalizedSlug}/opengraph-image`,
      ),
    });
  } catch {
    return {
      title: "Engineering Notes | Tushar Kanti Dey",
      robots: { index: false, follow: false },
    };
  }
}

export async function generateStaticParams() {
  return await generateArticleStaticParams();
}

function toSafeIsoDate(
  value: string | null | undefined,
  fallback = new Date(),
): string {
  if (!value) return fallback.toISOString();
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? fallback.toISOString()
    : parsed.toISOString();
}

export default async function EngineeringNotesArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const normalizedSlug = slug.trim().toLowerCase();

  const article = await getArticle(normalizedSlug);

  if (!article) {
    notFound();
  }

  const articleStructuredData = generateArticleStructuredData({
    title: article.title,
    description: article.description,
    slug: normalizedSlug,
    publishedAt: toSafeIsoDate(article.date),
  });

  const breadcrumbStructuredData = generateBreadcrumbListStructuredData([
    { name: "Tushar Kanti Dey", url: absoluteUrl("/") },
    { name: "Engineering Notes", url: absoluteUrl("/engineering-notes") },
    {
      name: article.title,
      url: absoluteUrl(`/engineering-notes/${normalizedSlug}`),
    },
  ]);

  return (
    <>
      <JsonLd data={articleStructuredData} />
      <JsonLd data={breadcrumbStructuredData} />
      <ArticlePage post={article} slug={normalizedSlug} />
    </>
  );
}
