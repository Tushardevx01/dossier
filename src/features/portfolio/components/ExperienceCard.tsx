"use client";

import { useId, useState, type FC } from "react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { LinkPreview } from "@/components/ui/LinkPreview";
import { mono, nasalization } from "@/config/fonts";

interface ExperienceCardProps {
  role: string;
  year: string;
  impactSummary?: string;
  description: Array<string>;
  company: string;
  technologies: Array<string>;
  url?: string;
  index?: number;
}

export const ExperienceCard: FC<ExperienceCardProps> = ({
  role,
  year,
  impactSummary,
  description,
  company,
  technologies,
  url,
}) => {
  const [expanded, setExpanded] = useState(false);
  const detailsId = useId();
  const hasDetails = description.length > 0;

  return (
    <div className="group relative flex items-start gap-4 sm:gap-8">
      {/* Crimson / Cobalt Timeline Marker */}
      <div className="mt-6 hidden shrink-0 sm:block" aria-hidden="true">
        <div className="h-4 w-4 rounded-full border-2 border-background bg-gradient-to-br from-primary to-secondary shadow-[0_0_16px_hsl(var(--primary)/0.45)] transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none" />
        <div className="mx-auto mt-2 h-24 w-px bg-gradient-to-b from-primary/60 via-secondary/40 to-transparent" />
      </div>

      {/* Content Card */}
      <div className="min-w-0 flex-1">
        <Card className="relative rounded-2xl border border-border/80 bg-card/90 py-0 text-card-foreground shadow-sm backdrop-blur-md transition-all duration-300 hover:border-primary/45 hover:shadow-md">
          {/* Subtle top crimson-to-cobalt accent inside clipped backdrop layer */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
          >
            <div className="h-px w-full bg-gradient-to-r from-primary/55 via-secondary/45 to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-100" />
          </div>

          <div className="relative z-10 p-5 sm:p-6">
            <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-1">
                <h3
                  className={`${nasalization.className} text-xl font-semibold text-card-foreground`}
                >
                  {role}
                </h3>
                <div className="text-sm font-medium">
                  {url ? (
                    <LinkPreview
                      href={url}
                      title={company}
                      subtitle={role}
                      meta={year}
                      className="text-secondary hover:text-primary"
                    >
                      <span>{company}</span>
                    </LinkPreview>
                  ) : (
                    <span className="text-secondary">{company}</span>
                  )}
                </div>
              </div>

              <span
                className={`${mono.className} inline-flex w-fit shrink-0 items-center rounded-full border border-border/80 bg-muted/70 px-2.5 py-1 text-xs text-muted-foreground`}
              >
                {year}
              </span>
            </div>

            {impactSummary ? (
              <p className="text-sm leading-relaxed text-foreground/90">
                {impactSummary}
              </p>
            ) : null}

            {hasDetails ? (
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => !prev)}
                  aria-expanded={expanded}
                  aria-controls={detailsId}
                  data-cursor="button"
                  data-sound={expanded ? "close" : "open"}
                  className={`${mono.className} inline-flex items-center gap-1.5 rounded-lg border border-border/80 bg-muted/65 px-3 py-1.5 text-xs font-medium text-foreground transition-colors duration-200 hover:border-primary/50 hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
                >
                  <span>
                    {expanded
                      ? "Hide highlights"
                      : `View highlights (${description.length})`}
                  </span>
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.75}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className={`h-3.5 w-3.5 transition-transform duration-200 motion-reduce:transition-none ${
                      expanded ? "rotate-180" : "rotate-0"
                    }`}
                  >
                    <polyline points="4 6 8 10 12 6" />
                  </svg>
                </button>

                {expanded ? (
                  <ul
                    id={detailsId}
                    className="mt-3 space-y-2 border-t border-border/60 pt-3"
                  >
                    {description.map((point, pointIndex) => (
                      <li
                        key={pointIndex}
                        className="flex items-start gap-2.5 font-inter text-xs leading-relaxed text-foreground/85 sm:text-sm"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : null}

            {technologies.length > 0 ? (
              <div className="mt-5 flex flex-wrap gap-2">
                {technologies.map((tech, techIndex) => (
                  <Badge
                    key={`${tech}-${techIndex}`}
                    variant="outline"
                    className={`${mono.className} rounded-md border-border/80 bg-muted/70 px-3 py-1 text-xs font-medium text-foreground/90 transition-colors duration-200 hover:border-primary/45`}
                  >
                    {tech}
                  </Badge>
                ))}
              </div>
            ) : null}
          </div>
        </Card>
      </div>
    </div>
  );
};
