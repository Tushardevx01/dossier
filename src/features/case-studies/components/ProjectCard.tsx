"use client";

import Link from "next/link";
import { motion, useReducedMotion, type Variants } from "motion/react";
import { FaGithub } from "react-icons/fa6";

import {
  getTechColor,
  getTechIcon,
} from "@/components/technology/ProjectTechBadge";
import { AnimatedGlyph } from "@/components/ui/AnimatedGlyph";
import { GooeyTooltip } from "@/components/ui/GooeyTooltip";
import { mono, nasalization } from "@/config/fonts";
import type { Project } from "@/features/case-studies/types/project";

interface ProjectCardProps {
  project: Project;
  index: number;
}

interface StatusConfig {
  label: string;
  dotClass: string;
  ping: boolean;
  textClass: string;
  containerClass: string;
}

function getStatusConfig(status?: string, liveUrl?: string): StatusConfig {
  const norm = (status || "").trim().toUpperCase();

  if (norm === "LIVE" || norm === "ACTIVE" || norm === "PRODUCTION") {
    return {
      label: norm === "PRODUCTION" ? "PRODUCTION" : "LIVE",
      dotClass: "bg-emerald-500",
      ping: true,
      textClass: "text-emerald-700 dark:text-emerald-300",
      containerClass:
        "border-emerald-600/30 bg-emerald-500/10 dark:border-emerald-500/25",
    };
  }

  if (
    norm === "IN DEVELOPMENT" ||
    norm === "ACTIVE DEVELOPMENT" ||
    norm === "DEVELOPMENT" ||
    norm === "IN DEV"
  ) {
    return {
      label: norm === "ACTIVE DEVELOPMENT" ? "ACTIVE DEV" : "IN DEVELOPMENT",
      dotClass: "bg-amber-500",
      ping: true,
      textClass: "text-amber-800 dark:text-amber-300",
      containerClass:
        "border-amber-600/30 bg-amber-500/10 dark:border-amber-500/25",
    };
  }

  if (norm === "ARCHIVED") {
    return {
      label: "ARCHIVED",
      dotClass: "bg-muted-foreground",
      ping: false,
      textClass: "text-muted-foreground",
      containerClass: "border-border bg-muted/70",
    };
  }

  if (norm === "EXPERIMENTAL") {
    return {
      label: "EXPERIMENTAL",
      dotClass: "bg-cyan-500",
      ping: true,
      textClass: "text-cyan-800 dark:text-cyan-300",
      containerClass:
        "border-cyan-600/30 bg-cyan-500/10 dark:border-cyan-500/25",
    };
  }

  if (norm === "OPEN SOURCE") {
    if (liveUrl && !liveUrl.includes("github.com")) {
      return {
        label: "LIVE",
        dotClass: "bg-emerald-500",
        ping: true,
        textClass: "text-emerald-700 dark:text-emerald-300",
        containerClass:
          "border-emerald-600/30 bg-emerald-500/10 dark:border-emerald-500/25",
      };
    }
    return {
      label: "OPEN SOURCE",
      dotClass: "bg-secondary",
      ping: false,
      textClass: "text-foreground/85",
      containerClass: "border-border bg-muted/70",
    };
  }

  return {
    label: norm || "ACTIVE",
    dotClass: "bg-secondary",
    ping: false,
    textClass: "text-foreground/85",
    containerClass: "border-border bg-muted/70",
  };
}

export const ProjectCard = ({ project, index }: ProjectCardProps) => {
  const shouldReduceMotion = useReducedMotion();

  const liveUrl = project.liveUrl || project.demo;
  const githubUrl = project.githubUrl || project.github_link;
  const hasGithubUrl = Boolean(githubUrl);

  const statusConfig = getStatusConfig(project.status, liveUrl);
  const displayTech =
    (project.tech?.length ? project.tech : project.technologies) || [];
  const tags = displayTech.slice(0, 4);

  const cardVariants: Variants = {
    hidden: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : 20,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0 : 0.45,
        delay: shouldReduceMotion ? 0 : index * 0.08,
        when: "beforeChildren",
        staggerChildren: shouldReduceMotion ? 0 : 0.05,
      },
    },
  };

  const childVariants: Variants = {
    hidden: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : 10,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0 : 0.35,
        ease: "easeOut",
      },
    },
  };

  const titleHoverVariants: Variants = {
    rest: { x: 0 },
    hover: { x: shouldReduceMotion ? 0 : 2 },
  };

  return (
    <motion.article
      initial="hidden"
      whileInView="visible"
      whileHover={shouldReduceMotion ? undefined : "hover"}
      viewport={{ once: true, margin: "-40px" }}
      variants={cardVariants}
      className="group/card relative flex flex-col justify-between rounded-2xl border border-border/80 bg-card p-6 text-card-foreground shadow-sm transition-colors duration-300 hover:border-primary/45 hover:shadow-md sm:p-7 md:p-8"
      style={{
        transform: shouldReduceMotion ? "none" : undefined,
      }}
    >
      {/* Spider-Verse Ben-Day halftone corner sheen revealed on hover */}
      <div
        aria-hidden="true"
        data-testid="project-halftone-sheen"
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover/card:opacity-100 motion-reduce:transition-none"
        style={{
          backgroundImage:
            "radial-gradient(hsl(var(--primary) / 0.2) 1.25px, transparent 1.25px), radial-gradient(hsl(var(--secondary) / 0.16) 1px, transparent 1px)",
          backgroundSize: "12px 12px",
          backgroundPosition: "0 0, 6px 6px",
          maskImage:
            "radial-gradient(circle at 100% 0%, black 0%, rgba(0,0,0,0.48) 30%, transparent 64%)",
          WebkitMaskImage:
            "radial-gradient(circle at 100% 0%, black 0%, rgba(0,0,0,0.48) 30%, transparent 64%)",
        }}
      />

      {/* Top Section */}
      <div className="relative z-10">
        {/* Year / Category + Status badge */}
        <motion.div
          variants={childVariants}
          className="mb-4 flex flex-wrap items-center justify-between gap-2"
        >
          <span
            className={`${mono.className} text-[11px] uppercase tracking-wider text-muted-foreground`}
          >
            {project.year} • {project.category}
          </span>

          <div
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 transition-colors ${statusConfig.containerClass}`}
          >
            <span className="relative flex h-2 w-2" aria-hidden="true">
              {statusConfig.ping && (
                <span
                  className={`absolute inline-flex h-full w-full animate-ping rounded-full ${statusConfig.dotClass} opacity-60 [animation-duration:3s] motion-reduce:hidden`}
                />
              )}
              <span
                className={`relative inline-flex h-2 w-2 rounded-full ${statusConfig.dotClass}`}
              />
            </span>
            <span
              className={`${mono.className} select-none text-[10px] font-semibold uppercase tracking-wider ${statusConfig.textClass}`}
            >
              {statusConfig.label}
            </span>
          </div>
        </motion.div>

        {/* Project Name */}
        <motion.h3
          variants={childVariants}
          className={`${nasalization.className} mb-3 text-xl font-bold tracking-tight text-card-foreground sm:text-2xl`}
        >
          <motion.span
            variants={titleHoverVariants}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="inline-block"
          >
            <Link
              href={`/work/${project.slug}`}
              transitionTypes={["nav-forward"]}
              data-cursor="link"
              data-sound="tap"
              className="rounded-sm transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              {project.name}
            </Link>
          </motion.span>
        </motion.h3>

        {/* Description */}
        <motion.p
          variants={childVariants}
          className="mb-6 line-clamp-3 font-sans text-sm leading-relaxed text-muted-foreground"
        >
          {project.description}
        </motion.p>

        {/* Technology Tags */}
        <motion.div
          variants={childVariants}
          className="mb-8 flex flex-wrap gap-2"
        >
          {tags.map((techItem) => {
            const Icon = getTechIcon(techItem);
            const iconColor = getTechColor(techItem);
            const safeIconColor =
              iconColor.toUpperCase() === "#FFFFFF"
                ? "currentColor"
                : iconColor;

            return (
              <span
                key={techItem}
                className={`${mono.className} inline-flex items-center gap-1.5 rounded-md border border-border/80 bg-muted/75 px-2.5 py-1 text-[11px] font-medium text-foreground/90 transition-colors duration-200 group-hover/card:border-primary/35`}
              >
                {Icon && (
                  <Icon
                    className="h-3.5 w-3.5 shrink-0"
                    style={{ color: safeIconColor }}
                    aria-hidden="true"
                  />
                )}
                <span>{techItem}</span>
              </span>
            );
          })}
        </motion.div>
      </div>

      {/* Bottom Section (Role and Footer Action Bar) */}
      <motion.div
        variants={childVariants}
        className="relative z-10 mt-auto space-y-4"
      >
        <p
          className={`${mono.className} text-[10px] font-medium uppercase tracking-wider text-muted-foreground sm:text-[11px]`}
        >
          {project.role}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 sm:flex-nowrap">
          <Link
            href={`/work/${project.slug}`}
            transitionTypes={["nav-forward"]}
            data-cursor="link"
            data-sound="tap"
            className={`${mono.className} group/cta inline-flex items-center gap-2 rounded-lg border border-border/80 bg-muted/70 px-4 py-2.5 text-xs font-medium text-foreground transition-colors duration-200 hover:border-primary/55 hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
          >
            <span>Explore Case Study</span>
            <AnimatedGlyph
              name="arrow"
              className="h-3.5 w-3.5 text-primary transition-transform duration-200 group-hover/cta:translate-x-0.5 motion-reduce:transition-none"
            />
          </Link>

          {hasGithubUrl && (
            <GooeyTooltip
              label="GitHub Repository"
              side="top"
              className="ml-auto sm:ml-0"
            >
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${project.name} GitHub repository`}
                data-cursor="external"
                data-sound="tap"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-border/80 bg-muted/60 text-muted-foreground transition-colors duration-200 hover:border-primary/55 hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <FaGithub aria-hidden="true" className="h-4 w-4" />
              </a>
            </GooeyTooltip>
          )}
        </div>
      </motion.div>
    </motion.article>
  );
};
