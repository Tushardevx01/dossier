"use client";

import React, { useEffect, useMemo, useState } from "react";

import {
  ReadingProgressMenu,
  observeActiveSection,
  scrollToSectionById,
} from "@/components/layout/ReadingProgressMenu";
import { CaseStudyIndex, type NavSection } from "./CaseStudyIndex";

export interface CaseStudyShellProps {
  sections: NavSection[];
  readTime: number;
  title?: string;
  header: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const CaseStudyShell: React.FC<CaseStudyShellProps> = ({
  sections,
  readTime,
  title,
  header,
  children,
  footer,
}) => {
  const [activeSection, setActiveSection] = useState<string>(
    sections[0]?.id || "",
  );

  const sectionIdsKey = useMemo(
    () => sections.map((s) => s.id).join("|"),
    [sections],
  );

  useEffect(() => {
    if (!sectionIdsKey) return;
    const ids = sectionIdsKey.split("|").filter(Boolean);
    return observeActiveSection(ids, setActiveSection);
  }, [sectionIdsKey]);

  const scrollTo = (id: string) => {
    setActiveSection(id);
    scrollToSectionById(id, 90);
  };

  const readingItems = useMemo(
    () =>
      sections.map((sec) => ({
        id: sec.id,
        title: `${sec.number} · ${sec.label}`,
      })),
    [sections],
  );

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-20 sm:pb-24 space-y-12 sm:space-y-16">
      {/* Full-width Executive Header */}
      {header}

      <div className="flex flex-col lg:flex-row items-start gap-8 lg:gap-12 xl:gap-16 relative">
        {/* Desktop Vertical Sticky Index Navigator */}
        <CaseStudyIndex
          sections={sections}
          activeSection={activeSection}
          onSelectSection={scrollTo}
          readTime={readTime}
        />

        {/* Main Editorial Case Study Flow */}
        <main className="flex-1 min-w-0 w-full">
          <div className="space-y-20 sm:space-y-28 lg:space-y-32">
            {children}
          </div>
          {footer}
        </main>
      </div>

      <ReadingProgressMenu
        items={readingItems}
        activeId={activeSection}
        onSelect={scrollTo}
        title={title}
      />
    </div>
  );
};
