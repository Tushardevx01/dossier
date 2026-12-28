import React from "react";
import Link from "next/link";
import { LuArrowRight, LuArrowLeft } from "react-icons/lu";
import { mono } from "@/config/fonts";

export interface RelatedProjectsProps {
  nextCaseStudy?: {
    slug: string;
    title: string;
    subtitle: string;
  } | null;
  allWorkUrl?: string;
}

export const RelatedProjects: React.FC<RelatedProjectsProps> = ({
  nextCaseStudy,
  allWorkUrl = "/#selected-work",
}) => {
  return (
    <footer className="pt-16 pb-16 border-t border-border/80 space-y-8">
      {nextCaseStudy && (
        <div className="p-6 sm:p-8 rounded-xl bg-card/85 border border-border/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 hover:border-primary/45 transition-colors shadow-sm group">
          <div className="space-y-2 max-w-xl">
            <span
              className={`${mono.className} text-[11px] font-mono uppercase tracking-wider text-emerald-700 dark:text-emerald-400 font-semibold block`}
            >
              NEXT PRODUCTION SYSTEM &bull; CASE STUDY
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-foreground uppercase group-hover:text-primary transition-colors">
              {nextCaseStudy.title}
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground font-sans line-clamp-2 leading-relaxed">
              {nextCaseStudy.subtitle}
            </p>
          </div>

          <Link
            href={`/work/${nextCaseStudy.slug}`}
            transitionTypes={["nav-forward"]}
            data-cursor="link"
            data-sound="tap"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-emerald-600/35 bg-emerald-500/10 text-emerald-800 hover:bg-emerald-500/20 dark:border-emerald-700/60 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-900/60 font-mono text-xs font-semibold transition-all shrink-0"
          >
            <span>EXPLORE SYSTEM</span>
            <LuArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-muted-foreground pt-2">
        <Link
          href={allWorkUrl}
          transitionTypes={["nav-back"]}
          data-cursor="link"
          data-sound="tap"
          className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
        >
          <LuArrowLeft className="w-3.5 h-3.5" />
          <span>BACK TO SELECTED WORK</span>
        </Link>
        <span className="text-[11px] text-muted-foreground/80">
          ENGINEERING DOSSIER &bull; TUSHAR KANTI DEY
        </span>
      </div>
    </footer>
  );
};
