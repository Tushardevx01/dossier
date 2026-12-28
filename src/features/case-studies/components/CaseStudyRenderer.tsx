import React from "react";
import { CaseStudyShell } from "./CaseStudyShell";
import { CaseStudyHeader } from "./CaseStudyHeader";
import { CaseStudySection } from "./CaseStudySection";
import { AsciiDiagram } from "./AsciiDiagram";
import { ArchitectureDiagram } from "./ArchitectureDiagram";
import { WorkflowDiagram } from "./WorkflowDiagram";
import { ChallengeRecord } from "./ChallengeRecord";
import { DecisionRecord } from "./DecisionRecord";
import { MetricGrid } from "./MetricGrid";
import { TechnicalMatrix } from "./TechnicalMatrix";
import { RelatedProjects } from "./RelatedProjects";
import type {
  ParsedCaseStudy,
  ParsedDiagram,
  ParsedSection,
  ParsedSupportingItem,
} from "@/features/case-studies/lib/case-study-parser";
import type { Project } from "@/features/case-studies/types/project";
import { mono } from "@/config/fonts";
import { sanitizeHtml } from "@/lib/sanitize";

const SupportingItemsGrid: React.FC<{ items: ParsedSupportingItem[] }> = ({
  items,
}) => {
  if (!items || items.length === 0) return null;

  return (
    <div className="border-t border-border/80 pt-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((item, i) => {
          const isNumCodeOrName =
            Boolean(item.num) &&
            item.num!.length > 6 &&
            !/^(step|stage|state|tier|takeaway|model)\s*\d+/i.test(item.num!);

          const showTitle = isNumCodeOrName ? item.num! : item.title;
          const showNum = isNumCodeOrName
            ? undefined
            : item.num && item.num.toLowerCase() !== item.title.toLowerCase()
              ? item.num
              : undefined;

          const showTag =
            item.tag ||
            (isNumCodeOrName && item.title !== item.num
              ? item.title
              : undefined);

          const showBadge =
            item.badge && item.badge !== showTitle ? item.badge : undefined;

          return (
            <div
              key={i}
              className="p-4 rounded-xl bg-card/85 border border-border/80 flex flex-col justify-between gap-3 hover:border-primary/45 transition-colors shadow-sm overflow-hidden"
            >
              <div className="space-y-2.5 min-w-0">
                {showBadge && (
                  <div className="flex items-center justify-between gap-2 flex-wrap min-w-0">
                    {showNum && (
                      <span className="font-mono text-xs text-emerald-800 dark:text-emerald-400 font-bold select-none shrink-0">
                        {showNum}
                      </span>
                    )}
                    <span className="text-[10px] font-mono text-muted-foreground bg-muted/80 border border-border/80 px-2 py-0.5 rounded select-none">
                      {showBadge}
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-2 min-w-0">
                  {showNum && !showBadge && (
                    <span className="font-mono text-xs text-emerald-800 dark:text-emerald-400 font-bold select-none shrink-0">
                      {showNum}
                    </span>
                  )}
                  <h4
                    className={`font-mono text-xs sm:text-sm font-bold tracking-wide break-words ${
                      showNum && !showBadge
                        ? "text-foreground"
                        : "text-emerald-800 dark:text-emerald-400"
                    }`}
                  >
                    {showTitle}
                  </h4>
                </div>

                {item.desc && (
                  <p className="text-xs text-muted-foreground font-sans leading-relaxed break-words">
                    {item.desc}
                  </p>
                )}
              </div>

              {showTag && (
                <div className="pt-2.5 border-t border-border/70 flex flex-col gap-1 text-xs font-mono min-w-0">
                  <span className="text-muted-foreground uppercase tracking-wider text-[10px] select-none">
                    Keys:
                  </span>
                  <span
                    className="text-foreground/85 font-mono text-[11px] leading-relaxed break-words"
                    title={showTag}
                  >
                    {showTag}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

function renderNarrativeIntro(intro: string[], readingText: string[] = []) {
  if (intro.length === 0 && readingText.length === 0) return null;
  return (
    <div className="max-w-[760px] text-sm sm:text-base text-foreground/85 font-sans leading-relaxed space-y-4">
      {intro.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
      {readingText.map((p, i) => (
        <p key={i} className="text-muted-foreground text-xs sm:text-sm">
          {p}
        </p>
      ))}
    </div>
  );
}

function renderDiagramList(diagrams: ParsedDiagram[]) {
  if (diagrams.length === 2) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {diagrams.map((diag, i) => (
          <AsciiDiagram
            key={diag.id || i}
            title={diag.title}
            badge={diag.badge}
            caption={diag.caption}
            ascii={diag.ascii}
            rawHtml={diag.rawHtml}
          />
        ))}
      </div>
    );
  }
  return diagrams.map((diag, i) => (
    <AsciiDiagram
      key={diag.id || i}
      title={diag.title}
      badge={diag.badge}
      caption={diag.caption}
      ascii={diag.ascii}
      rawHtml={diag.rawHtml}
    />
  ));
}

export interface CaseStudyRendererProps {
  parsed: ParsedCaseStudy;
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
  nextCaseStudy?: {
    slug: string;
    title: string;
    subtitle: string;
  } | null;
}

export const CaseStudyRenderer: React.FC<CaseStudyRendererProps> = ({
  parsed,
  meta,
  project,
  nextCaseStudy,
}) => {
  const sections = parsed.sections;

  const navSections = React.useMemo(
    () =>
      sections.map((sec) => ({
        id: sec.id,
        number: sec.number,
        label:
          sec.title.length > 25 ? sec.title.slice(0, 23) + "..." : sec.title,
      })),
    [sections],
  );

  const renderSectionContent = (sec: ParsedSection) => {
    switch (sec.sectionType) {
      case "problem": {
        return (
          <div className="space-y-8">
            <div
              className={
                sec.constraints.length > 0
                  ? "grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
                  : "space-y-4"
              }
            >
              <div
                className={
                  sec.constraints.length > 0
                    ? "lg:col-span-6 space-y-4 text-sm sm:text-base text-foreground/85 font-sans leading-relaxed"
                    : "max-w-[760px] space-y-4 text-sm sm:text-base text-foreground/85 font-sans leading-relaxed"
                }
              >
                {sec.intro.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
                {sec.readingText.map((p, i) => (
                  <p
                    key={i}
                    className="text-muted-foreground text-xs sm:text-sm"
                  >
                    {p}
                  </p>
                ))}
              </div>

              {sec.constraints.length > 0 && (
                <div className="lg:col-span-6 rounded-xl border border-border/80 bg-card/85 p-4 sm:p-5 space-y-3 shadow-sm">
                  <div className="flex items-center justify-between pb-2">
                    <span
                      className={`${mono.className} text-[11px] font-mono uppercase tracking-wider text-emerald-800 dark:text-emerald-400 font-semibold`}
                    >
                      KEY CONSTRAINTS &amp; COORDINATION PROBLEMS
                    </span>
                    <span className="text-[10px] font-mono text-muted-foreground">
                      {sec.constraints.length} VECTORS
                    </span>
                  </div>

                  <ul className="space-y-2 text-xs font-mono text-foreground/85">
                    {sec.constraints.map((c, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 py-1.5 border-b border-border/60 last:border-0"
                      >
                        <span className="text-emerald-800 dark:text-emerald-400 font-bold shrink-0 select-none">
                          ▸
                        </span>
                        <span className="leading-snug text-foreground/85 font-sans text-xs">
                          {c}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {sec.diagrams.map((diag, i) => (
              <AsciiDiagram
                key={diag.id || i}
                title={diag.title}
                badge={diag.badge}
                caption={diag.caption}
                ascii={diag.ascii}
                rawHtml={diag.rawHtml}
              />
            ))}
          </div>
        );
      }

      case "approach": {
        return (
          <div className="space-y-8">
            <div className="max-w-[760px] text-sm sm:text-base text-foreground/85 font-sans leading-relaxed space-y-4">
              {sec.intro.map((p, i) => (
                <p key={i} className="text-base sm:text-lg text-foreground">
                  {p}
                </p>
              ))}
              {sec.readingText.map((p, i) => (
                <p key={i} className="text-muted-foreground text-xs sm:text-sm">
                  {p}
                </p>
              ))}
            </div>

            {sec.diagrams.map((diag, i) => (
              <AsciiDiagram
                key={diag.id || i}
                title={diag.title}
                badge={diag.badge}
                caption={diag.caption}
                ascii={diag.ascii}
                rawHtml={diag.rawHtml}
              />
            ))}

            {sec.supportingItems.length > 0 && (
              <div className="border-t border-border/80 pt-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {sec.supportingItems.map((item, i) => (
                    <div key={i} className="space-y-2 min-w-0">
                      <div className="flex items-center gap-2 min-w-0">
                        {item.num &&
                          item.num.toLowerCase() !==
                            item.title.toLowerCase() && (
                            <span className="font-mono text-xs text-emerald-800 dark:text-emerald-400 font-bold select-none shrink-0">
                              {item.num}
                            </span>
                          )}
                        <h4 className="font-mono text-xs font-bold text-foreground uppercase tracking-wider break-words min-w-0">
                          {item.title}
                        </h4>
                      </div>
                      <p className="text-xs text-muted-foreground font-sans leading-relaxed break-words">
                        {item.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      }

      case "architecture": {
        return (
          <div className="space-y-8">
            {renderNarrativeIntro(sec.intro, sec.readingText)}

            {sec.diagrams.map((diag, i) => (
              <ArchitectureDiagram
                key={diag.id || i}
                title={diag.title}
                badge={diag.badge}
                caption={diag.caption}
                ascii={diag.ascii}
                rawHtml={diag.rawHtml}
                layers={sec.supportingItems}
              />
            ))}

            {sec.tables.map((tbl, i) => (
              <TechnicalMatrix
                key={i}
                title={tbl.title}
                headers={tbl.headers}
                rows={tbl.rows}
              />
            ))}
          </div>
        );
      }

      case "challenges": {
        return (
          <div className="space-y-8">
            {renderNarrativeIntro(sec.intro)}

            <div className="space-y-6 pt-2">
              {sec.challenges.map((ch, i) => (
                <ChallengeRecord
                  key={i}
                  number={ch.num}
                  title={ch.title}
                  category={ch.tag}
                  problem={ch.desc}
                  impact={ch.impact}
                />
              ))}
            </div>
          </div>
        );
      }

      case "solutions": {
        return (
          <div className="space-y-8">
            {renderNarrativeIntro(sec.intro)}

            <div className="space-y-10 pt-2">
              {sec.solutions.map((sol, i) => (
                <ChallengeRecord
                  key={i}
                  number={sol.num}
                  title={sol.title}
                  problem={sol.problem}
                  constraint={sol.constraint}
                  solution={sol.solution}
                  result={sol.result}
                  diagram={
                    sol.diagram ? (
                      <AsciiDiagram
                        title={sol.diagram.title}
                        badge={sol.diagram.badge}
                        caption={sol.diagram.caption}
                        ascii={sol.diagram.ascii}
                        rawHtml={sol.diagram.rawHtml}
                        variant="compact"
                      />
                    ) : undefined
                  }
                />
              ))}
            </div>
          </div>
        );
      }

      case "decisions": {
        return (
          <div className="space-y-8">
            {renderNarrativeIntro(sec.intro, sec.readingText)}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
              {sec.decisions.map((dec, i) => (
                <DecisionRecord
                  key={i}
                  number={dec.num}
                  area={dec.area}
                  technology={dec.tech}
                  why={dec.why}
                  tradeoff={dec.tradeoff}
                  outcome={dec.outcome}
                />
              ))}
            </div>
          </div>
        );
      }

      case "outcomes": {
        const metrics = sec.outcomes.map((o) => ({
          value: o.num,
          label: o.title,
          description: o.desc,
        }));

        return (
          <div className="space-y-8">
            {renderNarrativeIntro(sec.intro)}
            <MetricGrid metrics={metrics} />
          </div>
        );
      }

      case "states":
      case "workflow": {
        return (
          <div className="space-y-8">
            {renderNarrativeIntro(sec.intro, sec.readingText)}

            {sec.diagrams.length === 2 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {sec.diagrams.map((diag, i) => (
                  <WorkflowDiagram
                    key={diag.id || i}
                    title={diag.title}
                    badge={diag.badge}
                    caption={diag.caption}
                    ascii={diag.ascii}
                    rawHtml={diag.rawHtml}
                  />
                ))}
              </div>
            ) : (
              sec.diagrams.map((diag, i) => (
                <WorkflowDiagram
                  key={diag.id || i}
                  title={diag.title}
                  badge={diag.badge}
                  caption={diag.caption}
                  ascii={diag.ascii}
                  rawHtml={diag.rawHtml}
                />
              ))
            )}

            {sec.tables.map((tbl, i) => (
              <TechnicalMatrix
                key={i}
                title={tbl.title}
                headers={tbl.headers}
                rows={tbl.rows}
              />
            ))}

            <SupportingItemsGrid items={sec.supportingItems} />
          </div>
        );
      }

      case "validation": {
        return (
          <div className="space-y-8">
            {renderNarrativeIntro(sec.intro, sec.readingText)}

            {sec.tables.map((tbl, i) => (
              <TechnicalMatrix
                key={i}
                title={tbl.title}
                headers={tbl.headers}
                rows={tbl.rows}
              />
            ))}

            {renderDiagramList(sec.diagrams)}
            <SupportingItemsGrid items={sec.supportingItems} />
          </div>
        );
      }

      case "security": {
        return (
          <div className="space-y-8">
            {renderNarrativeIntro(sec.intro, sec.readingText)}
            {renderDiagramList(sec.diagrams)}

            {sec.tables.map((tbl, i) => (
              <TechnicalMatrix
                key={i}
                title={tbl.title}
                headers={tbl.headers}
                rows={tbl.rows}
              />
            ))}

            <SupportingItemsGrid items={sec.supportingItems} />
          </div>
        );
      }

      default: {
        return (
          <div className="space-y-8">
            {sec.quote && (
              <div className="p-6 sm:p-8 rounded-xl border border-border/80 bg-card/85 shadow-sm space-y-3 max-w-[760px]">
                {sec.quote.role && (
                  <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground uppercase tracking-widest">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                    <span>{sec.quote.role}</span>
                  </div>
                )}
                <blockquote className="text-lg sm:text-2xl text-foreground font-sans font-light leading-snug tracking-tight">
                  {sec.quote.text}
                </blockquote>
              </div>
            )}

            {renderNarrativeIntro(sec.intro, sec.readingText)}

            {sec.tables.map((tbl, i) => (
              <TechnicalMatrix
                key={i}
                title={tbl.title}
                headers={tbl.headers}
                rows={tbl.rows}
              />
            ))}

            {renderDiagramList(sec.diagrams)}
            <SupportingItemsGrid items={sec.supportingItems} />

            {sec.diagrams.length === 0 &&
              sec.tables.length === 0 &&
              sec.supportingItems.length === 0 &&
              sec.challenges.length === 0 &&
              sec.decisions.length === 0 &&
              sec.rawContentHtml && (
                <div
                  className="case-study-content text-foreground/85 max-w-[760px] leading-relaxed text-sm sm:text-base space-y-4"
                  dangerouslySetInnerHTML={{
                    __html: sanitizeHtml(sec.rawContentHtml),
                  }}
                />
              )}
          </div>
        );
      }
    }
  };

  return (
    <CaseStudyShell
      key={meta.slug}
      sections={navSections}
      readTime={meta.readTime}
      title={meta.title}
      header={<CaseStudyHeader meta={meta} project={project} />}
      footer={<RelatedProjects nextCaseStudy={nextCaseStudy} />}
    >
      {sections.map((sec) => (
        <CaseStudySection
          key={sec.id}
          id={sec.id}
          title={sec.title}
          badge={sec.badge}
          pattern={sec.pattern}
        >
          {renderSectionContent(sec)}
        </CaseStudySection>
      ))}
    </CaseStudyShell>
  );
};
