import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata, absoluteUrl } from "@/lib/seo/metadata";
import {
  generateBreadcrumbListStructuredData,
  generateCaseStudyStructuredData,
} from "@/lib/seo/structured-data";
import { CaseStudyClient } from "@/features/case-studies/components/CaseStudyClient";
import {
  getCaseStudyBySlug,
  getAllCaseStudySlugs,
  getAllCaseStudies,
} from "@/server/repositories/case-studies";
import { projectsData } from "@/features/case-studies/data/projects";
import { parseCaseStudyContent } from "@/features/case-studies/lib/case-study-parser";

interface WorkDetailPageProps {
  params: Promise<{ slug: string }>;
}

export const revalidate = 60;

export async function generateMetadata({
  params,
}: WorkDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const caseStudy = await getCaseStudyBySlug(slug);

  if (!caseStudy) {
    return {
      title: "Case Study Not Found",
      robots: { index: false, follow: false },
    };
  }

  return buildPageMetadata({
    title: `${caseStudy.title} — Architecture & Case Study | Tushar Kanti Dey`,
    description: `${caseStudy.subtitle}. ${caseStudy.excerpt}`,
    path: `/work/${caseStudy.slug}`,
    type: "article",
    keywords: [
      ...caseStudy.tags,
      caseStudy.category,
      "case study",
      "software architecture",
      "Tushar Kanti Dey",
    ],
    image: absoluteUrl(`/work/${caseStudy.slug}/opengraph-image`),
  });
}

export async function generateStaticParams() {
  const slugs = await getAllCaseStudySlugs();
  return slugs.map((slug) => ({ slug }));
}

export default async function WorkDetailPage({ params }: WorkDetailPageProps) {
  const { slug } = await params;
  const caseStudy = await getCaseStudyBySlug(slug);

  if (!caseStudy) {
    notFound();
  }

  const allCaseStudies = await getAllCaseStudies();
  const currentIndex = allCaseStudies.findIndex(
    (cs) => cs.slug === caseStudy.slug,
  );
  const nextCaseStudy =
    allCaseStudies.length > 1 && currentIndex !== -1
      ? allCaseStudies[(currentIndex + 1) % allCaseStudies.length]
      : null;

  // Trust Boundary: Content is authored by the developer and stored in the database.
  // We parse it directly into structured AST to avoid sending the entire raw HTML payload to the client.
  const parsed = parseCaseStudyContent(caseStudy.content);
  const matchingProject =
    projectsData.find(
      (p) => p.slug.toLowerCase() === caseStudy.slug.toLowerCase(),
    ) || null;

  const projectSchema = generateCaseStudyStructuredData({
    title: caseStudy.title,
    description: caseStudy.excerpt,
    slug: caseStudy.slug,
  });

  const breadcrumbSchema = generateBreadcrumbListStructuredData([
    { name: "Tushar Kanti Dey", url: absoluteUrl("/") },
    { name: "Selected Work", url: absoluteUrl("/#selected-work") },
    { name: caseStudy.title, url: absoluteUrl(`/work/${caseStudy.slug}`) },
  ]);

  return (
    <div className="min-h-screen bg-transparent text-foreground relative font-sans">
      <JsonLd data={projectSchema} />
      <JsonLd data={breadcrumbSchema} />
      <CaseStudyClient
        parsed={parsed}
        project={matchingProject}
        meta={{
          slug: caseStudy.slug,
          title: caseStudy.title,
          subtitle: caseStudy.subtitle,
          excerpt: caseStudy.excerpt,
          category: caseStudy.category,
          level: caseStudy.level,
          readTime: caseStudy.readTime,
          date: caseStudy.date,
          tags: caseStudy.tags,
        }}
        nextCaseStudy={
          nextCaseStudy
            ? {
                slug: nextCaseStudy.slug,
                title: nextCaseStudy.title,
                subtitle: nextCaseStudy.subtitle,
              }
            : null
        }
      />
    </div>
  );
}
