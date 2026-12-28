"use client";

import Link from "next/link";
import { motion, useInView } from "motion/react";
import { useRef, useState } from "react";
import { FaGithub } from "react-icons/fa6";

import { AnimatedGlyph } from "@/components/ui/AnimatedGlyph";
import { LinkPreview } from "@/components/ui/LinkPreview";
import { ViewModeToggle, type ViewMode } from "@/components/ui/ViewModeToggle";
import { mono, nasalization } from "@/config/fonts";
import { ProjectCard } from "@/features/case-studies/components/ProjectCard";
import { projectsData } from "@/features/case-studies/data/projects";

export const Projects = () => {
  const projects = projectsData;
  const ref = useRef<HTMLElement | null>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px", amount: 0.1 });
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  return (
    <section
      id="selected-work"
      ref={ref}
      className="relative scroll-mt-24 overflow-x-clip py-24"
    >
      <div id="projects" className="absolute -top-20" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header + Persisted Grid/List Toggle */}
        <motion.div
          className="mb-12 flex flex-wrap items-end justify-between gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.6 }}
        >
          <div className="space-y-2">
            <p className={`${mono.className} section-label text-primary`}>
              {"// Selected Systems"}
            </p>
            <h2
              className={`${nasalization.className} text-3xl font-bold text-foreground sm:text-4xl md:text-5xl`}
            >
              Selected <span className="text-primary">Work.</span>
            </h2>
            <p className={`${mono.className} text-sm text-muted-foreground`}>
              Systems and products built with long-term scalability in mind.
            </p>
          </div>

          <ViewModeToggle
            storageKey="projects-view"
            defaultMode="grid"
            value={viewMode}
            onChange={setViewMode}
          />
        </motion.div>

        {projects.length > 0 &&
          (viewMode === "grid" ? (
            <div className="grid gap-6 md:grid-cols-2">
              {projects.map((project, index) => (
                <ProjectCard
                  key={project.slug || project.name}
                  project={project}
                  index={index}
                />
              ))}
            </div>
          ) : (
            <ul className="hover-dim-list divide-y divide-border/75 rounded-2xl border border-border/80 bg-card/85 shadow-sm backdrop-blur-md">
              {projects.map((project) => {
                const displayTech =
                  (project.tech?.length
                    ? project.tech
                    : project.technologies) || [];
                const tags = displayTech.slice(0, 3);
                const githubUrl = project.githubUrl || project.github_link;

                return (
                  <li
                    key={project.slug || project.name}
                    className="group relative flex flex-col gap-4 px-5 py-5 transition-colors duration-200 first:rounded-t-2xl last:rounded-b-2xl hover:bg-muted/35 sm:px-6 md:flex-row md:items-center md:justify-between"
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                        <span>{project.year}</span>
                        <span aria-hidden="true" className="text-primary">
                          •
                        </span>
                        <span>{project.category}</span>
                        <span
                          aria-hidden="true"
                          className="hidden text-border sm:inline"
                        >
                          |
                        </span>
                        <span className="rounded-full border border-border/80 bg-muted/70 px-2 py-0.5 text-[10px] font-semibold text-foreground/85">
                          {project.status}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-baseline gap-2">
                        <LinkPreview
                          href={`/work/${project.slug}`}
                          external={false}
                          title={project.title}
                          subtitle={project.subtitle || project.description}
                          meta={project.year}
                          className={`${nasalization.className} text-lg font-bold tracking-tight text-foreground no-underline hover:text-primary sm:text-xl`}
                        >
                          {project.name}
                        </LinkPreview>
                      </div>

                      <p className="line-clamp-2 max-w-2xl text-xs leading-relaxed text-muted-foreground sm:text-sm">
                        {project.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 md:shrink-0 md:justify-end">
                      <div className="flex flex-wrap gap-1.5">
                        {tags.map((techItem) => (
                          <span
                            key={techItem}
                            className={`${mono.className} rounded-md border border-border/80 bg-muted/75 px-2 py-1 text-[11px] font-medium text-foreground/85`}
                          >
                            {techItem}
                          </span>
                        ))}
                      </div>

                      <Link
                        href={`/work/${project.slug}`}
                        transitionTypes={["nav-forward"]}
                        data-cursor="link"
                        data-sound="tap"
                        className={`${mono.className} inline-flex items-center gap-1.5 rounded-lg border border-border/80 bg-muted/70 px-3 py-1.5 text-xs font-medium text-foreground transition-colors duration-200 hover:border-primary/55 hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
                      >
                        <span>Case Study</span>
                        <AnimatedGlyph
                          name="arrow"
                          className="h-3.5 w-3.5 text-primary"
                        />
                      </Link>

                      {githubUrl ? (
                        <a
                          href={githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${project.name} GitHub repository`}
                          data-cursor="external"
                          data-sound="tap"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border/80 bg-muted/60 text-muted-foreground transition-colors duration-200 hover:border-primary/55 hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <FaGithub
                            aria-hidden="true"
                            className="h-3.5 w-3.5"
                          />
                        </a>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          ))}
      </div>
    </section>
  );
};
