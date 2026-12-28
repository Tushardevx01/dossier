import React from "react";
import { FaGithub } from "react-icons/fa6";
import { LuExternalLink } from "react-icons/lu";

import { SharePage } from "@/components/layout/SharePage";
import { SiteBackBar } from "@/components/layout/SiteBackBar";
import { TechBadge } from "@/components/technology/ProjectTechBadge";
import { nasalization } from "@/config/fonts";
import { Project } from "@/features/case-studies/types/project";

export interface CaseStudyHeaderProps {
  meta: {
    slug: string;
    title: string;
    subtitle: string;
    excerpt: string;
    category: string;
    level: string;
    readTime: number;
    date: string;
    tags: string[];
  };
  project?: Project | null;
  children?: React.ReactNode;
}

export const CaseStudyHeader: React.FC<CaseStudyHeaderProps> = ({
  meta,
  project,
  children,
}) => {
  const role = project?.role || "Systems Architect & Developer";
  const year = project?.year || meta.date || "2026";
  const status = project?.status || "Active";
  const techStack = project?.technologies || meta.tags;
  const githubUrl = project?.githubUrl || project?.github_link;
  const rawLiveUrl = project?.liveUrl || project?.demo;
  const liveUrl =
    rawLiveUrl && rawLiveUrl !== githubUrl && !rawLiveUrl.includes("github.com")
      ? rawLiveUrl
      : undefined;

  return (
    <header className="space-y-8 pb-10">
      {/* Top Breadcrumb, Badges & Share */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <SiteBackBar
          href="/#selected-work"
          label="Back to Selected Work"
          className="pt-0 sm:pt-0"
        />

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-emerald-600/35 bg-emerald-500/10 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300 font-mono text-xs font-semibold uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
            CASE STUDY
          </span>
          <span className="inline-flex items-center px-2.5 py-1 rounded border border-border/80 bg-card/85 text-foreground/90 font-mono text-xs font-medium uppercase tracking-wider">
            {meta.category}
          </span>
          <SharePage title={meta.title} />
        </div>
      </div>

      {/* Main Title & Subtitle */}
      <div className="space-y-3">
        <h1
          className={`${nasalization.className} text-4xl sm:text-6xl md:text-7xl font-bold uppercase tracking-tight text-foreground`}
        >
          {meta.title}
        </h1>
        <p className="text-xl sm:text-2xl text-foreground/85 font-sans tracking-normal font-normal">
          {meta.subtitle}
        </p>
      </div>

      {/* Metadata Matrix Row (ROLE | CORE STACK | YEAR | STATUS | EST. READ) */}
      <div className="rounded-xl border border-border/80 bg-card/85 shadow-sm backdrop-blur-md overflow-hidden text-xs font-mono">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-y sm:divide-y-0 divide-border/80 sm:divide-x">
          {/* ROLE */}
          <div className="p-4 sm:p-5 space-y-1.5 min-w-0">
            <span className="text-[10px] sm:text-[11px] text-muted-foreground uppercase tracking-wider block font-semibold">
              ROLE
            </span>
            <span
              className="text-foreground font-medium truncate block text-xs sm:text-[13px]"
              title={role}
            >
              {role.length > 20 ? `${role.slice(0, 17).trimEnd()}...` : role}
            </span>
          </div>

          {/* CORE STACK */}
          <div className="p-4 sm:p-5 space-y-1.5 min-w-0">
            <span className="text-[10px] sm:text-[11px] text-muted-foreground uppercase tracking-wider block font-semibold">
              CORE STACK
            </span>
            <span
              className="text-foreground font-medium truncate block text-xs sm:text-[13px]"
              title={techStack.join(" / ")}
            >
              {techStack.length > 2
                ? `${techStack[0]} / ${techStack[1]} /...`
                : techStack.join(" / ")}
            </span>
          </div>

          {/* YEAR */}
          <div className="p-4 sm:p-5 space-y-1.5 min-w-0">
            <span className="text-[10px] sm:text-[11px] text-muted-foreground uppercase tracking-wider block font-semibold">
              YEAR
            </span>
            <span className="text-foreground font-medium block text-xs sm:text-[13px]">
              {year}
            </span>
          </div>

          {/* STATUS */}
          <div className="p-4 sm:p-5 space-y-1.5 min-w-0">
            <span className="text-[10px] sm:text-[11px] text-muted-foreground uppercase tracking-wider block font-semibold">
              STATUS
            </span>
            <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium text-xs sm:text-[13px]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
              {status}
            </span>
          </div>

          {/* EST. READ */}
          <div className="p-4 sm:p-5 space-y-1.5 min-w-0 col-span-2 sm:col-span-1">
            <span className="text-[10px] sm:text-[11px] text-muted-foreground uppercase tracking-wider block font-semibold">
              EST. READ
            </span>
            <span className="text-foreground font-medium block text-xs sm:text-[13px] uppercase">
              {meta.readTime} MIN READ
            </span>
          </div>
        </div>
      </div>

      {/* Editorial Overview: Excerpt & Core Challenge */}
      <div className="space-y-4 text-foreground/85 font-sans text-base sm:text-lg leading-relaxed">
        <p className="font-light sm:font-normal">{meta.excerpt}</p>
        {project?.problem && (
          <p className="font-light sm:font-normal">
            <span className="font-semibold text-foreground">
              Core Challenge:{" "}
            </span>
            <span className="text-foreground/85">{project.problem}</span>
          </p>
        )}
      </div>

      {/* Technologies Badges */}
      <div className="flex flex-wrap gap-2.5 items-center">
        {techStack.map((tech) => (
          <TechBadge key={tech} name={tech} />
        ))}
      </div>

      {/* Action Buttons: Repository & System Demo */}
      <div className="flex flex-wrap items-center gap-3 pt-2">
        {githubUrl && (
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="external"
            data-sound="tap"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-card/85 hover:bg-primary/10 border border-border/80 hover:border-primary/50 text-xs font-mono text-foreground transition-colors cursor-pointer"
          >
            <FaGithub className="w-3.5 h-3.5 text-foreground/85" />
            <span className="tracking-wider">REPOSITORY</span>
          </a>
        )}
        {liveUrl && (
          <a
            href={liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="external"
            data-sound="tap"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-emerald-600/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-800 dark:border-emerald-700/80 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/60 dark:text-emerald-300 text-xs font-mono transition-colors cursor-pointer"
          >
            <LuExternalLink className="w-3.5 h-3.5" />
            <span className="tracking-wider font-semibold">SYSTEM DEMO</span>
          </a>
        )}
      </div>

      {/* Immediate primary visual slot right below header */}
      {children && <div className="pt-6">{children}</div>}
    </header>
  );
};
