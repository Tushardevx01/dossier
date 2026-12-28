"use client";

import React from "react";
import Link from "next/link";
import { LuArrowLeft } from "react-icons/lu";
import { mono } from "@/config/fonts";

export interface NavSection {
  id: string;
  number: string;
  label: string;
}

export interface CaseStudyIndexProps {
  sections: NavSection[];
  activeSection: string;
  onSelectSection: (id: string) => void;
  readTime: number;
}

export const CaseStudyIndex: React.FC<CaseStudyIndexProps> = ({
  sections,
  activeSection,
  onSelectSection,
  readTime,
}) => {
  if (!sections || sections.length === 0) return null;

  return (
    <aside
      aria-label="Technical Case Study Navigator"
      className="hidden lg:block w-64 xl:w-72 shrink-0 sticky top-28 self-start"
    >
      <div className="p-4 rounded-xl bg-card/85 border border-border/80 backdrop-blur-md space-y-4 shadow-sm">
        <div className="flex items-center justify-between pb-3 border-b border-border/80">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse motion-reduce:animate-none" />
            <span
              className={`${mono.className} text-[11px] uppercase tracking-wider text-muted-foreground font-semibold`}
            >
              SYSTEM SPEC
            </span>
          </div>
          <span className="text-[10px] font-mono text-muted-foreground">
            {sections.length} SECTIONS
          </span>
        </div>

        <nav className="space-y-0.5 max-h-[calc(100vh-230px)] overflow-y-auto pr-1 text-xs font-mono scrollbar-thin">
          {sections.map((sec) => {
            const isActive = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => onSelectSection(sec.id)}
                aria-current={isActive ? "location" : undefined}
                data-cursor="button"
                data-sound="tick"
                className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between group transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  isActive
                    ? "bg-primary/15 text-foreground font-medium border border-primary/40"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50 border border-transparent"
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <span
                    className={`text-[10px] font-mono ${
                      isActive
                        ? "text-primary font-bold"
                        : "text-muted-foreground/80 group-hover:text-foreground"
                    }`}
                  >
                    {sec.number}
                  </span>
                  <span className="truncate">{sec.label}</span>
                </div>
                {isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-primary ml-2 shrink-0" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="pt-3 border-t border-border/80 flex items-center justify-between text-[11px] font-mono text-muted-foreground">
          <Link
            href="/#selected-work"
            transitionTypes={["nav-back"]}
            data-cursor="link"
            data-sound="tap"
            className="inline-flex items-center gap-1 hover:text-primary transition-colors"
          >
            <LuArrowLeft className="w-3 h-3" />
            <span>SELECTED WORK</span>
          </Link>
          <span>{readTime}m read</span>
        </div>
      </div>
    </aside>
  );
};
